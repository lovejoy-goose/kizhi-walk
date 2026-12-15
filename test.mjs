import {world} from './walk.mjs'
import {meshes,j,raw} from './read.mjs'
import fs from 'node:fs'
import {point,doorway,locate} from './locations.mjs'
let houses=JSON.parse(fs.readFileSync('houses.json'))
let w=world(meshes,houses)
function test(points){
 let [x,z]=points[0],p={x,z,y:w.level(x,z)}
 for(let [u,v] of points.slice(1)){
 w.move(p,u-p.x,v-p.z)
 if(Math.hypot(p.x-u,p.z-v)>.02){console.log('blocked',p,'target',u,v);process.exitCode=1;return}
 }
 console.log('ok',p)
}
test([[-10,-62.25],[6,-62.25],[6,-74],[10.07,-74],[10.07,-84],[25,-84],[29,-84]])
test([[25,-84],[10.07,-84],[10.07,-74]])
test([[6,-62],[6,-42],[18,-42],[18,-40.5],[24,-40.5],[44,-40.5],[47,-40.5]])
test([[44,-40.5],[22,-40.5]])
test([[15.2,-64],[15.2,-60.25]])
test([[15.2,-51],[15.2,-55.47]])
console.log(j.images.length)
test([[6,-94],[10.07,-94],[10.07,-84],[22,-84]])
test([[22,-84],[10.07,-84],[10.07,-94]])
test([[6,-62.25],[-10,-62.25]])
let c=JSON.parse((await import('node:fs')).readFileSync('catalog.json'))
for(let n of j.nodes.filter(n=>n.extras?.icon)){
 let k=n.extras.icon
 if(k<105&&(c[k].title!==n.extras.title||c[k].url!==n.extras.url))throw Error(k)
 let photo=j.materials[j.meshes[n.mesh].primitives[0].material].pbrMetallicRoughness.baseColorTexture.index
 let file=k<105?'photos/'+k+'.jpg':k===105?'savin.jpg':'w2.jpg'
 if(!raw(j.images[photo].bufferView).equals((await import('node:fs')).readFileSync(file)))throw Error(file)
}
console.log('Icons checked:',j.nodes.filter(n=>n.extras?.icon).length)

let ok=0,bad=0
for(let h of houses){
 const [x,z]=doorway(h,true),[X,Z]=doorway(h),p={x,z,y:w.level(x,z)}
 let issue=[]
 if(p.y===null||w.blocked(x,z,p.y))issue.push('outside')
 if(locate(houses,x,z)?.h.i!==h.i)issue.push('approach')
 const vel=[X-x,Z-z]
 w.move(p,...vel)
 if(Math.hypot(p.x-X,p.z-Z)>.01||Math.abs(p.y-h.y)>.01||w.blocked(X,Z,h.y))issue.push('enter')
 if(locate(houses,p.x,p.z)?.h.i!==h.i)issue.push('wrong')
 w.move(p,-vel[0],-vel[1])
 if(Math.hypot(p.x-x,p.z-z)>.01)issue.push('leave')
 if(h.floors===2&&w.blocked(X,Z,h.y+h.height))issue.push('upper')
 if(issue.length){console.log(h.i,issue,h.y,h.base);bad++}else ok++
}
console.log('houses verified',ok,'failed',bad)
if(bad)process.exitCode=1
// Confirm a continuous stone core from below terrain to the timber sill.
const wall=JSON.parse(fs.readFileSync('data.json')).wall,vertices=meshes[3].geometry.attributes.position.array
let cores=[],samples=0,drop=0
for(let k=0;k<vertices.length;k+=9){
 let a=vertices.subarray(k,k+9)
 if([1,4,7].every(i=>Math.abs(a[i]+4.55)<.001))cores.push(a)
}
function covers(x,z){
 return cores.some(([a,,b,c,,d,e,,f])=>{
 let det=(c-a)*(f-b)-(d-b)*(e-a),u=((x-a)*(f-b)-(z-b)*(e-a))/det,v=((z-b)*(c-a)-(x-a)*(d-b))/det
 return u>=-1e-5&&v>=-1e-5&&u+v<=1.00001
 })
}
for(let i=0;i<wall.length;i++){
 let [x,z]=wall[i],[u,v]=wall[(i+1)%wall.length],l=Math.hypot(u-x,v-z)
 for(let t=0;t<l;t+=.1){
 if(l>60&&t>15&&t<17.7)continue
 let a=x+(u-x)*t/l,b=z+(v-z)*t/l,y=w.ground(a,b)
 if(y===null||y<=-4.55||!covers(a,b))throw Error('Wall gap '+[a,b,y])
 samples++;drop=Math.max(drop,-y)
 }}
console.log('Wall samples',samples,'max slope drop',drop)

// Inspect actual exported corners, including the low side of each footprint.
let posts=0,foundations=0
for(const h of houses){
 const node=j.nodes.find(n=>n.extras?.house===h.i)
 const vertices=meshes[node.mesh].geometry.attributes.position.array
 function check(u,v,width,depth,top){
 for(const du of [-width/2,width/2])for(const dv of [-depth/2,depth/2]){
 const [x,z]=point(h,u+du,v+dv)
 let bottom=Infinity,cap=false
 for(let k=0;k<vertices.length;k+=3){
 if(Math.abs(vertices[k]-x)>.001||Math.abs(vertices[k+2]-z)>.001)continue
 bottom=Math.min(bottom,vertices[k+1])
 if(Math.abs(vertices[k+1]-h.y-top)<.002)cap=true
 }
 let ground=w.ground(x,z)??-4.30 // Lake surface outside the triangulated shore.
 if(ground===null||bottom>ground+.002||!cap)throw Error('Unsupported '+[h.i,u,v,x,z,bottom,ground,cap])
 }
 }
 check(0,0,h.L-.11,h.W-.11,-.02)
 foundations++
 for(const [u,v,width,top] of h.supports){
 check(u,v,width,width,top)
 posts++
 }
}
console.log('Foundations',foundations,'posts',posts)
