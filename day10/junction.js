// Alley coordinates: +x goes into the alley, +y heads north. GLB uses Y up, +Z south.
const R=4.5, laneY=-2.18, streetX=-5.85, south=-5.25
const cx=streetX+R, cy=laneY-R, bend=cx-R*Math.PI/2
export const start=bend+(south-30-cy), end=51
export function route(d){
 if(d<=bend)return [streetX,cy+d-bend,0]
 if(d>=cx)return [d,laneY,Math.PI/2]
 const t=(d-bend)/R
 return [cx-R*Math.cos(t),cy+R*Math.sin(t),t]
}
// Read the existing, uncompressed Blender export in place. No second copy of the street.
export async function street(){
 const response=await fetch('../trancung30m.glb?v=2')
 if(!response.ok)throw Error('Trần Cung '+response.status)
 const bytes=await response.arrayBuffer(), dv=new DataView(bytes)
 if(dv.getUint32(0,true)!==0x46546c67)throw Error('GLB')
 const len=dv.getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,len)))
 function data(i){
  const b=doc.bufferViews[i]
  return new Uint8Array(bytes,28+len+(b.byteOffset||0),b.byteLength)
 }
 function read(i){
  const a=doc.accessors[i],view=data(a.bufferView)
  const T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType]
  return new T(bytes,view.byteOffset+(a.byteOffset||0),a.count*({VEC3:3,VEC2:2,SCALAR:1}[a.type]))
 }
 const images=await Promise.all(doc.images.map(async im=>{
  const img=new Image(),src=URL.createObjectURL(new Blob([data(im.bufferView)],{type:im.mimeType}))
  try{img.src=src;await img.decode();return img}finally{URL.revokeObjectURL(src)}
 }))
 const groups=images.map(()=>[])
 for(const node of doc.nodes)for(const pr of doc.meshes[node.mesh].primitives){
  const material=doc.materials[pr.material],mat=material.pbrMetallicRoughness
  const tex=mat.baseColorTexture,group=tex?doc.textures[tex.index].source:0
  const color=(mat.baseColorFactor||[1,1,1]).map(k=>Math.pow(k,1/2.2))
  const pos=read(pr.attributes.POSITION),uv=tex&&read(pr.attributes.TEXCOORD_0)
  const indices=read(pr.indices),a=new Float32Array(indices.length*6)
  const [tx,ty,tz]=node.translation||[0,0,0],[i,j,k,w]=node.rotation||[0,0,0,1]
  for(let h=0;h<indices.length;h++){
   const v=indices[h],p=h*6,x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2]
   const u=2*(j*z-k*y),b=2*(k*x-i*z),c=2*(i*y-j*x)
   const east=x+w*u+j*c-k*b+tx,up=y+w*b+k*u-i*c+ty
   let along=z+w*c+i*b-j*u+tz
   // Cut back only the east kerb at the crossing. Extend the asphalt and west pavement north.
   
   if(node.name==='TranCung30m_west_road'&&Math.abs(along+3)<.001&&h<162){
    const eastKerb=(h>=36&&h<90)||(h>=108&&h<126)
    if(eastKerb)along=-.37
   }
   a[p]=east-7.2;a[p+1]=south-along;a[p+2]=up
   if(tex){a[p+3]=uv[2*v];a[p+4]=uv[2*v+1];a[p+5]=-1}
   else{a[p+3]=color[0];a[p+4]=color[1];a[p+5]=color[2]}
  }
  groups[group].push(a)
  if(node.name==='TranCung30m_west_road'){
   // Mirror the paving outside the model, leaving UV scale on the real section intact.
   for(const dir of [-1,1]){
    const paving=[]
    for(let t=0;t<54;t++){
     if(dir===1&&((t>=12&&t<30)||(t>=36&&t<42)))continue
     for(let r=t*18;r<t*18+18;r+=6){
      const y=2*(south+(dir===1?3:-35))-a[r+1]
      paving.push(a[r],y,a[r+2]-.001,a[r+3],a[r+4],a[r+5])
     }
    }
    groups[group].push(new Float32Array(paving))
   }
  }
 }
 return groups.map((list,j)=>{
  const a=new Float32Array(list.reduce((n,t)=>n+t.length,0))
  let off=0
  for(const t of list){a.set(t,off);off+=t.length}
  return {a,img:images[j]}
 })
}
// Keep the original triangle order through the bake pass. Move only the scenery
// that used to close the entrance, and meet the two ground slabs at x = -2.5.
export function openMouth(a){
 let off=0
 const trees=[],far=[]
 for(let i=0;i<a.length;i+=18){
  const x=(a[i]+a[i+6]+a[i+12])/3,y=(a[i+1]+a[i+7]+a[i+13])/3
  const floor=i>=157*18&&i<169*18
  if(i>=460000*18&&i<501000*18&&x<-.12){
   if(i>=464000*18&&i<498159*18&&y<-1){
    for(let j=i;j<i+18;j++)trees.push(a[j])
   }else if(y>-.7&&x>-8.85){
    for(let j=i;j<i+18;j+=6)far.push(a[j+1],-a[j],a[j+2],a[j+3],a[j+4],a[j+5])
   }
   continue
  }
  for(let j=i;j<i+18;j+=6){
   if(floor&&a[j]<-2.5){
    if(a[j+5]<0)a[j+3]+=231/3072
    a[j]=-2.5
   }
   if(i>=501000*18&&i<506000*18&&a[j]<0)a[j]=0
  }
  if(off!==i)a.copyWithin(off,i,i+18)
  off+=18
 }
 // Reuse the existing distant context beyond the playable boundaries.
 const parts=[a.subarray(0,off)]
 function instance(source,x,y,sx,sy,sz){
  let t=new Float32Array(source)
  for(let j=0;j<t.length;j+=6){
   t[j]=x+t[j]*sx;t[j+1]=y+t[j+1]*sy;t[j+2]*=sz
  }
  parts.push(t)
 }
 for(let j=0;j<4;j++){
  instance(far,0,8.65*j,1,1,1-.105*j)
  instance(far,-14.8,8.65*j,-1,1,.72+.09*j)
  instance(far,0,-39.6-8.65*j,1,-1,.8)
  instance(far,-14.8,-39.6-8.65*j,-1,-1,.93)
 }
 for(const [x,y,k] of [[-13.7,1,1],[-13.7,7,1.27],[-1.24,6,.9],[-1,13,1.27],[-12.5,19,1.65],[-3,24,1.45],[-10,31,1.9],[-12,-43,1.18],[-2,-46,1.3],[-8,-54,1.9]]){
  instance(trees,x+4*k,y+4.72*k,k,k,k)
 }
 // Turn the existing background facades across the distant ends of the scene.
 for(const sign of [-1,1])for(let n=0;n<3;n++){
  const proxy=new Float32Array(far)
  for(let j=0;j<proxy.length;j+=6){
   const t=proxy[j]
   proxy[j]=proxy[j+1]-19+8.65*n
   proxy[j+1]=(sign>0?35.5:-61)+sign*t
   proxy[j+2]*=.72+.13*n
  }
  parts.push(proxy)
 }
 const joined=new Float32Array(parts.reduce((size,t)=>size+t.length,0))
 off=0
 for(const t of parts){joined.set(t,off);off+=t.length}
 return joined
}
