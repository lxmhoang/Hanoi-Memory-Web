// Trần Cung only. Approximate dimensions in metres. s starts at the alley mouth.
const half=4,walk=4,roadZ=.065,top=roadZ+.12
const mix=s=>Math.max(0,Math.min(1,(s-35)/25))
export const center=s=>-8+2.15*mix(s)
export const front=(s,west)=>center(s)+(west?-1:1)*(half+walk)

// Align the two source scenes before building collision grids. Keep the alley
// and cross streets in their original world coordinates. Retire buried kerbs.
export function fitStreet(a,near){
 for(let i=0;i<a.length;i+=18){
  const h=Math.max(a[i+2],a[i+8],a[i+14])
  for(let j=i;j<i+18;j+=6){
   const x=a[j],s=-5.25-a[j+1]
   if(s>216.26)continue
   const u=x-(near?-7.2:-5.85),r=Math.abs(u),sign=Math.sign(u)
   const curb=near?4.7:4.8
   const oldFront=near?(sign>0?6.77:7.11):(sign>0?5.93:6.5)
   // Trunk centre lines measured in each source mesh.
   const root=near?5.12:5.27,anchor=root+.41
   const d=r<root-.41?r*4.59/(root-.41):r<anchor?5+r-root:
     r<oldFront?5.41+2.59*(r-anchor)/(oldFront-anchor):half+walk+r-oldFront
   a[j]=center(s)+sign*d
   if(h<.181&&r<=curb+.32&&s>=-3.01)a[j+2]=Math.min(a[j+2],.05)
   if(h<.181&&r<=curb+.32&&near&&s< -3)a[j]=x
  }
 }
 return a
}

// Seamless pointy-top hexagons, ~29 cm across. Procedural joints and patina.
function paving(){
 const tile=document.createElement('canvas')
 tile.width=tile.height=768
 const ctx=tile.getContext('2d'),im=ctx.createImageData(768,768)
 let seed=82
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5
 for(let y=0;y<768;y++)for(let x=0;x<768;x++){
  const u=x/48,v=y/48
  let dist=Infinity,id=0
  for(let k=0;k<2;k++){
   const a=Math.round(u-.5*k),b=Math.round(v-.5*k)
   const dx=Math.abs(u-a-.5*k),dy=Math.abs(v-b-.5*k)
   const d=Math.max(dx,.5*dx+1.5*dy)
   if(d<dist){dist=d;id=(a%16)+17*(b%16)+289*k}
  }
  const grain=noise(),joint=dist+grain*.018
  const l=153+grain*34+8*Math.sin(id*47)+6*Math.cos(u*1.571)*Math.sin(v*3.142)
    -(joint>.482?43:joint>.464?12:0)
  im.data.set([l+4,l+1,l-3,255],4*(y*768+x))
 }
 ctx.putImageData(im,0,0)
 return tile
}
export function section(){
 const base=[],tiles=[],paint=[]
 function quad(dst,p,c){
  for(const i of [0,1,2,0,2,3]){
   const [x,s,z]=p[i]
   dst.push(center(s)+x,-5.25-s,z,...(c||[i===1||i===2?1:0,i<2?0:1,-3]))
  }
 }
 function flat(dst,a,b,l,r,z,col){
  quad(dst,[[l,a,z],[r,a,z],[r,b,z],[l,b,z]],col)
 }
 for(const [a,b] of [[-3,0],[0,35],[35,60],[60,205],[205,216.25]]){
  flat(base,a,b,-half,half,roadZ,[.44,.45,.46])
  for(const side of [-1,1]){
   if((a<0&&side===1)||a>=205)continue
   const edge=side*half,lip=edge+side*.42,back=side*(half+walk)
   const n=Math.ceil((b-a)/4)
   for(let k=0;k<n;k++)flat(tiles,a+(b-a)*k/n,a+(b-a)*(k+1)/n,lip,back,top)
   // Rounded concrete apron entirely inside the four metre footway.
   const profile=[[0,0],[.07,.008],[.32,.105],[.42,.12]]
   for(let j=1;j<profile.length;j++){
    const [u,z]=profile[j-1],[v,h]=profile[j],l=edge+side*u,r=edge+side*v
    const gray=[0,.42,.54,.63][j]
    quad(base,[[l,a,roadZ+z],[l,b,roadZ+z],[r,b,roadZ+h],[r,a,roadZ+h]],[gray,gray-.013,gray-.034])
   }
  }
 }
 // Flush apron up to the existing alley slab at x=-2.5. No kerb across it.
 flat(base,-5.25,0,4,5.5,.012,[.53,.52,.51])
 // Paint above both the plain and the textured asphalt, stopping before HQV.
 for(let s=1;s<205;s+=6){
  const cut=[s,...[35,60].filter(t=>t>s&&t<s+3),s+3]
  for(let i=1;i<cut.length;i++)flat(paint,cut[i-1],cut[i],-.075,.075,roadZ+.013,[.99,.76,.18])
 }
 return {base:new Float32Array(base),paint:new Float32Array(paint),pavers:{a:new Float32Array(tiles),img:paving()}}
}
