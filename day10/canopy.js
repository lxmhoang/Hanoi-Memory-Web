import {center} from './tran-section.js?v=484a'

// Fixed morning light. Shadow map covers x=-20..4 and y=-94..-30.
// The same foliage clusters provide both the visible leaves and the shadows.
function canvas(w,h){
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 return el.getContext('2d')
}
export function grove(street){
 let seed=47082
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const atlas=canvas(1024,1024),shadow=canvas(768,2048),verts=[]
 const {sin,cos,PI,abs,min,max}=Math
 // Branch sprays in sixteen orientations and shades.
 for(let id=0;id<16;id++){
  atlas.save()
  atlas.translate((id%4)*256+128,(id>>2)*256+128)
  atlas.rotate(random()*6.28)
  const light=(id>>2)*12-10
  for(let j=0;j<10;j++){
   const a=j*2.4+random()*.35,r=52+random()*55
   atlas.strokeStyle='rgba(69,59,38,.86)';atlas.lineWidth=1.65
   atlas.beginPath();atlas.moveTo(0,0);atlas.lineTo(r*cos(a),r*sin(a));atlas.stroke()
   for(let k=0;k<10;k++){
    const d=r*(.14+k*.087),b=a+(k%2?1:-1)*(.45+random()*.92)
    const t=light+random()*35
    atlas.save();atlas.translate(d*cos(a),d*sin(a));atlas.rotate(b)
    atlas.fillStyle='rgb('+(31+1.28*t)+','+(43+1.24*t)+','+(24+.47*t)+')'
    atlas.beginPath();atlas.moveTo(0,0);atlas.quadraticCurveTo(10,-9,23,0)
    atlas.quadraticCurveTo(10,10,0,0);atlas.fill();atlas.restore()
   }
  }
  atlas.restore()
 }
 const mask=canvas(256,256)
 mask.drawImage(atlas.canvas,0,0,256,256)
 shadow.fillStyle='#fff';shadow.fillRect(0,0,768,2048)
 shadow.setTransform(32,0,0,32,640,3008)
 function line(x,y,u,v,r,alpha){
  shadow.strokeStyle='rgba(0,0,0,'+alpha+')';shadow.lineWidth=r
  shadow.beginPath();shadow.moveTo(x,y);shadow.lineTo(u,v);shadow.stroke()
 }
 function spray(x,y,z){
  const id=Math.floor(random()*4)+4*min(3,max(0,Math.floor((z-3.85)*.84+random())))
  const u=id%4,v=id>>2,a=random()*PI,w=.82+random()*.62,h=.56+random()*.59
  const dx=w*cos(a),dy=w*sin(a),lean=random()-.5
  for(const j of [0,1,2,0,2,3]){
   const l=j===0||j===3?-1:1,b=j<2?-1:1
   verts.push(x+l*dx-b*lean*sin(a),y+l*dy+b*lean*cos(a),z+h*b,
     (u+.5+l*.49)/4,(v+.5-b*.49)/4,-4)
  }
  shadow.save();shadow.translate(x+.70*z,y+1.23*z)
  shadow.rotate(a);shadow.globalAlpha=.92
  shadow.drawImage(mask.canvas,u*64,v*64,64,64,-.82*w,-.82*h,1.64*w,1.64*h)
  shadow.restore()
 }
 let n=0
 for(let i=0;i<street.length;i+=18){
  const x=(street[i]+street[i+6]+street[i+12])/3
  const y=(street[i+1]+street[i+7]+street[i+13])/3
  const z=(street[i+2]+street[i+8]+street[i+14])/3
  const r=street[i+3],g=street[i+4],b=street[i+5]
  if(y< -40.25&&y> -86&&z>3&&g-r>.05&&g-r<.11&&g>1.4*b&&g<.61){
   if((n++%2)===0)spray(x,y,z)
   continue
  }
  if(y< -40.25&&y> -86&&z>1&&z<7&&r>g&&g>b&&r<.36){
   const j=i+6
   if(abs(street[i+2]-street[j+2])>.3)
    line(street[i]+.70*street[i+2],street[i+1]+1.23*street[i+2],street[j]+.70*street[j+2],street[j+1]+1.23*street[j+2],.055,.35)
  }
  street.copyWithin(i-n*18,i,i+18)
 }
 // Mature tree beside the corner cafe in the January reference.
 const station=56.6,X=center(station)+5,Y=-station-5.25
 function limb(a,b,r,t){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
  const axis=Math.atan2(dy,dx),tilt=Math.atan2(Math.hypot(dx,dy),dz)
  function point(p,r,i){
   const u=cos(i*PI/4)*r,v=sin(i*PI/4)*r
   return [p[0]+u*cos(tilt)*cos(axis)-v*sin(axis),p[1]+u*cos(tilt)*sin(axis)+v*cos(axis),p[2]-u*sin(tilt)]
  }
  for(let i=0;i<8;i++){
   const q=[point(a,r,i),point(a,r,i+1),point(b,t,i+1),point(b,t,i)]
   const k=.85+.25*cos(axis+i*PI/4)
   for(const j of [0,1,2,0,2,3])verts.push(...q[j],.27*k,.21*k,.155*k)
  }
  line(a[0]+.70*a[2],a[1]+1.23*a[2],b[0]+.70*b[2],b[1]+1.23*b[2],r*1.75,.86)
 }
 const fork=[X-.34,Y-.22,2.95]
 limb([X,Y,.1],fork,.27,.19)
 for(let i=0;i<9;i++){
  const a=i*2.4,mid=[X-.84+cos(a)*1.4,Y+sin(a)*1.5,4+random()*1.65]
  limb(fork,mid,.12,.066)
  for(let j=-1;j<=1;j++){
   const b=a+j*.58,tip=[mid[0]+cos(b)*1.62-.52,mid[1]+sin(b)*1.53,mid[2]+1.1+random()*1.7]
   limb(mid,tip,.058,.014)
   for(let k=0;k<9;k++)spray(tip[0]+random()*1.9-.95,tip[1]+random()*1.9-.95,tip[2]+random()*1.6-.8)
  }
 }
 // Grounding for parked scooters and lamp posts from the street mesh.
 for(let i=0;i<street.length-n*18;i+=18){
  const x=street[i],y=street[i+1],z=street[i+2]
  if(y> -41||y< -86||z<.21||z>1.36||abs(x-center(-y-5.25))>7.9)continue
  const j=i+6
  line(x+.7*z,y+1.23*z,street[j]+.7*street[j+2],street[j+1]+1.23*street[j+2],.13,.5)
  line(x,y,street[j],street[j+1],.18,.3)
 }
 // Fill the space between the large branch forks. Leave the outer tips sparse.
 for(const [s,side] of [[44.93,1],[60.93,-1],[74.93,1]]){
  const x=center(s)+side*5,y=-5.25-s
  for(let k=0;k<94;k++){
   const a=k*2.4,r=Math.sqrt(random())*3.75
   spray(x-side*1.3+cos(a)*r,y+sin(a)*r,7.5-.16*r*r+random()*1.8)
  }
  line(x,y,x+2.1,y+3.69,.34,.88)
  for(let i=1;i<=8;i++)line(x,y,x-.01,y,.18*i,.24)
 }
 // The contact strip follows the two kerbs and the base of each facade.
 for(let s=30;s<88;s++)for(const side of [-1,1]){
  for(const [offset,w,opacity] of [[4,.09,.38],[7.9,.45,.5],[7.6,1.1,.23],[7.1,2,.14]]){
   line(center(s)+side*offset,-5.25-s,center(s+1)+side*offset,-6.25-s,w,opacity)
  }
 }
 const blur=canvas(768,2048)
 blur.filter='blur(0.85px)';blur.drawImage(shadow.canvas,0,0)
 return {street:street.subarray(0,street.length-n*18),leaves:{a:new Float32Array(verts),img:atlas.canvas},light:blur}
}
