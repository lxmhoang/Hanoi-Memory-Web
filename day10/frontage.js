// Synthetic photographic atlas, not on-site documentation. All distances in metres.
export async function frontage(){
 const chunks=await Promise.all(['00','01','02'].map(async n=>{
  const res=await fetch('front.webp.'+n)
  if(!res.ok)throw Error('Ảnh mặt tiền '+n)
  return res.arrayBuffer()
 }))
 const img=new Image(),src=URL.createObjectURL(new Blob(chunks,{type:'image/webp'}))
 try{img.src=src;await img.decode()}finally{URL.revokeObjectURL(src)}
 const vertices=[]
 // left, right, sign bottom, upper floor start, parapet
 const shops=[[.03,6.48,3.16,4.36,7.56],[6.52,10.48,2.67,3.44,3.44],
  [10.52,14.48,3.05,5.55,8.54],[14.52,18.48,3.08,4.92,8.48],
  [18.52,22.48,3.02,4.23,8.74],[22.52,26.48,3.01,4.27,7.74],[26.52,29.49,3,4.24,7.64]]
 shops.forEach(([l,r,base,top,h],i)=>{
  const u0=[3,317,630,946][i%4],u1=[309,622,938,1250][i%4]
  const [low,high,roof,ground]=i<4?[374,295,3,623]:[966,887,631,1250]
  function quad(x,y,b,t,u,v,U,V){
   const pts=[[x,l,b,u,V],[y,r,b,U,V],[y,r,t,U,v],[x,l,t,u,v]]
   for(const j of [0,1,2,0,2,3]){
    const [X,Y,Z,A,B]=pts[j]
    vertices.push(X,-5.25-Y,Z,A/img.width,B/img.height,-1)
   }
  }
  function panel(x,b,t,v,V){
   quad(x,x,b,t,u0,v,u1,V)
   for(const edge of [l,r]){
    const u=edge===l?u0:u1-4
    for(const j of [0,1,2,0,2,3]){
     vertices.push(j===0||j===3?x:.01,-5.25-edge,j<2?b:t,(u+(j===1||j===2?4:0))/img.width,(j<2?V:v)/img.height,-1)
    }
   }
  }
  panel(-.149,.15,base,low,ground)
  panel(i===0?-.39:-.337,base,top,high,low)
  if(h>top)panel(-.115,top,h,roof,high)
 })
 return {a:new Float32Array(vertices),img}
}
