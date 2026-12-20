// 装配线只从主线分流，副线保留原有的备弹和自动售货策略。
const systems=(()=>{
 const tree=typeof module==='undefined'?growth:require('./progression')
 const charms=typeof module==='undefined'?relics:require('./relics')
 const bays=[['涡轮分拣机',2400,'副线处理速度提高 40%'],['双臂装配台',8500,'零件冲压和补给封装速度翻倍'],['空运无人机',26000,'满仓自动转运时补充 2 发本区弹']]
 const supplies=['未装配','修复胶囊','冷却电芯','增压燃料']
 const events=[null,
  ['紧急委托','限时缩短 4 秒，通关奖金 +65%',65],
  ['装甲暴雨','敌人生命 +35%，通关奖金 +50%',50],
  ['燃料泄漏','开场超载 8 秒，耐久上限 −3，奖金 +30%',30],
  ['失重货舱','全场吸附，移动速度 −20%，奖金 +25%',25],
  ['电路过载','技能冷却加快，无法发射回收弹，奖金 +45%',45],
  ['黑市竞速','限时缩短 6 秒，伤害 +25%，奖金 +40%',40]]
 function draw(s){
  if(!trek(s))return
  charms.draw(s)
  if(s.events[s.trek])return
  const pool=events.map((_,i)=>i).filter(i=>i&&!s.events.includes(i))
  s.events[s.trek]=pool[Math.floor(Math.random()*pool.length)]
  s.risk=false
 }
 function crate(s){
  if(s.plant!==3||!s.packMode||s.crates>=3||s.items.some(n=>n<=s.keep))return false
  for(let i=0;i<3;i++)s.items[i]--
  s.crates++;s.batches++;return true
 }
 const perks=['','全武器伤害 +30%','每段多 5 点耐久','每段开场超载 6 秒']
 const names=['','清场','护运','斩首']
 function defaults(){
  return {slot0:Array(17).fill(0),slot1:Array(17).fill(0),slot2:Array(17).fill(0),tuning:[0,0,0],supports:[0,0,0,0,0],talents:[0,0,0,0,0],bays:[0,0,0],relics:[0,0,0],offer:[0,0,0],events:[0,0,0],risk:false,packMode:0,keep:1,crates:0,batches:0,mastery:[0,0,0,0,0],recipe:0,ratio:1,feed:0,billet:0,parts:0,items:[0,0,0],supply:0,packedTotal:0,
   trek:0,buffs:[0,0],clears:0,record:0}
 }
 function target(s){
  return s.recipe===4?s.items.indexOf(Math.min(...s.items)):s.recipe-1
 }
 function split(s,n){
  if(!s.recipe||s.plant<2||s.billet>=60||s.items[target(s)]>=6)return 0
  const total=s.feed+n*s.ratio
  const take=Math.min(Math.floor(total/4),60-s.billet)
  s.feed=total%4;s.billet+=take
  return take
 }
 function assemble(g,dt){
  const s=g.s
  crate(s)
  let i=target(s)
  if(i<0||s.plant<2||s.items[i]>=6){g.machineTime=0;return}
  if(s.billet<4&&s.parts<3){g.machineTime=0;return}
  g.machineTime+=dt*(1+s.bays[1])
  while(g.machineTime>=.25&&s.items[i]<6){
   if(s.parts>=3){
    s.parts-=3;s.items[i]++;s.packedTotal++;i=target(s)
   }else if(s.billet>=4){s.billet-=4;s.parts++}
   else{g.machineTime=0;break}
   g.machineTime-=.25
  }
  if(s.items[i]>=6)g.machineTime=0
 }
 function trek(s){
  if(!s.won&&!s.loop)return null
  const leg=s.trek+1,tier=Math.min(24,Math.floor(s.depth/2)+s.clears)
  const event=s.risk?s.events[s.trek]:0
  const extra=events[event]?.[2]||0
  return {event,trek:true,z:(s.clears+leg+2)%6,leg,tier,level:leg,
   hp:Math.round(540000*1.15**tier*(event===2?1.35:1)),time:[0,22,20,32][leg]-(event===1?4:event===6?6:0),
   goal:leg===1?38+Math.min(22,tier):leg===2?3:1,
   bonus:Math.round([0,12000,20000,58000][leg]*1.22**tier*(1+extra/100))}
 }
 function deploy(g){
  const s=g.s,r=g.r,c=r.contract
  r.item=0;r.repair=false;r.boosts=c?.trek?s.buffs.slice():[]
  if(s.crates&&(s.packMode===2||s.packMode===1&&c?.trek)){s.crates--;r.item=4}
  else if(s.supply&&s.items[s.supply-1]>0){r.item=s.supply;s.items[s.supply-1]--}
  if(r.boosts.includes(2))r.hp+=5
  if(r.boosts.includes(3))r.burst=6
  if(r.item>=3)r.burst+=5
  r.event=c?.event||0
  if(r.event===3){r.burst+=8;r.hp=Math.max(1,r.hp-3)}
  if(r.event===4)r.magnet=60
  charms.deploy(s,r)
  r.maxHP=r.hp
  if(!c?.trek)return
  r.time=c.time;r.nextCall=Infinity;r.beacons=0;r.hold=0
  r.power=140*1.12**c.tier*(r.event===2?1.35:1)
  if(c.leg===2)r.beacon={x:57,y:92}
 }
 function objectives(g,dt){
  const r=g.r,c=r.contract
  if(!c?.trek||r.hp<=0)return
  if(c.leg===1&&r.kills>=c.goal)r.clear=true
  if(c.leg===2&&r.beacon){
   const b=r.beacon
   r.hold=Math.hypot(r.x-b.x,r.y-b.y)<25?r.hold+dt:0
   if(r.hold>=.65){
    r.hold=0;r.beacons++;r.hurt=Math.max(r.hurt,1)
    r.beacon=[null,{x:419,y:179},{x:203,y:113},null][r.beacons]
    if(!r.beacon)r.clear=true
    g.fx('beacon',r)
   }
  }
 }
 function settle(s,r){
  if(!r.clear)return
  s.risk=false;s.offer.fill(0)
  if(r.contract.leg===3){
   s.events.fill(0);s.relics.fill(0)
   if(s.branch)s.mastery[s.branch-1]=1
   s.clears++;s.trek=0;s.buffs=[0,0]
   const ms=Math.round(r.elapsed*1000)
   if(!s.record||ms<s.record)s.record=ms
  }else s.trek++
 }
 function choose(s,i){
  if(!s.trek||s.buffs[s.trek-1]||![1,2,3].includes(i)||s.buffs.includes(i))return false
  s.buffs[s.trek-1]=i;return true
 }
 return {tree,bays,charms,events,draw,crate,target,defaults,split,assemble,trek,deploy,objectives,settle,choose,supplies,perks,names}
})()
if(typeof module!=='undefined')module.exports=systems
