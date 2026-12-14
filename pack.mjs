import fs from 'node:fs'
import {png} from './png.mjs'
let src=fs.readFileSync('base.glb'),end=20+src.readUInt32LE(12),j=JSON.parse(src.toString('utf8',20,end)),bin=src.subarray(end+8)
let seed=1003,rand=()=> (seed=seed*16807%2147483647)/2147483647
function grid(w,h){
 let d=Float32Array.from({length:w*h},()=>rand()-.5)
 return (u,v)=>{
 let x=(u+8)%1*w,y=(v+8)%1*h,i=Math.floor(x),k=Math.floor(y),f=x-i,g=y-k
 let a=i,b=(i+1)%w,c=k*w,e=((k+1)%h)*w
 f=f*f*(3-2*f);g=g*g*(3-2*g)
 return (1-g)*(d[c+a]*(1-f)+d[c+b]*f)+g*(d[e+a]*(1-f)+d[e+b]*f)}
}
j.images=[];j.textures=[];j.samplers=[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}]
for(let t=0;t<2;t++){
 let n=512,img=Buffer.alloc(n*(n*3+1)),tex=Buffer.alloc(n*n)
 let a=grid(5,5),b=grid(11,13),c=grid(t?43:7,t?43:90),e=grid(t?138:22,t?138:275),k=grid(4,17)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 let u=x/n,v=y/n,p=v+.036*a(u,v)+.008*b(u,v),noise=t?
 .17*a(u,v)+.13*b(u,v)+.135*c(u,v)+.13*e(u,v)+.2*(rand()-.5):
 .13*k(u,p)+.19*c(u,p)+.235*e(u,p)+.07*Math.sin(p*2*Math.PI*73+3*c(u,p))+.08*(rand()-.5)
 let idx=y*(n*3+1)+x*3+1,val=Math.round(Math.min(1,.845+noise)*255)
 img[idx]=img[idx+1]=img[idx+2]=tex[y*n+x]=val
 }
 fs.writeFileSync('tex'+t,tex)
 let file=png(n,n,img)
 j.images.push({mimeType:'image/png',name:t?'Meadow':'Pine grain',bufferView:j.bufferViews.length})
 j.bufferViews.push({buffer:0,byteOffset:bin.length,byteLength:file.length})
 j.textures.push({sampler:0,source:t})
 bin=Buffer.concat([bin,file,Buffer.alloc((4-file.length%4)%4)])
}
let extras=[],len=bin.length
for(let [i,m] of j.meshes.entries()){
 const pr=m.primitives[0],att=pr.attributes,mat=j.materials[pr.material],p=mat.pbrMetallicRoughness,nd=j.nodes.find(n=>n.mesh===i)
 mat.name=nd.name
 if(nd.extras?.icon){
  let id=nd.extras.icon
  let file=fs.readFileSync(id===105?'savin.jpg':id===106?'w2.jpg':'photos/'+id+'.jpg')
  if(id>=105)Object.assign(nd.extras,id===105?{title:'Покровская церковь · нижние ряды',url:'https://commons.wikimedia.org/wiki/File:Kizhi_06-2017_img03_Intercession_Church_iconostasis.jpg',credit:'A.Savin, Wikipedia · Free Art License'}:{title:'Покровская церковь · верхний ряд',url:'https://commons.wikimedia.org/wiki/File:Kishi_summer_church_interior.jpg',credit:'MatthiasKabel · CC BY-SA 3.0'})
  else nd.extras.credit='Музей-заповедник «Кижи»'
  j.images.push({mimeType:'image/jpeg',name:nd.extras.title,bufferView:j.bufferViews.length})
  j.bufferViews.push({buffer:0,byteOffset:len,byteLength:file.length})
  p.baseColorTexture={index:j.textures.length}
  j.textures.push({sampler:1,source:j.images.length-1})
  let pad=Buffer.alloc((4-file.length%4)%4);len+=file.length+pad.length;extras.push(file,pad)
  mat.extensions={KHR_materials_unlit:{}}
 }else if(att.TEXCOORD_0!==undefined)p.baseColorTexture={index:i===4?1:0}
 if(i===8){p.roughnessFactor=.18;p.metallicFactor=.27}
 if(att.NORMAL!==undefined){
 let ac=j.accessors[att.NORMAL],v=j.bufferViews[ac.bufferView],a=new Float32Array(bin.buffer,bin.byteOffset+v.byteOffset,ac.count*3)
 for(let k=0;k<a.length;k+=3)if(a[k]**2+a[k+1]**2+a[k+2]**2<.99){a[k]=a[k+2]=0;a[k+1]=1}
 }
}
j.samplers.push({magFilter:9729,minFilter:9987,wrapS:33071,wrapT:33071})
j.extensionsUsed=[...new Set([...(j.extensionsUsed||[]),'KHR_materials_unlit'])]
bin=Buffer.concat([bin,...extras])
j.buffers[0].byteLength=bin.length
let doc=Buffer.from(JSON.stringify(j)),pad=Buffer.alloc((4-doc.length%4)%4,32),head=Buffer.from(src.subarray(0,20)),chunk=Buffer.from(src.subarray(end,end+8))
head.writeUInt32LE(28+doc.length+pad.length+bin.length,8);head.writeUInt32LE(doc.length+pad.length,12);chunk.writeUInt32LE(bin.length)
fs.writeFileSync('dist/Kizhi-Island.glb',Buffer.concat([head,doc,pad,chunk,bin]))
