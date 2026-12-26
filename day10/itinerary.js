// All stations use metres along the same walk. The detailed approach is also
// traversed in reverse after the alley loop, using exactly the same geometry.
import {route as approach,start} from './junction.js?v=full1'
import {legs,build} from '../city.js?v=3'
export {start}
export const loop=338.3926,exit=loop-start
const {sin,cos,atan2,hypot,min,max,PI}=Math
const origin=approach(start)
const angle=atan2(24,218),C=cos(angle),S=sin(angle)
function world(x,y){
 return [origin[0]+(x+10)*C+y*S,-2.18-(x+10)*S+y*C]
}
export function city(box){
 // Keep the draft and its original random sequence. Skip the small
 // duplicate stub at the mouth, already covered by the detailed street.
 build((x,y,z,w,l,h,k,a=0)=>{
  if(w===1800)z=-.35
  else if(y>=0)return
  const [u,v]=world(x,y)
  box(u,v,z,w,l,h,k,a+angle)
 })
}
export const stops=[['Trần Cung · vào ngõ',start],['Cửa ngõ 82',0],['Ngã ba',42],['Sân rào xám · 53 m',53.3],['Cổng 16',58.5],['Máy xúc và sân đất',63.3],['Cột điện góc ngõ',68.3],['Cổng 20',71.6],['Hàng cau',77.6],['Ban công lồng sắt',82.5],['Đoạn mới · 84 m',84],['Cổng mái ngói 25',85.4],['Cổng xanh 35',94],['Rẽ phải',98],['Cửa gỗ và chậu quất',108],['Ban công cong',116],['Cổng sắt số 47',123],['Ô tô vàng',129],['Tường vườn',133.4],['Góc nhà 49',139],['Đường lát gạch',166],['Dây cờ',220],['Ngách về đầu ngõ',290],['Ra Trần Cung',loop],['Trần Cung · đi về hồ',exit]]
const nodes=[origin,...legs.slice(2).map(([x,y])=>world(x,y))]
const line=[[...origin.slice(0,2),exit]]
function add(x,y){
 const [u,v,d]=line.at(-1)
 line.push([x,y,d+hypot(u-x,v-y)])
}
for(let i=1;i<nodes.length;i++){
 const [x,y]=nodes[i],[u,v]=nodes[i-1],next=nodes[i+1]
 if(next){
  const [a,b]=next,L=hypot(u-x,v-y),M=hypot(a-x,b-y)
  const r=min(i>=3&&i<=11?2.5:6,L*.25,M*.25)
  for(let j=0;j<=20;j++){
   const t=j/20,p=r*(1-t)**2/L,q=r*t*t/M
   add(x+p*(u-x)+q*(a-x),y+p*(v-y)+q*(b-y))
  }
 }else add(x,y)
 const label=legs[i+1][2]
 if(i===5)stops.push(['Hồ Nghĩa Tân · ven hồ',line.at(-11)[2]-95],['Góc hồ',line.at(-11)[2]])
 else if(![8,9,10,13].includes(i+1))stops.push([label,line.at(next?-11:-1)[2]])
}
// Follow the same Trần Cung pavement back from the intersection.
const last=line.at(-1)
const back=last[2]+hypot(last[0]-origin[0],last[1]-origin[1])
line.push([origin[0],origin[1],back])
export const end=back-start
stops.push(['Trần Cung · về ngõ 82',back],['Cửa ngõ 82 · kết thúc',end])

// Match the diagonal return street to the gap between the existing facades.
function align(x,y){
 const t=max(0,min(1,(y+24)/12,(-y-6)/6))
 return x-2.94*t*t*(3-2*t)*max(0,min(1,(x-34)/9,(62-x)/10))
}
let alley
export function setPath(points){
 alley=points.map(([x,y,a,d])=>{
  // The detailed side opening is slightly east of the schematic one.
  const shift=max(0,1-Math.abs(d-293)/6)
  return [align(y,-2.18-x)+.68*shift*shift*(3-2*shift),-2.18-x,d]
 })
 if(Math.abs(alley.at(-1)[2]-loop)>.01)throw Error('path.json')
}
function sample(path,d){
 let i=0,j=path.length-1
 while(j-i>1){const m=(i+j)>>1;if(path[m][2]<d)i=m;else j=m}
 const [x,y,l]=path[i],[u,v,r]=path[j],t=(d-l)/(r-l)
 return [x+t*(u-x),y+t*(v-y)]
}
function pos(d){
 if(d<=36)return approach(d)
 if(d<loop-36){
  const p=sample(alley,d),u=min(d,loop-d),t=max(0,1-(u-36)/3)
  return [p[0]+t*(u-p[0]),p[1]+t*(-2.18-p[1])]
 }
 if(d<=exit)return approach(loop-d)
 if(d>=back)return approach(d-end)
 return sample(line,d)
}
export function route(d){
 const [x,y]=pos(d),a=pos(d-.32),b=pos(d+.32)
 return [x,y,atan2(b[0]-a[0],b[1]-a[1])]
}
// Rotate the original 338 m mesh into the detailed building coordinate system.
// Omit the duplicate entrance and keep the return lane behind the right row.
export function remainder(a,extended=true,inner=false){
 let off=0
 for(let i=0;i<a.length;i+=18){
  let x=(a[i+1]+a[i+7]+a[i+13])/3,y=-2.18-(a[i]+a[i+6]+a[i+12])/3
  if(inner&&y>=12.55&&x>60){
   const along=.9503*(x-72.5)+.31125*(y-25)
   const across=.9503*(y-25)-.31125*(x-72.5)
   if((x<81.8&&y<31)||(along>=-4&&along<37.04&&Math.abs(across)<10.6))continue
  }
  if(extended&&x>=53.2&&x<81.88&&y>-12&&y<12.55)continue
  if(x<53.2&&(x<32||y>-14.3))continue
  for(let j=i;j<i+18;j+=6){
   const u=a[j+1],v=-2.18-a[j]
   a[off++]=align(u,v);a[off++]=v
   for(let k=2;k<6;k++)a[off++]=a[j+k]
  }
 }
 return a.slice(0,off)
}
// The published city generator skips its Trần Cung leg. It lives in the
// separate trancung00–03 mesh. Join at the end of the detailed GLB pavement.
export function boulevard(a){
 let off=0
 for(let i=0;i<a.length;i+=18){
  for(let j=i;j<i+18;j+=6){
   const [u,v]=world(a[j],a[j+1])
   a[j]=u;a[j+1]=min(-40.25,v)
  }
  if(min(a[i+1],a[i+7],a[i+13])>=-40.25)continue
  if(i!==off)a.copyWithin(off,i,i+18)
  off+=18
 }
 return a.slice(0,off)
}
