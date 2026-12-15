import {doorway} from './locations.mjs'
export function guide({data,houses,state,jump,visit}){
 const $=s=>document.querySelector(s),mini=$('#mini'),ctx=$('#radar').getContext('2d'),target=$('#target'),choice=$('#choice')
 const doors={'-3':[10.07,-74],'-4':[15.2,-64],'-5':[1.5,-62.25],'-6':[24.7,-40.5],'-7':[6,-69]}
 let goal=null,last=''
 function path(points){
 let g=new Path2D()
 points.forEach(([x,z])=>g.lineTo(x,z))
 return g
 }
 const coast=path(data.coast),wall=path(data.wall),tracks=new Path2D()
 wall.closePath();coast.closePath()
 for(let points of data.road)tracks.addPath(path(points))
 function distance(d){return d>=1000?(d/1000).toFixed(1).replace('.',',')+' км':Math.round(d)+' м'}
 function clear(){goal=null;target.hidden=true;last='';update()}
 $('#cancelGoal').onclick=clear
 mini.onclick=()=>$('#mapbtn').click()
 function choose(h,id,name,go){
 const [x,z]=h?doorway(h,true):doors[id]
 const {walk,p,bell}=state(),start=walk&&!bell
 $('#dest').textContent=name
 $('#distance').textContent=distance(Math.hypot(x-(start?p.x:-8),z-(start?p.z:-62.25)))+' по прямой '+(start?'от вас':'от старта у ворот')
 $('#teleport').onclick=()=>{choice.close();clear();go()}
 $('#follow').onclick=()=>{
 choice.close()
 if(!start)jump(3)
 goal={name,x,z};last='';update()
 }
 choice.showModal()
 }
 function update(){
 let {walk,p,heading}=state()
 mini.hidden=!walk||!goal;target.hidden=!walk||!goal
 if(!walk){last='';return}
 let key=[p.x,p.z,heading].join('/')
 if(key===last)return
 last=key
 const angle=(Math.round(heading*180/Math.PI)+90+36000)%360
 $('#bearing').textContent=['С','СВ','В','ЮВ','Ю','ЮЗ','З','СЗ'][Math.round(angle/45)%8]+' · '+angle+'°'
 ctx.setTransform(2,0,0,2,0,0);ctx.fillStyle='#336470';ctx.fillRect(0,0,144,144)
 ctx.save();ctx.translate(72-p.x,72-p.z)
 ctx.fillStyle='#acba88';ctx.fill(coast);ctx.clip(coast)
 ctx.strokeStyle='#fff4d7';ctx.lineWidth=2.8;ctx.stroke(tracks)
 ctx.strokeStyle='#624d39';ctx.lineWidth=1.6;ctx.stroke(wall)
 ctx.fillStyle='#78583d'
 for(let [x,z,w,l] of [[25,-84,26,15],[41,-40.5,23,9],[15,-58,6,6]])ctx.fillRect(x-w/2,z-l/2,w,l)
 for(let h of houses)if(Math.hypot(h.x-p.x,h.z-p.z)<120){
 ctx.save();ctx.translate(h.x,h.z);ctx.rotate(h.angle);ctx.fillRect(-h.L/2,-h.W/2,h.L,h.W);ctx.restore()
 }
 ctx.restore()
 if(goal){
 const dx=goal.x-p.x,dz=goal.z-p.z,d=Math.hypot(dx,dz),a=Math.atan2(dz,dx),r=Math.min(58,d)
 ctx.beginPath();ctx.arc(72+r*Math.cos(a),72+r*Math.sin(a),6,0,7);ctx.fillStyle='#ffcb48';ctx.fill();ctx.strokeStyle='#503510';ctx.lineWidth=2;ctx.stroke()
 $('#goalName').textContent=goal.name
 $('#remain').textContent=d<2.8?'Вы на месте':distance(d)+' по прямой'
 $('#needle').style.transform='rotate('+(a-heading+Math.PI/2)+'rad)'
 $('#needle').hidden=d<2.8
 }
 ctx.save();ctx.translate(72,72);ctx.rotate(heading)
 ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(-8,-8);ctx.lineTo(-4,0);ctx.lineTo(-8,8);ctx.closePath()
 ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.stroke();ctx.fillStyle='#c54525';ctx.fill();ctx.restore()
 }
 return {choose,update,house:h=>choose(h,h.i,h.name,()=>visit(h,true))}
}
