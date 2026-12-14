import {buildHouses} from './houses.mjs'
import {interiors} from './inside.mjs'
import Delaunator from 'delaunator'
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import fs from 'node:fs'
const d=JSON.parse(fs.readFileSync('data.json')),scene=new T.Scene(),P=Math.PI,C=Math.cos,S=Math.sin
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
 let index=scene.children.length
 if(index<=4||index===6){
 let uv=[]
 for(let i=0;i<pos.length;i+=9){
 let n=g.attributes.normal.array,along=Math.abs(n[i])>Math.abs(n[i+2]),up=index===4||Math.abs(n[i+1])>.86
 for(let j=i;j<i+9;j+=3){
 let x=pos[j],y=pos[j+1],z=pos[j+2]
 if(index===4)uv.push(x/19,z/19)
 else if(index===2&&y>20.9)uv.push(y/3,(along?z:x)/1.13)
 else uv.push((along?z:x)/3.2,(up?(along?x:z):y)/1.4)
 }}
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))}
 let mesh=new T.Mesh(g,mat.clone());mesh.name=name;scene.add(mesh);pos=[];colors=[];local(0,0)
}
const wood=0x886249,light=0xb08b66,dark=0x49382e,roof=0x756453,ash=0xaaa79c,silver=0xbcb8aa
function box(x,y,z,w,h,l,c,a=0,b=0){add(new T.BoxGeometry(w,h,l),c,x,y+h/2,z,a,b)}
function cyl(x,y,z,r,h,c,t=r,n=8){add(new T.CylinderGeometry(t,r,h,n),c,x,y+h/2,z,P/n)}
function beam(x,y,z,l,a,c,r=.154){
 let g=new T.CylinderGeometry(r,r,l,9).rotateZ(P/2)
 add(g,c,x,y,z,a)
}
function logs(x,z,w,l,h,y=0){
 box(x,y,z,w-.19,h,l-.19,0x47372d)
 let n=Math.round(h/.28)
 for(let i=0;i<n;i++)for(let s of [-1,1]){
 let col=()=>[0x83573c,0x90694e,0x805941,0x976f4f,0x815e49][Math.floor(rand()*5)]
 beam(x,y+(i+.45)*h/n,z+s*(l/2-.075),w+.44,0,col())
 beam(x+s*(w/2-.075),y+(i+.75)*h/n,z,l+.44,P/2,col())
 }
}
function oct(y,r,h,x=0,z=0){
 cyl(x,y,z,r-.12,h,dark)
 let n=Math.round(h/.28)
 for(let i=0;i<n;i++)for(let j=0;j<8;j++){
 let a=P*j/4,d=r*C(P/8)-.05
 beam(x+d*C(a),y+(i+.52)*h/n,z+d*S(a),2*r*S(P/8)+.39,P/2-a,rand()<.5?wood:0x956e51)
 }
 cyl(x,y+h-.38,z,r,.4,light,r+.45)
}
function shingle(a,b,c,e){
 let v=new T.Color([0x918b82,0xaaa79c,0xafa89d,0x99988e,0x8f8b82,0xb0aca3][Math.floor(rand()*6)])
 let mid=a.clone().lerp(b,.5);mid.y-=.053
 for(let p of [a,mid,e,mid,c,e,mid,b,c]){
 let u=p.clone().applyMatrix4(origin);pos.push(u.x,u.y,u.z);colors.push(v.r,v.g,v.b)
 }}
function skin(x,y,z,r,profile){
 let rows=Math.ceil(2.42*r/.18)
 function rad(v){let i=1;while(i<profile.length-1&&profile[i][1]<v)i++
 let [a,b]=profile[i-1],[c,d]=profile[i];return a+(c-a)*(v-b)/(d-b)}
 for(let k=0;k<rows;k++){
 let low=k*2.42/rows,high=(k+1)*2.42/rows
 let n=Math.max(9,Math.ceil(2*P*r*rad(low)/.15))
 function at(j,v,off){let a=(j+k*.5)*2*P/n,R=r*rad(v)+off;return new T.Vector3(x+R*C(a),y+v*r,z+R*S(a))}
 for(let j=0;j<n;j++)shingle(at(j,low,.047),at(j+1,low,.047),at(j+1,high,.012),at(j,high,.012))
 }}
function win(x,y,z,a=0){
 for(let [w,h,l,c] of [[1.13,1.66,.25,light],[.88,1.38,.29,0x263235],[.06,1.39,.31,ash],[.88,.06,.32,ash]])box(x,y-h/2,z,w,h,l,c,a)
 box(x,y+.83,z,1.35,.13,.4,dark,a)
}
function dome(x,y,z,r,top){
 cyl(x,y-.22,z,.51*r,.86*r,ash,.52*r,16)
 cyl(x,y+.39*r,z,.61*r,.14*r,dark,.61*r,16)
 let pts=[[.48,.46],[.72,.56],[.91,.73],[1,.99],[.98,1.2],[.86,1.42],[.63,1.65],[.36,1.89],[.17,2.14],[.07,2.39],[0,2.48]]
 for(let i=1;i<pts.length;i++){
 let [u,v]=pts[i-1],[a,b]=pts[i]
 cyl(x,y+v*r,z,u*r,(b-v)*r,i%2?silver:0xaaa99f,a*r,24)
 }
 skin(x,y,z,r,[[.5,0],...pts]);let h=top-y-2.36*r
 cyl(x,top-h,z,.09,.22,dark,.06)
 let az=Math.atan2(origin.elements[2],origin.elements[0]);box(x,top-h,z,.09,h,.09,dark,az)
 for(let [k,w] of [[.32,.57],[.125,.26],[.77,.29]]){
 box(x,top-h*k-.042,z,.09,.084,w*h,dark,az,k===.77?.32:0)}
}
function prism(points,len,c,x,y,z,a=0){
 let shape=new T.Shape(points.map(([u,v])=>new T.Vector2(u,v)))
 let g=new T.ExtrudeGeometry(shape,{depth:len,bevelEnabled:false}).translate(0,0,-len/2)
 add(g,c,x,y,z,a)
}
function barrel(y,w,len,h){
 let q=[[-.35,0],[-.444,.14],[-.46,.36],[-.4,.53],[-.27,.68],[-.12,.84],[0,1]]
 q=q.concat(q.slice(0,-1).reverse().map(([u,v])=>[-u,v]))
 for(let sign of [-1,1]){
 let n=Math.ceil(len/.17)
 for(let i=0;i<6;i++){
 let [u,v]=q[i],[U,V]=q[i+1],m=Math.ceil(Math.hypot((u-U)*w,(v-V)*h)/.20)
 for(let j=0;j<m;j++){
 function at(k,f,d){return new T.Vector3((k/n-.5)*len,y+h*(v+(V-v)*f),sign*(w*(u+(U-u)*f)-d))}
 for(let k=0;k<n;k++)shingle(at(k,j/m,.055),at(k+1,j/m,.055),at(k+1,(j+1)/m,.02),at(k,(j+1)/m,.02))
 }}}
 for(let side of [-1,1]){
 for(let j=0;j<Math.floor(h/.26)-1;j++){
 let t=(j+.5)*.26/h,i=1
 while(q[i][1]<t)i++
 let [u,v]=q[i-1],[U,V]=q[i],l=-2*w*.81*(u+(U-u)*(t-v)/(V-v))
 if(l>.28)beam(side*(len/2+.02),y+j*.26+.12,0,l,P/2,rand()<.5?wood:0x8d6853,.132)
 }
 for(let z of [-1,1])box(side*(len/2+.16),y-.5,z*w*.132,.144,h*.79,.158,0xa48d76)
 }
 for(let k of [1,.93])prism(q.map(([u,v])=>[u*w*k,v*h*k]),len+(k===1?0:.04),k===1?ash:wood,0,y,0,P/2)
}
function gable(x,y,z,l,w,h){
 prism([[-w/2,0],[0,h],[w/2,0]],l,wood,x,y,z,P/2)
 let n=scene.children.length<4&&l<16?Math.ceil(l/.245):1
 for(let s of [-1,1])for(let i=0;i<n;i++)box(x+(i-(n-1)/2)*(l+.85)/n,y+h/2,z+s*w/4,(l+.85)/n,.19,Math.hypot(w/2,h)+1,rand()<.5?roof:0x817062,0,s*Math.atan2(h,w/2))
}
function porch(x,h){
 for(let i=0;i<16;i++)box(x+i*.29,0,0,.32,(i+1)*h/16,2.4,wood)
 for(let s of [-1,1])for(let i of [1,8,15])box(x+i*.29,h*(i+1)/16,s*1.1,.15,2.45,.15,light)
 for(let side of [-1,1]){
 let a=Math.atan2(h,4.64)
 for(let i=0;i<6;i++)add(new T.BoxGeometry(5.75,.16,.28).rotateZ(a),roof,x+2.17,2.38+h/2+(5-i)*.134,side*(i+.5)*.255)
 }
 for(let side of [-1,1])add(new T.BoxGeometry(5.3,.14,.15).rotateZ(Math.atan2(h,4.64)),light,x+2.17,h/2+1,side*1.1)
 
 gable(x+4,h+2.35,0,2.1,3,1.3)
}
local(25,-84)
oct(12.54,5.63,5.26);logs(0,0,10,10,2.74);logs(0,0,6.36,20,2.73);logs(7.5,0,5,6.4,2.74);oct(17.7,3.54,5.4);oct(23,2.28,5)
logs(-9.075,0,8.15,16,2.74)
function hipRoof(x,y,z,l,w,h){
 let d=Math.min(l,w)/2,q=[[-l/2,0,-w/2],[l/2,0,-w/2],[l/2,0,w/2],[-l/2,0,w/2]],r=q.map(([u,_,v])=>[u-Math.sign(u)*d,h,v-Math.sign(v)*d])
 for(let i=0;i<4;i++){
 let j=(i+1)%4,n=Math.ceil(Math.hypot(q[i][0]-q[j][0],q[i][2]-q[j][2])/.22)
 for(let k=0;k<n;k++){
 let lerp=(p,t)=>p[i].map((v,b)=>v+(p[j][b]-v)*t)
 let arr=[lerp(q,k/n),lerp(q,(k+1)/n),lerp(r,k/n)]
 if(r[i].join()!=r[j].join())arr.push(lerp(q,(k+1)/n),lerp(r,k/n),lerp(r,(k+1)/n))
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr.flat(),3));add(g,[0xaf9575,0xa18b72,0xa58c74,0xba9e80][k%4],x,y,z)
 }
 let A=new T.Vector3(...q[i]),B=new T.Vector3(...r[i])
 let g=new T.CylinderGeometry(.065,.085,A.distanceTo(B),7);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize()))
 add(g,light,x+(A.x+B.x)/2,y+h*.5,z+(A.z+B.z)/2)}
 box(x,y-.13,z,l,.15,w,roof)
}
hipRoof(-9.075,6.56,0,9.73,17.77,1.46)
for(let sign of [-1,1]){
 box(-13.37,0,sign*7.84,.23,6.5,.23,wood)
 for(let i=0;i<8;i++)box(-13.37,5.84,sign*(.65+i),.41,.4,.18,dark)
}
function doublePorch(){
 let h=2.95
 for(let s of [-1,1])for(let x of [-15.97,-13.62])box(x,0,s*1.46,.24,h,.24,wood)
 box(-13.33,0,0,.24,2.34,1.14,dark)
 box(-16.15,h,0,.125,.86,3.45,wood)
 for(let i=0;i<14;i++)box(-16.22,h+.06,(i-6.5)*.24,.052,.77,.218,light)
 box(-16.21,h+.86,0,.22,.11,3.58,light)
 for(let z of [-1.57,0,1.57])cyl(-16.02,h,z,.112,2.45,light)
 box(-14.7,h-.23,0,3.2,.23,3.6,light)
 for(let s of [-1,1]){
 for(let x of [-15.95,-13.7])box(x,h,s*1.52,.19,2.43,.19,wood)
 let length=s>0?6.48:5.86,n=19,a=Math.atan2(h,length)
 let foot=s*(1.68+length+.61)
 for(let x of [-15.96,-13.86])for(let k of [-1,1]){
  box(x,0,foot+k*.79,.17,2.64,.17,light)
  box(x-.02,2.39,foot+k*.79,.28,.22,.29,wood)
 }
 gable(-14.91,2.66,foot,2.49,2.46,.97)
 box(-14.91,.01,foot,2.24,.095,2.21,wood)
 for(let x of [-16.1,-13.85])box(x,h/2+.03,s*(1.68+length*.5),.18,.82,Math.hypot(length,h)+.1,light,0,s*a)
 for(let i=0;i<n;i++){
 let u=(i+.5)/n,z=s*(1.68+length*u)
 box(-14.93,h*(1-u)-.15,z,2.26,.19,length/n+.02,wood)
 if(i%6===0)for(let x of [-15.92,-13.94])box(x,h*(1-u)-.03,z,.14,2.36,.14,light)
 }
 for(let x of [-15.95,-13.91]){
 for(let [b,t] of [[-.36,.4],[.88,.12],[.19,.13]])box(x,h/2+b,s*(1.68+length*.5),.18,t,Math.hypot(length,h)+.25,wood,0,s*a)
 for(let i=0;i<24;i++)box(x,h*(1-i/24)+.26,s*(1.68+length*i/24),.09,.66,.097,light)
 }
 for(let k=0;k<14;k++)box(-16.23+k*.2,2.21+h/2+.63-Math.abs(k-6.5)*.11,s*(1.56+length*.5),.209,.135,Math.hypot(length,h)+.94,roof,0,s*a)
 }
 
 gable(-14.68,h+2.35,0,3.5,4.05,1.46)
}
doublePorch()

local(25,-84)
logs(-7,0,5.76,5.65,2.18,8.14)
win(-9.96,9.07,0,P/2)
for(let sign of [-1,1]){
 win(-3.3,9,sign*7.65,P/2)
 box(-9.99,7.85,sign*2.48,.21,2.53,.2,light)
 box(-10.1,10.03,sign*2.39,1.31,.155,2.66,roof,0,sign*.31)
 box(-3.45,10.05,sign*7.4,1.12,.13,5.42,roof,0,sign*.12)
 for(let x of [-8.65,-6.23])box(x,6.58,sign*3.13,.14,3.7,.15,wood)
}
local(33.94,-84);barrel(10.32,6.45,3.3,3.12);dome(0,13.15,0,1.4,18.75);local(36.5,-84);oct(0,2.7,6.15,1)
for(let i=0;i<4;i++){
 let a=i*P/2
 local(25+5.75*C(a),-84+5.75*S(a),a)
 logs(0,0,3.25,5.35,3.03,10.36)
 for(let side of [-1,1])box(1.95,10.4,side*1.24,.19,3.37,.18,0xa18a70)
}
local(25,-84);add(new T.CylinderGeometry(5.62,5.55,2.25,8,1,true),wood,0,11.44,0,P/8)
for(let [n,dist,y,w,l,h,r,tip] of [[4,8.94,10.32,6.45,3.3,3.12,1.4,18.75],[4,6.55,13.4,6.15,3.2,4,1.4,22.75],[8,4.51,17.8,4.95,3.5,4.07,1.6,27.85],[4,2.81,23.1,4.3,3.45,3.58,1.25,31.25]]){
 for(let i=0;i<n;i++){
 let a=2*P*i/n;local(25+dist*C(a),-84+dist*S(a),a)
 if(n===4&&dist>8&&i===0){local(36.5,-84);barrel(6.15,6,3,3.49);dome(0,9.54,0,1,13.8);continue}barrel(y,w,l,h);dome(0,y+h-.29,0,r,tip)
 }}
local(25,-84);cyl(0,27.8,0,2.75,1.2,ash,1.6);dome(0,28.25,0,2.75,37)
finish('Преображенская • 1714')
local(44,-40.5)
logs(-4.7,0,19.8,8.7,2.59);gable(-9.435,6.25,0,10.33,8.7,2.95);logs(6.6,0,3.4,5.9,2.59)
porch(-19.1,2.8)
logs(0,0,8.55,8.7,.45,8.6);cyl(0,9,0,5.82,1.26,roof,4.05);oct(9.8,4.09,5.6)
cyl(0,15.4,0,5,2.25,roof,1.77)
for(let i=0;i<8;i++){
 let a=P*i/4;local(44+3.46*C(a),-40.5+3.46*S(a),a)
 oct(15.83,1.02,1.05);cyl(0,16.88,0,1.34,.4,roof,.48);dome(0,17.24,0,1.05,21.7)
}
for(let i=0;i<8;i++){
 let a=P*i/4;local(44+3.99*C(a),-40.5+3.99*S(a),a)
 for(let j=-1;j<2;j++)for(let sign of [-1,1])box(0,14.01,j*1.03+sign*.254,.19,.12,1,light,0,sign*.98)
}
local(44,-40.5);oct(17,1.92,2.73);cyl(0,19.7,0,2.25,.84,ash,1.05);dome(0,20.45,0,1.64,26)
local(50.45,-40.5);barrel(6.25,8.7,4.53,3.91)
finish('Покровская • 1694–1764')
local(15.2,-57.8)
for(let i=0;i<4;i++){
 let a=i*P/2;local(15.2+3.06*C(a),-57.8+3.06*S(a),a)
 for(let k=0;k<61;k++)if(k>=14||i%2===0)box(0,k*.204,0,.14,.202,6.21,rand()<.5?wood:0x9b785e)
 for(let z of [-2.96,2.96])box(0,0,z,.21,12.4,.155,light)
 if(i%2!==0)add(new T.TorusGeometry(1.02,.087,6,24,P),light,.16,2.24,0,P/2)
 if(i%2===0){
 box(0,0,0,.28,4.95,2.31,dark)
 for(let k=0;k<14;k++)box(.155,.06,(k-6.5)*.15,.095,4.74,.142,wood)
 add(new T.CircleGeometry(1.13,36,0,P),0x212524,.15,4.88,0,P/2)
 add(new T.TorusGeometry(1.18,.11,6,24,P),light,.22,4.88,0,P/2)
 for(let s of [-1,1])box(.19,0,s*1.18,.19,4.93,.16,light)
 for(let k=0;k<7;k++)box(.23,4.87+.544*S(P*k/6),.544*C(P*k/6),.08,.055,1.09,light,0,-P*k/6)
 for(let k=0;k<4;k++)box(.32*k,0,0,.34,.64-.155*k,2.55,0x776451)
 }
}
local(15.2,-57.8)
for(let [y,lo,hi,h] of [[12.4,4.8,3.56,.54],[12.94,3.56,3.56,4.54],[17.48,3.56,4.11,.47],[20.78,3.94,2.94,.52]])add(new T.CylinderGeometry(hi,lo,h,8,1,true),roof,0,y+h/2,0,P/8)
for(let i=0;i<8;i++){
 let a=i*P/4
 local(15.2,-57.8,a)
 for(let j=0;j<16;j++){
 let arr=[]
 for(let k of [0,1,2,2,1,3]){
 let q=k>1?.434:2.94
 arr.push(q*C(P/8),k>1?26.83:21.3,q*S(P/8)*((j+(k%2)*.987)/8-1))}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3))
 add(g,rand()<.5?0x746052:0x887567,0,0,0)
 }
}
local(15.2,-57.8);cyl(0,24.51,0,1.55,.09,dark,1.48);dome(0,26.61,0,.75,30)
finish('Шатровая колокольня')
function line(p,fn){for(let i=1;i<p.length;i++){
 let [x,z]=p[i-1],[u,v]=p[i];fn((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),Math.atan2(v-z,u-x))
}}
function enclosure(){
line([...d.wall,d.wall[0]],(x,z,l,a)=>{
 if(l>60){for(let [s,k] of [[-1,15],[1,l-17.7]]){let b=s*(l-k)/2;wall(x+b*C(a),z+b*S(a),k,a)}}
 else wall(x,z,l,a)
})
function wall(x,z,l,a){local(x,z,a);
 for(let i=0;i<Math.floor(l/.49);i++)for(let j=1;j>=-11;j--){
 let u=i*.49-l/2+.23+(j&1)*.15
 if(j<0&&.48+j*.44<ground(x+u*C(a),z+u*S(a))-.25)break
 let g=new T.DodecahedronGeometry(1).scale(.31+rand()*.1,.26+rand()*.12,.72+rand()*.18)
 add(g,[0x777264,0x837564,0x655f59,0x988570][Math.floor(rand()*4)],u,.22+j*.44,0,0,rand()*.21)}
 box(0,-4.55,0,l+.2,5.48,1.3,0x867b68);box(0,.9,0,l+.2,1.04,.67,wood);prism([[-.95,0],[0,.66],[.95,0]],l+.36,roof,0,1.94,0,P/2)}
for(let i=0;i<38;i++){
 let x=34+i%6*1.72,z=-62+Math.floor(i/6)*2.87
 local(x,z);box(0,0,0,.12,1.4,.11,dark);box(0,1,0,.12,.1,.76,dark)
}
local(1.52,-62)
for(let s of [-1,1])box(0,0,s*1.38,.36,3.08,.36,wood)
gable(0,2.96,0,2.35,3.8,1.15)
finish('Ограда и кладбище')
}
function inside(x,z,p=d.coast){
 let f=false
 for(let i=1;i<p.length;i++){let [a,b]=p[i-1],[u,v]=p[i];if((b>z)!=(v>z)&&x<a+(u-a)*(z-b)/(v-b))f=!f}
 return f
}
function land(p,y,c){let shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)))
 add(new T.ShapeGeometry(shape),c,0,y,0,0,-P/2)}
const elev=JSON.parse(fs.readFileSync("heights.json"))
const smooth=elev.map((h,k)=>{
 let a=[0,-1,1,-100,100,-101,101,99,-99].map(i=>elev[k+i]||31.5).sort((a,b)=>a-b)
 return .68*a[3]+.32*Math.min(h,a[5])-31.5
})
function height(x,z){
 let u=71.4+x/29,v=168.8+z*3600/111470,i=Math.floor(u),j=Math.floor(v),t=u-i,s=v-j,k=i+j*100
 let h=(1-s)*((1-t)*smooth[k]+t*smooth[k+1])+s*((1-t)*smooth[k+100]+t*smooth[k+101])
 let dist=1e6
 for(let j=1;j<d.coast.length;j++){
 let [a,b]=d.coast[j-1],[c,e]=d.coast[j]
 if(Math.min(a,c)>x+45||Math.max(a,c)<x-45||Math.min(b,e)>z+45||Math.max(b,e)<z-45)continue
 let dx=c-a,dz=e-b,l=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
 dist=Math.min(dist,Math.hypot(x-a-l*dx,z-b-l*dz))
 }
 let blend=T.MathUtils.smoothstep(Math.hypot(x-32,z+60),75,140)
 return Math.min((1-blend)*4.3+blend*Math.max(.65,h),dist*.22+.15)-4.3
}
const pts=d.coast.slice(0,-1).map(([x,z])=>[x,z,-4.15])
function fill(x0,z0,x1,z1,step){
 for(let x=x0;x<x1;x+=step)for(let z=z0;z<z1;z+=step){
 if(step>10&&x>-115&&x<165&&z>-215&&z<110)continue
 if(inside(x,z))pts.push([x,z,height(x,z)])
 }}
fill(-1660,-4630,520,650,19);fill(-120,-220,170,115,4)
const ids=Delaunator.from(pts).triangles,bins=new Map(),key=(x,z)=>Math.floor(x/32)+Math.floor(z/32)*1000
for(let i=0;i<ids.length;i+=3){
 let a=pts[ids[i]],b=pts[ids[i+1]],c=pts[ids[i+2]],x=(a[0]+b[0]+c[0])/3,z=(a[1]+b[1]+c[1])/3
 if(!inside(x,z))continue
 let color=new T.Color(0x9ca567).lerp(new T.Color(0x72874f),.28+.12*S(x/54)+.1*C(z/67)+rand()*.16)
 for(let [u,v,h] of [a,b,c]){pos.push(u,h,v);colors.push(color.r,color.g,color.b)}
 for(let j=Math.floor(Math.min(a[0],b[0],c[0])/32);j<=Math.floor(Math.max(a[0],b[0],c[0])/32);j++)
 for(let k=Math.floor(Math.min(a[1],b[1],c[1])/32);k<=Math.floor(Math.max(a[1],b[1],c[1])/32);k++){
 let id=j+k*1000;if(!bins.has(id))bins.set(id,[]);bins.get(id).push([a,b,c])}
}
function ground(x,z){
 for(let [a,b,c] of bins.get(key(x,z))||[]){
 let u=b[0]-a[0],v=b[1]-a[1],s=c[0]-a[0],t=c[1]-a[1],det=u*t-v*s
 let m=((x-a[0])*t-(z-a[1])*s)/det,n=((z-a[1])*u-(x-a[0])*v)/det
 if(m>=-1e-6&&n>=-1e-6&&m+n<=1.000001)return (1-m-n)*a[2]+m*b[2]+n*c[2]
 }
 return -4.15
}
const terrainPos=pos,terrainColors=colors;pos=[];colors=[];enclosure();pos=terrainPos;colors=terrainColors
console.log('ground',ground(25,-84),ground(15,-58),ground(44,-40))
line(d.coast,(x,z,l,a)=>box(x,-5.1,z,l+.19,.96,.55,0x89765a,-a))
finish('Кижи • OSM 3175099 • Copernicus GLO-30')
for(let p of d.road)line(p,(x,z,l,a)=>{
 if(!inside(x,z))return
 let steps=Math.ceil(l/2)
 for(let j=0;j<steps;j++){
 let t=l*((j+.5)/steps-.5),u=x+t*C(a),v=z+t*S(a)
 if(ground(u,v)<-4.1)continue
 let st=pos.length;add(new T.PlaneGeometry(l/steps+.15,2.1),0xceb894,u,.085,v,-a,-P/2)
 for(let i=st;i<pos.length;i+=3)pos[i+1]+=ground(pos[i],pos[i+2])
 }})
for(let p of d.pier)if(p.some(([x,z])=>inside(x,z))){if(p.length>3)land(p,-3.53,wood);else line(p,(x,z,l,a)=>box(x,-4.4,z,l,.87,3,wood,-a))}
for(let p of [[[1,-62.3],[6,-62],[8,-75],[10,-76]],[[6,-62],[7,-44],[18,-40.5],[25,-40.5]],[[7,-44],[24,-49],[29,-49]],[[6,-62],[11,-58]]])line(p,(x,z,l,a)=>box(x,.02,z,l+.63,.035,1.63,0xd1bb93,-a))
finish('Дорожки и причалы')
const houses=buildHouses({ground,inside,box,cyl,add,beam,prism,hipRoof,dome,local,up:y=>origin.elements[13]=y,finish,scene})
function nearHouse(x,z){
return houses.all.some(h=>Math.abs(x-h.x)+Math.abs(z-h.z)<h.L+h.W+8&&Math.abs((x-h.x)*h.c+(z-h.z)*h.s)<h.L/2+2.5&&Math.abs((z-h.z)*h.c-(x-h.x)*h.s)<h.W/2+6)
}
function tree(x,z,h){if(nearHouse(x,z))return;
 let conifer=rand()<.34
 origin.elements[13]=ground(x,z);cyl(x,-.75,z,h*.017,h*.72+.75,conifer?wood:0xd9d3bb,.075,6)
 let c=[0x395b45,0x517054,0x687d4d,0x556942][Math.floor(rand()*4)]
 if(Math.hypot(x-25,z+62)<340||houses.all.some(b=>b.source&&Math.hypot(x-b.x,z-b.z)<41)){
 if(!conifer)for(let branch=0;branch<4;branch++){
 let a=branch*2.39,lean=.46+rand()*.46
 add(new T.CylinderGeometry(.035,.104,h*.31,5),0x72624c,x+h*.082*C(a),h*.51,z+h*.082*S(a),P/2-a,lean)
 }
 
 if(conifer){
 for(let j=0;j<7;j++)cyl(x,h*(.12+j*.104),z,h*(.184-j*.018),h*(.34-j*.015),[0x283e30,0x304735,0x354e3a][j%3],.03,9)
 }else for(let j=0;j<17;j++){
 let b=j*2.4,r=h*.195*Math.sqrt(j/17)
 add(new T.IcosahedronGeometry(1,0).scale(h*.14,h*.196,h*.143),[0x556336,0x69783f,0x536337,0x6a7645][j%4],x+C(b)*r,h*(.91-.022*j+.09*rand()),z+S(b)*r,b)}
 }else if(conifer)cyl(x,h*.22,z,h*.22,h*.83,c,0,7)
 else add(new T.IcosahedronGeometry(1,0).scale(h*.28,h*.4,h*.3),c,x,h*.67,z)
}
for(let p of d.wood){
 let X=p.map(t=>t[0]),Z=p.map(t=>t[1])
 for(let i=Math.min(...X);i<Math.max(...X);i+=11)for(let j=Math.min(...Z);j<Math.max(...Z);j+=11){
 let x=i+rand()*10,z=j+rand()*10;if(inside(x,z,p)&&inside(x,z))tree(x,z,9+rand()*9)}
}
for(let b of houses.all)if(b.kind==='Дом'||b.kind==='Мельница'||b.kind==='Часовня'){
 for(let j=0;j<7;j++){
 let ang=rand()*6.28,dist=b.L*.68+6+rand()*19,x=b.x+C(ang)*dist,z=b.z+S(ang)*dist
 if(inside(x,z)&&!nearHouse(x,z)&&Math.hypot(x-25,z+63)>85)tree(x,z,5+rand()*8)
 }}
for(let i=0;i<240;i++){let x=rand()*385-150,z=rand()*600-320;if(inside(x,z)&&!inside(x,z,[...d.wall,d.wall[0]])&&!d.house.some(p=>Math.hypot(x-p[0][0],z-p[0][1])<17)&&Math.hypot(x-22,z+60)>65)tree(x,z,5+rand()*8)}
local(0,0)
line(d.coast,(x,z,l,a)=>{
 if(Math.hypot(x-22,z+60)>205)return
 for(let i=0;i<l*1.12;i++){
 let u=(rand()-.5)*l,r=.08+rand()**3*.42
 add(new T.IcosahedronGeometry(1,0).scale(r*1.8,r*.78,r),[0x72685e,0x857a66,0x685e52,0x777975][i%4],x+u*C(a)+rand()*1.7-.85,-4.21,z+u*S(a)+rand()*1.7-.85,rand()*4)
 }})
for(let i=0;i<3600;i++){
 let x=rand()*110-38,z=rand()*155-140,h=ground(x,z)
 if(nearHouse(x,z)||h< -4.11||inside(x,z,[...d.wall,d.wall[0]]))continue
 for(let k=0;k<4;k++){
 let t=rand()*6.28,r=.16+rand()*.31
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.045,0,0,.045,0,0,.13,r,0],3))
 add(g,[0x777834,0xa59c50,0x939449,0x888841][k],x+C(t)*.12,h-.03,z+S(t)*.12,t)
 }}
local(0,0)
for(let j=0;j<d.coast.length;j+=4){
 let [x,z]=d.coast[j]
 if(nearHouse(x,z)||Math.hypot(x-20,z+66)<105)continue
 let a=rand()*6.28
 for(let k=0;k<8;k++){
 let u=x+C(a)*k,v=z+S(a)*k,y=ground(u,v)
 if(y< -4.11||y> -2.72)continue
 add(new T.IcosahedronGeometry(1,0).scale(1.11,rand()*.68+.51,.89),[0x646e37,0x607a47,0x74884a][k%3],u,y+.44,v,a)
 }}
finish('Деревья и берег')
box(-560,-5.06,-1980,19000,.76,13000,0x558793)
finish('Онежское озеро')
scene.add(...interiors,...houses.meshes)
scene.userData={icons:"Музей-заповедник Кижи https://site.kizhi.karelia.ru/collection/iconostasis/ • A.Savin, Wikipedia / Free Art License https://artlibre.org/licence/lal/en/ • MatthiasKabel / CC BY-SA 3.0 https://creativecommons.org/licenses/by-sa/3.0/ • cropped UV",terrain:"produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Neither the Licensor nor the entities in charge of the Copernicus programme or delivery of Copernicus data may be held liable for any aspect of Copernicus WorldDEM-30. These obligations apply to subsequent users.",credit:'© OpenStreetMap contributors, ODbL https://www.openstreetmap.org/copyright',units:'metres, +X east, -Z north'}
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
let out=await new GLTFExporter().parseAsync(scene,{binary:true})
fs.writeFileSync('base.glb',Buffer.from(out))
