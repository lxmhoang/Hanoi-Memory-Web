import {prepare,software} from './lit-cpu.js?v=sun47'
const {sin,cos,abs,max,min,atan2,hypot}=Math
const clamp=(x,a,b)=>min(b,max(a,x))
const $=id=>document.getElementById(id)
const scene=$('overlay'),actor=document.createElement('canvas'),ctx=scene.getContext('2d',{alpha:true})
const drawPerson=software(actor)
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
 const lift=0
 let h=.85+lift+abs(sin(t))*.043*m,skin=0xd59666,pants=0x263449,shirt=0xf8e5bf
 function add(r,v,z,w,l,H,k,b=0){box(x+cos(a)*r+sin(a)*v,y-sin(a)*r+cos(a)*v,z,w,l,H,k,a,b)}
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
// Lat-long photography, y up. Intersect camera rays with street, shop walls and canopy.
const length=12,edge=3.18,eye=2.06,wall=4.85
const image=new Image(),screen=$('scene')
let x=0,z=0,phase=0,angle=0,auto=false,ready=false,previous=0,active=false
let yaw=0,pitch=.103,drag=null,renderer,W,H,F
const keys=new Set()
function gpu(gl){
 const program=gl.createProgram()
 function shader(type,src){
  const sh=gl.createShader(type)
  gl.shaderSource(sh,'#version 300 es\n'+src);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(program,sh)
 }
 shader(gl.VERTEX_SHADER,'void main(){ gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.); }')
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 uniform sampler2D plate;
 uniform vec3 viewport;
 uniform vec4 basis;
 uniform vec2 pos;
 out vec4 color;
 void main(){
  vec2 uv=(gl_FragCoord.xy-.5*viewport.xy)/viewport.z;
  float f=basis.w+uv.y*basis.z;
  vec3 ray=vec3(f*basis.x+uv.x*basis.y,uv.y*basis.w-basis.z,f*basis.y-uv.x*basis.x);
  float t=min((4.85-sign(ray.x)*pos.x)/max(abs(ray.x),.00001),
              (ray.y>0.?8.5:2.06)/max(abs(ray.y),.00001));
  vec3 point=ray*min(t,120.)+vec3(pos.x,0.,pos.y);
  vec2 src=vec2(.5+atan(point.x,point.z)*.159154943,.5-atan(point.y,length(point.xz))*.318309886);
  color=textureLod(plate,src,0.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const uniform=k=>gl.getUniformLocation(program,k)
 const viewport=uniform('viewport'),basis=uniform('basis'),pos=uniform('pos')
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 return (s,c,p,q,X,Z)=>{
  gl.viewport(0,0,W,H);gl.uniform3f(viewport,W,H,F)
  gl.uniform4f(basis,s,c,p,q);gl.uniform2f(pos,X,Z)
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
}
function backup(){
 const src=document.createElement('canvas'),w=src.width=image.width,h=src.height=image.height
 const a=src.getContext('2d');a.drawImage(image,0,0)
 const pixels=new Uint32Array(a.getImageData(0,0,w,h).data.buffer)
 let frame,buf
 return (s,c,p,q,X,Z)=>{
  const width=min(W,Math.round(740*W/max(W,H))),height=Math.round(H*width/W)
  if(!frame||width!==frame.width||height!==frame.height){
   src.width=width;src.height=height
   frame=a.createImageData(width,height);buf=new Uint32Array(frame.data.buffer)
  }
  const k=W/(F*width)
  for(let j=0,n=0;j<height;j++){
   const v=(height*.5-j-.5)*k,f=q+v*p,y=v*q-p
   const d=min(120,(y>0?8.5:2.06)/max(.00001,abs(y)))
   for(let i=0;i<width;i++){
    const u=(i+.5-width*.5)*k,r=f*s+u*c
    const t=min(d,(wall-Math.sign(r)*X)/max(abs(r),.00001))
    const A=r*t+X,B=(f*c-u*s)*t+Z
    const U=(w*(.5+atan2(A,B)/(2*Math.PI)))|0
    const V=(h*(.5-atan2(y*t,Math.sqrt(A*A+B*B))/Math.PI))|0
    buf[n++]=pixels[min(h-1,V)*w+U%w]
   }
  }
  a.putImageData(frame,0,0);ctx.drawImage(src,0,0,W,H)
 }
}
function resize(){
 const ratio=min(devicePixelRatio||1,1800/innerWidth,1280/innerHeight,2)
 W=scene.width=screen.width=Math.round(innerWidth*ratio)
 H=scene.height=screen.height=Math.round(innerHeight*ratio)
 F=max(.76*H,.45*W)
 actor.width=Math.ceil(.52*H);actor.height=H
 if(ready)draw(0)
}
function draw(walk){
 const s=sin(yaw),c=cos(yaw),p=sin(pitch),q=cos(pitch)
 ctx.clearRect(0,0,W,H)
 renderer(s,c,p,q,x*.65-s*1.18,(z-6)*.6-c*1.18)
 const gap=max(4.3,F*2.5/H),scale=F/gap
 const feet=H*.5+F*(eye*q-gap*p)/(gap*q+eye*p)

 if(pitch>-.63&&pitch<1.05){
  ctx.save();ctx.translate(W*.5,feet);ctx.scale(scale,scale)
  for(const [dx,dy,w,h,a] of [[.18,-.035,.7,.14,.29],[0,0,.36,.094,.55]]){
   ctx.save();ctx.translate(dx,dy);ctx.scale(w,h)
   const grad=ctx.createRadialGradient(0,0,0,0,0,1)
   grad.addColorStop(0,'rgba(19,17,25,'+a+')');grad.addColorStop(1,'rgba(19,17,25,0)')
   ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }
  ctx.restore()
  data=[];person(0,0,angle,phase,walk)
  drawPerson([prepare(new Float32Array(data))],-gap*s,-gap*c,eye,s,c,p,q,2*F/actor.height)
  ctx.drawImage(actor,Math.round((W-actor.width)/2),Math.round((H-actor.height)/2))
 }
 $('meter').textContent=(62+z).toFixed(1).replace('.',',')+' m  /  74 m'
 $('bar').style.width=z/length*100+'%'
 $('compass').style.transform='rotate('+(-yaw)+'rad)'
}
function notice(s){$('notice').hidden=!s;$('notice').textContent=s}
function label(){ $('play').textContent=auto?'Ⅱ Dừng':z>=length?'↻ Đi lại':'▶ Tự đi' }
function tick(t){
 const dt=previous?min(.07,(t-previous)/1000):0
 previous=t
 let dx=Number(keys.has('right'))-Number(keys.has('left'))
 let dz=auto?1:Number(keys.has('up'))-Number(keys.has('down'))
 if(!auto){
  const u=dx,v=dz
  dx=u*cos(yaw)+v*sin(yaw);dz=v*cos(yaw)-u*sin(yaw)
  if(abs(dx)<.0001)dx=0
  if(abs(dz)<.0001)dz=0
 }
 const speed=1.46*dt/max(1,hypot(dx,dz))
 const X=clamp(x+dx*speed,-edge,edge),Z=clamp(z+dz*speed,0,length)
 const dist=hypot(X-x,Z-z)
 if(dist>0){
  angle=atan2(X-x,Z-z)
  phase+=dist*4.25
  x=X;z=Z
 }
 if(z>=length&&dz>0){auto=false;notice('Hết đoạn thử · Nhấn Đi lại để xem từ đầu')}
 else if(abs(x)>=edge&&dx*x>0)notice('Đã đến mép đường')
 else if(z===0&&dz<0)notice('Đầu đoạn thử · 62 m')
 else if(dist)notice('')
 label()
 const moving=auto||keys.size>0
 draw(moving&&dist>0?1:0)
 if(moving&&(dist>0||!dt))requestAnimationFrame(tick)
 else {active=false;previous=0}
}
function wake(){if(ready&&!active){active=true;requestAnimationFrame(tick)}}
function stop(){keys.clear();auto=false;label();document.querySelectorAll('.down').forEach(b=>b.classList.remove('down'));wake()}
function reset(){stop();x=z=angle=phase=yaw=0;pitch=.103;notice('');label();wake()}
function play(){if(!ready)return;if(auto){stop();return}if(z>=length)reset();keys.clear();auto=true;notice('');wake()}
$('play').onclick=play;$('reset').onclick=reset
function key(k,v){
 if(!ready)return
 if(v){auto=false;keys.add(k);notice('')}else keys.delete(k)
 document.querySelector('[data-key="'+k+'"]').classList.toggle('down',v)
 wake()
}
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);key(b.dataset.key,true)}
 b.onlostpointercapture=()=>key(b.dataset.key,false)
 b.oncontextmenu=e=>e.preventDefault()
}
const map={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'}
window.onkeydown=e=>{
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)play()}
 if(map[e.code]){e.preventDefault();if(!e.repeat)key(map[e.code],true)}
}
window.onkeyup=e=>{if(map[e.code])key(map[e.code],false)}
window.onblur=stop;window.onresize=resize
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
function orient(){yaw=0;pitch=.103;notice('');wake()}
$('face').onclick=orient
screen.onpointerdown=e=>{
 if(drag||!ready)return
 screen.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY}
 notice('')
}
screen.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 yaw-=(e.clientX-drag.x)*Math.PI/max(280,innerWidth*.66)
 pitch=clamp(pitch-(e.clientY-drag.y)*2.3/innerHeight,-1.24,1.23)
 drag.x=e.clientX;drag.y=e.clientY;wake()
}
screen.onlostpointercapture=()=>{drag=null}
screen.oncontextmenu=e=>e.preventDefault()
async function start(){
 const r=await fetch('./pano62.txt')
 if(!r.ok)throw Error('image')
 image.src='data:image/jpeg;base64,'+(await r.text()).trim()
 await image.decode()
 const gl=screen.getContext('webgl2',{alpha:false,antialias:false})
 try{renderer=gl?gpu(gl):backup()}catch(err){console.warn(err);renderer=backup()}
 ready=true;resize();$('play').disabled=false
 notice('Kéo để xoay 360° · Giữ ↑ để đi');setTimeout(()=>{if($('notice').textContent.startsWith('Kéo'))notice('')},3600)
}
start().catch(()=>notice('Không mở được ảnh. Vui lòng tải lại trang.'))

