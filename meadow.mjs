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
 const court=[[[1,-62.3],[6,-62],[8,-75],[10,-76]],[[6,-62],[7,-44],[18,-40.5],[25,-40.5]],[[7,-44],[24,-49],[29,-49]],[[6,-62],[11,-58]]]
 for(let line of [...data.road,...court])for(let i=1;i<line.length;i++){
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
 let yard=x>0&&x<76&&z>-113&&z< -10
 if(roads.has(key(x,z))||locate(local,x,z))continue
 if(yard&&((x>8&&x<38&&Math.abs(z+84)<11)||(x>23&&x<53&&Math.abs(z+40.5)<5.4)||(Math.abs(x-15.2)<3.7&&Math.abs(z+57.8)<4)))continue
 let y=land.ground(x,z)
 if(y===null||y< -4.13)continue
 let wet=y< -3,patch=.5+.24*Math.sin(x*.72+z*.37)+.23*Math.cos(z*.91-x*.24)
 let h=(.13+patch*.34)*(.58+rnd()*.65)*(yard?.48:wet?1.45:1)
 for(let n=0;n<4;n++)tri(x+rnd()*.15,y-.035,z+rnd()*.15,.021,h*(.65+rnd()*.42),rnd()*6.28,rnd()*.17-.05,wet?0x61804b:[0x829641,0x939944,0x73853e,0xb2ac58][n])
 if(!yard&&rnd()<patch*.13){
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

// Ground shading is evaluated in metres so it stays fixed as the camera moves.
export function soil(model){
 const paths=model.children[5]
 paths.castShadow=false
 for(let i of [4,5]){
 const material=model.children[i].material
 material.customProgramCacheKey=()=> 'soil-'+i
 material.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec2 soilXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsoilXZ=position.xz;')
 shader.fragmentShader=`
 varying vec2 soilXZ;
 float grain(vec2 q){
 vec2 a=floor(q),b=fract(q);b=b*b*(3.-2.*b);
 vec4 d=dot(a,vec2(23.41,51.72))+vec4(0.,23.41,51.72,75.13);
 vec4 h=fract(sin(d)*4317.7);
 return mix(mix(h.x,h.y,b.x),mix(h.z,h.w,b.x),b.y);
 }
 float baseDist(vec2 q,vec2 halfSize){return length(max(abs(q)-halfSize,vec2(0.)));}
 `+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec2 q=soilXZ;
 float grit=grain(q*18.)-.5;
 float patches=grain(q*.56)*.6+grain(q*3.1)*.4-.5;
 float foot=min(baseDist(q-vec2(15.2,-57.8),vec2(3.13)),min(baseDist(q-vec2(41.,-40.5),vec2(11.6,4.35)),baseDist(q-vec2(24.,-84.),vec2(12.,7.6))));
 float shade=1.-.44*exp(-foot*2.35)-.13*exp(-foot*.55);
 diffuseColor.rgb*=shade*(1.+.22*grit+.29*patches);
 ${i===5?'diffuseColor.rgb*=vec3(.76,.78,.79);':'diffuseColor.rgb*=vec3(.88,.96,.83);'}
 `)
 }
 }
}
