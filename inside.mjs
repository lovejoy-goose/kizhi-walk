import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import fs from 'node:fs'
const scene=new T.Scene(),P=Math.PI,C=Math.cos,S=Math.sin
let seed=1714,rand=()=> (seed=seed*16807%2147483647)/2147483647
let pos=[],colors=[],mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide})
let origin=new T.Matrix4(),local=(x,z,a=0)=>origin=new T.Matrix4().makeRotationY(-a).setPosition(x,0,z)
function add(g,c,x,y,z,a=0,b=0){
 let m=new T.Matrix4().makeRotationFromEuler(new T.Euler(b,a,0,'YXZ')).setPosition(x,y,z)
 g.applyMatrix4(m.premultiply(origin))
 let col=new T.Color(c),v=g.attributes.position.array
 for(let i=0;i<(g.index?.count??v.length/3);i++){
 let j=3*(g.index?g.index.array[i]:i);pos.push(v[j],v[j+1],v[j+2]);colors.push(col.r,col.g,col.b)}
}
function finish(name){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();g.computeBoundingBox()
 if(!pos.every(Number.isFinite))throw Error(name)
 let mesh=new T.Mesh(g,mat.clone());mesh.name=name;scene.add(mesh);console.log(name,pos.length/9,g.boundingBox.max.y);pos=[];colors=[];local(0,0)
}
const wood=0x886249,light=0xb08b66,dark=0x49382e,roof=0x756453,ash=0xaaa79c,silver=0xbcb8aa
function box(x,y,z,w,h,l,c,a=0,b=0){add(new T.BoxGeometry(w,h,l),c,x,y+h/2,z,a,b)}
function cyl(x,y,z,r,h,c,t=r,n=8){add(new T.CylinderGeometry(t,r,h,n),c,x,y+h/2,z,P/n)}
function beam(x,y,z,l,a,c,r=.154){
 let g=new T.CylinderGeometry(r,r,l,9).rotateZ(P/2)
 add(g,c,x,y,z,a)
}
const gold=0xc79643,bright=0xf2ce7a,plank=0xb08965,umber=0x5c3827
let base=25
function loc(x=0,z=0,a=0){local(base+x,z+(base===25?-84:base===44?-40.5:-57.8),a);origin.elements[13]=base===25?2.95:base===44?2.8:.06}
function edge(x,z,u,v){loc((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x));return Math.hypot(u-x,v-z)}
function floor(x,z,w,l,y=0){
 loc(x,z);box(0,y-.21,0,w,.17,l,umber)
 let n=Math.round(l/.29)
 for(let i=0;i<n;i++)box(0,y-.055,(i+.5-n/2)*l/n,w,.055,l/n-.009,[0xb5875f,0xbd966c,0xa8805e,0xc49b70][Math.floor(rand()*4)])
}
function wall(x,z,u,v,H=3,door=0,Y=0){
 let w=edge(x,z,u,v),n=Math.round(H/.24)
 for(let i=0;i<n;i++){
 let h=(i+.5)*H/n,y=Y+h,c=[0x936343,0x956646,0x875b40,0x986b4b][Math.floor(rand()*4)]
 if(door&&h<2.22)for(let k of [-1,1])beam(k*(w+door)/4,y,0,(w-door)/2+.11,0,c,.13)
 else beam(0,y,0,w+.12,0,c,.13)
 }
 if(door){for(let k of [-1,1])box(k*door/2,Y,0,.17,2.25,.34,plank);box(0,Y+2.18,0,door+.31,.19,.34,plank)}
}
function bench(x,z,u,v){
 let l=edge(x,z,u,v)
 box(0,.4,0,l,.1,.47,plank);box(0,.3,0,l,.105,.35,wood)
 for(let j=0;j<=Math.ceil(l/1.6);j++)box((j/Math.ceil(l/1.6)-.5)*(l-.22),0,0,.12,.43,.39,wood)
}
function windowFrame(x,z,a,y=1.08){
 loc(x,z,a)
 box(0,y,0,1.08,1.6,.33,umber);box(0,y+.09,0,.89,1.39,.36,0xa6c8ca)
 for(let i of [-1,0,1])box(i*.46,y,0,.065,1.56,.39,plank)
 for(let i of [0,.54,1.02,1.55])box(0,y+i,0,1.02,.06,.395,plank)
 box(0,y-.06,0,1.29,.095,.59,wood)
}
function altar(x,z){
 loc(x,z)
 box(0,0,0,1.25,1.01,1.18,0x883b32);box(0,1,0,1.38,.13,1.32,0xdaceac)
 for(let k of [-1,1])box(0,.15,.55*k,1.35,.04,.05,gold)
 box(0,1.13,0,.38,.09,.43,gold)
}
const catalog=JSON.parse(fs.readFileSync('catalog.json'))
const art=[]
function panel(id,x,y,z,w,h,uv=[0,0,1,1]){
 let g=new T.PlaneGeometry(w,h).toNonIndexed(),t=g.attributes.uv
 for(let k=0;k<t.count;k++)t.setXY(k,uv[0]+(uv[2]-uv[0])*t.getX(k),uv[1]+(uv[3]-uv[1])*(1-t.getY(k)))
 g.translate(x,y,z);g.applyMatrix4(origin)
 let m=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.86}))
 m.name='Панель '+id;m.userData={icon:id,...catalog[id]};art.push(m)
}
function section(x,z,u,v,H,part){
 let w=edge(x,z,u,v),central=part===2
 let joints=[0, .51,2.88,3.98,5.75,6.91].map(n=>n*H/6.91)
 box(0,0,0,w,H,.155,0x542a20)
 for(let row=0;row<4;row++){
 let sizes=row===0?[3,3,5,3,3]:[4,6,9,6,4]
 let first=[88,59,30,1][row]+sizes.slice(0,part).reduce((a,b)=>a+b,0)
 let n=sizes[part],sw=w/n,low=joints[row+1],high=joints[row+2],h=high-low
 for(let j=0;j<n;j++){
 let X=(j+.5-n/2)*sw,id=first+j
 box(X,low+.02,.08,sw-.042,h-.04,.085,gold)
 box(X,low+.074,.114,sw-.104,h-.148,.066,0x512d22)
 if(id===96){
 for(let side of [-1,1]){
 box(X+side*sw*.228,.03,.165,sw*.441,high,.09,0x673523)
 for(let k=0;k<3;k++){
 let cx=X+side*sw*.225,cy=(k+.55)*high/3
 add(new T.TorusGeometry(.23,.034,6,30),bright,cx,cy,.23)
 if(side===-1&&k===1)panel(id,cx,cy,.274,.43,.48)
 }}
 box(X,0,.25,.058,high,.05,bright)
 }else if(catalog[id])panel(id,X,low+h*.5,.158,sw-.149,h-.191)
 else if(id===73) add(new T.TorusGeometry(.27,.044,6,24),gold,X,low+.17,.197)
 }
 for(let i=0;i<=n;i++){
 let X=(i-n/2)*sw
 cyl(X,low,.17,.052,h,gold,.049,10)
 for(let k of [.1,.18,h-.14])cyl(X,low+k,.17,.079,.055,bright)
 }}
 for(let y of joints.slice(1)){
 box(0,y-.078,.12,w+.028,.123,.234,gold)
 box(0,y+.024,.15,w,.036,.275,bright)}
 if(central){box(0,H,0,.078,.65,.082,gold);box(0,H+.39,0,.54,.07,.08,gold)}
}
function pok(){
 edge(3.86,-4.24,3.86,4.24)
 box(0,0,0,8.48,5.23,.206,wood)
 panel(105,0,2.205,.151,8.42,4.41,[.016,0,1,.91])
 panel(106,0,4.815,.151,8.42,.79,[.24,.272,.715,.353])
 for(let y of [.04,4.405,5.222])box(0,y-.044,.19,8.54,.088,.115,0xb99c67)
 box(0,5.24,0,.075,.49,.076,gold);box(0,5.54,0,.4,.06,.076,gold)
}
function choir(x,z){
 loc(x,z);box(0,.02,0,1.4,.13,1.98,plank)
 for(let side of [-1,1]){
 box(0,.15,side*.95,1.42,.97,.095,wood);box(0,1.11,side*.95,1.49,.1,.16,light)}
 box(.62,.15,0,.12,.92,1.92,wood);box(.6,1.06,0,.31,.12,2,light)
}
function ceiling(points,H){
 let shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
 loc();add(new T.ShapeGeometry(shape),0xb89670,0,H,0,0,-P/2)
}
floor(-9.075,0,8.15,16);floor(0,0,10,10);floor(0,0,6.36,20,-.012);floor(7.5,0,5,6.4)
for(let s of [-1,1]){
 wall(-13.15,s*8,-5,s*8,3.6);wall(-5,s*8,-5,s*5,3.6);wall(-5,s*5,-3.18,s*5,7.36)
 wall(-3.18,s*5,-3.18,s*10,7.36);wall(-3.18,s*10,3.18,s*10,7.36)
 wall(3.18,s*10,3.18,s*6.28,7.36);wall(3.18,s*6.28,7.23,s*3.2,7.36)
 let pan=new T.Shape([[3.16,3.19],[7.24,3.19],[3.16,6.29]].map(([x,z])=>new T.Vector2(x,-s*z)))
 loc();add(new T.ExtrudeGeometry(pan,{depth:.15,bevelEnabled:false}),plank,0,-.015,0,0,-P/2)
 wall(7.23,s*3.2,10,s*3.2,7.4)
 bench(-2.78,s*5.2,-2.78,s*9.54);bench(-2.46,9.57*s,1.79,9.57*s)
 bench(-4.61,.98*s,-4.61,4.52*s)
 windowFrame(-.5,10*s,0,1.25);windowFrame(-7.3,s*8,0)
 windowFrame(-13.15,s*5.7,P/2,.87);windowFrame(-10.8,s*8,0,.94);choir(3.2,2.56*s)
}
wall(-13.15,-8,-13.15,8,3.6,1.48);wall(-5,-5,-5,5,7.36,1.64);wall(10,-3.2,10,3.2,7.4)
wall(-13.15,-1.82,-10,-1.82,3.6,1);wall(-10,-1.82,-10,-8,3.6)
bench(-12.77,7.53,-5.45,7.53);bench(-9.65,-7.53,-5.45,-7.53)
altar(8.13,0);loc(8.13,0);box(0,3.62,0,2.25,.16,2.14,gold);cyl(0,3.77,0,1.1,.73,0x813b30,.12)
cyl(0,4.45,0,.035,2.95,dark)
finish('01 • Преображенская • трапезная, ризница, храм, алтарь')
section(2.2,-9.85,2.2,-6.2,6.70,0)
section(2.2,-6.2,6.2,-3.2,6.9,1)
section(6.2,-3.2,6.2,3.2,7.09,2)
section(6.2,3.2,2.2,6.2,6.9,3)
section(2.2,6.2,2.2,9.85,6.7,4)
finish('01 • Иконостас • 23,70 м')
loc()
for(let i=0;i<16;i++){
 let a=P*i/8,b=a+P/8,r=5/Math.max(Math.abs(C(a)),Math.abs(S(a))),R=5/Math.max(Math.abs(C(b)),Math.abs(S(b)))
 let A=new T.Vector3(r*C(a),7.37,r*S(a)),B=new T.Vector3(R*C(b),7.37,R*S(b)),U=new T.Vector3(C(a),9.33,S(a)),V=new T.Vector3(C(b),9.33,S(b))
 let g=new T.BufferGeometry().setFromPoints([A,B,U,U,V,B]);add(g,0xb89c75,0,0,0)
 let beamGeo=new T.CylinderGeometry(.085,.096,A.distanceTo(U),8)
 beamGeo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),U.clone().sub(A).normalize()))
 add(beamGeo,wood,...A.lerp(U,.5).toArray())
}
cyl(0,9.21,0,1.11,.22,wood,1.11,16)
ceiling([[-13.15,-8],[-5,-8],[-5,8],[-13.15,8]],3.6)
for(let s of [-1,1])ceiling([[-3.18,5*s],[3.18,5*s],[3.18,10*s],[-3.18,10*s]],7.36)
ceiling([[5,-3.2],[10,-3.2],[10,3.2],[5,3.2]],7.4)
for(let s of [-1,1])ceiling([[3.16,s*3.13],[7.25,s*3.13],[3.16,s*6.32]],7.36)
finish('01 • Потолок «небо»')
base=44
floor(-4.7,0,19.8,8.7)
for(let s of [-1,1]){
 wall(-14.6,4.35*s,5.2,4.35*s,3.45);wall(5.2,4.35*s,8.3,1.76*s,3.45)
 bench(-11.48,3.94*s,-4.6,3.94*s);bench(-3.72,3.94*s,2.88,3.94*s)
 for(let x of [-9.5,-6.4,-2,1.52])windowFrame(x,4.35*s,0,.94)
}
wall(8.3,-1.76,8.3,1.76,3.45)
for(let x of [-14.6,-12,-4.27])wall(x,-4.35,x,4.35,x===-4.27?5.8:3.45,1.37)
for(let s of [-1,1])wall(-4.27,s*4.35,4.26,s*4.35,2.35,0,3.45)
loc()
let shape=new T.Shape([[5.2,-4.35],[8.3,-1.76],[8.3,1.76],[5.2,4.35]].map(([x,z])=>new T.Vector2(x,-z)))
add(new T.ExtrudeGeometry(shape,{depth:.2,bevelEnabled:false}),plank,0,-.2,0,0,-P/2)
altar(6.01,0)
finish('02 • Покровская • сени, трапезная, храм, алтарь')
pok();finish('02 • Иконостас')
ceiling([[-14.6,-4.35],[-4.27,-4.35],[-4.27,4.35],[-14.6,4.35]],3.45)
ceiling([[-4.27,-4.35],[4.27,-4.35],[4.27,4.35],[-4.27,4.35]],5.8)
ceiling([[4.27,-4.35],[5.2,-4.35],[8.3,-1.76],[8.3,1.76],[5.2,4.35],[4.27,4.35]],3.45)
loc();box(4.26,3.44,0,.2,2.38,8.7,wood)
finish('02 • Перекрытия')
base=15.2
floor(0,0,6,6)
for(let x of [-3,-1.53,1.53,3])wall(x,-3,x,3,2.74,Math.abs(x)<2?1:0)
for(let z of [-3,3])wall(-3,z,3,z,2.74,1.62)
for(let i=0;i<5;i++){
 let y=3.59*i,s=i%2?-1:1
 for(let j=0;j<19;j++){
 let z=s*(-1.97+3.94*j/18),h=y+(j+1)*3.59/19
 loc();box(.69*s,h-.14,z,1.28,.14,.245,plank)
 if(j%2===0)box(.074*s,h,z,.064,.94,.064,wood)
 }
 loc();box(.074*s,y+2.85,0,.09,.095,5.46,light,0,-s*.738)
 floor(0,s*2.53,2.94,.94,y+3.59)
 if(i===1)for(let k of [-1,1])floor(k*2.19,0,1.51,5.96,y+3.59)
}
loc()
for(let y of [2.77,7.15,10.8])for(let s of [-1,1]){
 box(0,y,2.65*s,5.62,.17,.19,wood);box(s*2.65,y,0,.19,.17,5.62,wood)
}
for(let s of [-1,1])for(let t of [-1,1])box(s*2.65,0,t*2.65,.21,12.4,.21,wood)
for(let i=0;i<8;i++){let a=P*i/4+P/8;cyl(2.89*C(a),0,2.89*S(a),.12,20.8,wood)}
for(let k of [-1,1])floor(k*1.65,0,1.88,4.21,17.95)
floor(0,-2.5,2.85,.88,17.95)
cyl(0,17.92,0,.14,3.01,wood)
for(let i=0;i<8;i++){
 let a=P*i/4,x=2.09*C(a),z=2.09*S(a),r=.24+i*.034
 cyl(x,19.67,z,.035,1.14,dark)
 box(1.33*C(a),20.68,1.33*S(a),2.79,.16,.13,wood,-a)
 cyl(x,19.69-r*1.42,z,r,r*1.42,0x686348,.46*r);cyl(x,19.65-r*1.42,z,r*1.07,.08,0xb18a42)
 let b=a+P/8;edge(2.89*C(b),2.89*S(b),2.89*C(b+P/4),2.89*S(b+P/4))
 box(0,20.7,0,2.34,.19,.25,wood);box(0,18.86,0,2.34,.11,.15,wood)
 for(let k=-4;k<=4;k++)box(k*.24,17.92,0,.076,1,.08,light)
 loc()
}
finish('03 • Колокольня • пять маршей и звонница')
export const interiors=[...scene.children,...art]
