import {guide} from './guide.mjs'
import {atlas} from './atlas.mjs'
import houses from './houses.json'
import {locate,doorway} from './locations.mjs'
import {meadow,soil} from './meadow.mjs'
let grass
import {Water} from 'three/addons/objects/Water.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const $=s=>document.querySelector(s),r=new T.WebGLRenderer({antialias:true,logarithmicDepthBuffer:true})
document.body.appendChild(r.domElement)
r.setPixelRatio(Math.min(1.6,devicePixelRatio))
let scene=new T.Scene(),cam=new T.PerspectiveCamera(39,1,.045,24000),o=new OrbitControls(cam,r.domElement)
scene.background=new T.Color(0xd5e5e6)
scene.fog=new T.FogExp2(0xd5e5e6,.00055)
o.maxPolarAngle=1.62;o.minDistance=4;o.maxDistance=14000;o.enableDamping=true
let sun=new T.DirectionalLight(0xffefd7,2.52)
sun.target.position.set(26,0,-62);sun.position.set(-49,113,-14)
Object.assign(sun.shadow.camera,{left:-82,right:82,bottom:-82,top:82,near:1,far:300})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.054;sun.shadow.bias=-.00015;sun.castShadow=true
r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
scene.add(sun,sun.target)
let normal=new Uint8Array(256*256*4)
for(let i=0;i<65536;i++){
 let x=i%256*.0245436926,y=(i>>8)*.0245436926
 normal.set([128+8*Math.sin(13*x+7*y)+9*Math.cos(23*y-4*x)+4*Math.cos(51*x+39*y),128+11*Math.sin(16*y-2*x)+13*Math.cos(27*y+9*x)+7*Math.cos(82*y-9*x),253,255],i*4)
}
let tex=new T.DataTexture(normal,256,256);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
const water=new Water(new T.PlaneGeometry(20000,20000),{textureWidth:1024,textureHeight:768,waterNormals:tex,waterColor:0x235864,sunColor:0xffedcd,distortionScale:3.1,fog:true})
water.rotation.x=-Math.PI/2;water.position.y=-4.3;water.material.uniforms.size.value=18;scene.add(water)
const sky=new T.Mesh(new T.SphereGeometry(19500,48,32),new T.MeshBasicMaterial({side:T.BackSide,fog:false,vertexColors:true}))
let fill=new T.HemisphereLight(0xe8efff,0xb6aba0,1.9);scene.add(fill,sky)
function lighting(eve){
 let c=new T.Color(),cols=[],pos=sky.geometry.attributes.position
 for(let i=0;i<pos.count;i++){
 c.set(eve?0xffba82:0xf6e9d1).lerp(new T.Color(eve?0x605e96:0x4c91c5),1-Math.exp(-Math.max(0,pos.getY(i)/19500)*6))
 cols.push(c.r,c.g,c.b)}
 sky.geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 sun.position.set(...(eve?[-73,35,-9]:[-45,81,-134]))
 sun.color.set(eve?0xffb36e:0xffecd4);sun.intensity=eve?3.05:3.32;fill.intensity=eve?1.28:1.88
 scene.fog.color.set(eve?0xf9c8a9:0xe9edf0)
 let u=water.material.uniforms;u.sunDirection.value.copy(sun.position).sub(sun.target.position).normalize();u.sunColor.value.copy(sun.color)
 r.shadowMap.needsUpdate=true;o.dispatchEvent({type:'change'})
}
lighting(false)
let eve=false;$('#light').onclick=()=>{eve=!eve;lighting(eve);$('#light').textContent=eve?'☀  День':'◒  Вечер'}

let views=[[24,7.3,-63,-1,-.042,.155,125,70],[24,11,-63,-1,.39,.45,104,66],[25,17,-84,-1,.33,.68,36,49],[38,12,-40,-.6,.38,1,43,38],[15,14,-58,-1,.22,-.13,22,39],[25,0,-60,0,1,.001,96,123],[25,22,-84,-1,.18,.65,27,26],[-560,0,-1990,-1,2.7,.3,6490,3080]]
import {world} from './walk.mjs'
import data from './data.json'
const terrain=data
const buttons=[...document.querySelectorAll('nav button')],canvas=r.domElement,action=$('#action'),keys=new Set(),eye=1.61
let model,land,art,dirty=true,walk=true,index=0,p={x:22,z:-84,y:2.95},heading=0,pitch=.2,drag=null,mode='',selected=0,bell=false
const room=()=>p.x>11.8&&p.x<36&&Math.abs(p.z+84)<(p.x<20?8:Math.abs(p.x-25)<3.18?10:5)?1:p.x>29.37&&p.x<52.3&&Math.abs(p.z+40.5)<4.35?2:Math.abs(p.x-15.2)<3.12&&Math.abs(p.z+57.8)<3.13?3:0
function mark(i){index=i;buttons.forEach((b,k)=>b.classList.toggle('on',i===k));dirty=true}
function position(x,z,a,h,i,y){
 stopFlight();drag=null;document.activeElement?.blur()
 keys.clear();walk=true;o.enabled=false;cam.fov=73;cam.updateProjectionMatrix()
 p={x,z,y:y??land.level(x,z)};bell=i===2&&p.y>17;heading=a;pitch=h;mark(i)
}
views.push([25,15,-72,-107,13,26,80,48])
function visit(h,out=false,upper=false){
 let [x,z]=doorway(h,out)
 position(x,z,h.angle-Math.PI/2,-.08,9,out?land.level(x,z):h.y+(upper?h.height:0))
}
function facadeView(h){
 stopFlight();keys.clear();walk=false;o.enabled=true;cam.fov=39;cam.updateProjectionMatrix();viewHouse=h;mark(9);mode=''
 let radius=Math.hypot(h.W,h.L)*Math.max(1.02,1.52/cam.aspect)
 let dx=-.63*radius,dz=.777*radius
 o.target.set(h.x,h.y+h.floors*1.95,h.z)
 cam.position.set(h.x+dx*h.c-dz*h.s,h.y+h.floors*1.95+radius*.17,h.z+dx*h.s+dz*h.c)
 o.update()
}
const menu=$('#places'),search=$('#places input'),results=$('#results')
function list(kind){
 results.replaceChildren()
 const rank=h=>h.i===1?-1:h.kind==='Мельница'?0:h.source?1:2
 for(let h of [...houses].sort((a,b)=>rank(a)-rank(b))){
 if(kind&&kind!==h.kind||![h.name,h.district,h.kind].join(' ').toLowerCase().replaceAll('ё','е').includes(search.value.trim().toLowerCase().replaceAll('ё','е')))continue
 let row=document.createElement('section'),title=document.createElement('strong'),meta=document.createElement('div')
 title.textContent=h.name
 meta.textContent=[h.district,h.accuracy,h.desc].filter(Boolean).join(' · ')
 row.append(title,meta)
 if(h.kind==='Дом'){
 let exterior=document.createElement('button');exterior.textContent='Фасад';exterior.onclick=()=>{menu.close();facadeView(h)};row.append(exterior)
 }
 let follow=document.createElement('button');follow.textContent='Пешком';follow.onclick=()=>{menu.close();navigation.house(h)};row.append(follow)
 for(let [label,out] of [['К входу',true],['Внутрь',false]]){
 let b=document.createElement('button');b.textContent=label;b.onclick=()=>{menu.close();visit(h,out)};row.append(b)}
 if(h.source){let a=document.createElement('a');a.textContent='Музей ↗';a.href=h.source;a.target='_blank';a.rel='noopener';row.append(a)}
 results.append(row)
 }
 if(!results.children.length)results.textContent='По этому запросу ничего не найдено'
 results.scrollTop=0
}
search.oninput=()=>list()
for(let [id,kind] of [['mills','Мельница'],['homes','Дом'],['all','']])$('#'+id).onclick=()=>{search.value='';list(kind)}
function jump(i){
 if(i!==9){viewHouse=null;mode=''}
 stopFlight()
 if(i===9){keys.clear();search.value='';list();menu.showModal();return}
 if(i<5){
 let points=[[22,-84,0,.24],[41.4,-40.5,0,.153],[15.2,-60.28,Math.PI/2,.22],[-8,-62.25,0,.035],[6,-69,-1.23,.25]]
 position(...points[i],i)
 }else{
 walk=false;o.enabled=true;cam.fov=39;cam.updateProjectionMatrix();mark(i)
 let [x,y,z,u,v,w,a,b]=views[[0,1,7,8][i-5]]
 o.target.set(x,y,z);cam.position.set(u,v,w).normalize().multiplyScalar(Math.max(a/cam.aspect,b)/.69).add(o.target)
 o.update()
 }
}
const panel=$('#panel')
$('#options').onclick=()=>{keys.clear();drag=null;panel.showModal()}
panel.addEventListener('click',e=>{if(e.target.closest('button:not([data-close])'))panel.close()},true)
panel.addEventListener('click',e=>{if(e.target===panel){let b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()}})
buttons.forEach((b,i)=>b.onclick=()=>jump(i))
o.addEventListener('change',()=>dirty=true)
let flying=false,elapsed=0,viewHouse=null
const fly=$('#fly'),reverse=$('#reverse')
try{reverse.checked=localStorage.getItem('kizhi-reverse')==='1'}catch{}
function sense(){return reverse.checked?-1:1}
o.rotateSpeed=sense()
reverse.onchange=()=>{
 o.rotateSpeed=sense()
 try{localStorage.setItem('kizhi-reverse',reverse.checked?'1':'0')}catch{}
}
function stopFlight(){
 if(!flying)return
 flying=false;fly.textContent='Облёт';o.enabled=true;dirty=true
}
fly.onclick=()=>{
 if(flying){stopFlight();return}
 jump(8);keys.clear();elapsed=0;flying=true;fly.textContent='Стоп';o.enabled=false
}
canvas.addEventListener('pointerdown',stopFlight,true)
canvas.addEventListener('wheel',stopFlight,{capture:true,passive:true})
function flight(dt){
 elapsed+=dt
 let u=Math.min(1,elapsed/30),f=u*u*(3-2*u),a=-.33+f*2*Math.PI
 let radius=(124-51*Math.sin(f*Math.PI))*Math.max(1,.93/cam.aspect)
 o.target.set(25,14,-67)
 cam.position.set(25-radius*Math.cos(a),3+42*Math.sin(Math.PI*f)**2+15*f,-67+radius*Math.sin(a))
 cam.lookAt(o.target);dirty=true
 if(u>=1)stopFlight()
}
window.onresize=()=>{r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();if(!walk&&!flying&&index!==9)jump(index);dirty=true}
window.onresize()
const ray=new T.Raycaster(),pointer=new T.Vector2(),modal=()=>document.querySelector('dialog[open]')
function show(k){
 selected=(k+art.length)%art.length
 let m=art[selected],d=m.userData,dlg=$('#art'),src=m.material.map.image,img=$('#art img')
 const t=document.createElement('canvas');let a=t.getContext('2d')
 let [x,y,w,h]=d.icon===106?[.24,.272,.475,.081]:d.icon===105?[.016,0,.984,.91]:[0,0,1,1]
 t.width=src.width*w;t.height=src.height*h
 a.drawImage(src,src.width*x,src.height*y,t.width,t.height,0,0,t.width,t.height)
 img.src=t.toDataURL('image/jpeg',.94);img.alt=d.title
 $('#art h2').textContent=d.title
 $('#art div').textContent=(d.icon<=104?['Пророческий','Деисусный','Праздничный','Местный'][Math.floor((d.icon-1)/29)]+' ряд · ':'')+d.credit+' · '+(selected+1)+' / '+art.length
 $('#art a').href=d.url
 if(!dlg.open)dlg.showModal()
 keys.clear()
}
$('#prev').onclick=()=>show(selected-1);$('#next').onclick=()=>show(selected+1)
$('#gallery').onclick=()=>show(art.findIndex(m=>m.userData.icon===(walk&&room()===2?105:97)))
$('#about').onclick=()=>$('#info').showModal()
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
function down(e){
 if(!walk)return
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,a:heading,h:pitch,id:e.pointerId}
}
canvas.onpointerdown=down
canvas.onpointermove=e=>{
 if(!walk||!drag||e.pointerId!==drag.id)return
 heading=drag.a+(e.clientX-drag.x)*.005*sense()
 pitch=T.MathUtils.clamp(drag.h-(e.clientY-drag.y)*.005*sense(),-1.48,1.48);dirty=true
}
canvas.onpointerup=e=>{
 if(walk&&drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6&&(room()===1||room()===2)){
 pointer.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
 ray.setFromCamera(pointer,cam);let hit=ray.intersectObjects(art,false)[0]
 if(hit&&hit.distance<17&&((room()===1&&hit.object.userData.icon<105&&p.x>20)||(room()===2&&hit.object.userData.icon>=105&&p.x>39.8)))show(art.indexOf(hit.object))
 }
 drag=null
}
canvas.onpointercancel=()=>drag=null
for(let b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.k)}
 b.onlostpointercapture=()=>keys.delete(b.dataset.k)
}
window.onkeydown=e=>{
 if(e.code==='Escape'&&flying&&!modal()){stopFlight();return}
 if(modal()){keys.clear();if($('#art').open&&['ArrowRight','ArrowLeft'].includes(e.code))show(selected+(e.code==='ArrowRight'?1:-1));return}
 if(e.code==='KeyM'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey){$('#mapbtn').click();return}
 if(e.metaKey||e.ctrlKey||e.altKey)return
 if(e.code==='Escape'&&!e.repeat){$('#options').click();return}
 if(e.code==='Enter'&&document.activeElement?.tagName!=='BUTTON'){
 e.preventDefault();if(!e.repeat&&!$('#hud').hidden)action.click();return
 }
 if(e.code==='KeyF'&&!e.repeat&&!$('#floor').hidden){$('#floor').click();return}
 if(!walk&&index===9&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD'].includes(e.code))action.click()
 if(!walk&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD'].includes(e.code))jump(3)
 if(!walk)return
 if(e.code.startsWith('Arrow')||['PageUp','PageDown','Home'].includes(e.code))e.preventDefault()
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD'].includes(e.code))document.activeElement?.blur()
 if(e.code==='Home'){pitch=0;dirty=true}
 keys.add(e.code)
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{keys.clear();drag=null}
const navigation=guide({houses,data,jump,visit,state:()=>({walk,p,heading,bell})})
atlas({houses,data,jump,visit,position,choose:navigation.choose,state:()=>({walk,p,heading,land,keys})})
function context(){
 let k=room(),dist=(x,z)=>Math.hypot(x-p.x,z-p.z),m=!walk?'orbit':bell?'top':k===1?'a':k===2?'b':k===3?'tower':dist(10,-84)<12?'enterA':dist(25,-40.5)<8?'enterB':dist(15,-58)<7?'enterT':'walk'
 let near=walk&&locate(houses,p.x,p.z),upper=near&&p.y>near.h.y+2
 if(near)m='house'+near.h.i+(near.inside?(upper?'up':'in'):'out')
 if(m===mode)return;mode=m
 $('#hud').hidden=m==='walk'
 $('#keys').hidden=$('#dot').hidden=!walk
 let floor=$('#floor')
 floor.hidden=!(near?.inside&&near.h.floors===2)
 if(near){
 let {h,inside}=near
 $('#location').textContent=h.name+(floor.hidden?'':upper?' · 2 этаж':' · 1 этаж')
 floor.textContent=upper?'На первый этаж':'На второй этаж';floor.onclick=()=>visit(h,false,!upper)
 action.textContent=inside?'Выйти':'Войти';action.onclick=()=>visit(h,inside)
 $('#tip').textContent=h.accuracy+' · WASD или стрелки · тяните для обзора'
 return
 }
 let [name,label,f]={
 a:['Преображенская церковь','На крыльцо',()=>position(10,-84,Math.PI/2,-.18,4)],
 b:['Покровская церковь','К выходу',()=>position(28.87,-40.5,Math.PI,-.25,4)],
 tower:['Колокольня','На звонницу',()=>position(16.6,-57.75,-1.24,-.1,2,18.01)],
 top:['Звонница','Спуститься',()=>position(15.2,-63,-Math.PI/2,0,4)],
 enterA:['У Преображенской','Войти',()=>jump(0)],enterB:['У Покровской','Войти',()=>jump(1)],enterT:['У колокольни','Войти',()=>jump(2)],
 walk:['Прогулка','К погосту',()=>jump(3)],orbit:index===9&&viewHouse?[viewHouse.name,'К входу',()=>visit(viewHouse,true)]:['Обзор острова','Идти пешком',()=>jump(4)]
 }[m]
 $('#location').textContent=name;action.textContent=label;action.onclick=f
 $('#tip').textContent=!walk?'Вращайте мышью · приближайте колёсиком':bell?'Поверните камеру, чтобы осмотреть остров':k===1||k===2?'Нажмите на икону · WASD или стрелки — идти · тяните для обзора':'WASD или стрелки — идти · тяните для обзора · Shift — быстрее'
}
const active=(...s)=>+s.some(k=>keys.has(k))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let last=0,painted=0
function frame(t){
 let dt=Math.min(.06,(t-last)*.001);last=t
 if(walk){
 if(keys.size&&!modal()){
 let f=active('KeyW','ArrowUp')-active('KeyS','ArrowDown'),s=active('KeyD')-active('KeyA'),v=dt*(active('ShiftLeft','ShiftRight')?7:2.5)/Math.max(1,Math.hypot(f,s))
 heading+=(active('KeyE','ArrowRight')-active('KeyQ','ArrowLeft'))*dt*1.65
 pitch=T.MathUtils.clamp(pitch+(active('PageUp','KeyR')-active('PageDown','KeyV'))*dt*1.13,-1.48,1.48)
 if(!bell)land.move(p,v*(Math.cos(heading)*f-Math.sin(heading)*s),v*(Math.sin(heading)*f+Math.cos(heading)*s))
 dirty=true
 }
 cam.position.set(p.x,p.y+eye,p.z);cam.rotation.set(pitch,-heading-Math.PI/2,0,'YXZ')
 }else if(flying){
 if(!modal()&&!document.hidden)flight(dt)
 }else {o.update();cam.position.y=Math.max(cam.position.y,(land.ground(cam.position.x,cam.position.z)??-4.3)+.65)}
 if(!dirty&&(t-painted<65||!water.visible||reduced.matches||modal()||document.hidden))return
 painted=t
 if(!reduced.matches)water.material.uniforms.time.value=t*.00058
 dirty=false;context();navigation.update()
 let l=walk?0:o.getDistance(),indoors=walk&&(room()||locate(houses,p.x,p.z)?.inside)&&!bell
 grass(p.x,p.z,walk&&!indoors&&!bell,reduced.matches?0:t*.001)
 fill.intensity=indoors?(eve?2.45:3.05):(eve?1.28:1.88)
 scene.fog.density=.00052*Math.min(1,145/Math.max(1,l))
 let shadows=l<430&&Math.hypot(cam.position.x-26,cam.position.z+62)<500
 if(sun.castShadow!==shadows){sun.castShadow=shadows;r.shadowMap.needsUpdate=true}
 water.visible=!indoors&&l<530;model.children[8].visible=!water.visible
 r.render(scene,cam)
}
async function load(){
 let el=$('#model'),txt=el.textContent,parts=[]
 for(let i=0;i<txt.length;i+=262144){
 let chunk=atob(txt.slice(i,i+262144)),b=new Uint8Array(chunk.length)
 for(let k=0;k<b.length;k++)b[k]=chunk.charCodeAt(k)
 parts.push(b)}
 let data=new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'));el.remove();parts=[];txt=null
 let buf=await new Response(data).arrayBuffer()
 $('#status').textContent='Кижи　·　Подготовка маршрутов и интерьеров…'
 model=(await new GLTFLoader().parseAsync(buf,'')).scene
 model.traverse(m=>{if(m.isMesh&&!m.userData.icon){m.castShadow=true;m.receiveShadow=true}})
 art=model.children.filter(m=>m.userData.icon).sort((a,b)=>a.userData.icon-b.userData.icon)
 soil(model);land=world(model.children,houses);scene.add(model);grass=meadow(scene,land,houses,terrain)
 if(location.hash==='#oshevnev')facadeView(houses.find(h=>h.i===1));else jump(8);$('#status').remove();r.setAnimationLoop(frame)
}
load().catch(e=>$('#status').textContent=String(e))
