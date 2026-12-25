// Schematic coordinates in metres, east and north relative to the alley entrance.
export const legs=[
[-10,10,'Đầu ngõ 82',10],[-10,0,'Trần Cung',260],[14,-218,'Nguyễn Phong Sắc',500],[34,-800,'Tô Hiệu · Nghĩa Tân',450],[477,-744,'Công viên Nghĩa Đô',69],[499,-809,'Lối ven hồ',300],[503,-978,'Góc hồ',140],[718,-991,'Nghĩa Đô',82],[681,-918,'Đường trong công viên',48],[724,-897,'Lối ra',12],[719,-886,'Cổng công viên',28],[740,-890,'Nguyễn Văn Huyên',33],[773,-896,'Nguyễn Văn Huyên',400],[817,-498,'Nguyễn Văn Huyên',250],[761,-243,'Hoàng Quốc Việt',750],[12,-250,'Về Trần Cung',33],[14,-218,'3 Trần Cung',0]]
export function build(box){
 let d=0,path=[],stops=[],seed=8,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 box(300,-500,-.16,1800,1600,.2,0x9ba788)
 for(let [i,[x,y,name,len]] of legs.entries()){
 let [u,v]=legs[i+1]||legs[i-1],a=Math.atan2(u-x,v-y)+(len?0:Math.PI),L=Math.hypot(u-x,v-y),c=Math.cos(a),s=Math.sin(a)
 path.push([x,y,a,d]);if(![6,8,9,10,11,13].includes(i))stops.push([d,name])
 if(!len)break
 if(i===1){d+=len;continue}
 let park=i>=4&&i<=11,w=park?2:i===14?14:i===0?3:i===3?6:9
 let put=(r,t,z,b,l,h,k)=>box(x+c*r+s*t,y-s*r+c*t,z,b,l,h,k,a)
 put(0,L/2,-.048+i*.0006,w*2,L+w*2,.1,park?0xd6b790:0x777d82)
 if(!park)for(let j=3;j<L-4;j+=6)put(0,j,.065,.16,3,.01,0xffda82)
 for(let side of [-1,1]){
 if(!park)put(side*(w+2),L/2,.01,4,Math.max(1,L-24),.16,0xccbfae)
 else if(side===1&&i===5) put(36,L/2,-.012,60,L,.1,0x68a8b0)
 for(let j=13;j<L-13;j+=10){
 let X=x+c*side*(w+9)+s*j,Y=y-s*side*(w+9)+c*j
 let corner=legs.slice(1).some(([u,v],n)=>{
 if(n===i)return false
 let [m,o]=legs[n],dx=u-m,dy=v-o,t=Math.max(0,Math.min(1,((X-m)*dx+(Y-o)*dy)/(dx*dx+dy*dy)))
 return Math.hypot(X-m-dx*t,Y-o-dy*t)<17
 })
 if(!park&&!corner&&!(i===12&&side===-1&&j<180)){
 let h=8+Math.floor(rand()*5)*3,r=side*(w+9)
 put(r,j,0,10,9.9,h,[0xe8d5bb,0xbeced2,0xf3e7cf,0xd7aa88][~~(rand()*4)])
 put(r-side*5,j,.2,.2,7,3,0x475563)
 put(r-side*5.6,j,3.25,1.4,9,.38,[0xab5143,0x427673,0x436688][~~(rand()*3)])
 for(let z=4;z<h-1;z+=3){put(r-side*5,j,z,.16,6,1.6,0x536774);put(r-side*5,j,z-.4,1,8,.22,0xfaf5e6)}
 }
 if(!corner&&(park||j%20===13)){
 let r=side*(w+1.7),h=3+rand()*2
 put(r,j,0,.38,.38,h,0x695244)
 put(r,j,h-.5,4,4,2.7,rand()<.5?0x527557:0x709456)
 put(r,j,h+2,2.7,3,1.3,0x87a857)
 }
 }
 }
 d+=len
 }
 return {path,stops}
}
