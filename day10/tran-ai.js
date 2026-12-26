// Trần Cung. Original synthetic material sheets. Distances are model coordinates,
// not a cadastral survey. s increases south from the mouth (Y = -5.25).
// Google Street View Jan 2026, east: 21.04833, .04815, .04798, .04780,
// .04763, .04743, .04722, .04696, .04657. West .04815, .04780, .04763,
// .04722. For the south-west end use Dec 2022 panoramas as a rough reference.
// Upstairs, hidden bays and paving patterns are representative.
const parts=[2,2,2,2,2,3]
async function sheet(i){
 const chunks=await Promise.all(Array.from({length:parts[i]},async(_,j)=>{
  const r=await fetch('tranAI'+i+'-'+String(j).padStart(2,'0'))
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
 const images=await Promise.all(parts.map((_,i)=>sheet(i)))
 const buffers=images.map(()=>[])
 function quad(i,tile,p,reverse=false,kind=-1){
  const n=i?4:2,x=tile%n,y=Math.floor(tile/n)
  const uv=[[0,1],[1,1],[1,0],[0,0]]
  for(const j of [0,1,2,0,2,3]){
   const [X,s,Z]=p[j], [u,v]=uv[j],pad=i?.019:.009
   buffers[i].push(X,-5.25-s,Z,(x+pad+(reverse?1-u:u)*(1-2*pad))/n,(y+pad+v*(1-2*pad))/n,kind)
  }
 }
 for(const row of [east,west]){
  const right=row===west
  let a=0
  for(const [b,t,upper,h] of row){
   if(t<0){a=b;continue}
   const x=right?(a<35?-14.31:-12.35):a<35?-.43:a>=179?4.6:a>=170?1.42:.08
   const z=t===2?4.43:t===5?5.55:t===6?4.92:t===31?5:t===32?2.5:3.94
   function panel(i,id,l,r,lo,hi,X){
    quad(i,id,[[X,l,lo],[X,r,lo],[X,r,hi],[X,l,hi]],right)
   }
   panel(1+(t>>4),t%16,a,b,.145,z,x)
   if(h){
    const count=Math.max(1,Math.round((h-z)/3.1))
    for(let k=0;k<count;k++){
     const X=a<35?-.28:right?-12.39:.12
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
 for(const [a,b,l,r,z] of [[-2.9,35,-11.9,-2.5,.006],[35,216.25,-10.65,-1.05,.08]]){
  const mid=(l+r)/2
  strip(a,b,l,mid,z,null,5.2)
  strip(a,b,mid,r,z,null,6.3)
 }
 for(const [a,b,t] of [[0,25,2],[25,35,3],[35,62,2],[62,80,3],[80,132,2],[132,171,3],[171,205,2]]){
  strip(a,b,a<35?-2.31:-.79,a<35?0:1.55,.156,t,2.6)
 }
 strip(-2.9,35,-14.4,-12.09,.156,2,2.6)
 strip(35,106,-13.25,-10.91,.156,2,2.6)
 strip(106,125,-13.25,-10.91,.156,3,2.6)
 strip(125,205,-13.25,-10.91,.156,2,2.6)
 return buffers.map((a,i)=>({a:new Float32Array(a),img:images[i]}))
}
