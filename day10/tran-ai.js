import {center,front} from './tran-section.js?v=484a'
// Trần Cung. Original synthetic material sheets. Distances are model coordinates,
// not a cadastral survey. s increases south from the mouth (Y = -5.25).
// Google Street View Jan 2026, east: 21.04833, .04815, .04798, .04780,
// .04763, .04743, .04722, .04696, .04657. West .04815, .04780, .04763,
// .04722. For the south-west end use Dec 2022 panoramas as a rough reference.
// Upstairs, hidden bays and paving patterns are representative.
const parts=[2,2,2,2,2,3,2,2,3]
async function sheet(i){
 const chunks=await Promise.all(Array.from({length:parts[i]},async(_,j)=>{
  const r=await fetch((i<6?'tranAI':'roof')+i+'-'+String(j).padStart(2,'0'))
  if(!r.ok)throw Error('Trần Cung '+i+' / '+j)
  return r.arrayBuffer()
 }))
 const img=new Image(),url=URL.createObjectURL(new Blob(chunks,{type:'image/webp'}))
 try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}
 if(img.width!==img.height)throw Error('Atlas '+i)
 return img
}
// [end, tile, upper tile, roof height]. Keep setbacks and openings.
const east=[
 [2.05,0,0,7.56],[6.5,1,0,7.56],[10.5,2,0,7.56],[14.5,3,4,8.54],
 [18.5,4,2,8.48],[22.5,5,1,8.74],[26.5,6,6,7.74],[30,7,5,7.64],
 [35,8,5,8.64],[39,9,10,12.7],[42,10,12,12.7],[46,11,1,12.7],
 [50,12,2,12.7],[53,13,3,12.7],[56.15,14,7,12.7],
 [60.8,-1],[68.3,15,12,12.7],[76,26,8,15.8],[80,16,9,10.2],
 [85,17,11,10.2],[90.45,18,1,10.2],[95,19,10,7.6],[99,20,4,7.6],
 [104.9,21,6,12.7],[109,22,1,12.7],[113,23,5,12.7],[118,24,12,16.2],
 [123,25,2,9.5],[128,26,7,9.5],[134,20,6,10.2],[140,27,14,9.6],
 [147,28,1,9.6],[154,27,10,9.8],[160,29,0,12.7],[170,30,3,12.7],
 [179,30],[187,30],[201,31],[205,30]
]
const west=[
 [8,32],[16,32],[23,32],[28,33],[35,34],[39,35],[44.4,36],
 [50,37,9,12.7],[58,38,8,13],[62,39,1,13],[68,40,4,12.6],
 [74,41,7,12.5],[79,42,12,12.5],[85,43,10,9.8],[91,44,3,12.7],
 [98,45,11,12.9],[104,46,5,16],[110,47,2,16],[116,48,1,9.4],
 [122,49,12,12.7],[129,50,0,12.7],[136,51,6,15.8],[141,52,4,15.8],
 [148,53,7,12.7],[154,54,9,9.5],[160,55,1,12.7],[166,56,5,12.7],
 [171,57,11,12.7],[178,58,2,10.6],[183,59,10,10.6],[188,60,6,9.8],
 [194,61,0,9.4],[199,62,1,9.6],[205,63,4,9.6]
]
export async function surfaces(hybrid=false){
 const [images,pilot]=await Promise.all([
  Promise.all([0,1,2,3,4,5].map(sheet)),
  Promise.all([6,7,8].map(sheet)).catch(e=>{console.warn('Trần Cung 47 m',e);return null})
 ])
 if(pilot)for(const image of pilot){
  if(!hybrid){images.push(image);continue}
  const c=document.createElement('canvas')
  c.width=c.height=image.width
  c.getContext('2d').drawImage(image,0,0)
  images.push(c)
 }
 const buffers=images.map(()=>[])
 function quad(i,tile,p,reverse=false,kind=-1){
  const n=i?4:2,x=tile%n,y=Math.floor(tile/n)
  const uv=[[0,1],[1,1],[1,0],[0,0]]
  for(const j of [0,1,2,0,2,3]){
   const [X,s,Z]=p[j], [u,v]=uv[j],pad=i?.019:.009
   buffers[i].push(center(s)+X,-5.25-s,Z,(x+pad+(reverse?1-u:u)*(1-2*pad))/n,(y+pad+v*(1-2*pad))/n,kind)
  }
 }
 // Jan 2026, 54 Trần Cung. Each column spans one entire house.
 // Boundaries and obscured details are approximate. Keep the alley open.
 const solids=[]
 let id=0
 function flatHouse(i,a,b,left,right,sign,h,depth){
  const westSide=i===7,dir=westSide?-1:1
  const u0=westSide?right:left,u1=westSide?left:right
  // Map the sign and its reveal continuously into the upper storeys.
  const profile=[[.998,.15,0],[sign+.003,2.78,0],[sign,2.8,depth],
    [sign-.103,4.18,depth],[sign-.106,4.2,.035],[.002,h,.035]]
  const vertex=(s,u,[v,z,d])=>[center(s)+dir*(7.94-d),-5.25-s,z,u,v,-1]
  function face(A,B,C,D){buffers[i].push(...A,...B,...C,...A,...C,...D)}
  for(let j=1;j<profile.length;j++){
   const lo=profile[j-1],hi=profile[j]
   for(const [l,r] of (a<60&&b>60?[[a,60],[60,b]]:[[a,b]])){
    const u=s=>u0+(u1-u0)*(s-a)/(b-a)
    face(vertex(l,u(l),lo),vertex(r,u(r),lo),vertex(r,u(r),hi),vertex(l,u(l),hi))
   }
   for(const [s,u] of [[a,u0],[b,u1]]){
    face(vertex(s,u,lo),vertex(s,u,hi),vertex(s,u,[hi[0],hi[1],-.12]),vertex(s,u,[lo[0],lo[1],-.12]))
   }
  }
 }
 function house(i,...args){if(!hybrid)return flatHouse(i,...args); detail(solids,buffers[i],images[i],id++,...args)}
 if(pilot){
  house(8,39,42,.003,.329,.704,12.74,.19)
  house(8,42,45,.336,.666,.713,12.74,.42)
  house(8,53.85,56.15,.676,.997,.706,12.74,.24)
  house(7,44.4,50,.706,.998,.753,12.74,.23)
  house(7,50,58,.327,.697,.758,13.06,.25)
  house(7,58,62,.004,.317,.754,13.06,.19)
  house(6,45,47.8,.003,.326,.724,12.74,.14)
  house(6,47.8,50.75,.336,.664,.707,12.74,.24)
  house(6,50.75,53.85,.673,.997,.719,12.74,.28)
 }
 for(const row of [east,west]){
  const right=row===west
  let a=0
  for(const [b,t,upper,h] of row){
   if(t<0||pilot&&(right?a>=44.4&&b<=62:a>=39&&b<=56.15)){a=b;continue}
   const x=front(a,right)-center(a)+(right?.015:a>=179?4.5:a>=170?1.325:-.015)
   const z=t===2?4.43:t===5?5.55:t===6?4.92:t===31?5:t===32?2.5:3.94
   function panel(i,id,l,r,lo,hi,X){
    quad(i,id,[[X,l,lo],[X,r,lo],[X,r,hi],[X,l,hi]],right)
   }
   panel(1+(t>>4),t%16,a,b,.15,z,x)
   if(h){
    const count=Math.max(1,Math.round((h-z)/3.1))
    for(let k=0;k<count;k++){
     const X=right?-8.025:a<35?8.135:8.025
     panel(5,upper,a,b,z+k*(h-z)/count,z+(k+1)*(h-z)/count,X)
    }
   }
   a=b
  }
 }
 function strip(a,b,x,y,z,tile,size){
  const count=Math.ceil((b-a)/size)
  for(let i=0;i<count;i++){
   const s=a+(b-a)*i/count,e=a+(b-a)*(i+1)/count
   const t=tile??(i%5===2?1:0)
   quad(0,t,[[x,s,z],[y,s,z],[y,e,z],[x,e,z]],i%2===1,t<2?-2:-3)
  }
 }
 for(const [a,b] of [[-3,35],[35,60],[60,216.25]]){
  strip(a,b,-4,0,.071,null,5.2)
  strip(a,b,0,4,.071,null,6.3)
 }
 strip(-5.25,0,4,5.5,.018,0,4)
 if(pilot&&hybrid)buffers.push(solids)
 return buffers.map((a,i)=>({a:new Float32Array(a),img:images[i]||null}))
}


// One local coordinate frame per frontage. u follows the photo left to right,
// d runs out onto the pavement, z is measured from the road datum.
function detail(out,buf,img,id,a,b,left,right,sign,h,depth){
 const dir=id>=3&&id<=5?-1:1,w=b-a
 const station=u=>dir===1?a+u:b-u
 function P(u,d,z){
  const s=station(u)
  return [center(s)+dir*(7.94-d),-5.25-s,z]
 }
 const {sin,cos,PI}=Math
 let seed=id+4708
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const wall=[0xb4aa88,0x918777,0xbfa278,0xdaceb8,0xd0a476,0x827c72,0xbb8844,0x9cac91,0xddd3bf][id]
 const iron=[0x4a6154,0x453a32,0x715b46,0x363330,0x777972,0x2c3335,0x4c3c31,0xc6c0ae,0x756653][id]
 function face(A,B,C,D,col,k=1){
  const rgb=[col>>16,col>>8&255,col&255].map(x=>x*k/255)
  for(const V of [A,B,C,A,C,D])out.push(...P(...V),...rgb)
 }
 function box(x,y,z,X,Y,Z,c){
  const A=[x,y,z],B=[X,y,z],C=[X,Y,z],D=[x,Y,z],E=[x,y,Z],F=[X,y,Z],G=[X,Y,Z],H=[x,Y,Z]
  face(D,C,G,H,c);face(A,B,F,E,c,.61);face(A,D,H,E,c,.78);face(B,C,G,F,c,.67)
  face(E,F,G,H,c,1.06);face(A,B,C,D,c,.48)
 }
 function photo(x,X,z,Z,v,V,d,D=d){
  const point=(u,y,t,r)=>[...P(u,y,t),left+(right-left)*u/w,r,-1]
  const A=point(x,d,z,v),B=point(X,d,z,v),C=point(X,D,Z,V),E=point(x,D,Z,V)
  buf.push(...A,...B,...C,...A,...C,...E)
 }
 function plant(x,d,z,r){
  const c=rand()>.5?0x9e5237:0x756b58
  box(x-r*.75,d-r*.75,z,x+r*.75,d+r*.75,z+r*1.48,c)
  box(x-r,d-r,z+r*1.32,x+r,d+r,z+r*1.67,c)
  for(let i=0;i<52;i++){
   const t=i*2.4,l=r*(.6+rand()*1.45),X=x+l*cos(t),D=d+l*sin(t),Z=z+r*(1.75+rand()*2.23)
   face([x,d,z+r*1.55],[X-r*.21,D,Z],[X,D,Z+r*.48],[X+r*.21,D,Z],i%3?0x547332:0x809746,.6+rand()*.55)
  }
 }
 const aw=[0,1.38,1.06,1.77,0,1.52,0,1.34,0][id]
 const recess=[.4,.18,.75,1.52,.64,1.2,.34,1.46,.92][id]
 const trim=[0x775329,0x4b6176,0x66322b,0x344436,0x243c7c,0x947039,0x254941,0xaca087,0xad2720][id]
 const top=sign-.103,base=.25+rand()*.11
 const ctx=img.getContext("2d"),W=img.width
 function shade(v,length,alpha){
  const y=v*W,g=ctx.createLinearGradient(0,y,0,y+length*W)
  g.addColorStop(0,"rgba(23,19,24,"+alpha+")");g.addColorStop(1,"rgba(25,23,29,0)")
  ctx.fillStyle=g;ctx.fillRect(left*W,y,(right-left)*W,length*W)
 }
 // Deep shop reveals, darker top corners and a threshold that meets the paving.
 box(0,-recess-.04,.16,w,.22,base,0x847b70)
 box(.04,.21,.18,w-.04,.42,base-.05,id%2?0x897469:0x999586)
 for(const x of [0,w-.136]){
  box(x,-recess-.08,base,x+.136,.055,2.81,wall)
  box(x-.002,-.02,base,x+.139,.066,.64,0x635f55)
 }
 box(.1,-recess,2.74,w-.1,depth,2.82,0x575248)
 const fold=[0,.783,.756,.824,0,.819,0,.78,0][id]
 photo(.12,w-.12,base,2.76,.996,fold||sign,-recess)
 if(recess>.5){
  for(const x of [.155,w-.2])box(x,-.26,base,x+.042,-.2,2.75,0x414545)
  box(.33,-recess*.78,2.69,w-.35,-recess*.74,2.73,0xfff7d8)
 }
 box(0,-.11,2.8,w,depth-.009,4.18,trim)
 photo(0,w,2.8,4.18,sign,top,depth)
 if(aw){
  const lip=2.43+rand()*.12
  photo(.01,w-.01,lip,2.79,fold-.012,sign+.002,aw,.06)
  photo(.01,w-.01,lip-.15,lip,fold,fold-.012,aw)
  for(const x of [.07,w-.1]){
   face([x,0,1.97],[x,aw,lip],[x,aw,lip+.042],[x,0,2.02],0x494741)
   box(x,.03,2.09,x+.026,.072,2.79,iron)
  }
  box(.01,aw-.046,lip-.04,w-.01,aw-.012,lip,iron)
 }
 // Preserve actual floor lines of each photograph, including the double pharmacy sign.
 const mid=[.383,.385,.334,.31,.315,.328,.302,.307,.302][id]
 const lower=id===4?.569:top
 shade(.004,.077,.42);shade(mid,.093,.53);shade(fold||sign,.14,.62)
 shade(top,.035,.32)
 if(id===4)photo(0,w,4.18,5.46,top,lower,.055)
 const start=id===4?5.46:4.18
 const split=start+(h-start)*(lower-mid)/lower
 for(let k=0;k<2;k++){
  const z=k?split:start,Z=k?h:split,v=k?mid:lower,V=k?.003:mid
  const open=[k,k,1,1,1,1,0,k,1][id]
  const l=id===4?w*.345:open?.15:.28,r=id===4?w*.66:w-l
  const d=open?[.89,.78,.68,1.04,.38,.88,0,.84,.69][id]:.125
  const back=open?(id===4?-.67:-.16):-.12
  photo(0,l,z,Z,v,V,.036);photo(r,w,z,Z,v,V,.036)
  photo(l,r,z,Z,v,V,back)
  for(const x of [l,r])face([x,back,z],[x,.037,z],[x,.037,Z],[x,back,Z],wall,.65)
  box(l,back-.02,Z-.09,r,.06,Z,wall)
  box(l-.065,back-.03,z,r+.065,d,z+.145,wall)
  box(l-.075,d-.04,z+.12,r+.075,d+.023,z+.18,0xbfb8a7)
  if(!open)continue
  const cage=id<3||id===8&&!k,H=cage?Z:z+1.22
  const spacing=cage?.19:id===7?.29:.23
  for(let j=0,n=Math.ceil((r-l)/spacing);j<=n;j++){
   const x=l+(r-l)*j/n,t=j===0||j===n?.044:.021
   box(x-t/2,d-.035,z+.16,x+t/2,d,H,iron)
  }
  for(const y of [z+.28,z+1.15,H-.04]){
   box(l,d-.062,y,r,d+.012,y+.046,iron)
   for(const x of [l,r])box(x-.02,.028,y,x+.02,d,y+.045,iron)
  }
  if(cage)box(l-.04,.03,Z-.12,r+.04,d+.05,Z,iron)
  plant(l+.39,d-.24,z+.18,.157)
  if(id!==4)plant(r-.48,d-.25,z+.18,.21)
 }
 if(id===0||id===5||id===7){
  const x=w-.92,z=split+1.52
  box(x,.04,z,x+.76,.43,z+.54,0xc7c4b6)
  for(let i=0;i<13;i++)box(x+.04,.431,z+.05+i*.035,x+.57,.446,z+.066+i*.035,0x65655e)
  for(const u of [x+.08,x+.62])box(u,.02,z-.06,u+.034,.44,z,iron)
 }
 box(-.015,-.27,h-.02,w+.015,.22,h+.16,wall)
 for(const x of [0,w])face([x,-1.72,2.76],[x,.034,2.76],[x,.034,h],[x,-1.72,h],wall,.71)
 if(id===4||id===3||id===6){
  const x=w-.38,c=id===4?0x217541:trim
  box(x,.02,2.54,x+.055,1.04,2.61,iron)
  box(x-.08,.31,1.93,x+.105,.97,2.54,c)
  if(id===4)for(const y of [x-.09,x+.11]){
   box(y,.57,2.01,y+.008,.71,2.46,0xfffbe9)
   box(y,.41,2.17,y+.009,.87,2.31,0xfffbe9)
  }
 }
 if([0,3,4,6,7,8].includes(id))plant(.35,.69,.187,.236)
 if([3,5,7].includes(id)){
  const x=w*.6
  for(const [u,d,t,c] of [[x,.69,.72,0x845637],[x-.69,.87,.41,0x275786],[x+.16,1.24,.41,0xb03425]]){
   const r=t>.6?.36:.17
   box(u-r,d-r,t+.135,u+r,d+r,t+.19,c)
   for(const m of [-1,1])for(const n of [-1,1]){
    const X=u+m*(r-.04),Y=d+n*(r-.04)
    box(X-.019,Y-.019,.185,X+.019,Y+.019,t+.15,c)
   }
  }
  box(x-.09,.63,.92,x+.015,.76,1.11,0xb62e20)
  box(x+.08,.63,.92,x+.195,.76,1.05,0xe3dcc1)
 }
 if(id===8||id===2){
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){
   const x=w-.94+i*.38
   box(x,.48,.19+j*.28,x+.36,.87,.456+j*.28,[0x356494,0xc49439,0xa03f2d][j])
   box(x+.03,.872,.31+j*.28,x+.325,.88,.36+j*.28,0xe6dcb1)
  }
 }
 // Grates and irregular repairs along the gutter.
 if(id===1||id===5){
  const x=id===1?2.93:1.07
  for(let j=0;j<14;j++){
   const t=j*2.4,r=.29+rand()*.35,X=x+r*cos(t),D=2.94+r*sin(t)
   face([X,D,.188],[X+.04,D,.19],[X+.07,D+.02,.265+rand()*.27],[X+.01,D+.045,.21],0x566637)
  }
 }
 const u=w*.42
 if(id%3===0){
 box(u,3.03,.185,u+.64,3.49,.192,0x514e45)
 for(let j=0;j<10;j++)box(u+.04+j*.058,3.08,.192,u+.065+j*.058,3.44,.196,0x282a28)
 }
 for(let j=0;j<3;j++){
  let X=rand()*w,Y=3.99+rand()*.5
  for(let n=0;n<6;n++){
   const x=X+.04+rand()*.12,y=Y+rand()*.17-.085
   face([X,Y,.077],[x,y,.077],[x,y+.013,.077],[X,Y+.013,.077],0x514f49)
   X=x;Y=y
  }
 }
 // Parked step-throughs. Local bicycle plane is rotated towards the kerb.
 function scooter(u,d,angle,c){
  function pt(x,y,z){return [u+x*cos(angle)-y*sin(angle),d+x*sin(angle)+y*cos(angle),z+.19]}
  function profile(poly,t,col){
   for(let j=0;j<poly.length;j++){
    const A=poly[j],B=poly[(j+1)%poly.length],q=(v,k)=>pt(v[0],t*k,v[1])
    face(q(A,-1),q(B,-1),q(B,1),q(A,1),col,.82+.21*(A[0]>B[0]))
    if(j>0&&j<poly.length-1)for(const s of [-1,1])face(q(poly[0],s),q(A,s),q(B,s),q(B,s),col)
   }
  }
  for(const x of [-.6,.6]){
   for(const [r,t,col] of [[.25,.065,0x232326],[.166,.069,0xa3a19b],[.125,.072,0x454548],[.054,.082,0xbfbab0]])
    profile(Array.from({length:14},(_,j)=>[x+r*cos(j*PI/7),.25+r*sin(j*PI/7)]),t,col)
  }
  profile([[-.78,.24],[-.73,.37],[.34,.3],[.37,.22]],.104,0x343336)
  profile([[-.89,.65],[-.55,.34],[-.14,.26],[.035,.64]],.184,c)
  profile([[-.81,.69],[-.8,.61],[.03,.6],[.048,.69],[-.31,.75]],.188,0x29272a)
  profile([[.23,.25],[.39,.24],[.63,.82],[.39,.9]],.135,c)
  profile([[.36,.41],[.51,.55],[.69,.55],[.83,.45],[.58,.5]],.092,c)
  profile([[.566,.25],[.63,.25],[.5,.81],[.46,.82]],.044,0x999793)
  profile([[.29,.88],[.54,.79],[.57,.97],[.32,1.01]],.21,c)
  profile([[.55,.86],[.58,.89],[.59,.96],[.556,.965]],.126,0xf1e3b8)
  profile([[-.91,.68],[-.83,.59],[-.75,.66]],.19,0xb12b22)
  for(const m of [-1,1]){
   const y=m*.285
   face(pt(.42,y,.92),pt(.45,y,.92),pt(.38,y,1.22),pt(.361,y,1.22),0x252629)
   face(pt(.4,0,.91),pt(.4,y*1.2,.91),pt(.4,y*1.2,.96),pt(.4,0,.96),0x333334)
   face(pt(.37,y-.077,1.17),pt(.37,y+.077,1.17),pt(.37,y+.067,1.26),pt(.37,y-.066,1.26),0x545d65)
  }
 }
 if([0,2,3,4,6,8].includes(id))scooter(w*.48,2.04,id%2?.91:1.23,[0xa73426,0,0x344159,0xdbcdb8,0x34415e,0,0x683537,0,0x304142][id])
 if(id===4)scooter(w*.69,2.12,1.14,0xa73e31)
}
// Project morning shadows from street furniture and canopies onto the baked tree light.
// Build once when the hybrid layer is first selected, never per frame.
export function shadePilot(base,parts){
 function canvas(){
  const c=document.createElement('canvas')
  c.width=768;c.height=2048
  return c.getContext('2d')
 }
 const ctx=canvas(),mask=canvas()
 ctx.drawImage(base.canvas,0,0)
 mask.setTransform(32,0,0,32,640,3008)
 mask.fillStyle='#080e19'
 for(const {a} of parts.slice(6)){
  for(let i=0;i<a.length;i+=18){
   const z=(a[i+2]+a[i+8]+a[i+14])/3
   if(z<.21||z>4.38)continue
   mask.beginPath()
   for(let j=i;j<i+18;j+=6){
    const h=Math.max(0,a[j+2]-.185)
    mask.lineTo(a[j]+.7*h,a[j+1]+1.23*h)
   }
   mask.fill()
   if(z<.55){
    mask.beginPath()
    for(let j=i;j<i+18;j+=6)mask.lineTo(a[j],a[j+1])
    mask.lineWidth=.13;mask.stroke();mask.fill()
   }
  }
 }
 ctx.globalAlpha=.59;ctx.filter='blur(1.8px)';ctx.drawImage(mask.canvas,0,0)
 return ctx
}
