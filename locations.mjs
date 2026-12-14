export function point(h,u,v){
 return [h.x+u*h.c-v*h.s,h.z+u*h.s+v*h.c]
}
export function localPoint(h,x,z){
 return [(x-h.x)*h.c+(z-h.z)*h.s,(z-h.z)*h.c-(x-h.x)*h.s]
}
export function locate(houses,x,z){
 let closest,score=100
 for(let h of houses){
 if(Math.abs(x-h.x)+Math.abs(z-h.z)>h.L+h.W+18)continue
 let [u,v]=localPoint(h,x,z),d=v-h.W/2
 let inside=Math.abs(u)<=h.L/2+.001&&Math.abs(v)<=h.W/2+.001
 let porch=Math.abs(u)<.86&&d>=0&&d<=h.run
 let dist=Math.hypot(u,d-h.run*.5)
 if(inside)return {h,u,v,d,inside,porch:false}
 if(porch||dist<Math.min(5+h.run*.5,score)){
 closest={h,u,v,d,inside:false,porch};score=porch?0:dist
 }}
 return closest
}
export function doorway(h,outside=false){
 return point(h,0,h.W/2+(outside?h.run+.22:-Math.min(1.09,h.W*.42)))
}
