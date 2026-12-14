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
 let base=ground(...pt(0,B+run)),steps=Math.max(3,Math.ceil(Math.abs(y-base)/.165),Math.ceil(run/.42))
 h.y=y;h.c=c;h.s=s;h.angle=a;h.run=run;h.base=base;h.blocks=[];h.height=H
 function at(level){local(x,z,a);up(y+level*H)}
 let level=0
 function solid(u,v,w,d){h.blocks.push([u,v,w,d,level])}
 let tint=[0x426760,0x535f74,0x8e4632,0x587553,0x346878][i%5],cloth=[0xa74532,0x315960,0x495f42,0x85523c,0x365877][i%5]
 at(0)
 let dep=y-Math.min(...elev)+.12
 box(0,-dep,0,L-.11,dep-.02,W-.11,oak)
 for(let k=0;k<steps;k++){
 let t=(k+.5)/steps,bh=(base-y)*t
 box(0,bh-.145,B+t*run,1.72,.145,run/steps+.015,board)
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
 function living(left,right,back,front,darkStove=false){
 let dx=right-left,dz=front-back
 if(dx<3.6||dz<3.4){storage((left+right)/2,(back+front)/2,dx,dz);return}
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
 wall(k*A,0,W,true,false,true);wall(0,k*B,L,false,k===1&&!level,true)
 if(home||temple){
 for(let j=temple?0:-1;j<=(temple?0:1);j++)pane(A*k,j*Math.min(2.42,B*.59),true)
 for(let j of [-1,1])pane(j*A*.7,k*B)
 }else if(L>4.4){pane(k*L*.27,-B)}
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
 if(i===13&&!level)storage((-A-hall)/2,(B+div)/2,A-hall,B-div)
 else living(-A,-hall,div,B,i===13||i===34)
 if((i===1&&!level)||(i===13&&!level)){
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
 if(floors===2){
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
 if(i===36)hipRoof(0,e,0,L+.94,W+1.13,rise)
 else{
 prism([[-B,0],[-offset,rise],[B,0]],L,wood,0,e,0,P/2)
 for(let sign of [-1,1]){
 let span=B-sign*offset,angle=Math.atan2(rise,span),n=fancy?Math.ceil(L/.42):1
 for(let j=0;j<n;j++)box((j+.5-n/2)*(L+.91)/n,e+rise*.5,offset+sign*span*.5,(L+.91)/n,.165,Math.hypot(span,rise)+1.15,[0x71604f,0x6a5849,0x80715e][(i+j)%3],0,sign*angle)
 }
 box(0,e+rise+.08,offset,L+1.18,.19,.2,oak)
 }
 if([1,13].includes(i)){
 for(let sign of [-1,1]){
 box(A*sign+sign*.51,H-.14,0,1.18,.17,W+2,board)
 box(A*sign+sign*1.06,H+.76,0,.12,.13,W+2,wood)
 for(let j=-B;j<=B+1;j+=.55)box((A+1.06)*sign,H,j,.07,.83,.082,cream)
 }
 box(0,H-.14,B+.54,L+2.25,.17,1.16,board);box(0,H+.77,B+1.06,L+2.25,.11,.13,wood)
 for(let j=-A-1;j<A+1;j+=.55)box(j,H,B+1.06,.083,.8,.084,cream)
 }
 if(temple){
 let tx=i===10?0:L*.31
 box(tx,e,0,L*.32,1.23,W,wood)
 prism([[-B,0],[0,rise*1.22],[B,0]],L*.32,wood,tx,e+1.2,0,P/2)
 for(let s of [-1,1])box(tx,e+1.22+rise*.61,s*B/2,L*.32+.59,.15,Math.hypot(B,rise*1.22)+.73,roof,0,s*Math.atan2(rise*1.22,B))
 dome(tx,e+.92+rise*1.22,0,.67,e+4.13+rise*1.22)
 if(i!==10){
 let bx=-L*.31
 cyl(bx,e,0,1.46,2.46,wood);cyl(bx,e+2.39,0,1.68,.22,roof)
 for(let k=0;k<8;k++)cyl(bx+1.26*C(k*P/4),e+2.6,1.26*S(k*P/4),.088,1.43,pine)
 cyl(bx,e+4,0,1.73,2.41,roof,.18);dome(bx,e+6.32,0,.4,e+8.32)
 }
 }
 if(kind==='Мельница'){
 let r=i===15?1.49:i===6?5.39:i===32?3.11:4.54,yy=i===15?1.52:e-.58,n=i===15?14:i===32?4:i===6?8:6
 if(i!==15){
 cyl(0,-.25,0,1.44,.27,oak,1.44,12)
 for(let k of [-1,1])beam(-1,-.28,.72*k,L+3.46,0,wood,.14)
 }else{
 box(A+1.25,3.8,0,2.76,.18,4.54,roof,.0,.12)
 for(let k of [-1,1])box(A+2.24,0,k*1.91,.17,3.9,.18,wood)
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
 box(A+1.13,yy+S(b)*r*.7-.25,C(b)*r*.7,.071,.5,r*.60,0xbca17a,0,-b)
 }}
 if(i===15)for(let q of [.7,1.5])add(new T.TorusGeometry(r,.102,6,36),oak,A+q,yy,0,P/2)
 }
 finish(h.name);let mesh=scene.children.at(-1);mesh.userData.house=h.i
 if(i!==1){scene.remove(mesh);meshes.push(mesh)}
 }
 fs.writeFileSync('houses.json',JSON.stringify(all))
 return {all,meshes}
}
