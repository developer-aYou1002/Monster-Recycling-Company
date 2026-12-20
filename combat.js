// 场景预告与判定共用坐标。招式计时只由战斗帧推进，暂停不消耗窗口。
const techniques=(()=>{
 const tips=['跃击 · 离开落点','折返俯冲 · 横向闪避','正面装甲 · 绕后或破甲','熔岩足迹 · 别走回头路','旋转电弧 · 贴近内圈','引力坍缩 · 留在绿环']
 const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 function ray(o,p,a){
  const dx=p.x-o.x,dy=p.y-o.y
  return {forward:dx*Math.cos(a)+dy*Math.sin(a),off:Math.abs(dx*Math.sin(a)-dy*Math.cos(a))}
 }
 function prepare(e,r){
  const a=Math.atan2(r.y-e.y,r.x-e.x)
  const length=dist(e,r)+60
  return {id:e.id,age:0,x:e.x,y:e.y,a,tx:clamp(r.x,31,449),ty:clamp(r.y,59,217),
   endX:clamp(e.x+Math.cos(a)*length,31,449),endY:clamp(e.y+Math.sin(a)*length,59,217),
   pools:[],next:0,duration:[1.48,1.94,2.55,3.8,2.65,2.5][e.id]}
 }
 function boss(g,dt){
  const r=g.r,e=r.boss
  if(!e||e.dead||e.guard>0)return
  e.trickCD-=dt
  if(!e.trick&&e.trickCD<=0){
   e.trick=prepare(e,r)
   g.fx('tell',e)
  }
  const h=e.trick
  if(!h)return
  const t=h.age+=dt
  switch(e.id){
  case 0:{
   const f=clamp((t-.58)/.41,0,1)
   e.x=h.x+(h.tx-h.x)*f;e.y=h.y+(h.ty-h.y)*f
   h.lift=Math.sin(f*Math.PI)*27
   if(t>=.99&&!h.hit){
    h.hit=true
    if(Math.hypot(r.x-h.tx,r.y-h.ty)<39)g.hurt()
    g.fx('slam',e)
   }
   break
  }
  case 1:{
   const f=clamp((t-.72)/.36,0,1)-clamp((t-1.44)/.36,0,1)
   e.x=h.x+(h.endX-h.x)*f;e.y=h.y+(h.endY-h.y)*f
   break
  }
  case 2:break // 朝向在起手时固定，由 armor() 判断入射方向。
  case 3:
   if(t>=h.next&&h.pools.length<4){
    h.pools.push({x:r.x,y:r.y,at:t});h.next=t+.46
   }
   for(const p of h.pools)if(t-p.at>=.62&&t-p.at<2.35&&dist(p,r)<25)g.hurt()
   break
  case 4:{
   h.rotation=h.a+Math.max(0,t-.8)*1.55
   const d=dist(e,r)
   if(t>=.8&&d>48&&d<132&&ray(e,r,h.rotation).off<7)g.hurt()
   break
  }
  case 5:{
   const d=dist(e,r)
   if(t<1.85&&d>1){
    const pull=Math.min(d,dt*34)
    r.x+=(e.x-r.x)*pull/d;r.y+=(e.y-r.y)*pull/d
   }else if(t>=1.85&&!h.hit){
    h.hit=true
    if(d<55||d>116)g.hurt()
    else{r.burst=Math.max(r.burst,1.6);g.fx('safe',e)}
   }
  }
  }
  if(t>=h.duration){e.trick=null;e.trickCD=e.rage?.85:1.55}
 }
 function armor(g,e,a,special){
  const h=e.trick
  if(!h||h.id!==2||h.age<.28||h.broken)return 1
  if(special){h.broken=true;g.fx('shatter',e);return 1}
  return Math.cos(a-h.a)<-.25?.2:1.35
 }
 function skill(g,input,dt){
  const r=g.r
  r.skillCD=Math.max(0,r.skillCD-dt)
  if(r.trail&&(r.trail.left-=dt)<=0)r.trail=null
  if(r.aftershock&&(r.aftershock.left-=dt)<=0){
   const p=r.aftershock;r.aftershock=null
   for(const e of r.enemies)if(!e.dead&&dist(p,e)<=58+e.size)g.damage(e,g.stat(0)*5,Math.atan2(e.y-p.y,e.x-p.x),true)
   g.fx('dash',p,1)
  }
  if(!r.evo||r.skillCD>0)return
  const down=!!input.skill
  if(g.s.branch===1){
   if(!down)return
   const a=input.x||input.y?Math.atan2(input.y,input.x):r.aim
   const start={x:r.x,y:r.y}
   r.pointBlank=r.elapsed+1.4
   r.x=clamp(r.x+Math.cos(a)*62,10,470);r.y=clamp(r.y+Math.sin(a)*62,43,238)
   r.hurt=Math.max(r.hurt,r.kit.master?.65:.32)
   r.trail={...start,tx:r.x,ty:r.y,left:.28,blast:true,radius:r.path===1||r.path===2?58:44}
   if(r.path===2)r.aftershock={x:r.x,y:r.y,left:.42}
   let hits=0
   for(const e of r.enemies){
    const d=dist(r,e)
    if(e.dead||e.guard>0||d>r.trail.radius+e.size)continue
    g.damage(e,g.stat(0)*(3+r.evo)*(d<=22+e.size?2:1),Math.atan2(e.y-r.y,e.x-r.x),true);hits++
   }
   if(r.kit.link)r.tool.cd=0
   if(r.kit.core&&hits){r.burst=Math.max(r.burst,.75);r.hp=Math.max(r.hp,Math.min(r.maxHP,r.hp+1))}
   if(hits&&r.path===4)r.hp=Math.min(r.maxHP,r.hp+2)
   r.skillCD=(hits>=3?1.6:3.2)*(r.path>=3?.75:1)
   r.magnet=Math.max(r.magnet,.48)
   g.fx('dash',r,hits)
  }else{
   if(down)r.charge=Math.min(.86,r.charge+dt*(r.kit.master?.86/.56:1)*(r.path>=3?1.4:1))
   if(!r.charge||down&&r.charge<.86)return
   const ratio=r.charge/.86,width=3+ratio*6+(r.path===1||r.path===2?5:0)
   r.trail={x:r.x,y:r.y,tx:r.x+Math.cos(r.aim)*560,ty:r.y+Math.sin(r.aim)*560,left:.26,width}
   const targets=r.enemies.map(e=>({e,...ray(r,e,r.aim)}))
    .filter(q=>!q.e.dead&&!(q.e.guard>0)&&q.forward>=0&&q.off<=width+q.e.size)
    .sort((a,b)=>a.forward-b.forward)
   for(let j=0;j<targets.length;j++){
    const e=targets[j].e
    g.damage(e,g.stat(0)*(1+Math.min(1,targets[j].forward/155)*ratio*.75)*(2+ratio*(5+r.evo*2))*(1+(r.path===2?.6:.35)*Math.min(j,4)),r.aim,ratio>=.82)
   }
   if(r.path===4&&ratio>=1&&targets.length){r.free+=2;r.freeId=r.z}
   if(r.kit.link&&targets.length)r.tool.cd=0
   r.skillCD=(1.25+ratio*1.8)*(r.kit.core&&targets.length>=2?.5:1);r.charge=0
   g.fx('beam',r,targets.length)
  }
  r.casts++
 }
 return {tips,skill,boss,armor}
})()
if(typeof module!=='undefined')module.exports=techniques
