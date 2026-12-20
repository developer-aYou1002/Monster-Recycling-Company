// 一班只有两次窗口。站点离开常规绕圈半径，靠近后短暂停留才确认选择。
const routes=[
 ['远程仓储','全场吸附 · 备用货舱扩容一倍'],
 ['磁暴运输','回收弹触发近身破甲波，每九杀直送一箱'],
 ['双联炮塔','主炮 +2，回收弹双发，每六杀直送一箱']
]
function dispatchState(){
 return {route:-1,pads:[],stops:[],nextCall:7,magnet:0,free:0,freeId:0,
  routeKills:0,shipped:0,manifest:[0,0,0,0,0,0],wave:0,fullTime:0,armored:0}
}
function capacity(g){return g.stat(5)*(g.r.route===0?2:1)}
function stationStep(g,dt){
 const r=g.r
 if(r.cargo.length>=capacity(g))r.fullTime+=dt
 r.wave=Math.max(0,r.wave-dt)
 if(r.pads.length===0&&r.elapsed>=r.nextCall&&r.nextCall<=24&&!r.boss){
  const swap=r.nextCall===24
  r.pads=[{x:63,y:swap?186:87},{x:417,y:swap?87:186}]
  r.until=r.elapsed+12
  r.nextCall+=17
  g.fx('call',r)
 }
 if(!r.pads.length)return
 if(r.elapsed>=r.until){r.pads=[];return}
 for(const [i,p] of r.pads.entries()){
  const inside=Math.hypot(r.x-p.x,r.y-p.y)<=23
  p.hold=inside?(p.hold||0)+dt:0
  if(p.hold>=.38){dock(g,i);return}
 }
}
function dock(g,kind){
 const r=g.r
 r.pads=[];r.stops.push(kind);r.hurt=Math.max(r.hurt,1.4)
 if(kind===0){
  // 保留材料归属到最终结算，避免提前销售、重复发薪或关闭页面刷库存。
  r.shipped+=r.cargo.length
  r.cargo.forEach((id,i)=>{r.manifest[id]+=r.packed[i]||1})
  r.cargo.length=0;r.packed.length=0
  r.hp=Math.min(r.maxHP,r.hp+2)
  r.magnet=Math.max(r.magnet,5)
 }else{
  r.free+=8;r.freeId=r.z;r.burst=Math.max(r.burst,4)
 }
 if(r.stops.length===2)r.route=r.stops[0]+r.stops[1]
 g.fx(kind===0?'ship':'supply',r)
}
function pulse(g){
 const r=g.r
 r.wave=.28
 for(const e of r.enemies){
  const dx=e.x-r.x,dy=e.y-r.y
  if(Math.hypot(dx,dy)<=69)g.damage(e,g.stat(0)*3,Math.atan2(dy,dx),true)
 }
}
if(typeof module!=='undefined')module.exports={routes,dispatchState,stationStep,capacity,pulse}
