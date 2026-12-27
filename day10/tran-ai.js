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
export async function surfaces(){
 const [images,pilot]=await Promise.all([
  Promise.all([0,1,2,3,4,5].map(sheet)),
  Promise.all([6,7,8].map(sheet)).catch(e=>{console.warn('Trần Cung 47 m',e);return null})
 ])
 if(pilot)images.push(...pilot)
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
 function house(i,a,b,left,right,sign,h,depth){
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
 return buffers.map((a,i)=>({a:new Float32Array(a),img:images[i]}))
}
