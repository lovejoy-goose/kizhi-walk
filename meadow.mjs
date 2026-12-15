import * as T from 'three'
import {locate} from './locations.mjs'
export function meadow(scene,land,houses,data){
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const wind={value:0}
 material.onBeforeCompile=shader=>{
 shader.uniforms.wind=wind
 shader.vertexShader='uniform float wind; attribute float bend;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 float gust=sin(position.x*.69+position.z*.43-wind*1.95)+.36*sin(position.z*1.3-wind*3.1);
 transformed.x+=bend*gust*.125;
 transformed.z+=bend*gust*.042;
 `)
 }
 const tiles=new Map(),roads=new Set(),key=(x,z)=>Math.floor(x)+10000*Math.floor(z)
 for(let line of data.road)for(let i=1;i<line.length;i++){
 let [x,z]=line[i-1],[u,v]=line[i],n=Math.ceil(Math.hypot(u-x,v-z)*2)
 for(let j=0;j<n;j++)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)roads.add(key(x+a+(u-x)*j/n,z+b+(v-z)*j/n))
 }
 function tile(i,j){
 let seed=1+Math.abs(i*73856093^j*19349663)%2147483646,rnd=()=> (seed=seed*16807%2147483647)/2147483647
 let pos=[],col=[],bend=[],c=new T.Color(),local=houses.filter(h=>Math.hypot(i*12+6-h.x,j*12+6-h.z)<h.W+h.L+18)
 function tri(x,y,z,w,h,a,b,color){
 let dx=Math.cos(a)*w,dz=Math.sin(a)*w
 bend.push(0,0,h)
 pos.push(x-dx,y,z-dz,x+dx,y,z+dz,x+b,y+h,z-dx)
 c.set(color);for(let f of [.62,.72,1.15])col.push(c.r*f,c.g*f,c.b*f)
 }
 for(let k=0;k<510;k++){
 let x=(i+rnd())*12,z=(j+rnd())*12
 if(roads.has(key(x,z))||x>0&&x<76&&z>-113&&z< -10||locate(local,x,z))continue
 let y=land.ground(x,z)
 if(y===null||y< -4.13)continue
 let wet=y< -3,patch=.5+.24*Math.sin(x*.72+z*.37)+.23*Math.cos(z*.91-x*.24)
 let h=(.13+patch*.34)*(.58+rnd()*.65)*(wet?1.45:1)
 for(let n=0;n<4;n++)tri(x+rnd()*.15,y-.035,z+rnd()*.15,.021,h*(.65+rnd()*.42),rnd()*6.28,rnd()*.17-.05,wet?0x61804b:[0x829641,0x939944,0x73853e,0xb2ac58][n])
 if(rnd()<patch*.13){
 tri(x,y-.025,z,.009,h,0,0,0x648033)
 let color=wet?(rnd()<.6?0xfff5dc:0x84b9ee):(rnd()<.5?0x8969c3:0xffc833)
 for(let a of [0,1.57])tri(x,y+h-.056,z,.037,.071,a,.007,color)
 }}
 let g=new T.BufferGeometry()
 for(let [k,v] of [['position',pos],['color',col]])g.setAttribute(k,new T.Float32BufferAttribute(v,3))
 g.setAttribute('bend',new T.Float32BufferAttribute(bend,1))
 g.computeVertexNormals()
 let mesh=new T.Mesh(g,material);mesh.receiveShadow=true;scene.add(mesh);return mesh
 }
 let last=''
 return (x,z,visible,time)=>{
 wind.value=time
 let a=Math.floor(x/12),b=Math.floor(z/12),id=visible?[a,b].join(','):''
 if(last===id)return
 last=id
 let keep=new Set()
 if(visible)for(let i=a-2;i<=a+2;i++)for(let j=b-2;j<=b+2;j++){
 let k=i+j*10000;keep.add(k);if(!tiles.has(k))tiles.set(k,tile(i,j))
 }
 for(let [k,m] of tiles)if(!keep.has(k)){scene.remove(m);m.geometry.dispose();tiles.delete(k)}
 }
}
