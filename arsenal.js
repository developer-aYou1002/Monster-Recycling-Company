// 累计产量是永久研究进度。装备和等级在出勤时锁定，避免加工跨档导致战斗中突然换装。
const blueprints=[
 {name:'弹跳胶弹',desc:'命中后跳向附近敌人',parts:[[0,10]],tiers:[2,3,5,5],final:'末段爆破',unit:'个目标',icon:'◉'},
 {name:'回旋锯盘',desc:'贯穿去程，折返追随玩家',parts:[[0,16],[1,15]],tiers:[1,2,3,3],final:'回程破甲',unit:'枚锯盘',icon:'✹'},
 {name:'引雷线圈',desc:'瞬间连接多个目标，附带减速',parts:[[1,32],[2,36]],tiers:[4,6,9,9],final:'引力聚怪',unit:'个目标',icon:'ϟ'}
]
function research(s,i){
 const ratio=Math.min(...blueprints[i].parts.map(([id,n])=>s.crafted[id]/n))
 return Number(ratio>=1)+Number(ratio>=4)+Number(ratio>=12)+Number(ratio>=12&&s.crafted[i+3]>=80)
}
function loadout(s){
 const id=s.tool,rank=research(s,id)
 return {id,rank,power:blueprints[id].tiers[rank-1],cd:1,discs:[],pulses:0}
}
function nearby(list,p,skip){
 let best,dist=134
 for(const e of list){
  if(e.dead||skip.has(e))continue
  const d=Math.hypot(e.x-p.x,e.y-p.y)
  if(d<dist){dist=d;best=e}
 }
 return best
}
function chain(g,enemy,tool){
 const r=g.r,hit=new Set(),shock=tool.id===2
 let origin=r
 for(let i=0;enemy&&i<tool.power;i++){
  hit.add(enemy)
  g.fx(shock?'arc':'bounce',origin,enemy)
  enemy.slow=Math.max(enemy.slow,shock?1.25:.45)
  g.damage(enemy,g.stat(0)*(shock?2:2.5),Math.atan2(enemy.y-origin.y,enemy.x-origin.x))
  if(shock&&tool.rank===4&&!enemy.boss){
   enemy.x+=(r.x-enemy.x)*.24;enemy.y+=(r.y-enemy.y)*.24
  }
  origin=enemy
  enemy=nearby(r.enemies,origin,hit)
 }
 if(!shock&&tool.rank===4){
  g.fx('boom',{x:origin.x,y:origin.y,kind:3})
  for(const e of r.enemies){
   if(Math.hypot(e.x-origin.x,e.y-origin.y)<46)g.damage(e,g.stat(0)*4,r.aim,true)
  }
 }
}
function blades(g,dt){
 const r=g.r,q=r.tool
 for(const b of q.discs){
  b.age+=dt
  if(b.age>.52){
   if(!b.back){b.back=true;b.hit.clear()}
   if(Math.hypot(r.x-b.x,r.y-b.y)<8){b.age=2;continue}
   b.a=Math.atan2(r.y-b.y,r.x-b.x)
  }
  b.x+=Math.cos(b.a)*dt*(b.back?295:230)
  b.y+=Math.sin(b.a)*dt*(b.back?295:230)
  for(const e of r.enemies){
   if(e.dead||b.hit.has(e)||Math.hypot(e.x-b.x,e.y-b.y)>e.size+8)continue
   g.damage(e,g.stat(0)*1.8,b.a,q.rank===4&&b.back);b.hit.add(e)
  }
 }
 q.discs=q.discs.filter(b=>b.age<1.65)
}
function toolStep(g,enemy,dt){
 const r=g.r,q=r.tool
 if(!q.rank)return
 if(q.id===1)blades(g,dt)
 q.cd-=dt
 if(q.cd>0||!enemy)return
 q.cd=[1.65,2.3,2.4][q.id];q.pulses++
 if(q.id!==1)return chain(g,enemy,q)
 for(let j=0;j<q.power;j++){
  q.discs.push({x:r.x,y:r.y,a:r.aim+(j-(q.power-1)/2)*.38,age:0,hit:new Set()})
 }
}
function canisters(z){
 return [0,1,2].map((i)=>({x:[115,365,240][i],y:[z%2?193:79,z%2?80:191,z%2?206:63][i],kind:z,cd:0}))
}
function trigger(g,b){
 const r=g.r
 for(const tank of r.tanks){
  if((b.fuse&&b.fuse!==tank)||tank.cd>0||Math.hypot(b.x-tank.x,b.y-tank.y)>11)continue
  tank.cd=14;r.detonations++
  g.fx('tank',tank)
  for(const e of r.enemies){
   if(Math.hypot(e.x-tank.x,e.y-tank.y)>73)continue
   g.damage(e,g.stat(0)*8,Math.atan2(e.y-tank.y,e.x-tank.x),true)
  }
  r.drops.push({x:tank.x,y:tank.y,id:r.z,units:3})
  b.life=0
  return true
 }
 return false
}
if(typeof module!=='undefined')module.exports={blueprints,research,loadout,toolStep,canisters,trigger}
