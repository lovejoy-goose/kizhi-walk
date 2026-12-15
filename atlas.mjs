export function atlas({houses,data,jump,visit,position,choose,state}){
 const dlg=document.querySelector('#atlas'),map=dlg.querySelector('canvas'),ctx=map.getContext('2d'),pins=dlg.querySelector('#pins')
 const tabs=[...dlg.querySelectorAll('[data-scale]')]
 const frames=[[-520,-1960,10.5,500],[105,225,1.52,100],[28,-62,.29,20]]
 // Each label has a fixed lane and height. True anchor points come from the model.
 const sets=[
 [[32,'Гафостров',0,85],[33,'Дом Беляева',1,178],[38,'Часовня Спаса',1,244],[40,'Васильево',0,302],[156,'Ямка · мельница',0,364],[124,'Петра и Павла',1,341],[5,'Дом Яковлева',1,414],[-1,'Кижский погост',0,435],[1,'Дом Ошевнева',0,493],[-2,'Юг крупнее',1,529]],
 [[-1,'Кижский погост',0,65],[1,'Дом Ошевнева',0,141],[10,'Церковь Лазаря',1,174],[3,'Баня',0,217],[11,'Рига',1,241],[6,'Мельница Биканина',1,304],[13,'Дом Елизарова',0,342],[7,'Часовня Михаила',1,371],[15,'Мельница Стафеева',1,433],[16,'Дом Щепина',0,423],[20,'Кузница',0,493],[4,'Дом Сергеева',1,502]],
 [[-3,'Преображенская',0,128],[-4,'Колокольня',1,229],[-5,'Ворота',0,301],[-6,'Покровская',1,410],[-7,'Во двор',0,444]]
 ]
 const special={'-1':[24,-62,()=>draw(2)],'-2':[132,330,()=>draw(1)],'-3':[25,-84,()=>jump(0)],'-4':[15,-58,()=>jump(2)],'-5':[1.5,-62,()=>jump(3)],'-6':[42,-40.5,()=>jump(1)],'-7':[6,-69,()=>jump(4)]}
 let scale,markers=[]
 function draw(i){
 scale=i;markers=[];pins.replaceChildren()
 tabs.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
 const [cx,cz,d,metres]=frames[i],xy=(x,z)=>[250+(x-cx)/d,280+(z-cz)/d]
 const {walk,p,heading}=state()
 ctx.setTransform(2,0,0,2,0,0)
 const sea=ctx.createLinearGradient(0,0,500,560);sea.addColorStop(0,'#386c77');sea.addColorStop(1,'#224954')
 ctx.fillStyle=sea;ctx.fillRect(0,0,500,560)
 function path(points){ctx.beginPath();for(let pt of points)ctx.lineTo(...xy(...pt))}
 function stroke(c,w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
 path(data.coast);ctx.closePath();stroke('#ffffff3d',9);stroke('#f3e8b6',3)
 ctx.fillStyle='#a5b784';ctx.fill();ctx.save();ctx.clip()
 for(let line of data.road){path(line);stroke('#fff1cd',Math.max(1.45,2.4/d))}
 if(i===2){path(data.wall);ctx.closePath();stroke('#5b523e',5)}
 for(let h of houses){
 const [x,y]=xy(h.x,h.z),w=Math.max(2,h.L/d),v=Math.max(2,h.W/d)
 ctx.save();ctx.translate(x,y);ctx.rotate(h.angle);ctx.fillStyle='#715944';ctx.fillRect(-w/2,-v/2,w,v);ctx.restore()
 }
 for(let [x,z,w,v] of [[24,-84,25,15],[41,-40.5,21,8],[15,-58,6,6]]){
 let [a,b]=xy(x,z);ctx.fillStyle='#6b4833';ctx.fillRect(a-w/d/2,b-v/d/2,w/d,v/d)}
 ctx.restore()
 ctx.fillStyle='#173339';ctx.fillRect(13,11,metres/d+26,26)
 ctx.fillStyle='#fff7e2';ctx.font='bold 14px system-ui';ctx.textAlign='center'
 ctx.fillText(metres+' м',26+metres/d/2,29)
 ctx.fillRect(26,35,metres/d,2)
 ctx.fillStyle='#173339';ctx.beginPath();ctx.arc(464,35,21,0,7);ctx.fill()
 ctx.fillStyle='#fff7e2';ctx.fillText('С',464,47);ctx.beginPath();ctx.moveTo(464,17);ctx.lineTo(458,32);ctx.lineTo(464,29);ctx.lineTo(470,32);ctx.fill()
 for(let [id,name,right,y] of sets[i]){
 let h=houses.find(h=>h.i===id),[u,v,go]=h?[h.x,h.z,()=>visit(h,true)]:special[id]
 let [x,z]=xy(u,v),zoom=id===-1||id===-2
 let color=zoom?'#ffda88':h?.kind==='Мельница'?'#86e4cf':'#fff4d9'
 let start=right?315:185
 ctx.beginPath();ctx.moveTo(start,y);ctx.lineTo((start+x)/2,y);ctx.lineTo(x,z);stroke('#142e32',3);stroke(color,1.4)
 ctx.beginPath();ctx.arc(x,z,6,0,7);ctx.fillStyle=color;ctx.fill();stroke('#173238',2.4)
 let b=document.createElement('button');b.textContent=name+(zoom?' +':'')
 b.style.cssText='top:'+y/5.6+'%;left:'+(right?62:2)+'%;color:'+color
 b.title=zoom?'Увеличить':h?.name||name
 b.onclick=()=>{if(zoom)return go();dlg.close();choose(h,id,name,go)}
 pins.append(b);markers.push([x,z,b])
 }
 let [px,py]=xy(p.x,p.z),here=walk&&px>=0&&px<=500&&py>=0&&py<=560
 if(here){
 ctx.save();ctx.translate(px,py);ctx.rotate(heading);ctx.fillStyle='#d14127';ctx.beginPath()
 ctx.moveTo(15,0);ctx.lineTo(-8,-9);ctx.lineTo(-4,0);ctx.lineTo(-8,9);ctx.closePath();stroke('#fff',4);ctx.fill();ctx.restore()
 }
 dlg.querySelector('#here').hidden=!here
 dlg.querySelector('#hint').textContent=i===2?'Выберите цель для пешей прогулки или переноса.':'Метки с «+» увеличивают карту. Выберите место, чтобы дойти или перенестись.'
 }
 tabs.forEach((b,i)=>b.onclick=()=>draw(i))
 document.querySelector('#mapbtn').onclick=()=>{state().keys.clear();draw(0);dlg.showModal()}
 map.onclick=e=>{
 let b=map.getBoundingClientRect(),a=(e.clientX-b.left)*500/b.width,c=(e.clientY-b.top)*560/b.height
 let hit=markers.map(([x,y,btn])=>[Math.hypot(x-a,y-c),btn]).sort((l,r)=>l[0]-r[0])[0]
 if(hit[0]<14){hit[1].click();return}
 let [cx,cz,d]=frames[scale],x=(a-250)*d+cx,z=(c-280)*d+cz,{land}=state()
 let close=houses.map(h=>[h,Math.hypot(h.x-x,h.z-z)]).sort((a,b)=>a[1]-b[1])[0]
 if(close[1]<Math.min(27,8+d*2)){dlg.close();choose(close[0],close[0].i,close[0].name,()=>visit(close[0],true));return}
 for(let i=0;i<350;i++){
 let u=x+Math.sqrt(i)*1.6*Math.cos(i*2.4),v=z+Math.sqrt(i)*1.6*Math.sin(i*2.4),h=land.ground(u,v)
 if(h!==null&&!land.blocked(u,v,h)){position(u,v,Math.atan2(-62-v,24-u),0,4);dlg.close();return}
 }
 }
}
