import {grove} from './canopy.js?v=sun47'
import {fitStreet,section as buildTranCungSection,center} from './tran-section.js?v=484a'
import {street,openMouth} from './junction.js?v=full1'
import {route,start as approachStart,end as finish,stops as allStops,city,boulevard,remainder,loop,setPath} from './itinerary.js?v=lane1'
const alleyStops=allStops.filter(([,m])=>m>=0&&m<loop).concat([['Cửa ngõ 82 · kết thúc',loop]])
const lakeStops=[['Trần Cung · đầu ngõ 82',loop],...allStops.filter(([,m])=>m>loop)]
let start=0,end=loop,stops=alleyStops
let direction=1,streetMeshes=[],colliders=[],turn=0
const $=id=>document.getElementById(id),{sin,cos,PI,abs,min,max,atan2,floor,hypot}=Math,clamp=(n,a,b)=>max(a,min(b,n)),view=$('view'),forceCpu=new URLSearchParams(location.search).has('cpu'),g=forceCpu?null:view.getContext('webgl2',{antialias:true,alpha:true}),msg=$('msg'),stop=$('stop'),seek=$('seek'),play=$('play')
// One viewer, independent facade choices for the two detailed walks.
const shopStart=loop-approachStart-30,shopEnd=allStops.find(([n])=>n==='Nguyễn Phong Sắc')[1]
const shopStops=[['Cửa ngõ 82',0],['Dãy tạp hóa',4],['Phòng khám mắt',20],['Tiệm bánh',28],
 ['Nắng dưới tán cây',47,0],['Dãy nhà bên phải',53,1],['Góc cà phê',65],['Qua ngã ba',77],['Dãy hàng ăn',84],
 ['Số 36',92],['Hàng quán bên phải',114,1],['Photo và phở bò',116],['Hàng rào',145],
 ['Dãy phố đối diện',158,1],['Hàng cây',168],['Trạm xăng',192],
 ['Hoàng Quốc Việt · Nguyễn Phong Sắc',shopEnd-shopStart,0]].map(([name,m,side=-1])=>[name,shopStart+m,side])
const legacy=[],modes={alley:'art',shops:'art'}
const layers={},pending=new Set(),failed=new Set()
let tour='alley'
const layerKey=()=>tour==='alley'?'alley':modes.shops
function updateArt(){
 $('facades').hidden=!active||tour==='lake'
 for(const id of ['art','model']){
  const key=tour==='alley'?'alley':id
  const label=id==='art'?'Dán ảnh AI':'Dựng 3D'
  const needsLayer=tour==='shops'||id==='art'
  $(id).textContent=needsLayer&&pending.has(key)?'Đang tải…':needsLayer&&failed.has(key)?'Thử lại · '+label:label
  $(id).setAttribute('aria-pressed',String(modes[tour]===id))
 }
}
async function showArt(mode){
 if(tour==='lake')return
 modes[tour]=mode;dirty=true;updateArt()
 const key=layerKey()
 if(!loaded||(tour==='alley'&&mode==='model')||layers[key]||pending.has(key))return
 pending.add(key);failed.delete(key);updateArt()
 try{
  if(key==='alley'){
   const surfaces=await (await import('./alley-ai.js?v=1')).skins()
   layers.alley=surfaces.map(streetMesh)
  }else if(key==='art'){
   const {surfaces,shadePilot}=await import('./tran-ai.js?v=depth47')
   const parts=await surfaces(true)
   const hybrid=parts.at(-1).img===null
   const meshes=parts.map(o=>o.img?streetMesh(o):chunked(o.a))
   if(hybrid){
    pilot.light=makeLight(shadePilot(pilot.base,parts))
    pilot.col=collider(parts.at(-1).a)
   }
   layers.art=meshes
  }else{
   const [a,light]=await Promise.all([unpack(['shopGeo0.bin'],250),loadBake('shop')])
   applyBake(a,light,true)
   layers.model=streetMesh({a:fitStreet(a,true),img:light.img})
  }
 }catch(e){
  console.warn(e);failed.add(key)
  if(key==='alley')modes.alley='model'
  else if(modes.shops===key&&layers[key==='art'?'model':'art'])modes.shops=key==='art'?'model':'art'
 }finally{pending.delete(key);dirty=true;updateArt()}
}
$('art').onclick=()=>showArt('art')
$('model').onclick=()=>showArt('model')
let data=[]
function box(x,y,z,w,l,h,k,a=0,b=0){
 let c=cos(a),s=sin(a),p=[]
 for(let i=0;i<8;i++){
 let r=(i&1?.5:-.5)*w,t=(i&2?.5:-.5)*l,u=i&4?h:0,v=t*cos(b)-u*sin(b)
 p.push([x+r*c+v*s,y-r*s+v*c,z+t*sin(b)+u*cos(b)])
 }
 let f=0
 for(let [A,B,C,D] of [[0,1,3,2],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5],[4,5,7,6]]){
 let q=[.55,.84,.74,.67,.95,1.08][f++]/255
 for(let j of [A,B,C,A,C,D])data.push(...p[j],(k>>16)*q,((k>>8)&255)*q,(k&255)*q)
 }
}
function person(x,y,a,t,m){
 const station=-5.25-y,offset=abs(x-center(station))-4
 const lift=station>=0&&station<205&&offset>0&&offset<4.15&&x<2.4&&
   (d<0||d>loop)?.12*clamp(offset/.42,0,1):0
 let h=.85+lift+abs(sin(t))*.043*m,skin=0xd59666,pants=0x263449,shirt=0xf8e5bf
 function add(r,v,z,w,l,H,k,b=0){box(x+cos(a)*r+sin(a)*v,y-sin(a)*r+cos(a)*v,z,w,l,H,k,a,b)}
 if(!g)add(0,0,.069+lift,.51,.32,.008,0x45474b)
 add(0,0,h-.1,.36,.23,.18,pants)
 add(0,0,h,.4,.26,.56,shirt)
 add(0,0,h+.51,.16,.17,.14,skin)
 add(0,0,h+.62,.29,.29,.29,skin)
 add(0,-.05,h+.7,.308,.24,.24,0x292127)
 add(0,0,h+.86,.33,.34,.12,0xd64d30)
 add(0,.18,h+.855,.34,.18,.034,0x9c3625)
 add(0,-.195,h+.04,.33,.18,.43,0x155465)
 add(0,-.289,h+.075,.27,.055,.18,0x267784)
 add(0,-.32,h+.206,.26,.01,.024,0xffbd5b)
 for(let i of [-1,1]){
 let u=sin(t)*i*m,b=u*.55,j=b-.62*max(0,i*cos(t))*m
 add(i*.07,.149,h+.75,.034,.012,.04,0x382927)
 add(i*.14,0,h+.03,.05,.29,.54,0x163e4a)
 add(i*.099,0,h,.16,.189,-.394,pants,b)
 let z=h-.386*cos(b),y=.386*sin(b)
 add(i*.099,y,z,.146,.164,-.376,0x334660,j)
 add(i*.099,y+.376*sin(j)+.045,z-.376*cos(j)-.067,.159,.29,.12,0xf9f3df)
 add(i*.255,0,h+.519,.128,.18,-.26,shirt,-b)
 add(i*.255,-.21*sin(b),h+.52-.21*cos(b),.10,.125,-.415,skin,-b+.19)
 }
}
import {prepare,software} from './lit-cpu.js?v=sun47'
const cpu=g?null:software(view)
function buffer(a,buf=g?.createBuffer()){
 if(!g)return prepare(a)
 g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,a,g.STATIC_DRAW);return {buf,n:a.length/6}
}
function chunked(a){
 if(!g)return prepare(a)
 const map=new Map()
 for(let i=0;i<a.length;i+=18){
 let cx=floor((a[i]+a[i+6]+a[i+12])/36),cy=floor((a[i+1]+a[i+7]+a[i+13])/36)
 let k=cx+4096*cy,c=map.get(k)
 if(!c){c={x:cx*12+6,y:cy*12+6,r:6,ids:[]};map.set(k,c)}
 for(let j=i;j<i+18;j+=6)c.r=max(c.r,hypot(a[j]-c.x,a[j+1]-c.y))
 c.ids.push(i)
 }
 let sorted=new Float32Array(a.length),chunks=[],off=0
 for(let c of map.values()){
 let start=off/6
 for(let i of c.ids){sorted.set(a.subarray(i,i+18),off);off+=18}
 chunks.push({off:start,n:c.ids.length*3,x:c.x,y:c.y,r:c.r})
 }
 let buf=g.createBuffer()
 g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,sorted,g.STATIC_DRAW)
 return {buf,n:a.length/6,chunks}
}
function collider(a){
 const cells=new Map()
 for(let i=0;i<a.length;i+=18){
 let z0=a[i+2],z1=a[i+8],z2=a[i+14]
 if(max(z0,z1,z2)<.4||min(z0,z1,z2)>4)continue
 let x0=a[i],x1=a[i+6],x2=a[i+12],y0=a[i+1],y1=a[i+7],y2=a[i+13]
 let lx=min(x0,x1,x2),hx=max(x0,x1,x2),ly=min(y0,y1,y2),hy=max(y0,y1,y2)
 if(hx-lx>24||hy-ly>24)continue
 for(let cx=floor(lx/4),ex=floor(hx/4);cx<=ex;cx++)for(let cy=floor(ly/4),ey=floor(hy/4);cy<=ey;cy++){
 let k=cx+4096*cy,list=cells.get(k);if(!list){list=[];cells.set(k,list)}list.push(i)
 }
 }
 return {a,cells}
}
function camClip(col,ox,oy,oz,ex,ey,ez){
 let dx=ex-ox,dy=ey-oy,dz=ez-oz,best=1,{a,cells}=col
 for(let cx=floor(min(ox,ex)/4),mx=floor(max(ox,ex)/4);cx<=mx;cx++)for(let cy=floor(min(oy,ey)/4),my=floor(max(oy,ey)/4);cy<=my;cy++){
 let list=cells.get(cx+4096*cy);if(!list)continue
 for(let k=0;k<list.length;k++){
 let i=list[k],ax=a[i],ay=a[i+1],az=a[i+2]
 let e1x=a[i+6]-ax,e1y=a[i+7]-ay,e1z=a[i+8]-az,e2x=a[i+12]-ax,e2y=a[i+13]-ay,e2z=a[i+14]-az
 let px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,det=e1x*px+e1y*py+e1z*pz
 if(abs(det)<1e-6)continue
 let inv=1/det,tx=ox-ax,ty=oy-ay,tz=oz-az,u=(tx*px+ty*py+tz*pz)*inv
 if(u<0||u>1)continue
 let qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(dx*qx+dy*qy+dz*qz)*inv
 if(v<0||u+v>1)continue
 let t=(e2x*qx+e2y*qy+e2z*qz)*inv
 if(t>.05&&t<best)best=t
 }
 }
 if(best<1){let s=max(.22,best-.35/max(.5,hypot(dx,dy,dz)));return [ox+dx*s,oy+dy*s,oz+dz*s]}
 return [ex,ey,ez]
}
function draw(o,ex,ey,s,c,f,aspect,far=145){
 g.bindTexture(g.TEXTURE_2D,o.tex||alleyTex)
 g.bindBuffer(g.ARRAY_BUFFER,o.buf)
 for(let i=0;i<2;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,3,g.FLOAT,false,24,i*12)}
 if(!o.chunks)return g.drawArrays(g.TRIANGLES,0,o.n)
 let half=aspect/f,pad=hypot(1,half),drawn=0
 for(let ch of o.chunks){
 let dx=ch.x-ex,dy=ch.y-ey,fwd=s*dx+c*dy
 if(fwd<-ch.r-1||fwd>far+ch.r)continue
 if(abs(dx*c-dy*s)>max(0,fwd)*half+ch.r*pad+2)continue
 g.drawArrays(g.TRIANGLES,ch.off,ch.n);drawn+=ch.n/3
 }
 window.__cull={drawn,total:o.n/3}
}
async function unpack(parts,scale=400){
 let bufs=await Promise.all(parts.map(async name=>{let r=await fetch(name);if(!r.ok)throw Error('Tải cảnh thất bại');return r.arrayBuffer()}))
 let raw=await new Response(new Blob(bufs).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 let n=raw.byteLength/21,v=new Int16Array(raw,0,n*9),rgb=new Uint8Array(raw,n*18),a=new Float32Array(n*18)
 for(let j=0;j<3;j++)for(let i=0,u=0;i<n*3;i++){
 u+=v[j*n*3+i];a[i*6+j]=u/scale;a[i*6+j+3]=rgb[3*Math.floor(i/3)+j]/255
 }
 return a
}
// Same triangle order as row*.bin. The first byte per triangle holds
// irradiance for details, followed by five int32 values per atlas chart.
const lighting={
 shop:{width:3072,gains:1,tiles:4,faces:143701,charts:3797},
 morn:{width:3072,gains:2,tiles:6,faces:720656,charts:8527},
 bend:{width:2560,gains:1,tiles:5,faces:158130,charts:4231},
 lane:{width:3072,gains:1,tiles:6,faces:312478,charts:8656}
}
async function loadBake(key='morn'){
 const spec=lighting[key]
 const parts=(prefix,count)=>Promise.all(Array.from({length:count},async(_,i)=>{
  const r=await fetch(prefix+i+'.bin')
  if(!r.ok)throw Error(prefix+i)
  return r.arrayBuffer()
 }))
 const [data,tiles]=await Promise.all([parts(key+'Gain',spec.gains),parts(key+'Tile',spec.tiles)])
 const info=await new Response(new Blob(data).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const img=new Image(),src=URL.createObjectURL(new Blob(tiles,{type:'image/webp'}))
 try{img.src=src;await img.decode()}finally{URL.revokeObjectURL(src)}
 if(img.width!==spec.width||img.height!==img.width)throw Error('Atlas')
 return {info,img,spec}
}
let alleyTex
function applyBake(a,{info,img,spec},separate=false){
 const count=a.length/18
 if(count!==spec.faces||info.byteLength!==count+spec.charts*20)throw Error('Geometry version')
 const gain=new Uint8Array(info,0,count),rects=new Int32Array(info.slice(count))
 if(!separate){
 if(g){
  const tex=g.createTexture();alleyTex=tex
  g.bindTexture(g.TEXTURE_2D,tex)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAX_LEVEL,1)
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img)
  g.generateMipmap(g.TEXTURE_2D)
  if(g.getError()!==g.NO_ERROR)throw Error('Texture memory')
 }else{
  const tile=document.createElement('canvas');tile.width=tile.height=3072
  const ctx=tile.getContext('2d');ctx.drawImage(img,0,0)
  cpu.atlas=new Uint32Array(ctx.getImageData(0,0,3072,3072).data.buffer)
  tile.width=tile.height=1
 }
 }
 for(let i=0;i<count;i++){
  let k=gain[i]/16
  for(let j=18*i+3;j<18*i+18;j+=6)for(let l=0;l<3;l++)a[j+l]=min(1,a[j+l]*k)
 }
 // Static surfaces reuse RGB for (u,v,negative tag). Actor uses ordinary RGB.
 for(let i=0;i<rects.length;i+=5){
  let start=rects[i]*18,x=rects[i+1],y=rects[i+2],w=rects[i+3],h=rects[i+4]
  for(let j=0;j<6;j++){
   let k=start+j*6
   a[k+3]=(x+(j===1||j===2||j===4?w-2.5:2.5))/img.width
   a[k+4]=(y+(j===2||j>=4?h-2.5:2.5))/img.width
   a[k+5]=-1
  }
 }
}
function program(){
 let p=g.createProgram()
 for(let [type,src] of [[g.VERTEX_SHADER,`layout(location=0) in vec3 pos;layout(location=1) in vec3 col;
 uniform vec3 eye,F,R,U;out vec3 color;out vec3 world;out float depth;
 void main(){vec3 v=pos-eye;float d=dot(v,F);gl_Position=vec4(dot(v,R),dot(v,U),1.0006*d-.10,d);
 color=col;world=pos;depth=d;}`],[g.FRAGMENT_SHADER,`precision highp float;
 in vec3 color;in vec3 world;in float depth;
 uniform vec3 eye;uniform sampler2D atlas,shadeMap;uniform vec2 walker;
 out vec4 outColor;
 void main(){
  vec3 rgb=color;
  if(color.b<0.){
   vec4 sampleColor=texture(atlas,color.rg);
   if(color.b< -3.5){
    if(sampleColor.a<.3)discard;
    outColor=vec4(sampleColor.rgb,1.);return;
   }
   rgb=sampleColor.rgb;
   vec3 v=fract(world*vec3(137.23,153.47,189.91));
   v+=dot(v,v.yzx+19.19);
   float grain=fract((v.x+v.y)*v.z)-.5;
   rgb+=grain*.038*(1.-smoothstep(3.,12.,depth));
   if(color.b < -1.5){
    // Height and roughness estimates from local albedo. Fade detail in the distance.
    vec2 stepUV=1./vec2(textureSize(atlas,0));
    vec3 luma=vec3(.2126,.7152,.0722);
    float L=dot(rgb,luma);
    vec2 slope=vec2(dot(texture(atlas,color.rg+vec2(stepUV.x,0.)).rgb,luma),
                    dot(texture(atlas,color.rg+vec2(0.,stepUV.y)).rgb,luma))-L;
    vec3 N=normalize(vec3(-slope*1.35,1.));
    vec3 sun=normalize(vec3(.52,.33,.83));
    float rough=clamp(.84-.24*L,.54,.91);
    float relief=dot(N,sun)-sun.z;
    float spec=pow(max(0.,dot(N,normalize(sun+normalize(eye-world)))),14.)*(1.-rough);
    float edge=abs(world.x+8.-2.15*clamp((-world.y-40.25)/25.,0.,1.));
    float shade=smoothstep(3.8,7.3,edge);
    float leaves=sin(world.y*1.38+world.x)*sin(world.x*1.8-world.y*.9)+
      .46*sin(world.y*6.3+world.x*4.)*sin(world.x*5.9-world.y*4.2);
    rgb*=1.06-.21*shade-.14*smoothstep(.18,.72,leaves)*smoothstep(1.,5.,edge);
    rgb+=(rgb*relief+.17*spec)*(1.-smoothstep(4.,20.,depth));
   }
   if(world.z<.03||color.b < -1.5){
    vec2 uv=(world.xy-walker)/vec2(.34,.235);
    rgb*=1.-.55*exp(-dot(uv,uv));
    uv=(world.xy-(walker+vec2(.46,-.14)))/vec2(.63,.32);
    rgb*=1.-.23*exp(-dot(uv,uv));
   }
  }
  if(world.y< -32.&&world.y> -92.&&world.x> -18.&&world.x<3.){
   float t=smoothstep(32.,44.,-world.y)*(1.-smoothstep(80.,92.,-world.y));
   float light=texture(shadeMap,(world.xy+vec2(20.,94.))/vec2(24.,64.)).r;
   float ambient=mix(.82,1.,smoothstep(0.,6.,world.z));
   vec3 tint=mix(vec3(.56,.61,.69),vec3(1.19,1.17,1.13),light);
   if(world.z>.22)tint=mix(tint,vec3(ambient),smoothstep(.22,2.,world.z));
   rgb*=mix(vec3(1.),tint,t);
  }
  outColor=vec4(rgb,1.);
 }`]]){
 let sh=g.createShader(type);g.shaderSource(sh,'#version 300 es\n'+src);g.compileShader(sh);if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));g.attachShader(p,sh)
 }
 g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));g.useProgram(p);g.enable(g.DEPTH_TEST)
 return Object.fromEntries(['eye','F','R','U','walker'].map(n=>[n,g.getUniformLocation(p,n)]))
}
const leftRow={
names:['84 Trần Cung','Phong thủy · Số 1','Hair Studio · Số 3','Cửa sắt bốn cánh','Giặt là Hạnh Phúc','Trụ gạch · Số 9','Cổng vòm','Cổng nan ngang · Số 15','Hai lối vào trước ngách','Nhà vàng bên kia ngách','Từ nhà 84 đi vào','Dưới những ban công','Từ ngách nhìn trở ra'],
centers:[6.13,12.72,16.42,19.77,23.02,26.52,30.07,34.07,39.22,48.91],
edges:[0,10.82,14.62,18.22,21.32,24.72,28.32,31.82,36.32,43.72],
widths:[5.58,4.84,4.68,4.24,4.54,4.88,4.85,5.46,6.95,9.51],
}
const rightRow={
 names:['Bảng tin đầu ngõ','Cổng sắt xanh','Tôn xanh · Số 4','Cửa hàng gia vị','Mái bạt xanh','Sân cây · Tường hoa gió','Cửa xếp · Số 12','Ô kính mờ','Quán nước cạnh ngách','Cổng cong · Số 14','Từ bảng tin đi vào','Từ ngách nhìn ra'],
 centers:[6.87,13,16.62,20.17,23.15,27.1,32.12,36.32,40.45,48.1],
 edges:[0,11,15,18.25,22.1,24.2,30,34.23,38.41,45.8],
 widths:[8.53,5.1,4.53,4.98,4.22,6.78,5.24,5.19,5.5,6.7]
}
let right,names,centers,edges,widths
let index=0,loaded=false,loading=false,active=false,auto=false,held=0,d=4,phase=0,face=1,orbit=0,pitch=.14,inspect=false,dirty=true,mesh,col,actor,loc,last=0
let nums=i=>String(i+1).padStart(2,'0'),url=i=>'Can'+nums(i+(right?13:0))+'.webp'
function show(i){
 index=(i+names.length)%names.length
 $('photo').src=$('large').href=url(index);$('photo').alt=$('name').textContent=names[index]
 $('count').textContent=nums(index)+' / '+names.length
 let t=$('strip').children[index]
 for(let b of $('strip').children)b.classList.toggle('on',b===t)
 t.scrollIntoView({block:'nearest',inline:'nearest'})
}
function selectRow(value,first=false){
 const pos=first?0:active?d:index<10?centers[index]:along()[index-10]
 right=value
 ;({names,centers,edges,widths}=right?rightRow:leftRow)
 $('left').setAttribute('aria-pressed',String(!right))
 $('right').setAttribute('aria-pressed',String(right))
 $('strip').replaceChildren()
 stop.replaceChildren()
 stops.forEach(([label],j)=>stop.add(new Option(label,'s'+j)))
 names.forEach((name,i)=>{
 let b=document.createElement('button');b.setAttribute('aria-label',name);b.innerHTML='<img alt="" src="'+url(i)+'"><span>'+nums(i)+'</span>';b.onclick=()=>show(i);$('strip').append(b)
 if(start===0&&i<10)stop.add(new Option(nums(i)+' · '+name,i))
})
 if(!start){
  stop.add(new Option(right?'Xem bên trái':'Xem bên phải','side'))
  stop.add(new Option('Ảnh Blender','album'))
 }
 stop.add(new Option('Menu khác','menu'))
 if(active){leaveFree();move(0);camera(true)}
 else show(edges.findLastIndex(x=>x<=pos))
}
function along(){return right?[3.65,43.3]:[6.25,22.52,42.84]}
$('left').onclick=()=>selectRow(false)
$('right').onclick=()=>selectRow(true)
$('photo').onclick=()=>$('large').click()
$('prev').onclick=()=>show(index-1);$('next').onclick=()=>show(index+1)
let sx=0
$('photo').ontouchstart=e=>{sx=e.touches[0].clientX}
$('photo').ontouchend=e=>{let dx=e.changedTouches[0].clientX-sx;if(abs(dx)>50){e.preventDefault();show(index-Math.sign(dx))}}
function toggle(v){auto=v;play.textContent=v?'Ⅱ Dừng':'▶ Tự đi'}
function resize(){
 let k=g?min(1.65,devicePixelRatio):min(1,900/max(innerWidth,innerHeight))
 view.width=Math.round(innerWidth*k);view.height=Math.round(innerHeight*k);g?.viewport(0,0,view.width,view.height);dirty=true
}
function camera(side){turn=0;inspect=side;orbit=0;pitch=side?-.16:.14;dirty=true;$('home').textContent=side?'Theo người':'Nhìn nhà'}
function setMode(v){
 $('routes').hidden=!v
 $('menu').hidden=$('photos').hidden=v
 active=v;held=0;toggle(false);updateArt()
 for(let id of ['controls','pad','view'])$(id).hidden=!v
 for(let id of ['album','caption'])$(id).hidden=v
 $('gallery').setAttribute('aria-pressed',String(!v));$('walk').setAttribute('aria-pressed',String(v))
 msg.hidden=!v||loaded;dirty=true
}
function current(){return max(0,edges.findLastIndex(x=>x<=d))}
let free=null,steer=0,speed=1
const rate=$('speed')
rate.onclick=()=>{speed=speed===1?3:speed===3?8:1;rate.textContent=speed+'×'}
function leaveFree(){
 if(free)setDirection(cos(free.a-route(d)[2])<0?-1:1)
 free=null;steer=0;$('free').setAttribute('aria-pressed','false');$('free').textContent='Tự do'
}
function roam(){
 if(!loaded||free)return
 const [x,y,a]=route(d)
 free={x,y,a:a+(direction<0?PI:0)+orbit}
 camera(false);toggle(false)
 $('free').setAttribute('aria-pressed','true');$('free').textContent='Về tuyến'
}
$('free').onclick=()=>{if(free){leaveFree();move(0);camera(false)}else roam()}
// Stay near the walkable route. Test the next step against solid walls.
function stepFree(ds){
 const {x,y,a}=free,dx=sin(a)*ds,dy=cos(a)*ds
 let best=Infinity,next=d
 for(let j=-12;j<=12;j++){
  const u=clamp(d+j*.15,start,end),[vx,vy]=route(u),dist=hypot(x+dx-vx,y+dy-vy)
  if(dist<best){best=dist;next=u}
 }
 if(best>(d<loop&&d>0?3.5:9))return
 for(const col of obstacles()){
  const [u,v]=camClip(col,x,y,1,x+dx+sin(a)*.23,y+dy+cos(a)*.23,1)
  if(hypot(u-x,v-y)<ds+.22)return
 }
 free.x+=dx;free.y+=dy;d=next
}

const pilot={}
function usePilot(){return tour==='shops'&&modes.shops==='art'&&layers.art&&pilot.col}
function obstacles(){return [...colliders,usePilot()?pilot.col:pilot.oldCol].filter(Boolean)}
function makeLight(ctx){
 if(cpu)return ctx.getImageData(0,0,768,2048).data
 const tex=g.createTexture()
 g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,tex)
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,ctx.canvas)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)
 g.uniform1i(g.getUniformLocation(g.getParameter(g.CURRENT_PROGRAM),'shadeMap'),1)
 g.activeTexture(g.TEXTURE0)
 return tex
}
// Separate the old storefronts and block scooters, retaining the pole line,
// street trees, cross street and the original mesh for the other walks.
function splitPilot(a){
 const old=[]
 let n=0
 for(let i=0;i<a.length;i+=18){
  const s=-5.25-(a[i+1]+a[i+7]+a[i+13])/3
  const x=(a[i]+a[i+6]+a[i+12])/3-center(s)
  const z=(a[i+2]+a[i+8]+a[i+14])/3
  if((x>0?s>=39&&s<56.15:s>=44.4&&s<62)&&
      ((Math.abs(x)>7.46&&z>.19)||(Math.abs(x)>4.96&&z>.08&&!(Math.abs(x)<5.36&&Math.abs(s-(x>0?44.93:60.93))<.55)&&z<3.25))){
   old.push(...a.subarray(i,i+18))
  }else{if(i!==n)a.copyWithin(n,i,i+18);n+=18}
 }
 return [a.subarray(0,n),new Float32Array(old)]
}
function streetMesh({a,img}){
 const obj=chunked(a)
 if(g){
  obj.tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,obj.tex)
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)
  g.generateMipmap(g.TEXTURE_2D)
 }else{
  const tile=document.createElement('canvas');tile.width=img.width;tile.height=img.height
  const ctx=tile.getContext('2d');ctx.drawImage(img,0,0)
  obj.texture=new Uint32Array(ctx.getImageData(0,0,img.width,img.height).data.buffer)
  obj.size=img.width;tile.width=tile.height=1
 }
 return obj
}
function corner(){
 data=[]
 // Pavement return and end wall behind the alley's first facade.
 box(-1.25,19,0,2.5,38,.15,0xb2a998)
 box(.13,1.82,0,.22,3.58,3.21,0xe9dfc7)
 box(.99,2.38,3.21,.17,2.22,4.02,0xe8dbbc)
 box(-7,37,0,28,1,10,0xc6c6ba)
 box(44,-10,-.075,3.2,13,.07,0x969593)
 // Continue the existing campus fence on the far side of the junction.
 box(-14.13,9,0,.22,24,.59,0x9b9b89)
 for(let i=0;i<15;i++){
  box(-14.1,-2.7+i*1.64,.55,.26,.24,1.69,0xd1ceba)
  for(let j=1;j<11;j++)box(-14.05,-2.7+i*1.64+j*.149,.53,.045,.044,1.52,0x365546)
 }
 for(const z of [.64,1.79,2])box(-14.06,9,z,.085,24,.06,0x446353)
 return new Float32Array(data)
}
function setDirection(dir){
 direction=dir;face=dir
 $('reverse').textContent=dir===1?'↶ Quay lại':'↷ Quay lại'
 $('reverse').title=dir===1?'Đi ngược tuyến':'Đi xuôi tuyến'
}
function clipAll(x,y,ex,ey,ez){
 for(const c of obstacles())[ex,ey,ez]=camClip(c,x,y,1.38,ex,ey,ez)
 return [ex,ey,ez]
}
async function enter(side,from=null){
 if(from===null&&start!==0)configure('alley')
 if(side&&index<10)d=centers[index]
 else d=index<10?max(2,centers[index]-2):along()[index-10]
 if(from!==null)d=from
 leaveFree();setDirection(1);turn=0;camera(side&&index<10)
 if(side&&index>=10){orbit=(right?[.44,2.6]:[-.44,-.63,-2.56])[index-10];pitch=-.08}
 setMode(true)
 if(loaded||loading)return
 msg.textContent='Đang mở tuyến ngõ 82 – Trần Cung – hồ Nghĩa Tân…';loading=true
 try{
 if(g){loc=program();actor=g.createBuffer()}
 const baking=loadBake().catch(e=>{console.warn(e);return null})
 const extension=Promise.all([unpack(Array.from({length:4},(_,i)=>'bendGeo'+i+'.bin')),loadBake('bend')]).catch(e=>{console.warn(e);return null})
 let [arr,road,old,tc,points]=await Promise.all([unpack(Array.from({length:12},(_,i)=>'row'+i+'.bin')),street(),
  unpack(Array.from({length:8},(_,i)=>'../ngo0'+i),200),unpack(Array.from({length:4},(_,i)=>'../trancung0'+i),200),fetch('../path.json').then(r=>r.json())])
 setPath(points)
 // End the overlapping alley slab just below street level.
 for(let i=635012*18+2;i<635014*18;i+=6)arr[i]-=.003
 const bake=await baking
 if(bake)try{applyBake(arr,bake)}catch(e){console.warn(e)}
 arr=openMouth(arr)
 mesh=chunked(arr);col=collider(arr)
 const join=corner()
 const roadColliders=road.map(o=>collider(fitStreet(o.a,true)))
 {
  legacy.length=0
  // Split out only the old shopfronts. Keep the same pavement, shadows, poles and traffic.
  for(const part of road){
   const a=part.a.slice(),oldFaces=[],edgeFaces=[]
   let k=0
   for(let i=0;i<a.length;i+=18){
    const edge=-34.75
    if(max(a[i+1],a[i+7],a[i+13])>edge+.001&&min(a[i+1],a[i+7],a[i+13])<-5.24&&min(a[i],a[i+6],a[i+12])>-.11&&max(a[i+2],a[i+8],a[i+14])>.165){
     if(min(a[i+1],a[i+7],a[i+13])>=edge)oldFaces.push(...a.subarray(i,i+18))
     else for(const side of [1,-1]){
      const poly=[],dst=side===1?oldFaces:edgeFaces
      for(let j=0;j<3;j++){
       const p=a.slice(i+6*j,i+6*j+6),q=a.slice(i+6*((j+1)%3),i+6*((j+1)%3)+6)
       const inside=side*(p[1]-edge)>=0
       if(inside)poly.push(p)
       if(inside!==(side*(q[1]-edge)>=0))poly.push(p.map((v,n)=>v+(q[n]-v)*(edge-p[1])/(q[1]-p[1])))
      }
      for(let j=2;j<poly.length;j++)dst.push(...poly[0],...poly[j-1],...poly[j])
     }
    }else {a.copyWithin(k,i,i+18);k+=18}
   }
   part.a=new Float32Array(k+edgeFaces.length);part.a.set(a.subarray(0,k));part.a.set(edgeFaces,k)
   if(oldFaces.length)legacy.push({...chunked(new Float32Array(oldFaces)),source:part})
  }
 }
 const cross=buildTranCungSection()
 streetMeshes=[...road.map(streetMesh),chunked(join),chunked(cross.base),chunked(cross.paint),streetMesh(cross.pavers)]
 colliders=[col,...roadColliders,collider(join)]
 const inner=Promise.all([unpack(Array.from({length:6},(_,i)=>'laneGeo'+i+'.bin'),250),loadBake('lane')]).catch(e=>{console.warn(e);return null})
 const extra=await extension
 if(extra){
  const [a,light]=extra
  applyBake(a,light,true)
  streetMeshes.push(streetMesh({a,img:light.img}))
  colliders.push(collider(a))
 }
 const section=await inner
 if(section){
  const [a,light]=section
  applyBake(a,light,true)
  streetMeshes.push(streetMesh({a,img:light.img}))
  colliders.push(collider(a))
 }
 const rest=remainder(old,!!extra,!!section)
 old=null;arr=null;data=[];city(box)
 if(section){
  // Short side lane behind the tiled fence at the turn by number 35.
  box(68.7,25,-.09,7.6,5.4,.08,0xaba69e)
  box(65.4,25,0,.32,7.2,7.8,0xe4dbcb)
  box(65.58,25,0,.09,3.91,2.83,0x405855)
  for(let i=0;i<30;i++)box(65.65,23.12+i*.13,0,.05,.036,2.84,0x7b8882)
  for(let z of [3,6.3]){
   box(65.74,25,z,.85,5.7,.17,0xc2b5a3)
   for(let y of [23.8,26.2])box(65.59,y,z+.61,.1,1.7,1.74,0x364449)
  }
 }
 const draft=new Float32Array(data);data=[]
 const trees=grove(fitStreet(boulevard(tc),false))
 streetMeshes.push(streetMesh(trees.leaves))
 const [keep,oldStreet]=splitPilot(trees.street)
 trees.street=keep
 pilot.old=chunked(oldStreet);pilot.oldCol=collider(oldStreet)
 pilot.base=trees.light;pilot.original=makeLight(trees.light)
 for(const part of [rest,trees.street,draft]){streetMeshes.push(chunked(part));colliders.push(collider(part))}
 for(const o of legacy){
  const base=streetMeshes[road.indexOf(o.source)]
  o.tex=base.tex;o.size=base.size;o.texture=base.texture;delete o.source
 }
 loaded=true;resize();msg.hidden=true;requestAnimationFrame(frame)
 showArt(modes[tour])
 }catch(e){msg.textContent='Chưa tải được mô hình. Chọn lại vòng đi bộ để thử lại.';console.error(e)}
 finally{loading=false}
}
let lastHorizon
function frame(now){
 requestAnimationFrame(frame)
 let dt=min(.2,(now-last)/1000);last=now
 if(!active||(!dirty&&!auto&&!held&&!steer))return
 let old=d
 if(free){
  free.a+=steer*dt*2.25
  if(held)stepFree(dt*1.62)
 }else d=clamp(d+direction*(held||Number(auto)*speed)*dt*1.62,start,end)
 if(auto&&d===(direction>0?end:start))toggle(false)
 if(free){face=1;if(held)phase+=dt*6.7}else if(d!==old){phase+=abs(d-old)*4.14;face=Math.sign(d-old)}
 turn*=Math.exp(-dt*5)
 if(abs(turn)<.002)turn=0
 dirty=d!==old||turn!==0
 let i=current(),onRoad=d<=.03||d>53
 const [x,y,heading]=free?[free.x,free.y,free.a]:route(d)
 const j=max(0,stops.findLastIndex(([,m])=>m<=d+.03))
 stop.selectedIndex=onRoad?j:i+stops.length
 $('name').textContent=free?'Kéo để xoay · Giữ ↑ để đi':onRoad?stops[j][0]:names[i]
 seek.value=d-start;$('meter').textContent=Math.round(d-start)+' m'
 const behind=route(d-direction*3.84)
 const follow=free?heading:atan2(x-behind[0],y-behind[1])
 let aspect=view.width/view.height,yaw=(inspect?heading+(right?PI/2+.095:-PI/2+.13):follow+turn)+orbit,s=sin(yaw),c=cos(yaw),p=sin(pitch),q=cos(pitch),f=inspect?min(1.62,8.3*aspect/(onRoad?8:widths[i])):min(1.4,1.05+aspect*.24)
 // Follow camera elevation so the horizon remains below the blue sky.
 const sunny=tour==="shops"?clamp(min(d-shopStart-31,83-(d-shopStart))/10,0,1):0
 view.style.setProperty("--sun",sunny)
 const horizon=Math.round(50-50*f*p/q)
 if(horizon!==lastHorizon){view.style.setProperty('--horizon',horizon+'%');lastHorizon=horizon}
 let dist=3.84,ex,ey,ez
 if(inspect&&onRoad)[ex,ey,ez]=clipAll(x,y,x-s*3.25,y-c*3.25,1.72)
 else if(inspect){ex=d-s*4.38;ey=right?-4.84+max(.38,-c*4.38):-max(.38,c*4.38);ez=1.72}
 else [ex,ey,ez]=clipAll(x,y,x-s*dist,y-c*dist,1.08+dist*(.18+pitch))
 let objs=[mesh,...streetMeshes]
 const hybrid=usePilot(),light=hybrid?pilot.light:pilot.original
 if(!hybrid)objs.push(pilot.old)
 if(cpu)cpu.shade=light
 else{g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,light);g.activeTexture(g.TEXTURE0)}
 if(tour==='alley'&&modes.alley==='art'&&layers.alley)objs.push(...layers.alley)
 if(tour==='shops'&&modes.shops==='model'&&layers.model)objs.push(layers.model)
 else{
  objs.push(...legacy)
  if(tour==='shops'&&modes.shops==='art'&&layers.art)objs.push(...layers.art)
 }
 if(!inspect){
 data=[];person(x,y,heading+(face===1?0:PI),phase,held||d!==old?1:0);objs.push(buffer(new Float32Array(data),actor))
 }
 if(cpu)cpu(objs,ex,ey,ez,s,c,p,q,f)
 else{
 g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
 g.uniform2f(loc.walker,inspect?-99:x,y);g.uniform3f(loc.eye,ex,ey,ez);g.uniform3f(loc.F,s*q,c*q,-p);g.uniform3f(loc.R,c*f/aspect,-s*f/aspect,0);g.uniform3f(loc.U,s*p*f,c*p*f,q*f)
 for(let o of objs)draw(o,ex,ey,s,c,f,aspect,120)
 }
}
function move(v){
 if(v<0&&loaded)$('reverse').onclick()
 if(v&&!free&&direction<0&&d===start)d=end
 else if(v&&!free&&direction>0&&d===end)d=start
 if(v&&inspect)camera(false)
 held=abs(v);toggle(false);dirty=true
}
$('gallery').onclick=()=>{if(active){leaveFree();setMode(false);show(current())}}
$('walk').onclick=()=>{if(!active||!loaded)enter(false);else{leaveFree();camera(false)}}
$('visit').onclick=()=>enter(true)
$('home').onclick=()=>{leaveFree();camera(!inspect)}
$('reverse').onclick=()=>{
 if(!loaded)return
 if(free){free.a+=PI;turn=PI;dirty=true;return}
 const old=direction;setDirection(-direction);camera(false)
 const a=route(d-old*3.84),b=route(d+old*3.84),[x,y]=route(d)
 const delta=atan2(x-a[0],y-a[1])-atan2(x-b[0],y-b[1])
 turn=atan2(sin(delta),cos(delta))
}
play.onclick=()=>{
 if(!loaded)return
 if(free){leaveFree();camera(false)}
 if(d>=end&&direction>0)d=start
 else if(d<=start&&direction<0)d=end
 if(!auto&&inspect)camera(false);toggle(!auto)
}
stop.onchange=()=>{leaveFree()
 if(stop.value==='side'){selectRow(!right);return}
 if(stop.value==='album'){$('gallery').onclick();return}
 if(stop.value==='menu'){location.href='../#menu';return}
 const road=stop.value.startsWith('s')
 d=road?stops[+stop.value.slice(1)][1]:centers[+stop.value]
 move(0);turn=0;setDirection(1);camera(!road)
 if(tour==='shops'){orbit=stops[+stop.value.slice(1)][2]*1.28;pitch=orbit===0?.048:.018}
 stop.blur()}
seek.min=0;seek.oninput=()=>{leaveFree();if(tour!=='shops')camera(false);move(0);d=clamp(start+Number(seek.value),start,end)}
for(let [i,b] of [...$('pad').children].entries()){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);move(i?-1:1)}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>move(0)
 b.oncontextmenu=e=>e.preventDefault()
}
let keys={w:1,s:-1,ArrowUp:1,ArrowDown:-1}
window.onkeydown=e=>{
 if(!active){if(e.key==='ArrowLeft'||e.key==='ArrowRight')show(index+(e.key==='ArrowLeft'?-1:1));return}
 if(e.target===stop)return
 if(['a','d','ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();roam();steer=['a','ArrowLeft'].includes(e.key)?-1:1;dirty=true;return
 }
 if(keys[e.key]){e.preventDefault();if(!e.repeat)move(keys[e.key])}
}
window.onkeyup=e=>{if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))steer=0;if(keys[e.key])move(0)}
window.onblur=()=>{steer=0;move(0)}
let drag=null,px,py
view.onpointerdown=e=>{if(drag!==null)return;drag=e.pointerId;view.setPointerCapture(drag);px=e.clientX;py=e.clientY}
view.onpointermove=e=>{if(e.pointerId!==drag)return;if(free)free.a-=(e.clientX-px)*.007;else orbit-=(e.clientX-px)*.007;if(inspect)orbit=clamp(orbit,-1.15,1);pitch=clamp(pitch+(e.clientY-py)*.004,inspect?-.95:-.24,.54);px=e.clientX;py=e.clientY;dirty=true}
view.onpointerup=view.onpointercancel=view.onlostpointercapture=()=>drag=null
window.onresize=resize
const routes={
 alley:[0,loop,alleyStops,'#loop-walk'],
 shops:[shopStart,shopEnd,shopStops,'#tran-cung-walk'],
 lake:[loop,finish,lakeStops,'#nghia-tan-walk']
}
function configure(id){
 leaveFree();steer=0;tour=id
 ;[start,end,stops]=routes[id]
 for(const key of Object.keys(routes))$(key).setAttribute('aria-pressed',String(key===id))
 seek.max=end-start;seek.value=0
 selectRow(right||false,true)
}
function choose(id,station){
 configure(id)
 enter(false,station??start)
 if(id==='shops'){orbit=-1.02;pitch=.035}
 if(loaded)showArt(modes[id])
}
for(const id of Object.keys(routes))$(id).onclick=()=>{
 history.replaceState(null,'',routes[id][3])
 choose(id)
}
function openLink(){
 const hash=location.hash
 const query=new URLSearchParams(location.search)
 if(query.has('photo30')){
  modes.shops=query.get('photo30')==='1'?'art':'model'
  query.delete('photo30')
  history.replaceState(null,'',location.pathname+(query.size?'?'+query:'')+routes.shops[3])
  return choose('shops')
 }
 if(hash==='#depth47'){choose('shops',shopStart+44);orbit=0;pitch=-.036}
 else if(hash==='#sun47'){choose('shops',shopStart+47);orbit=0;pitch=.048}
 else if(hash==='#roof47'||hash==='#roof47-west'){
  const west=hash==='#roof47-west'
  choose('shops',shopStart+(west?53:47));right=west;camera(true);pitch=-.36;orbit=west?-.1:-.28
 }
 else if(hash==='#lane-walk')choose('alley',84)
 else if(hash==='#bend-walk')choose('alley',53.3)
 else if(hash==='#lake-walk')choose('lake',lakeStops.find(([n])=>n.startsWith('Hồ'))[1])
 else if(hash==='#walk')choose('lake',finish+approachStart)
 else if(hash==='#out-walk'||hash==='#nghia-tan-walk')choose('lake')
 else if(hash===routes.shops[3])choose('shops')
 else if(hash==='#right'||hash==='#left'){setMode(false);selectRow(hash==='#right',true)}
 else choose('alley')
}
window.onhashchange=openLink
openLink()
