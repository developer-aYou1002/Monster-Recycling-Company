'use strict'
const ops=typeof module==='undefined'?systems:require('./systems')
const weapons=typeof module==='undefined'?builds:require('./builds')
const physics=typeof module==='undefined'?motion:require('./motion')
const tactics=typeof module==='undefined'?techniques:require('./combat')
const rules=typeof module==='undefined'?{orders,demand,warningStep}:require('./contracts')
const dispatch=typeof module==='undefined'?{dispatchState,stationStep,capacity,pulse}:require('./dispatch')
const workshop=typeof module==='undefined'?{loadout,toolStep,canisters,trigger}:require('./arsenal')
const zones=[
 ['苔港堆场','胶王布丁',1,66,280,'#9dea69','#328b75'],
 ['紫晶矿井','回声翼兽',4,135,1380,'#da98ff','#9266be'],
 ['沉铁车站','重装堡垒',12,240,5400,'#92eaff','#457aab'],
 ['熔炉禁区','熔岩巨像',31,360,16000,'#ff9952','#ac4953'],
 ['磁暴天台','雷云哨兵',76,520,41000,'#4dffee','#008ca2'],
 ['零号母巢','吞星核心',170,740,96000,'#ff78b2','#b33f86']
]
const types=[
 ['凝胶','黏滞爆破',1,1,26],['音翼','扇形连射',1.3,.8,44],
 ['铁矿','贯穿重炮',2.3,2.5,20],['火种','连环爆破',1.7,1.2,34],
 ['电池','连锁闪电',2,1.6,30],['星核','黑洞牵引',3,2,28]
]
const upgrades=[
 ['脉冲枪','每发伤害',30,15,n=>+(3*1.38**n).toFixed(1)],
 ['供弹器','每秒射击',60,9,n=>4+n*1.2],
 ['多重弹道','同时发射',420,4,n=>1+n],
 ['防护服','耐久',45,8,n=>5+n*2],
 ['回收磁环','吸附半径',35,7,n=>34+14*n],
 ['压缩仓','货舱容量',45,12,n=>Math.round(16*1.38**n)],
 ['增压罐','出勤秒数',100,6,n=>40+n*5],
 ['改装喷口','弹药威力倍率',70,8,n=>1+n*.5],
 ['精炼机','售价百分比',70,10,n=>100+n*25],
 ['传送带','每秒加工',45,10,n=>Math.round(2*1.6**n)],
 ['巡猎无人机','协战机数量',700,4,n=>n],
 ['分拣机械臂','免费发射概率 %',180,6,n=>n*12]
]
function fresh(){
 return {...ops.defaults(),patents:[0,0,0],auto:0,floor:1,depth:0,branch:0,plant:0,policy:0,reserve:0,relay:false,cash:0,tool:0,delivered:zones.map(()=>0),mod:-1,crafted:types.map(()=>0),lv:upgrades.map(()=>0),stage:0,open:0,progress:zones.map(()=>0),stock:types.map(()=>0),
  kills:0,runs:0,sales:0,loop:0,won:false,muted:false,calm:false,best:0,help:false}
}
const TAU=Math.PI*2, distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
function move(o,a,v){o.x+=Math.cos(a)*v;o.y+=Math.sin(a)*v}
function nearest(list,p){
 let best=Infinity,found
 for(const e of list){
  if(e.dead)continue
  const d=distance(e,p)
  if(d<best){best=d;found=e}
 }
 return found
}
// 预告与发射共享同一组锁定角度，暴走阶段额外弹道也参与预告。
function pattern(e,a){
 const id=e.id,count=[5,3,8,12,5,16][id],list=[]
 for(let i=0;i<count;i++){
  const dir=id===1||id===4?a+(i-(count-1)/2)*.26:a+i*TAU/count
  list.push({a:dir,v:[47,105,52,62,98,69][id],life:5})
 }
 if(e.rage){
  const sides=[2,3,4,6,3,8][id]
  for(let i=0;i<sides;i++)list.push({a:a+(i+.5)*TAU/sides,v:110,life:4})
 }
 return list
}
class Game{
 constructor(save=fresh(),fx=()=>{}){
  this.s=save;this.fx=fx;this.machineTime=0;this.line=0;this.aux=0
 }
 labOpen(){return this.s.open>=3||this.s.loop>0}
 patentCap(){return this.s.won||this.s.loop?Math.min(30,12+Math.floor(this.s.depth/2)):6}
 price(i){
  const n=this.s.patents[i]
  return !this.labOpen()||n>=this.patentCap()?Infinity:Math.round(1200*1.36**n)
 }
 invest(i,automatic=false){
  const s=this.s,cost=this.price(i)
  if(this.r||!Number.isFinite(cost)||s.cash-cost<(automatic?[0,5000,25000][s.floor]:0))return false
  s.cash-=cost;s.patents[i]++
  return true
 }
 // 每次销售或交班结算最多提升一级，不占用设定的保留资金。
 reinvest(){
  const s=this.s
  if(!s.auto||this.r||s.plant!==3)return false
  const i=s.auto===4?s.patents.indexOf(Math.min(...s.patents)):s.auto-1
  if(!this.invest(i,true))return false
  this.fx('invest',{i,level:s.patents[i]})
  return true
 }
 contract(){
  const s=this.s,n=s.depth
  if(!(s.won||s.loop)||n>=36)return null
  return {z:n%6,level:n+1,hp:Math.round(420000*1.12**n),bonus:Math.round(35000*1.16**n)}
 }
 stat(i,level=this.s.lv[i]){
  const m=this.s.mod,n=upgrades[i][4](level)
  if(i===0)return +(n*(m===5?1.2:1)*1.095**this.s.patents[0]).toFixed(2)
  if(i===1&&this.s.tuning[0]===1)return +(n*1.15).toFixed(2)
  if(i===8)return n+15*this.s.patents[1]
  if(i===9)return Math.round(n*(1+this.s.patents[2]*.16)*(this.s.tuning[2]===1?1.3:1))
  if(m===0&&i===3)return n+3
  if(m===2&&i===4)return n+18
  if(m===2&&i===5)return Math.round(n*1.6)
  if(m===4&&i===7)return +(n*1.45).toFixed(2)
  if(m===4&&i===11)return n+25
  return +n.toFixed(2)
 }
 cost(i){
  if(!Number.isInteger(i)||!upgrades[i]||ops.tree.missing(this.s,i).length)return Infinity
  return this.priceForUpgrade(i)
 }
 priceForUpgrade(i){
  const l=this.s.lv[i]
  return l>=upgrades[i][3]?Infinity:Math.round(upgrades[i][2]*([2,10].includes(i)?4:1.83)**l)
 }
 buy(i){
  const cost=this.cost(i)
  if(this.r||this.s.cash<cost)return false
  this.s.cash-=cost;this.s.lv[i]++
  return true
 }
 evolution(){
  const n=this.s.lv[0]
  return n>=9?3:n>=5?2:n>=2?1:0
 }
 expansion(){return [65,260,920,Infinity][this.s.plant]}
 expand(){
  const s=this.s,cost=this.expansion()
  if(this.r||s.cash<cost)return false
  s.cash-=cost;s.plant++;return true
 }
 installBay(i){
  const s=this.s
  if(this.r||!Number.isInteger(i)||i<0||i>=s.plant||s.bays[i]||s.cash<ops.bays[i][1])return false
  s.cash-=ops.bays[i][1];s.bays[i]=1;return true
 }
 auxRate(){return this.s.plant?Math.max(1,Math.ceil(this.stat(9)*[0,.5,1,1][this.s.plant]*(1+.4*this.s.bays[0]))):0}
 nextAux(){
  const s=this.s
  let i=-1
  for(let j=0;j<types.length;j++){
   if(!s.stock[j])continue
   if(i<0||(s.policy===3?((s.reserve<8?types[j][2]<types[i][2]:types[j][2]>types[i][2])):s.policy===1?types[j][2]>types[i][2]:s.stock[j]>s.stock[i]))i=j
  }
  return i
 }
 // 库存按入库区域锁定基础价值，精炼倍率在出售时计算。
 process(dt){
  ops.assemble(this,dt)
  const q=this.s.stock
  if(!q.some(Boolean)){this.line=this.aux=0;return 0}
  // 例如 30 次 1/60 秒应恰好产出一件，消除整件边界的浮点误差。
  const accrue=(progress,rate)=>{
   const value=progress+dt*rate,whole=Math.round(value)
   return Math.abs(value-whole)<1e-9?whole:value
  }
  this.line=accrue(this.line,this.stat(9));this.aux=accrue(this.aux,this.auxRate())
  let total=0
  // 副线先取料。备弹每次只占一份，满仓后自动恢复销售。
  while(this.aux>=1&&q.some(Boolean)){
   const i=this.nextAux(),s=this.s
   const ammo=s.policy>=2&&s.reserve<8
   const n=Math.min(q[i],Math.floor(this.aux),ammo?8-s.reserve:Infinity)
   q[i]-=n;this.aux-=n
   if(ammo){s.reserve+=n;this.fx('pack',{id:i,units:n});continue}
   const revenue=this.unitPrice(i)*n
   s.crafted[i]+=n;total+=revenue
   this.fx('sale',{id:i,units:n,revenue,lane:1})
  }
  while(this.line>=1){
   const i=q.findIndex(Boolean)
   if(i<0){this.line=0;break}
   const n=Math.min(Math.floor(this.line),q[i])
   q[i]-=n;this.line-=n
   const units=n-ops.split(this.s,n)
   if(!units)continue
   this.s.crafted[i]+=units
   const revenue=this.unitPrice(i)*units
   total+=revenue
   this.fx('sale',{id:i,units,revenue})
  }
  if(!q.some(Boolean))this.aux=this.line=0
  this.s.cash+=total;this.s.sales+=total
  if(total)this.reinvest()
  return total
 }
 unitPrice(i){return Math.round(types[i][2]*6*this.stat(8)/100)}
 start(deep=false){
  const contract=deep==='trek'?ops.trek(this.s):deep?this.contract():null
  if(contract?.trek&&this.s.trek&&!this.s.buffs[this.s.trek-1])return false
  if(this.r||deep&&!contract)return false
  const s=this.s,z=contract?contract.z:s.stage,zone=zones[z]
  this.r={contract,...dispatch.dispatchState(),tool:workshop.loadout(s),tanks:workshop.canisters(z),detonations:0,x:240,y:149,hp:this.stat(3),time:this.stat(6),elapsed:0,z,
   enemies:[],debris:[],shots:[],drops:[],hazards:[],cargo:[],packed:[],kills:0,burst:0,heat:0,
   wounds:0,skillCD:0,casts:0,charge:0,hitTime:0,spawn:0,gun:0,alt:0,hurt:0,drone:0,warnings:[],warnCD:4,local:0,counters:0,salvos:0,spent:0,peak:0,chain:0,combo:0,
   power:contract?170*(1+.07*s.depth):zone[2]*1.52**Math.min(5,s.loop),quota:zone[3],boss:null,clear:false,aim:0}
  this.r.free=s.reserve;this.r.freeId=z;s.reserve=0
  this.r.evo=s.branch?this.evolution():0
  this.r.period=7-this.r.evo
  this.r.relayCD=0
  const v=s.talents[s.branch-1]||0
  this.r.path=v
  this.r.kit=weapons.kit(s,this.r)
  ops.deploy(this)
  const id=s.supports[s.branch-1]
  this.r.assist=id?ops.tree.assist(s,id):null
  this.r.picked=0
  if(s.tuning[2]===2)this.r.free+=3
  for(let i=0;i<7;i++)this.spawn(i*TAU/7,86)
  if(contract&&(!contract.trek||contract.leg===3)){
   this.r.time=contract.time||35;this.spawn(Math.random()*TAU,128,true)
   this.r.boss.max=this.r.boss.hp=contract.hp
  }
  return true
 }
 spawn(a=Math.random()*TAU,d=290,boss=false){
  const r=this.r,z=r.z
  const id=boss||Math.random()<.56?z:Math.floor(Math.random()*(z+1))
  const hp=boss?zones[z][4]*1.52**Math.min(5,this.s.loop):types[id][3]*r.power*5
  const e={x:r.x,y:r.y,id,hp,max:hp,boss,size:boss?19:7,slow:0,flash:0,
   height:0,anim:0,phase:a,cd:1.6,speed:boss?15:types[id][4]*(.85+Math.random()*.35)}
  move(e,a,d)
  e.x=clamp(e.x,11,469);e.y=clamp(e.y,42,239)
  if(distance(e,r)<64)e.x=r.x<240?420:60
  if(boss){e.x=clamp(e.x,32,448);e.y=clamp(e.y,62,216)}
  // 缺货时仍可用主炮击破。特殊弹直接拆甲，可多回收两份同类材料。
  e.armor=!boss&&z>0&&id===z&&Math.random()<.23
  r.enemies.push(e)
  if(boss){r.warnings=[];e.trickCD=.35;r.boss=e;r.time=Math.max(25,r.time);this.fx('boss',e)}
 }
 hurt(){
  const r=this.r
  if(r.clear||r.hurt>0)return
  r.wounds++;r.hp--
  if((r.item===1||r.item===4)&&!r.repair&&r.hp<=r.maxHP/2){
   r.hp+=Math.min(4,r.maxHP-r.hp);r.repair=true;this.fx('repair',r)
  }
  if(r.hp<=0&&r.sets[2]===3&&!r.revived){
   r.revived=true;r.hp=Math.ceil(r.maxHP/2);r.hurt=2;this.fx('repair',r)
  }
  r.hitTime=.12;r.hurt=Math.max(r.hurt,this.s.mod===0?1.8:1.1);this.fx('hurt',r)
 }
 damage(e,n,a,special=false){
  if(e.dead||e.guard>0)return
  const r=this.r
  if(e.armor&&special){
   e.armor=false;e.compressed=true;r.armored++
   this.fx('break',e)
  }
  if(this.s.branch===3&&e.frozenUntil>r.elapsed)n*=1.25
  if(this.s.branch===2&&distance(e,r)>100)n*=1.34
  if(r.charms.length){
   if(r.charms.includes(1)&&r.burst>0)n*=1.3
   if(r.charms.includes(2)&&distance(e,r)<70)n*=1.25
   if(r.charms.includes(4)&&e.slow>0)n*=1.3
  }
  if(r.event===6)n*=1.25
  if(r.boosts.includes(1))n*=1.3
  n*=tactics.armor(this,e,a,special)
  const before=e.hp
  e.hp-=n*(e.armor?.22:1);e.flash=.07
  physics.kick(e,a,e.hp<=0?215:special?161:88)
  // 防止高伤害跳过阶段。破甲时清掉旧弹幕，玩家有时间调整站位。
  if(e.boss&&!e.rage&&e.hp<=e.max*.5){
   e.hp=e.max*.5;e.rage=true;e.guard=1.15;e.cd=.55
   e.trick=null;e.trickCD=.04;r.hazards=[];r.warnCD=.35;e.lockAngle=null;e.recovery=0
   this.fx('rage',e)
  }
  e.impact={a,damage:before-Math.max(0,e.hp),heavy:special||n>=this.stat(0)*3}
  if(e.hp>0){this.fx('hit',e,n);return}
  e.dead=true;r.kills++;r.chain=r.combo>0?r.chain+1:1;r.combo=1.25
  if(this.s.tuning[1]===1&&r.kills%8===0)r.magnet=Math.max(r.magnet,1)
  r.peak=Math.max(r.peak,r.chain)
  this.fx('kill',e)
  if(r.charms.includes(7)&&r.kills%10===0)r.hp=Math.min(r.maxHP,r.hp+2)
  if(e.boss){r.clear=true;return}
  r.debris.push({...e,remaining:.36})
  const units=e.compressed?3:1
  if(r.route>0&&++r.routeKills%(r.route===2?6:9)===0){
   r.manifest[e.id]+=units;r.shipped++
   if(e.id===r.z)r.local+=units
   this.fx('express',e)
  }else r.drops.push({x:e.x,y:e.y,id:e.id,units})
  if(r.burst<=0){
   r.heat+=(5+Math.min(5,r.chain))*(r.sets[0]>=2?2:1)
   if(r.heat>=100){r.burst=this.s.mod===3?7:4;r.heat=0;this.fx('burst',r)}
  }
 }
 fire(p,a,n,kind=-1){
  const b={x:p.x,y:p.y,a,n,kind,manual:p===this.r&&!!this.r.manual,life:1.55,hits:new Set()}
  move(b,a,6);this.r.shots.push(b)
 }
 special(){
  const r=this.r
  if(r.event===5||(!r.cargo.length&&!r.free)||r.alt>0)return
  const id=r.free?r.freeId:r.cargo.at(-1),n=this.stat(0)*this.stat(7)*5
  if(r.free)r.free--
  else if(Math.random()*100>=this.stat(11)){
   const units=r.packed.pop()||1
   if(r.cargo.pop()===r.z)r.local-=units
   r.spent++
  }
  if(r.route===1)dispatch.pulse(this)
  if(r.route===2)this.fire(r,r.aim+.12,n,id)
  r.alt=.32
  this.fx('alt',r)
  if(id===1)for(let i=-3;i<=3;i++)this.fire(r,r.aim+i*.14,n,id)
  else this.fire(r,r.aim,n,id)
 }
 impact(b,e){
  const r=this.r,k=b.kind
  b.hits.add(e)
  // 只有直接命中的回收弹可以打断蓄力，溅射、自动副炮不触发。
  if(k>=0&&e.boss&&e.lockAngle!=null&&!(e.counterCD>0)&&!(e.guard>0)){
   e.lockAngle=null;e.cd=1.55;e.counterCD=4
   r.counters++;r.burst=Math.max(r.burst,1.25)
   this.fx('counter',e)
  }
  if(b.evolved===3){
   weapons.frost(this,b,24+r.evo*4,b.n,true)
   this.fx('boom',{x:b.x,y:b.y,kind:2});b.life=0;return
  }
  const close=b.evolved===1&&distance(e,r)<62+e.size
  this.damage(e,b.n*(close?2.2:1),b.a,k>=0||!!b.breaker)
  if(b.pierce&&b.hits.size<b.pierce)return
  if(k===2||(k===-1&&this.s.mod===5&&b.hits.size<3))return
  b.life=0
  if(k<0||k===1)return
  this.fx('boom',b)
  if(k===4){
   let from=e
   for(let i=0;i<8;i++){
    const target=nearest(r.enemies.filter(t=>!b.hits.has(t)),from)
    if(!target||distance(target,from)>96)break
    this.fx('arc',from,target);this.damage(target,b.n,angle(from,target),true)
    b.hits.add(target);from=target
   }
   return
  }
  for(const t of r.enemies){
   const d=distance(t,b)
   if(d>(k===5?94:k===3?66:46))continue
   if(k===0)t.slow=3
   if(k===5&&!t.boss&&!t.dead)t.well={x:b.x,y:b.y,left:.34}
   if(t!==e||k===3)this.damage(t,b.n,k===5?angle(t,b):angle(b,t),true)
  }
 }
 shoot(dt,input){
  const r=this.r
  let enemy=nearest(r.enemies,r)
  r.manual=!!input.aim
  r.lock=input.aim&&r.tanks.find(tank=>tank.cd<=0&&distance(tank,input.aim)<=17)
  let target=r.lock||input.aim||enemy
  if(target)r.aim=angle(r,target)
  const priorCasts=r.casts
  if(this.s.branch>=3&&r.evo){
   r.skillCD=Math.max(0,r.skillCD-dt)
   if(input.skill&&!r.skillCD)weapons.cast(this,input)
  }else tactics.skill(this,input,dt)
  // All five primaries can emit companion blades and arcs.
  if(r.kit.nodes.length||r.kit.blades.length||r.kit.sparks.length)weapons.step(this,dt)
  if((r.item===2||r.item===4||r.event===5)&&r.skillCD>0)r.skillCD=Math.max(0,r.skillCD-dt*((r.item===2||r.item===4?1/3:0)+(r.event===5?.6:0)))
  if(r.charms.includes(5))r.skillCD=Math.max(0,r.skillCD-dt*.35)
  if(r.casts!==priorCasts){
   if(this.s.tuning[0]===2)r.skillCD*=.85
   if(r.assist)weapons.support(this,input)
   weapons.combo(this)
   if(r.charms.length)ops.charms.cast(this,weapons)
  }
  if(input.alt)this.special()
  // 突进会改变玩家位置；突进、光束和磁暴可能在这一帧清空所有目标。
  if(r.casts!==priorCasts||enemy?.dead){
   enemy=nearest(r.enemies,r)
   target=r.lock||input.aim||enemy
   if(target)r.aim=angle(r,target)
  }
  if(target&&r.gun<=0){
   const count=this.stat(2)+(r.route===2?2:0)+(r.burst>0?2:0)
   const dmg=this.stat(0)*(r.pointBlank>r.elapsed?1.8:1)*(r.burst>0&&this.s.mod===3?2:1)
   for(let j=0;j<count;j++){
    // 对准罐体时，把正中一发改为引爆弹。它只击中选定的罐，其余弹道照常处理。
    const fuse=r.lock&&j===Math.floor(count/2)
    this.fire(r,r.aim+(fuse?0:(j-(count-1)/2)*.105),dmg)
    if(fuse)r.shots.at(-1).fuse=r.lock
   }
   // 进化弹不覆盖锁罐弹和普通弹，计数以主炮齐射为准。
   if(r.evo&&(r.salvos+1)%r.period===0&&!r.lock){
    if(this.s.branch>=3)weapons.passive(this,enemy,dmg)
    else{
    const scatter=this.s.branch===1
    const n=scatter?3+r.evo*2:1
    for(let j=0;j<n;j++){
     this.fire(r,r.aim+(j-(n-1)/2)*.136,dmg*(scatter?.62:2.4+r.evo*.6))
     Object.assign(r.shots.at(-1),{evolved:this.s.branch,life:scatter?.34:1.4,
      pierce:scatter?1:r.evo+3,breaker:r.evo===3||j===Math.floor(n/2),manual:false})
    }
    this.fx(scatter?'scatter':'rail',r)
    }
   }
   if(++r.salvos%3===0&&enemy&&this.s.mod===1){
    this.fire(r,angle(r,enemy)-.045,dmg)
    this.fire(r,angle(r,enemy)+.045,dmg)
   }
   r.gun=Math.max(-dt,r.gun)+1/(this.stat(1)*(r.burst>0?2:1)*(r.rapid>r.elapsed?1.35:1))
   this.fx('fire',r)
  }
  if(enemy?.dead)enemy=nearest(r.enemies,r)
  if(enemy&&r.drone<=0){
   for(let i=0;i<this.stat(10);i++){
    const d=this.drone(i)
    this.fire(d,angle(d,nearest(r.enemies,d)),this.stat(0)*2)
   }
   r.drone=.19
  }
  workshop.toolStep(this,enemy,dt)
  for(const tank of r.tanks)tank.cd-=dt
  for(const b of r.shots){
   b.life-=dt;move(b,b.a,dt*(b.evolved===2?535:305))
   if(b.fuse){
    if(b.fuse.cd>0)b.life=0
    else workshop.trigger(this,b)
    continue
   }
   if(b.manual&&workshop.trigger(this,b))continue
   for(const e of r.enemies){
    if(e.dead||b.hits.has(e)||distance(e,b)>e.size+(b.kind<0?2:6))continue
    this.impact(b,e)
    if(b.life<=0)break
   }
  }
  r.shots=r.shots.filter(b=>b.life>0&&b.x>=0&&b.x<=480&&b.y>=20&&b.y<=255)
 }
 drone(i){
  const r=this.r,d={x:r.x,y:r.y}
  move(d,r.elapsed*2+i*TAU/this.stat(10),21);return d
 }
 volley(e){
  const r=this.r,id=e.id
  const a=e.lockAngle??angle(e,r)
  e.recovery=.26;e.lockAngle=null
  this.fx('volley',e)
  for(const shot of pattern(e,a))r.hazards.push({x:e.x,y:e.y,...shot})
  if(id===0||id===5)this.spawn(a+Math.PI,80)
  e.cd=[2.7,1.2,2,2.2,1.3,1.65][id]*(e.rage?.72:1)
 }
 enemies(dt){
  const r=this.r
  for(const e of r.enemies){
   if(e.dead)continue
   e.anim+=dt*(e.slow>0?4:12);e.slow-=dt;e.flash-=dt;e.cd-=dt
   const a=angle(e,r)
   if(e.guard>0)e.guard-=dt
   if(e.boss){
    e.counterCD=Math.max(0,(e.counterCD||0)-dt)
    e.recovery=Math.max(0,(e.recovery||0)-dt)
    if(e.guard>0){e.cd=.58;e.lockAngle=null}
    else if(e.cd<=0)this.volley(e)
    else if(e.cd<=.52&&e.lockAngle==null)e.lockAngle=a
   }
   const wiggle=e.id===1?.65*Math.sin(r.elapsed*6+e.phase):0
   if(!e.trick||e.id===3)move(e,a+wiggle,e.speed*dt*(e.slow>0?.3:1))
   if(!(e.trick?.lift>4)&&distance(e,r)<e.size+6){
    this.hurt()
    if(!(e.repel>r.elapsed)){physics.kick(e,a+Math.PI,142);e.repel=r.elapsed+.32}
   }
  }
  tactics.boss(this,dt)
  physics.step(r,dt,(x,y)=>this.fx('crash',{x,y}))
  for(const h of r.hazards){
   move(h,h.a,h.v*dt);h.life-=dt
   if(r.guardBlade>r.elapsed&&distance(h,r)<39){
    h.life=0;r.kit.blocked++;this.fx('crash',h)
   }else if(distance(h,r)<7){this.hurt();h.life=0}
  }
  r.hazards=r.hazards.filter(h=>h.life>0)
  r.enemies=r.enemies.filter(e=>!e.dead)
 }
 collect(dt){
  const r=this.r
  for(const d of r.drops){
   if(r.cargo.length>=dispatch.capacity(this))break
   const dist=distance(d,r)
   if(dist>this.stat(4)&&r.magnet<=0&&r.route!==0)continue
   if(dist<9){
    if(++r.picked%16===0&&this.s.tuning[1]===2)r.hp=Math.min(r.maxHP,r.hp+1)
    d.taken=true;r.cargo.push(d.id);r.packed.push(d.units||1);if(d.id===r.z)r.local+=d.units||1;this.fx('pick',d)}
   else move(d,angle(d,r),dt*125)
  }
  r.drops=r.drops.filter(d=>!d.taken)
 }
 tick(dt,input={}){
  const r=this.r
  for(const k of ['time','gun','alt','hitTime','hurt','burst','spawn','combo','drone','magnet'])r[k]-=dt
  r.elapsed+=dt
  if(r.sets[2]>=2&&r.elapsed>=r.regen){r.regen+=5;r.hp=Math.min(r.maxHP,r.hp+2)}
  r.walking=!!(input.x||input.y)
  if(r.walking){
   r.stride=(r.stride||0)+dt*12
   move(r,Math.atan2(input.y,input.x),dt*(r.event===4?.8:1)*(r.charge?54:96))
  }
  r.x=clamp(r.x,10,470);r.y=clamp(r.y,43,238)
  if(!r.boss)rules.warningStep(this,dt)
  dispatch.stationStep(this,dt)
  if(!r.contract&&!r.boss&&rules.demand(this)===0&&this.s.progress[r.z]+r.kills>=r.quota)this.spawn(Math.random()*TAU,130,true)
  if(r.spawn<=0&&r.enemies.length<88){
   this.spawn()
   r.spawn=(r.contract?.trek&&!r.boss ? .51 : 1)*(r.boss?1.5:1)*(.6-r.z*.065)/(1+r.elapsed*.033)
  }
  this.shoot(dt,input);this.enemies(dt);this.collect(dt)
  ops.objectives(this,dt)
  r.relayCD-=dt
  if(this.s.plant>=3&&this.s.relay&&r.relayCD<=0&&r.cargo.length>=dispatch.capacity(this)){
   const n=Math.ceil(r.cargo.length/2)
   for(let i=0;i<n;i++){
    const id=r.cargo.shift()
    r.manifest[id]+=r.packed.shift()||1
   }
   if(this.s.bays[2]){r.free+=2;r.freeId=r.z}
   r.shipped+=n;r.relayCD=8/(1+this.s.patents[2]*.08);this.fx('relay',r,n)
  }
  if(r.clear||r.time<=0||r.hp<=0)return this.finish()
 }
 finish(){
  const r=this.r,s=this.s,z=r.z
  if(!r.contract){
   s.delivered[z]=Math.min(rules.orders[z],s.delivered[z]+r.local)
   s.progress[z]=Math.min(r.quota,s.progress[z]+r.kills)
  }
  s.runs++;s.kills+=r.kills;s.best=Math.max(s.best,r.peak)
  const counts=r.manifest.slice()
  r.cargo.forEach((id,i)=>{
   const n=r.packed[i]||1
   counts[id]+=n
  })
  const units=counts.reduce((sum,n)=>sum+n,0)
  const boxes=r.shipped+r.cargo.length
  const yieldRate=1+z+s.loop+Math.floor(s.depth/3)
  counts.forEach((n,id)=>{s.stock[id]+=n*yieldRate})
  const pay=Math.round((r.kills*(1+z)+boxes*2)*(1+s.loop))
  const flawless=r.clear&&r.contract&&!r.wounds?Math.round(r.contract.bonus*.25):0
  const bonus=r.clear?(r.contract?.bonus??Math.round(100*zones[z][2]*(1+s.loop)))+flawless:0
  s.cash+=pay+bonus
  if(r.contract?.trek)ops.settle(s,r)
  else if(r.clear&&r.contract)s.depth++
  else if(r.clear){
   if(s.mod<0)s.mod=z
   s.progress[z]=0;s.delivered[z]=0
   if(z===5)s.won=true
   else{s.open=Math.max(z+1,s.open);s.stage=z+1}
  }
  this.r=null
  const before=s.cash
  this.reinvest()
  return {...r,flawless,boxes,units,counts,pay,bonus,yieldRate,invested:before-s.cash}
 }
}
if(typeof module!=='undefined')module.exports={pattern,Game,fresh,zones,types,upgrades}
