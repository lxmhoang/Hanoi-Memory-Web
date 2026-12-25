import {build} from './city.js?v=3'
const $=id=>document.getElementById(id),{sin,cos,PI,abs,min,max,atan2,floor,hypot}=Math,clamp=(n,a,b)=>max(a,min(b,n)),view=$('view'),forceCpu=new URLSearchParams(location.search).has('cpu'),g=forceCpu?null:view.getContext('webgl2',{antialias:true,alpha:true}),msg=$('msg'),stop=$('stop'),seek=$('seek'),play=$('play')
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
 let h=.85+abs(sin(t))*.043*m,skin=0xd59666,pants=0x263449,shirt=0xf8e5bf
 function add(r,v,z,w,l,H,k,b=0){box(x+cos(a)*r+sin(a)*v,y-sin(a)*r+cos(a)*v,z,w,l,H,k,a,b)}
 add(0,0,.069,.51,.32,.008,0x45474b)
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
import {prepare,software} from './cpu.js'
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
async function unpack(parts){
 let bufs=await Promise.all(parts.map(async name=>{let r=await fetch(name);if(!r.ok)throw Error('Tải cảnh thất bại');return r.arrayBuffer()}))
 let raw=await new Response(new Blob(bufs).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 let n=raw.byteLength/21,v=new Int16Array(raw,0,n*9),rgb=new Uint8Array(raw,n*18),a=new Float32Array(n*18)
 for(let j=0;j<3;j++)for(let i=0,u=0;i<n*3;i++){
 u+=v[j*n*3+i];a[i*6+j]=u/200;a[i*6+j+3]=rgb[3*Math.floor(i/3)+j]/255
 }
 return a
}
function program(){
 let p=g.createProgram()
 for(let [type,src] of [[g.VERTEX_SHADER,`layout(location=0) in vec3 pos;layout(location=1) in vec3 col;
 uniform vec3 eye,F,R,U;out vec3 color;
 void main(){vec3 v=pos-eye;float d=dot(v,F);gl_Position=vec4(dot(v,R),dot(v,U),1.0006*d-.10,d);
 color=mix(col,vec3(.86,.9,.92),smoothstep(9.,140.,d));}`],[g.FRAGMENT_SHADER,`precision highp float;in vec3 color;out vec4 outColor;void main(){outColor=vec4(color,1.);}`]]){
 let sh=g.createShader(type);g.shaderSource(sh,'#version 300 es\n'+src);g.compileShader(sh);if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));g.attachShader(p,sh)
 }
 g.linkProgram(p);g.useProgram(p);g.enable(g.DEPTH_TEST)
 return Object.fromEntries(['eye','F','R','U'].map(n=>[n,g.getUniformLocation(p,n)]))
}
let city,lane,scene,path,total,d=0,auto=false,key=0,rate=1,orbit=0,pitch=.17,phase=0,last=0,actor,loc,dirty=true,face=1
const ctx=$('map').getContext('2d')
function toggle(v){auto=v;play.textContent=v?'Ⅱ Dừng':'▶ Tự đi'}
function jump(n,reset=true){d=n;if(reset){orbit=0;pitch=.17}face=1;dirty=true}
function select(s){
 scene=s;path=s.path;total=path.at(-1)[3];seek.max=total
 stop.replaceChildren(...s.stops.map(([v,k])=>new Option(k,v)))
 $('lane').classList.toggle('active',s===lane);$('city').classList.toggle('active',s===city)
 toggle(false);jump(0)
}
function at(n){
 let i=1;while(i<path.length-1&&path[i][3]<n)i++
 let [x,y,a,b]=path[i-1],[u,v,e,f]=path[i],q=clamp((n-b)/(f-b),0,1)
 return [x+(u-x)*q,y+(v-y)*q,a+atan2(sin(e-a),cos(e-a))*q]
}
function ui(x,y,a){
 let i=scene.stops.findLastIndex(([n])=>n<=d+.01);stop.selectedIndex=i
 $('place').textContent=scene===lane&&i===0?'Ngõ 82 Trần Cung':scene.stops[i][1]
 seek.value=d;$('meter').textContent=Math.round(d)+' / '+Math.round(total)+' m'
 let X=v=>scene===lane?180+v*2.65:61+v*.30,Y=v=>scene===lane?334-v*2.58:32-v*.30
 ctx.clearRect(0,0,360,360);ctx.lineJoin='round';ctx.beginPath()
 for(let [u,v] of path)ctx.lineTo(X(u),Y(v))
 ctx.strokeStyle='#809799';ctx.lineWidth=8;ctx.stroke()
 for(let [n] of scene.stops){let [u,v]=at(n);ctx.beginPath();ctx.arc(X(u),Y(v),7,0,7);ctx.fillStyle='#fff';ctx.fill()}
 ctx.save();ctx.translate(X(x),Y(y));ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(17,17);ctx.lineTo(0,11);ctx.lineTo(-17,17);ctx.closePath();ctx.strokeStyle='#10232b';ctx.lineWidth=5;ctx.stroke();ctx.fillStyle='#ffca63';ctx.fill();ctx.restore()
}
function frame(now){
 requestAnimationFrame(frame)
 let dt=min(.25,(now-last)/1000);last=now
 if(!dirty&&!key&&!auto)return
 let step=(key||Number(auto))*dt*1.7*rate,prev=d
 d=clamp(d+step,0,total);let moved=d-prev
 if(d>=total&&auto)toggle(false)
 if(moved)face=Math.sign(moved)
 phase+=Math.sign(moved)*dt*min(12,7*rate)
 dirty=!!moved
 let [x,y,a]=at(d)
 if(scene===city){
 let [u,v]=at(d-2),[r,t]=at(d+8);a=atan2(r-u,t-v)
 }
 let yaw=a+orbit,s=sin(yaw),c=cos(yaw),p=sin(pitch),q=cos(pitch),aspect=view.width/view.height,f=min(1.4,1.05+aspect*.24),dist=scene===city?3.7:3.28-1.65*abs(sin(orbit))
 let [ex,ey,ez]=camClip(scene.col,x,y,1.45,x-s*dist,y-c*dist,1.04+dist*(.15+pitch))
 data=[];person(x,y,a+(face<0?PI:0),phase,moved?1:0)
 let walker=buffer(new Float32Array(data),actor)
 if(cpu)cpu([scene.mesh,walker],ex,ey,ez,s,c,p,q,f)
 else{
 g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
 g.uniform3f(loc.eye,ex,ey,ez);g.uniform3f(loc.F,s*q,c*q,-p);g.uniform3f(loc.R,c*f/aspect,-s*f/aspect,0);g.uniform3f(loc.U,s*p*f,c*p*f,q*f)
 draw(scene.mesh,ex,ey,s,c,f,aspect,scene===lane?95:145)
 draw(walker)}
 ui(x,y,yaw)
}
function resize(){let k=g?min(1.6,devicePixelRatio):min(1,920/max(innerWidth,innerHeight));view.width=max(1,Math.round(innerWidth*k));view.height=max(1,Math.round(innerHeight*k));g?.viewport(0,0,view.width,view.height);dirty=true}
function move(v){key=v;toggle(false);dirty=true}
function start(){
 $('lane').onclick=()=>select(lane);$('city').onclick=()=>select(city)
 $('rate').onclick=e=>{rate=rate===1?2:rate===2?5:1;e.target.textContent=rate+'×'}
 $('home').onclick=()=>{orbit=0;pitch=.17;dirty=true}
 play.onclick=()=>{if(d===total)jump(0);toggle(!auto)}
 stop.onchange=()=>{jump(+stop.value);stop.blur()};seek.oninput=()=>jump(+seek.value,false)
 for(let [i,b] of [...$('pad').children].entries()){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);move(i?-1:1)}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>move(0)
 b.oncontextmenu=e=>e.preventDefault()
 }
 let keys={w:1,s:-1,ArrowUp:1,ArrowDown:-1},held=new Set(),syncKey=()=>{let v=0;for(let k of held)v=keys[k];move(v)}
 window.onkeydown=e=>{if(e.target===stop||$('gallery').open)return;let k=e.key.length===1?e.key.toLowerCase():e.key;if(keys[k]){e.preventDefault();held.add(k);syncKey()}}
 window.onkeyup=e=>{let k=e.key.length===1?e.key.toLowerCase():e.key;if(held.delete(k))syncKey()}
 window.onblur=()=>{held.clear();move(0)}
 let drag=null,px=0,py=0
 view.onpointerdown=e=>{if(drag!==null)return;drag=e.pointerId;view.setPointerCapture(drag);px=e.clientX;py=e.clientY}
 view.onpointermove=e=>{if(e.pointerId!==drag)return;orbit-=(e.clientX-px)*.008;pitch=clamp(pitch+(e.clientY-py)*.004,-.12,.65);px=e.clientX;py=e.clientY;dirty=true}
 view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{if(e.pointerId===drag)drag=null}
 window.onresize=resize;resize();msg.hidden=true;requestAnimationFrame(frame)
}
const buttons=[...$('gallery').querySelectorAll('button')]
buttons.forEach((b,i)=>b.onclick=()=>{if(i===3)return $('gallery').close()
 $('photo').src=['Nha84_1','GocXien84','ChiTietCua84'][i]+'.webp';buttons.forEach(t=>t.classList.toggle('active',t===b))})
$('house').onclick=()=>{move(0);buttons[0].click();$('gallery').showModal()}
try{
 if(g){loc=program();actor=g.createBuffer()}
 let [alleyArr,tcArr,points]=await Promise.all([
  unpack(Array.from({length:8},(_,i)=>'ngo0'+i)),
  fetch('trancung.json?v=1').then(r=>r.json()).then(m=>unpack(m.parts)),
  fetch('path.json').then(r=>r.json())
 ])
 lane={mesh:chunked(alleyArr),col:collider(alleyArr),path:points,stops:[[0,'Đầu ngõ 82'],[42,'Ngã ba'],[71,'Cổng xanh'],[103,'Ô tô vàng'],[139,'Góc nhà 49'],[166,'Đường lát gạch'],[220,'Dây cờ'],[290,'Ra Trần Cung']]}
 city=build(box);let cityArr=new Float32Array(data.length+tcArr.length);cityArr.set(data,0);cityArr.set(tcArr,data.length);city.mesh=chunked(cityArr);city.col=collider(cityArr);data=[]
 select(lane);start()
}catch(e){msg.textContent=e.message+' · Thử tải lại trang';console.error(e)}
