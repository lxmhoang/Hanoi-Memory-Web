// Canvas fallback for browsers without GPU acceleration. Triangles share the WebGL vertex format.
export function prepare(a){
 const cells=new Map()
 for(let i=0;i<a.length;i+=18){
 let x=Math.floor(a[i]/9)*9+4.5,y=Math.floor(a[i+1]/9)*9+4.5
 let key=x+4096*y
 let cell=cells.get(key)
 if(!cell){cell={x,y,r:7,ids:[]};cells.set(key,cell)}
 for(let j=i;j<i+18;j+=6)cell.r=Math.max(cell.r,Math.hypot(a[j]-x,a[j+1]-y))
 cell.ids.push(i)
 }
 return {a,cells:[...cells.values()]}
}
export function software(canvas){
 const ctx=canvas.getContext('2d')
 let size,w,h,pic,pixels,depth,uv=new Float64Array(8),atlas
 return function render(objects,X,Y,Z,s,c,p,q,f){
 atlas=render.atlas
 if(w!==canvas.width||h!==canvas.height){
 w=canvas.width;h=canvas.height;pic=ctx.createImageData(w,h);pixels=new Uint32Array(pic.data.buffer);depth=new Float32Array(w*h)
 }
 depth.fill(0);pixels.fill(0)
 let F=h*f/2
 function tri(ax,ay,az,bx,by,bz,cx,cy,cz,k,J){
 let l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),r=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)))
 if(l>r)return
 let t=Math.max(0,Math.ceil(Math.min(ay,by,cy))),b=Math.min(h-1,Math.floor(Math.max(ay,by,cy)))
 if(t>b)return
 let det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
 if(Math.abs(det)<.001)return
 let ux=(cy-ay)/det,uy=(ax-cx)/det,vx=(ay-by)/det,vy=(bx-ax)/det
 for(let y=t;y<=b;y++){
 let u=(l-ax)*ux+(y-ay)*uy,v=(l-ax)*vx+(y-ay)*vy
 for(let x=l,j=y*w+l;x<=r;x++,j++,u+=ux,v+=vx){
 if(u<-.00001||v<-.00001||u+v>1.00001)continue
 let z=az+(bz-az)*u+(cz-az)*v
 if(z>depth[j]){
 if(k!==null)pixels[j]=k
 else{
  const A=(1-u-v)*az/z,B=u*bz/z,C=v*cz/z
  const tx=(A*uv[0]+B*uv[J-2]+C*uv[J])*size,ty=(A*uv[1]+B*uv[J-1]+C*uv[J+1])*size
  const texel=atlas[((ty|0)+size)%size*size+((tx|0)+size)%size]
  if((texel>>>24)<77)continue
  pixels[j]=texel
 }
 depth[j]=z
 }
 }
 }
 }
 let points=new Float64Array(9),out=new Float64Array(12)
 for(let {a,cells,texture,size:width} of objects)for(let cell of cells){
 atlas=texture||render.atlas;size=width||3072
 let dx=cell.x-X,dy=cell.y-Y,d=s*dx+c*dy
 if(d< -cell.r-2||d>120+cell.r||Math.abs(dx*c-dy*s)>Math.max(0,d)*w/(F*1.6)+cell.r*2.6+5)continue
 for(let i of cell.ids){
 let count=0
 for(let j=0;j<3;j++){
 let m=i+6*j,x=a[m]-X,y=a[m+1]-Y,z=a[m+2]-Z,b=s*x+c*y
 points[j*3]=(x*c-y*s)*F;points[j*3+1]=-(b*p+z*q)*F;points[j*3+2]=b*q-z*p
 if(points[j*3+2]>.08)count++
 }
 if(!count)continue
 if(d>19&&Math.abs((points[3]-points[0])*(points[7]-points[1])-(points[4]-points[1])*(points[6]-points[0]))<d*d*.5)continue
 let n=0,lit=a[i+5]<0&&atlas
 for(let j=0;j<9;j+=3){
 let prev=(j+6)%9,A=points[prev+2],B=points[j+2]
 if((A>.08)!==(B>.08)){
 let t=(.08-A)/(B-A)
 if(lit)for(let r=0;r<2;r++)uv[n/3*2+r]=a[i+prev*2+3+r]*(1-t)+a[i+j*2+3+r]*t
 out[n++]=w*.5+(points[prev]*(1-t)+points[j]*t)/.08;out[n++]=h*.5+(points[prev+1]*(1-t)+points[j+1]*t)/.08;out[n++]=12.5
 }
 if(B>.08){if(lit){uv[n/3*2]=a[i+j*2+3];uv[n/3*2+1]=a[i+j*2+4]}out[n++]=w*.5+points[j]/B;out[n++]=h*.5+points[j+1]/B;out[n++]=1/B}
 }
 let k=lit?null:0xff000000|(Math.min(255,a[i+5]*255)<<16)|(Math.min(255,a[i+4]*255)<<8)|Math.min(255,a[i+3]*255)
 for(let j=6;j<n;j+=3)tri(out[0],out[1],out[2],out[j-3],out[j-2],out[j-1],out[j],out[j+1],out[j+2],k,j/3*2)
 }
 }
 if(render.shade&&Y<0&&Y> -170&&X> -44&&X<28){
  const rgba=pic.data
  for(let y=0;y<h;y++){
   const v=(y-h*.5)/F,b=q-p*v
   for(let x=0,j=y*w;x<w;x++,j++){
    if(!depth[j])continue
    const d=1/depth[j],r=(x-w*.5)/F
    const wy=Y+(c*b-s*r)*d,wx=X+(s*b+c*r)*d
    if(wy>=-32||wy<=-92||wx<=-18||wx>=3)continue
    const z=Z-(p+q*v)*d
    if(z>3)continue
    const t=Math.min(1,(-32-wy)/12,(92+wy)/12)
    const L=render.shade[4*((((wy+94)*32)|0)*768+(((wx+20)*32)|0))]/255
    const m=Math.min(1,Math.max(0,(z-.22)/1.78)),shade=1-t+t*m*.86,k=t*(1-m)
    rgba[j*4]*=shade+k*(.56+.63*L)
    rgba[j*4+1]*=shade+k*(.61+.56*L)
    rgba[j*4+2]*=shade+k*(.69+.44*L)
   }
  }
 }
 ctx.putImageData(pic,0,0)
 }
}
