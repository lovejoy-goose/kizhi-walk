import {locate} from './locations.mjs'
const cross=(x,z,a,b)=>x*b-z*a
export function world(meshes,houses=[]){
 const cells=new Map(),key=(x,z)=>Math.floor(x/4)+Math.floor(z/4)*2000
 function index(x,z,X,Z,item,group){
 for(let a=Math.floor(x/4);a<=Math.floor(X/4);a++)for(let b=Math.floor(z/4);b<=Math.floor(Z/4);b++){
 let k=a+b*2000,m=cells.get(k);if(!m){m=[[],[]];cells.set(k,m)}m[group].push(item)
 }}
 for(let j of [4,0,1,2,3,7,9,10,12,13,15]){
 let p=meshes[j].geometry.attributes.position.array
 for(let k=0;k<p.length;k+=9){
 let x=p[k],y=p[k+1],z=p[k+2],u=p[k+3],v=p[k+4],w=p[k+5],a=p[k+6],b=p[k+7],c=p[k+8]
 let min=Math.min(y,v,b),max=Math.max(y,v,b)
 if(j!==4&&(min>5.1||max<.29&&j!==6&&j!==7||max-min<.008))continue
 if(j===4||j===6||j===7){
 if(Math.max(x,u,a)-Math.min(x,u,a)>500)continue
 }
 if(j===7&&max-min<.51)continue;let r=j===4?0:.32
 index(Math.min(x,u,a)-r,Math.min(z,w,c)-r,Math.max(x,u,a)+r,Math.max(z,w,c)+r,[x,y,z,u,v,w,a,b,c,min,max],j===4?0:1)
 }}
 function ground(x,z){
 let cell=cells.get(key(x,z))
 if(!cell)return null
 for(let [a,h,b,c,j,d,e,k,f] of cell[0]){
 let det=cross(c-a,d-b,e-a,f-b),s=cross(x-a,z-b,e-a,f-b)/det,t=cross(c-a,d-b,x-a,z-b)/det
 if(s>=-1e-6&&t>=-1e-6&&s+t<1.000001)return h+s*(j-h)+t*(k-h)
 }return null
 }
 function level(x,z,prev=-100){
 let b=locate(houses,x,z)
 if(b?.inside)return b.h.y+(b.h.floors===2&&prev>b.h.y+2?b.h.height:0)
 if(b?.porch)return b.h.y+(b.h.base-b.h.y)*b.d/b.h.run

 let h=ground(x,z);if(h===null)return null
 let X=x-25,Z=z+84
 if(x>8.85&&x<11.88&&Math.abs(Z)<9.5){
 let l=Z>0?6.48:5.86;return 2.95*Math.min(1,Math.max(0,1-(Math.abs(Z)-1.68)/l))
 }
 if((X>=-13.15&&X<=-5&&Math.abs(Z)<=8)||(X>=-5&&X<=5&&Math.abs(Z)<=5)||(Math.abs(X)<=3.18&&Math.abs(Z)<=10)||(X>=4&&X<=10&&Math.abs(Z)<3.2))return 2.95
 if(x>=24.7&&x<=29.4&&Math.abs(z+40.5)<1.25)return Math.max(0,Math.min(2.8,(x-24.7)*.61))
 if(x>=29.4&&x<=49.2&&Math.abs(z+40.5)<4.35)return 2.8
 if(Math.abs(x-15.2)<3&&Math.abs(z+57.8)<3)return .06
 return h
 }
 function blocked(x,z,y){
 if(y===null)return true
 let b=locate(houses,x,z)
 if(b){
 let {h,u,v}=b
 let floor=y>h.y+2?1:0
 for(let [X,Z,W,D,F] of h.blocks)if(F===floor&&Math.abs(u-X)<W/2+.17&&Math.abs(v-Z)<D/2+.17)return true
 if(b.inside||b.porch)return false
 }
 for(let h of houses){
 let dx=x-h.x,dz=z-h.z
 if(Math.abs(dx)+Math.abs(dz)>h.L+h.W+1)continue
 let u=dx*h.c+dz*h.s,v=dz*h.c-dx*h.s
 if(Math.abs(u)<h.L/2+.19&&Math.abs(v)<h.W/2+.19&&(Math.abs(u)>.5||v<0))return true
 }
 let cell=cells.get(key(x,z));if(!cell)return true
 for(let t of cell[1]){
 if(t[9]>y+1.6||t[10]<y+.37)continue
 for(let l of [y+.39,y+1.35]){
 if(l<t[9]||l>t[10])continue
 let a,b
 for(let i=0;i<9;i+=3){
 let k=(i+3)%9
 if((t[i+1]>l)===(t[k+1]>l))continue
 let f=(l-t[i+1])/(t[k+1]-t[i+1]),u=t[i]+(t[k]-t[i])*f,w=t[i+2]+(t[k+2]-t[i+2])*f
 if(a===undefined){a=u;b=w;continue}
 let dx=u-a,dz=w-b,s=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
 if((x-a-dx*s)**2+(z-b-dz*s)**2<.0361)return true
 }}}
 return false
 }
 function move(p,dx,dz){
 let n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.095))
 for(let i=0;i<n;i++)for(let axis of [0,1]){
 let x=p.x+(axis?0:dx/n),z=p.z+(axis?dz/n:0),y=level(x,z,p.y)
 if(y!==null&&Math.abs(y-p.y)<.32&&!blocked(x,z,y))Object.assign(p,{x,y,z})
 }}
 return {move,level,blocked,ground}
}
