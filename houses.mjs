import * as T from 'three'
import fs from 'node:fs'
const H=3.12,P=Math.PI,C=Math.cos,S=Math.sin
export function buildHouses({ground,inside,box,cyl,add,beam,prism,hipRoof,dome,local,up,finish,scene}){
 const all=JSON.parse(fs.readFileSync('records.json')),meshes=[]
 const roof=0x756453,wood=0x875a3a,board=0xaa7952,pine=0xc69b6b,cream=0xeed8aa,oak=0x63422c,black=0x392e24,iron=0x443f3a
 for(let h of all){
 let {x,z,L,W,i,kind,floors}=h,A=L/2,B=W/2,home=kind==='Дом',temple=kind==='Часовня',fancy=home||temple||h.source
 let a=h.angle,c=C(a),s=S(a)
 function pt(u,v){return [x+u*c-v*s,z+u*s+v*c]}
 let elev=[]
 for(let u=-A;u<=A+1;u+=1)for(let v=-B;v<=B+1;v+=1)elev.push(ground(...pt(Math.min(u,A),Math.min(v,B))))
 let y=Math.max(...elev)+(i===32?1.26:i===6||i===156?.88:.23)
 function rating(sign){
 let [u,v]=pt(0,sign*(B+3)),cost=inside(u,v)?0:200
 for(let g of all)if(g!==h){
 let dx=u-g.x,dz=v-g.z
 if(Math.abs(dx*C(g.angle)+dz*S(g.angle))<g.L/2+1.6&&Math.abs(dz*C(g.angle)-dx*S(g.angle))<g.W/2+1.6)cost+=50
 }
 return cost+Math.abs(ground(u,v)-y)}
 if(rating(-1)<rating(1)){a+=P;c=-c;s=-s}
 let run=Math.max(1.7,Math.min(5.2,1.3+(y-ground(...pt(0,B+1.8)))*1.45))
 if(!inside(...pt(0,B+run+.25)))run=1.28
 let base=ground(...pt(0,B+run))
 h.y=y;h.c=c;h.s=s;h.angle=a;h.run=run;h.base=base;h.supports=[];h.blocks=[];h.height=H
 function at(level){local(x,z,a);up(y+level*H)}
 let level=0
 function solid(u,v,w,d){h.blocks.push([u,v,w,d,level])}
 let tint=[0x426760,0x535f74,0x8e4632,0x587553,0x346878][i%5],cloth=[0xa74532,0x315960,0x495f42,0x85523c,0x365877][i%5]
 at(0)
 let dep=y-Math.min(...elev)+.12
 if(Math.min(...elev)<=-4.15)dep=Math.max(dep,y+4.65)
 box(0,-dep,0,L-.11,dep-.02,W-.11,oak)
 // Seat each support on the lowest point of its own footprint.
 function footing(u,v,w,d){
 let lo=Infinity
 for(let du of [-w/2,0,w/2])for(let dv of [-d/2,0,d/2])lo=Math.min(lo,ground(...pt(u+du,v+dv))-y)
 return lo-.075
 }
 function support(u,v,top,w=.16){
 let bottom=footing(u,v,w,w)
 h.supports.push([u,v,w,top])
 box(u,bottom,v,w,top-bottom,w,oak)
 }
 {
 // The top tread doubles as a landing. Close the risers on the downhill side.
 const n=i===1?3:Math.max(3,Math.ceil((y-base)/.175)),depth=i===1?.37:Math.min(.36,run/n),width=i===1?2.16:1.72
 for(let j=0;j<n;j++){
 let far=run-(n-1-j)*depth,near=j?far-depth:0,len=far-near,v=B+(far+near)/2
 let top=(base-y)*j/n,bottom=Math.min(top-.09,footing(0,v,width,len))
 box(0,bottom,v,width-.075,top-.066-bottom,len,oak)
 box(0,top-.066,v,width,.066,len+.018,board)
 }
 }
 function wall(u,v,len,rot,door=false,external=false){
 let w=door?1.38:0
 const part=(x1,l,bot,ht,color,th=.2)=>box(u+(rot?0:x1),bot,v+(rot?x1:0),rot?th:l,ht,rot?l:th,color)
 for(let k of door?[-1,1]:[0]){
 let q=k*(len+w)*.25,l=door?(len-w)/2:len
 solid(u+(rot?0:q),v+(rot?q:0),rot?.19:l,rot?l:.19)
 if(external&&fancy){
 for(let f=0;f<12;f++)part(q,l+.04,f*.26,.254,[wood,0x956b4b,0x8e6140,0x795133][(f+i)%4],.235)
 }else part(q,l,0,H,external?wood:board)
 }
 if(door){
 part(0,w,2.24,H-2.24,oak)
 for(let k of [-1,1])part(k*.69,.105,0,2.26,pine,.31)
 part(0,1.65,2.19,.13,pine,.33)
 }
 }
 // Individual rhythms of the end walls, shutters, painted trim and attic openings.
 const [count,trim,shade,shutters,loft]=({
 1:[5,0xe3bd86,0x825c40,true,1],4:[6,0xc0ad8e,0x76604d,true,1],
 5:[5,0xb08359,0x71442d,true,1],13:[3,0xcebb95,0x756351,false,0],
 16:[3,0xbba581,0x73624d,false,0],33:[4,0xa88b6d,0x765540,false,0],
 34:[3,0xa9977a,0x76614c,false,0],35:[5,0xbeb4a0,0x756658,false,2],
 36:[3,0xa59172,0x7d6953,false,0],37:[4,0x969da0,0x715242,true,0],
 42:[4,0xb3a38b,0x746352,false,0],47:[4,0xd1c8b0,0x735640,false,0],
 74:[4,0xb5b0a3,0x665748,true,0],79:[6,0xc2b7a3,0x765445,false,1],
 94:[6,0xc5c3b9,0x75604f,false,0]
 })[i]||[]
 function rod(x1,y1,z1,x2,y2,z2,r,col){
 const delta=new T.Vector3(x2-x1,y2-y1,z2-z1)
 const g=new T.CylinderGeometry(r,r,delta.length(),6)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()))
 add(g,col,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2)
 }
 function sash(u,v,rot,side,yy=.82){
 const piece=(d,y,w,h,t,col,f=0)=>box(u+(rot?side*f:d),yy+y,v+(rot?d:side*f),rot?t:w,h,rot?w:t,col)
 for(let sign of [-1,1]){
 piece(sign*.52,-.08,.114,1.56,.36,trim)
 if(shutters&&!(i===1&&rot&&side>0)){
 piece(sign*.79,.01,.42,1.32,.08,trim,.202)
 piece(sign*.79,.12,.29,.45,.04,shade,.251)
 piece(sign*.79,.73,.29,.46,.04,shade,.251)
 }
 piece(sign*.38,1.49,.12,.14,.12,trim,.175)
 }
 piece(0,0,.048,1.38,.1,trim)
 for(let y of [.41,.91])piece(0,y,1,.043,.09,trim)
 piece(0,-.08,1.27,.12,.46,trim)
 piece(0,1.31,1.27,.12,.38,trim)
 piece(0,1.44,1.42,.062,.46,oak)
 if([1,4,5,13,37,74].includes(i)){
 for(let k of [-1,1])rod(u+(rot?side*.2:0),yy+1.79,v+(rot?0:side*.2),u+(rot?side*.2:k*.56),yy+1.52,v+(rot?k*.56:side*.2),.052,trim)
 piece(0,1.51,.19,.23,.14,trim,.19)
 }
 }
 function facade(side,rot){
 let len=rot?W:L,b=len/2,wallpos=(rot?A:B)*side,door=!rot&&side===1&&!level
 let centers=[]
 if(rot){
 let n=side===-1?count:Math.min(count,3)
 if(i===1&&side>0)centers=level?[-6.4,.15,1.8,3.45,5.1,6.75,8.4]:[]
 else if(i===1)centers=level?[-5.7,-1.7,2,4.87,7.7]:[2,4.87,7.7]
 else if(i===13)centers=[1.1,3.8,6.45]
 else if(i===47)centers=[-.6,1.55,3.7,5.85]
 else if(i===37&&!level)centers=[-3.4,3.4]
 else if(i===33&&!level)centers=[-2.7,2.7]
 else centers=Array.from({length:n},(_,k)=>(k-(n-1)/2)*Math.min(2.58,(len-2.25)/(n-1)))
 }else{
 let n=L>17?3:L>13?2:1
 if(i===1&&side===1){
 for(let sign of [-1,1])for(let t of [3.6,6.65,9.7])centers.push(sign*t)
 n=0
 }
 for(let k=0;k<n;k++)for(let sign of [-1,1])centers.push(sign*(1.97+k*(b-3.23)/Math.max(n-1,1)))
 if(side<0&&[1,13,47,74].includes(i))centers=[-b*.53,b*.53]
 }
 centers.sort((a,b)=>a-b)
 const xyz=t=>rot?[wallpos,t]:[t,wallpos]
 for(let k of door?[-1,1]:[0]){
 let q=door?k*(len+1.38)*.25:0,l=door?b-.69:len
 solid(...xyz(q),rot?.21:l,rot?l:.21)
 }
 for(let f=0;f<12;f++){
 let holes=f>=3&&f<8?centers.map(t=>[t-.52,t+.52]):[]
 if(door&&f<9)holes.push([-.69,.69])
 let start=-b-.24
 for(let [left,right] of [...holes.sort((a,b)=>a[0]-b[0]),[b+.24,b+.24]]){
 if(left>start){
 let [u,v]=xyz((start+left)*.5)
 const color=new T.Color(shade).multiplyScalar(.86+((i+f*7+level*3)%11)*.026)
 beam(u,f*.26+.13,v,left-start,rot?P/2:0,color,.148)
 }
 start=right
 }
 }
 for(let t of centers)sash(...xyz(t),rot,side)
 if(door){
 for(let sign of [-1,1])box(.7*sign,0,B,.14,2.37,.39,oak)
 box(0,2.27,B,1.69,.13,.42,shade)
 }
 }
 function pane(u,v,rot=false){
 let f=(x,y,w,ht,d,color)=>box(u+(rot?0:x),y,v+(rot?x:0),rot?d:w,ht,rot?w:d,color)
 f(0,.84,1.16,1.54,.29,tint);f(0,.96,.91,1.23,.312,0xb7d1ca)
 f(0,.96,.06,1.25,.33,cream);f(0,1.59,.94,.055,.34,cream)
 if(fancy){
 for(let sign of [-1,1]){
 f(.52*sign,.88,.094,1.47,.36,cream)
 if(home)f(.75*sign,.92,.34,1.35,.16,tint)}
 f(0,.81,1.38,.095,.46,pine);f(0,2.36,1.39,.097,.46,cream);f(0,2.47,1.13,.089,.37,tint)
 }}
 function bench(u,v,l,rot=false){
 box(u,.41,v,rot?.44:l,.086,rot?l:.44,pine)
 for(let k of [-1,1])box(u+(rot?0:k*l*.38),0,v+(rot?k*l*.38:0),rot?.38:.12,.41,rot?.12:.38,wood)
 solid(u,v,rot?.44:l,rot?l:.44)}
 function rug(u,v,l,d){
 box(u,.01,v,l,.018,d,cloth)
 for(let sign of [-1,1])for(let q of [.1,.16,.29])box(u+sign*(l/2-q),.03,v,q===.16?.068:.035,.012,d,cream)
 }
 function table(u,v){
 box(u,.77,v,1.75,.105,.94,pine)
 for(let k of [-1,1])for(let r of [-1,1])box(u+.68*k,0,v+.32*r,.115,.77,.115,wood)
 box(u,.877,v,.68,.018,.96,cream)
 cyl(u,.9,v,.075,.22,0xab672c,.19,12);cyl(u,1.12,v,.19,.11,0x965227,.09,12)
 for(let k of [-1,1])cyl(u+k*.54,.88,v,.1,.064,cream,.19,12)
 solid(u,v,1.75,.94)
 }
 function stove(u,v,smoke=false){
 let white=smoke?0x675446:0xe1d1b3
 box(u,0,v,1.68,.52,1.54,wood);box(u,.52,v,1.65,1.38,1.49,white)
 box(u,1.89,v,1.82,.12,1.63,smoke?oak:cream)
 if(!smoke)box(u-.34,2,v-.32,.53,1.12,.51,white)
 box(u+.84,.9,v,.055,.5,.75,0x251a16);box(u+1,.78,v,.49,.11,1.23,iron)
 add(new T.CircleGeometry(.377,18,0,P),0x241815,u+.873,1.39,v,P/2)
 cyl(u+1.05,.9,v+.44,.114,.19,iron,.157)
 solid(u+.08,v,1.98,1.66)
 }
 function bed(u,v){
 box(u,0,v,1.17,.54,1.98,oak);box(u,.54,v,1.15,.135,1.93,cream)
 box(u,.675,v+.26,1.17,.049,1.45,cloth)
 box(u,.67,v-.62,.85,.155,.39,0xf2dfa9);box(u,0,v-.98,1.19,1.02,.08,board)
 solid(u,v,1.2,2.04)
 }
 function barrel(u,v,k=1){
 cyl(u,0,v,.35*k,.88*k,board,.36*k,10)
 for(let b of [.08,.66])cyl(u,b*k,v,.371*k,.075*k,iron,.371*k,10)
 solid(u,v,.76*k,.76*k)
 }
 function chest(u,v){
 box(u,0,v,1.26,.49,.59,tint);box(u,.49,v,1.29,.085,.63,pine)
 for(let k of [-1,1])box(u+k*.43,0,v,.061,.59,.65,iron);solid(u,v,1.29,.65)
 }
 function shelf(u,v){
 for(let k of [-1,1])box(u+k*.77,0,v,.08,1.9,.45,oak)
 for(let j=0;j<4;j++){
 box(u,.18+j*.51,v,1.58,.08,.42,board)
 if(j>0)for(let k of [-1,0,1])cyl(u+k*.41,.26+j*.51,v,.096,.18,[cream,0x9e5e3b,0x587363][(j+k+3)%3],.127)}
 solid(u,v,1.64,.48)
 }
 function storage(u,v,l,d){
 let n=Math.max(1,Math.min(5,Math.floor(l/1.1)))
 for(let j=0;j<n;j++)barrel(u+(j-(n-1)/2)*.92,v-d*.5+.71,.81+.11*((i+j)%3))
 if(d>3.1&&l>2)chest(u,v+d/2-.59)
 }
 function furnish(left,right,back,front){
 const w=right-left,d=front-back
 if(w<3.6||d<3.4)return
 const x=right-.63,z=front-.64
 // A suspended basket with four cords, a washstand or a long weaving bench.
 if([5,16,34,37,47].includes(i)&&w>4.5){
 const u=left+2.35,v=back+1.14
 box(u,.89,v,1.08,.09,.58,board)
 box(u,.98,v,.94,.13,.5,cream)
 for(let s of [-1,1]){
 box(u,.93,v+s*.29,1.11,.34,.05,wood)
 box(u+s*.55,.93,v,.05,.38,.59,wood)
 for(let t of [-1,1])rod(u+s*.5,1.25,v+t*.28,u,H-.11,v,.014,cream)
 }
 solid(u,v,1.1,.59)
 }
 if(i===5||i===33||i===13){
 cyl(x,.02,z,.29,.57,wood,.33)
 cyl(x,.61,z,.24,.14,iron,.37)
 cyl(x,1.25,z,.13,.26,0xa36a3c,.22)
 cyl(x,1.11,z,.025,.21,iron)
 rod(x,1.48,z,x,H,z,.014,iron);solid(x,z,.63,.63)
 }
 if(i===1&&level===1){
 bench(left+.5,back+d*.53,Math.min(3.2,d*.4),true)
 for(let t of [-1,1]){
 box(left+w*.6+t*.43,.01,front-.54,.08,1.04,.08,wood)
 box(left+w*.6+t*.43,.01,front-1.13,.08,.51,.08,wood)
 }
 box(left+w*.6,.49,front-.82,.92,.09,.67,pine)
 box(left+w*.6,.85,front-.54,.95,.15,.08,board)
 solid(left+w*.6,front-.82,.95,.74)
 }
 if(i===1&&level===0){
 // Loom and textile draped over the breast beam in the winter room.
 const u=left+w*.58,v=back+d*.53
 for(let s of [-1,1]){
 for(let t of [-1,1])box(u+s*.71,0,v+t*.87,.089,1.86,.09,oak)
 box(u+s*.71,.48,v,.1,.11,1.96,wood)
 box(u,.84,v+s*.87,1.55,.125,.11,pine)
 box(u,1.78,v+s*.87,1.55,.11,.11,board)
 }
 for(let j=-13;j<=13;j++)rod(u+j*.044,.93,v-.86,u+j*.044,1.03,v+.85,.01,cream)
 box(u,.95,v+.53,1.23,.035,.71,cream)
 box(u,.32,v+.965,1.22,.65,.03,cream)
 for(let k of [.41,.48,.56])box(u,k,v+.99,1.22,.034,.02,cloth)
 solid(u,v,1.52,1.94)
 }
 if([1,4,35,42,74,79,94].includes(i)){
 // Wall clock, framed prints, hooks and woven towels.
 for(let k=-1;k<=1;k++){
 let u=left+w*.53+k*.59
 box(u,1.56,back+.15,.48,.62,.08,oak)
 box(u,1.62,back+.205,.38,.5,.034,[0xc8ad7b,0x897562,0xac925d][k+1])
 add(new T.CircleGeometry(.128,16),k?wood:cream,u,1.91,back+.23)
 if(!k)box(u,1.88,back+.248,.018,.14,.012,black)
 }
 }
 if(d>5.8){
 let v=back+d*.52
 box(left+.24,1.99,v,.17,.09,1.35,oak)
 for(let t of [-1,1]){
 box(left+.31,1.15,v+.33*t,.044,.88,.39,cream)
 for(let k of [1.23,1.31])box(left+.34,k,v+.33*t,.02,.034,.39,cloth)
 }
 }
 }
 function living(left,right,back,front,darkStove=false){
 let dx=right-left,dz=front-back
 if(dx<3.6||dz<3.4){storage((left+right)/2,(back+front)/2,dx,dz);return}
 furnish(left,right,back,front)
 stove(left+1.12,back+1.12,darkStove)
 bench(left+.42,front-1.42,2,true)
 table(left+1.41,front-1.21)
 if(dx>4.5)shelf(right-1.2,back+.4)
 if(dx>5.6&&dz>5.6){rug(left+dx*.53,back+dz*.52,Math.min(3.5,dx*.46),1.31);chest(right-1.15,front-.65)}
 }
 function parlour(left,right,back,front){
 bed(right-.87,back+1.33);chest(left+1.26,front-.72)
 if(front-back>4.6)bench(right-.46,front-1.42,2,true)
 if(right-left>4.4){rug((left+right)*.5,(front+back)*.5,2.22,1.04);shelf(left+1.26,back+.46)}
 }
 for(level=0;level<floors;level++){
 at(level)
 box(0,-.12,0,L,.115,W,oak);box(0,H-.078,0,L,.08,W,board)
 let n=fancy?Math.ceil(W/.36):Math.ceil(W/.92)
 for(let j=0;j<n;j++)box(0,-.035,(j+.5-n/2)*W/n,L,.04,W/n-.009,[0xb88b60,0xbe956d,0xaf8057][(j+i)%3])
 for(let k of [-1,1]){
 if(home){facade(k,true);facade(k,false);continue}
 wall(k*A,0,W,true,false,true);wall(0,k*B,L,false,k===1&&!level,true)
 if(home||temple){
 for(let j=temple?0:-1;j<=(temple?0:1);j++)pane(A*k,j*Math.min(2.42,B*.59),true)
 for(let j of [-1,1])pane(j*A*.7,k*B)
 }else if([3,20,25].includes(i)){if(k===1)pane(A,0,true)}
 else if(L>4.4&&!h.source){pane(k*L*.27,-B)}
 if(fancy)for(let j of [-1,1])box(A*k,0,B*j,.25,H,.28,oak)
 }
 if(fancy)for(let j=-Math.floor(A/2);j<=A/2;j++)box(j*1.86,H-.26,0,.18,.21,W,oak)
 if(home){
 let hall=Math.min(1.64,A*.245)
 if(i===16){
 wall(.85,0,W,true,true);living(-A,.85,-B,B)
 wall((A+.85)*.5,-.4,A-.85,false,true);storage((A+.85)*.5,-B/2,A-.85,B-.5)
 }else{
 let parallel=[1,13,34,47,74].includes(i),div=parallel?-.19*B:0
 for(let sign of [-1,1])wall(sign*hall,parallel?(B+div)/2:0,parallel?B-div:W,true,true)
 rug(0,B*.55,hall*1.3,Math.min(2.1,B*.56))
 if(parallel){
 wall(0,div,L,false,true)
 if(i===1){
 for(let t of [-1,1]){let u=t*A*.62,v=-B+1.27;for(let k of [-1,1])box(u+k*1.72,0,v,.14,2.1,.14,oak);for(let k of [.55,1.58])box(u,k,v,3.8,.11,.15,board);for(let j=-3;j<=3;j++)rod(u+j*.39,0,v+.23,u+j*.39+.21,2.11,v,.035,pine)}
 }
 if(i===13&&!level)storage((-A-hall)/2,(B+div)/2,A-hall,B-div)
 else living(-A,-hall,div,B,i===13||i===34)
 if(i===1&&!level){
 parlour(hall,A,div,B);stove(hall+1.14,div+1.13);table(hall+3.72,B-1.6);shelf(A-3.1,div+.45);rug(hall+3.7,div+3.1,4.2,.71)
 }else if(i===13&&!level){
 wall((hall+A)/2,div+(B-div)*.3,A-hall,false,true);storage((A+hall)/2,(B+div)*.5+1,A-hall,(B-div)*.62)
 }else parlour(hall,A,div,B)
 storage(-A*.53,(-B+div)/2,A*.7,B+div)
 storage(A*.54,(-B+div)/2,A*.7,B+div)
 for(let x of [-A*.28,A*.28])box(x,0,(-B+div)*.5,.24,H,.24,wood)
 }else{
 if(B>3.8){
 wall((-A-hall)*.5,-.83,A-hall,false,true)
 living(-A,-hall,-.83,B)
 parlour(-A,-hall,-B,-.83)
 }else living(-A,-hall,-B,B)
 if([35,94,5].includes(i)||level){
 wall((A+hall)/2,-.89,A-hall,false,true)
 parlour(hall,A,-.89,B)
 storage((A+hall)*.5,(-B-.89)/2,A-hall,B-.89)
 }else storage((A+hall)*.5,0,A-hall,W)
 }
 if(floors===2&&!level){
 for(let step=0;step<9;step++)box(.83,step*.29,-B+.49+step*.173,.84,.115,.22,wood)
 }
 }
 }else if(temple){
 for(let k of [-1,1])bench(k*A*.45,-B+.42,Math.max(1,L*.22))
 if(L>7)for(let k of [-1,1])wall(k*L*.164,0,W,true,true)
 box(A-.23,0,0,.13,2.64,W-.44,oak)
 for(let j=-1;j<=1;j++){
 let t=(W-.54)/3;box(A-.33,.34,t*j,.11,2.15,t-.07,0xae8139);box(A-.43,.45,t*j,.1,1.92,t-.18,0x643727)
 if(!j){box(A-.52,.74,0,.1,1.36,.092,cream);box(A-.52,1.67,0,.1,.083,.75,cream)}
 }
 rug(0,0,L*.62,1.25)
 }else if(kind==='Баня'){
 stove(-A+1.13,-B+1.14,true);bench(A-.48,0,W-.75,true);barrel(-A+.56,B-.75,.74)
 }else if(kind==='Мельница'){
 let xx=A-.68,zz=-B+.7
 if(level||i===32){
 box(xx,0,zz,1.19,.28,1.16,wood)
 for(let k of [0,1])cyl(xx,.29+k*.21,zz,.52,.196,k?0x8c8275:0x70695d,.52,16)
 cyl(xx,.72,zz,.075,1.79,oak);cyl(xx,1.99,zz,.49,.12,board,.49,18)
 cyl(xx,1.15,zz,.145,.49,board,.51,4)
 for(let k=0;k<16;k++)box(xx+.49*C(k*P/8),1.96,zz+.49*S(k*P/8),.085,.14,.08,pine)
 beam(0,2.54,zz,L+.28,0,wood,.13)
 }else{
 for(let k=0;k<3;k++){
 cyl(.65*k-.66,0,-B+.33,.258,.64,board)
 cyl(.65*k-.66,.49,-B+.33,.075,2.48,oak)
 }
 if(L>3.7)chest(-A+.86,B-.59)
 }
 solid(xx,zz,1.15,1.15)
 }else if(kind==='Кузница'){
 table(A-1.22,B-.96);stove(-A+1.1,-B+1.08,true);box(A-.78,0,0,.54,.67,.64,wood);box(A-.78,.67,0,.61,.27,.87,iron);solid(A-.78,0,.62,.9)
 }else if(kind==='Амбар'||kind==='Рига'||kind==='Хозяйственная постройка'){
 if(L>3)storage(-A*.56,0,A*.69,W)
 if(L>5)storage(A*.56,0,A*.69,W)
 if(kind==='Рига')stove(-A+1.2,B-1.2,true);if(kind==='Рига')for(let k=0;k<4;k++)box(0,2.4,-B+1.2+k*.43,L,.11,.14,wood)
 }else if(kind==='Общественное здание'){
 if(L>4)bench(-A+.44,0,W*.56,true)
 if(L>5.3)chest(A-1.18,-B+.82)
 }else{
 if(L>7.5&&W>4.15){living(-A,-.68,-B,B);bed(A-.87,-B+1.31);if(L>10)wall(.95,0,W,true,true)}
 else if(L>4.6){bench(-A+.45,0,W*.7,true);barrel(A-.59,-B+.8,.78)}
 }
 }
 at(0)
 let e=H*floors,rise=Math.min(4.37,W*.398),offset=[1,6,47,74].includes(i)?B*.29:0
 if([35,36,94].includes(i))hipRoof(0,e,0,L+.94,W+1.13,rise)
 else{
 prism([[-B,0],[-offset,rise],[B,0]],L,wood,0,e,0,P/2)
 for(let sign of [-1,1]){
 let span=B-sign*offset,angle=Math.atan2(rise,span),n=fancy?Math.ceil(L/.42):1
 for(let j=0;j<n;j++)box((j+.5-n/2)*(L+(i===1?3.5:.91))/n,e+rise*.5,offset+sign*span*.5,(L+(i===1?3.5:.91))/n,.165,Math.hypot(span,rise)+1.15,[0x71604f,0x6a5849,0x80715e][(i+j)%3],0,sign*angle)
 }
 box(0,e+rise+.08,offset,L+(i===1?3.72:1.18),.19,.2,oak)
 }
 // Spring points and trim share the coordinates of the supporting posts.
 function arch(x,z,r,y,h,front=false){
 const point=t=>[x+(front?r*C(t):0),y+h*S(t),z+(front?0:r*C(t))]
 for(let j=0;j<16;j++)rod(...point(j*P/16),...point((j+1)*P/16),.079,trim)
 }
 if(home){
 // The two ends have separate bargeboards, log courses and ridge extensions.
 if(![35,36,94].includes(i))for(let sign of [-1,1]){
 for(let k=1;k<rise/.26;k++){
 let t=k*.26/rise
 beam(sign*A,e+k*.26,offset*t,W*(1-t)+.2,P/2,shade,.143)
 }
 for(let side of [-1,1]){
 let span=B-side*offset,angle=Math.atan2(rise,span)
 box(sign*(A+(i===1?1.75:.49)),e+rise*.5-.16,offset+side*span*.5,.12,.23,Math.hypot(span,rise)+1.23,trim,0,side*angle)
 }
 box(sign*(A+(i===1?1.79:.55)),e+rise-.68,offset,.12,.84,.17,trim)
 }
 if(loft===1){
 let tx=-A-.71,tz=i===1?4.7:offset
 box(tx,e+.09,tz,1.48,.21,2.88,oak)
 box(tx-.69,e+1.04,tz,.13,.11,2.89,trim)
 for(let k=-6;k<=6;k++)box(tx-.69,e+.25,tz+k*.212,.07,.8,.07,trim)
 for(let k of [-1,1]){
 box(tx,e+1.04,tz+k*1.36,1.38,.11,.11,trim)
 if(i!==79){
 const span=1.79,peak=e+3.46,fall=1.36
 const postTop=peak-fall*1.3/span
 box(tx-.65,e+.26,tz+k*1.3,.14,postTop-e-.26,.14,trim)
 box(tx,peak-fall/2-.07,tz+k*span/2,2.12,.14,Math.hypot(span,fall),roof,0,k*Math.atan2(fall,span))
 rod(tx-1.06,peak-fall,tz+k*span,tx-1.06,peak,tz,.084,trim)
 if(k===1)arch(tx-.65,tz,1.3,e+1.83,1.15)
 if(k===1)box(tx-.65,e+2.94,tz,.14,.52,.14,trim)
 }
 rod(-A-.08,e-.55,tz+k*.99,tx-.62,e+.12,tz+k*.99,.087,wood)
 }
 box(-A-.19,e+.28,tz,.13,1.6,1.12,black)
 for(let k of [-.54,0,.54])box(-A-.28,e+.28,tz+k,.09,1.64,.073,trim)
 for(let k of [.28,1.1,1.89])box(-A-.28,e+k,tz,.09,.079,1.12,trim)
 }
 if(i===1||i===35){
 let d=i===1?2.16:1.75,top=e+rise*.79
 box(0,e-.08,B-1.6,d*2,top-e,3.35,shade)
 prism([[-d,0],[0,1.55],[d,0]],3.9,shade,0,top,B-1.57)
 for(let s of [-1,1]){
 add(new T.BoxGeometry(Math.hypot(d,1.55)+.56,.15,i===1?5.84:4.6).rotateZ(-s*Math.atan2(1.55,d)),roof,s*d*.5,top+.78,B-(i===1?.96:1.5))
 box(s*.77,top-1.87,B+.17,1.13,1.44,.14,black)
 sash(s*.77,B+.21,false,1,top-1.88)
 }
 }
 if(i===1){
 const face=A+1.4
 box(A+.68,e+.02,4,1.52,.17,4.68,oak)
 for(let z of [1.73,2.84,5.16,6.27]){
 let height=rise*(1-Math.abs(z-offset)/(B-Math.sign(z-offset)*offset))
 box(face,e+.16,z,.15,height-.16,.15,trim)
 rod(A,e-.99,z,face,e+.09,z,.09,wood)
 }
 arch(face,4,1.16,e+1.97,.78)
 for(let k of [-1,1]){
 arch(face,4+k*1.715,.555,e+1.86,.52)
 box(A+.68,e+1.02,4+k*2.27,1.5,.12,.12,trim)
 }
 box(face,e+1.02,4,.13,.12,4.62,trim)
 for(let j=-10;j<=10;j++)box(face,e+.17,4+j*.216,.08,.91,.08,trim)
 // Cart ramp on the three-arch end.
 const z=-2.72,len=5.15,end=footing(A+len,z,.4,2.55),fall=H-end
 for(let k=-6;k<=6;k++)box(A+.23,H,z+k*.2,.12,2+.47*Math.sqrt(1-(k/6)**2),.195,board)
 for(let k of [-1,1]){
 box(A+.32,H,z+k*1.35,.17,2.61,.16,oak)
 rod(A,H,z+k*1.19,A+len,end,z+k*1.19,.14,oak)
 for(let t of [.09,.35,.64,.89])support(A+len*t,z+k*1.19,H-fall*t,.21)
 }
 for(let j=0;j<36;j++){
 let t=(j+.5)/36
 add(new T.BoxGeometry(Math.hypot(len,fall)/36,.14,2.52).rotateZ(-Math.atan2(fall,len)),j%3?board:wood,A+len*t,H-fall*t,z)
 }
 }
 if([5,13,33,34,37,47,74,79].includes(i)){
 const runBack=Math.min(8,L*.4),tx=A*.46
 const toe=footing(tx,-B-runBack,2.52,.3),fall=H-toe,slope=Math.atan2(fall,runBack)
 for(let k=-3;k<=3;k++)box(tx+.36*k,(H+toe)*.5-.1,-B-runBack/2,.35,.13,Math.hypot(fall,runBack)+.25,board,0,-slope)
 for(let k of [.25,.55,.88])for(let s of [-1,1])support(tx+s,-B-runBack*(1-k),toe+fall*k-.09,.19)
 box(tx,H,-B-.18,2.79,2.55,.14,oak)
 for(let j=-5;j<=5;j++)box(tx+j*.233,H,-B-.28,.22,2.32,.08,board)
 }
 if([5,34,42,74,79,94].includes(i)){
 const ph=2.55,front=B+run*.82
 box(0,ph-.14,front,2.38,.16,.17,oak)
 for(let s of [-1,1]){
 support(s*1.06,front,ph-.12)
 box(s*1.06,ph-.04,(front+B)*.5,.15,.13,front-B+.16,wood)
 add(new T.BoxGeometry(1.72,.12,run+1).rotateZ(-s*.5),roof,s*.69,ph+.34,B+run*.43)
 rod(s*1.06,ph-.71,front,s*.46,ph-.08,front,.065,trim)
 }
 }
 if(i===47){
 for(let s of [-1,1])for(let v of [.42,1.52])support(s*1.06,B+v,H-.14)
 box(0,H-.14,B+1.36,2.42,.17,.65,board)
 }
 if([1,4,5,35,36,37,42,74,79,94].includes(i)){
 let cap=e+rise+.64
 box(-A*.54,e,B*.24,.52,cap-e,.55,0x905848)
 box(-A*.54,cap-.12,B*.24,.67,.16,.68,0x685447)
 }
 if(i===1){
 // Arched cart entry below the long roof slope.
 box(-A-.17,0,-6.15,.12,2.55,2.54,black)
 for(let j=-6;j<=6;j++)box(-A-.27,0,-6.15+j*.19,.11,2.02+.46*Math.sqrt(1-(j/6)**2),.18,board)
 for(let s of [-1,1])box(-A-.4,0,-6.15+s*1.32,.22,2.67,.17,trim)
 }
 }
 if([1,13,47].includes(i)){
 for(let sign of [-1,1]){
 let start=i===1&&sign>0?-1.24:-B*.24,end=B+1
 box(A*sign+sign*.51,H-.14,(start+end)/2,1.18,.17,end-start,board)
 box((A+.51)*sign,H+.76,start,1.16,.13,.13,wood)
 for(let t of [0,.45,.83])rod(A*sign,H-1.11,start+t*(end-start),(A+.97)*sign,H-.12,start+t*(end-start),.083,wood)
 box(A*sign+sign*1.06,H+.76,(start+end)/2,.12,.13,end-start,wood)
 for(let j=start;j<=end;j+=.4)box((A+1.06)*sign,H,j,.07,.83,.082,cream)
 }
 const central=i===1?2.17:0
 function rail(x0,z0,x1,z1,Y=H){
 let width=Math.abs(x1-x0),depth=Math.abs(z1-z0),n=Math.ceil((width+depth)/.32)
 box((x0+x1)/2,Y+.77,(z0+z1)/2,width+.11,.11,depth+.11,wood)
 box((x0+x1)/2,Y+.05,(z0+z1)/2,width+.09,.07,depth+.09,board)
 for(let k=0;k<=n;k++){
 let u=x0+(x1-x0)*k/n,v=z0+(z1-z0)*k/n
 box(u,Y+.025,v,.075,.79,.075,trim)
 if(i===1)cyl(u,Y+.24,v,.073,.19,trim,.044,6)
 }
 }
 for(let sign of [-1,1]){
 let braces=i===1?[2.36,5.12,8.17,11.02]:[A*.32,A*.72]
 for(let u of braces)rod(sign*u,H-1.23,B+.09,sign*u,H-.10,B+1.02,.087,wood)
 let limit=A+1.12
 box(sign*(limit+central)/2,H-.14,B+.54,limit-central,.17,1.16,board)
 rail(sign*central,B+1.06,sign*limit,B+1.06)
 }
 if(i===1){
 rail(-central,B+1.71,central,B+1.71,e+.08)
 arch(0,B+1.63,2.08,e+2.33,1.48,true)
 for(let k of [-1,1]){
 rail(k*central,B+.1,k*central,B+1.71,e+.08)
 box(k*2.08,e+.05,B+1.63,.18,rise*.79,.19,trim)
 }
 // The entrance sits below a projection of the gallery, without freestanding posts.
 box(0,H-.14,B+.87,central*2,.17,1.82,board)
 box(0,H-.27,B+1.64,central*2,.14,.18,oak)
 rail(-central,B+1.71,central,B+1.71)
 for(let s of [-1,1]){
 rail(s*central,B+1.06,s*central,B+1.71)
 box(s*(central-.09),H-.265,B+.88,.18,.14,1.73,oak)
 box(s*(central-.09),H+.03,B+1.63,.15,H-.03,.15,wood)
 rod(s*(central-.09),H-1.22,B+.08,s*(central-.09),H-.23,B+1.57,.09,oak)
 }
 box(0,e-.12,B+1.63,central*2,.15,.2,oak)
 box(0,e-.06,B+.87,central*2,.15,1.8,shade)
 box(0,H+.03,B+.175,1.52,2.33,.12,oak)
 for(let j=-4;j<=4;j++)box(j*.14,H+.06,B+.251,.132,2.17,.055,board)
 for(let s of [-1,1])box(s*.73,H+.03,B+.26,.12,2.33,.15,wood)
 }
 }
 if([2,12,14,21,24,26,124].includes(i)){
 const extent=i===124?1.52:1.28,half=A-.19
 const front=B+extent,drop=.56
 box(0,e-drop-.18,front,2*half+.26,.19,.2,oak)
 box(0,e-drop/2-.07,B+extent/2,L+.58,.14,Math.hypot(extent,drop)+.64,roof,0,Math.atan2(drop,extent))
 for(let k of [-1,1]){
 support(k*half,front,e-drop-.12,.2)
 rod(k*half,e-drop-.69,front,k*(half-.64),e-drop-.08,front,.077,wood)
 box(k*(half+.93)/2,-.12,B+extent*.5,half-.93,.12,extent,board)
 if(i===2){
 box(k*(half+.93)/2,.72,front,half-.93,.12,.1,wood)
 for(let t=1;t<half;t+=.21)box(k*t,-.04,front,.09,.78,.09,pine)
 }
 }
 }
 if(i===124){
 box(0,e+rise,0,.1,1.34,.1,oak)
 box(0,e+rise+.89,0,.1,.1,.84,oak)
 box(0,e+rise+1.15,0,.1,.07,.45,oak)
 }else if(temple){
 let tx=i===10?0:L*.31
 box(tx,e,0,L*.32,1.23,W,wood)
 prism([[-B,0],[0,rise*1.22],[B,0]],L*.32,wood,tx,e+1.2,0,P/2)
 for(let s of [-1,1])box(tx,e+1.22+rise*.61,s*B/2,L*.32+.59,.15,Math.hypot(B,rise*1.22)+.73,roof,0,s*Math.atan2(rise*1.22,B))
 dome(tx,e+.92+rise*1.22,0,.67,e+4.13+rise*1.22)
 if(i!==10){
 let bx=-L*.31
 cyl(bx,e,0,1.46,2.46,wood);cyl(bx,e+2.39,0,1.68,.22,roof)
 for(let k=0;k<8;k++)cyl(bx+1.26*C(k*P/4),e+2.6,1.26*S(k*P/4),.088,1.43,pine)
 for(let k=0;k<8;k++){
 const p=t=>[bx+1.26*C(t*P/4),e+3.26,1.26*S(t*P/4)]
 rod(...p(k),...p(k+1),.064,pine)
 for(let j=1;j<=4;j++){
 const [x,,z]=p(k),[u,,v]=p(k+1)
 box(x+(u-x)*j/5,e+2.56,z+(v-z)*j/5,.064,.7,.064,pine)
 }
 }
 const tent=i===7?3.58:2.41
 cyl(bx,e+4,0,1.73,tent,roof,.18);dome(bx,e+3.91+tent,0,.4,e+5.91+tent)
 }
 }
 if(kind==='Мельница'){
 let r=i===15?1.49:i===6?5.39:i===32?3.11:4.54,yy=i===15?1.52:e-.58,n=i===15?14:i===32?4:i===6?8:6
 if(i!==15){
 cyl(0,-.25,0,1.44,.27,oak,1.44,12)
 for(let k of [-1,1])beam(-1,-.28,.72*k,L+3.46,0,wood,.14)
 }else{
 box(A+1.25,3.8,0,2.76,.18,4.54,roof,.0,.12)
 for(let k of [-1,1]){
 let top=3.82-k*1.91*Math.tan(.12)
 support(A+2.24,k*1.91,top,.18)
 box(A+1.13,-.13,k*1.91,2.26,top+.13,.12,wood)
 }
 for(let j=-9;j<=9;j++)box(A+2.24,-.12,j*.2,.12,3.95-j*.2*Math.tan(.12),.192,board)
 }
 add(new T.CylinderGeometry(.17,.17,1.85,12).rotateZ(P/2),oak,A+.61,yy,0)
 for(let j=0;j<n;j++){
 let b=j*2*P/n
 box(A+1.1,yy+S(b)*r*.5-.066,C(b)*r*.5,.13,.132,r,wood,0,-b)
 if(i===15)box(A+1.1,yy+S(b)*r-.09,C(b)*r,.95,.18,.19,board,0,-b)
 else{
 for(let k=0;k<8;k++){
 let t=r*(.42+.075*k)
 box(A+1.15,yy+S(b)*t-.31,C(b)*t,.065,.62,.12,board,0,-b)}
 if(i===32||i===156){
 for(let side of [-.26,.26])rod(A+1.15,yy+S(b)*r*.4+C(b)*side,C(b)*r*.4-S(b)*side,A+1.15,yy+S(b)*r+C(b)*side,C(b)*r-S(b)*side,.037,oak)
 }else box(A+1.13,yy+S(b)*r*.7-.25,C(b)*r*.7,.071,.5,r*.60,0xbca17a,0,-b)
 }}
 if(i===15)for(let q of [.7,1.5])add(new T.TorusGeometry(r,.102,6,36),oak,A+q,yy,0,P/2)
 }
 finish(h.name);let mesh=scene.children.at(-1);mesh.userData.house=h.i
 if(i!==1){scene.remove(mesh);meshes.push(mesh)}
 }
 fs.writeFileSync('houses.json',JSON.stringify(all))
 return {all,meshes}
}
