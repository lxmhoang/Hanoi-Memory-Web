import {prepare,software} from './lit-cpu.js?v=sun47'
const {sin,cos,abs,max,min,atan2,hypot}=Math
const clamp=(x,a,b)=>min(b,max(a,x))
const $=id=>document.getElementById(id)
const scene=$('scene'),actor=document.createElement('canvas'),ctx=scene.getContext('2d',{alpha:false})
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
// Straight corridor in metres, calibrated from the synthetic frame only.
// Project the eye ray onto road, left/right shop planes, canopy or far end.
// The nearest plane wins. Source UVs agree at shared edges.
const length=12,edge=3.18,wall=5.08,eye=2.06,ceiling=7.8,far=110
const fx=683,ox=810,oy=505
const image=new Image()
let x=0,z=0,phase=0,angle=0,auto=false,ready=false,previous=0,active=false
let W,H,F,cy,gap,scale
const keys=new Set()
function resize(){
 const ratio=min(devicePixelRatio||1,1500/innerWidth,1120/innerHeight,2)
 W=scene.width=Math.round(innerWidth*ratio);H=scene.height=Math.round(innerHeight*ratio)
 F=max(.89*H,.49*W)
 cy=min(.49*H,H-F*.62)
 // Keep the entire viewport inside the photograph even on a tall handset.
 cy=max(cy,.39*H)
 gap=max(4.45,eye*F/(H*.84-cy))
 scale=F/gap
 actor.width=Math.ceil(scale*1.45);actor.height=Math.ceil(scale*2.54)
 if(ready)draw(0)
}
function street(cx){
 const left=wall+cx,right=wall-cx
 const u0=W*.5
 // Along each screen column, distance to a side wall is constant.
 const step=W>1050?2:1
 for(let i=0;i<W;i+=step){
  const u=(i+step*.5-u0)/F
  const d=min(far-z,u<0?-left/u:right/u)
  const k=fx/(d+z),r=k*d/F
  const sx=ox+k*(cx+u*d)
  const a=max(0,Math.floor(cy-ceiling*F/d)-1),b=min(H,Math.ceil(cy+eye*F/d)+1)
  ctx.drawImage(image,sx-step*r*.5,oy+(a-cy)*r,step*r,(b-a)*r,i,a,step,b-a)
 }
 // Horizontal scan lines intersect the road (or canopy) at a common distance.
 for(let j=0;j<H;j++){
  const v=(j+.5-cy)/F
  const d=v<0?-ceiling/v:eye/v
  if(d>=far-z)continue
  const a=max(0,Math.floor(u0-left*F/d)),b=min(W,Math.ceil(u0+right*F/d))
  const k=fx/(d+z),r=k*d/F
  ctx.drawImage(image,ox+k*cx+(a-u0)*r,oy+(j-cy)*r,(b-a)*r,r,a,j,b-a,1)
 }
}
function draw(walk){
 const limit=(1.17-W/(2*F))*3.25+z*1.16
 const cx=x*min(1-min(.22,.095*W/H),limit/edge),px=W*.5+(x-cx)*scale
 street(cx)
 const feet=cy+scale*eye
 ctx.save();ctx.translate(px,feet);ctx.scale(scale,scale)
 for(const [dx,dy,w,h,a] of [[.18,-.035,.7,.14,.29],[0,0,.36,.094,.55]]){
  ctx.save();ctx.translate(dx,dy);ctx.scale(w,h)
  const grad=ctx.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,'rgba(19,17,25,'+a+')');grad.addColorStop(1,'rgba(19,17,25,0)')
  ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 ctx.restore()
 data=[];person(0,gap,angle,phase,walk)
 // Render the original backpacker into a small transparent offscreen canvas.
 drawPerson([prepare(new Float32Array(data))],0,0,1.01,0,1,0,1,2*F/actor.height)
 ctx.drawImage(actor,Math.round(px-actor.width/2),Math.round(feet-scale*1.01-actor.height/2))
 $('meter').textContent=(62+z).toFixed(1).replace('.',',')+' m  /  74 m'
 $('bar').style.width=z/length*100+'%'
}
function notice(s){$('notice').hidden=!s;$('notice').textContent=s}
function label(){ $('play').textContent=auto?'Ⅱ Dừng':z>=length?'↻ Đi lại':'▶ Tự đi' }
function tick(t){
 const dt=previous?min(.07,(t-previous)/1000):0
 previous=t
 let dx=Number(keys.has('right'))-Number(keys.has('left'))
 let dz=auto?1:Number(keys.has('up'))-Number(keys.has('down'))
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
function reset(){stop();x=z=angle=phase=0;notice('');label();wake()}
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
async function start(){
 const r=await fetch('./street62.txt')
 if(!r.ok)throw Error('image')
 image.src='data:image/webp;base64,'+(await r.text()).trim()
 await image.decode()
 ready=true;resize();$('play').disabled=false
 notice('Giữ ↑ để bước đi hoặc chọn Tự đi')
}
start().catch(()=>notice('Không mở được ảnh. Vui lòng tải lại trang.'))
