const test=require('node:test'),assert=require('node:assert/strict')
const {Game,fresh,upgrades,zones}=require('../game')
const {orders}=require('../contracts')
const validate=require('../storage')
test('生产线只售出实际库存，库存单位按区域计算',()=>{
 const g=new Game()
 g.s.stage=g.s.open=2;g.start();g.r.cargo=[0,2];g.r.local=1
 const report=g.finish()
 assert.equal(report.pay,4)
 assert.deepEqual(g.s.stock,[3,0,3,0,0,0])
 assert.equal(g.process(.25),0);assert.equal(g.process(.25),6)
 assert.equal(g.process(5),54)
 assert.equal(g.process(10),0);assert.equal(g.s.sales,60)
 assert.equal(g.s.delivered[2],1)
})
test('升级不能透支、战斗中不能购买、封顶不能再升级',()=>{
 const g=new Game()
 assert.equal(g.buy(0),false)
 g.s.cash=1e9;g.start();assert.equal(g.buy(0),false);g.finish()
 for(const i of [0,1,2,3,4,5,6,8,9,10,11,7]){
  const u=upgrades[i]
  for(let j=0;j<u[3];j++)assert(g.buy(i))
  assert(!g.buy(i))
 }
 assert.deepEqual(validate(JSON.stringify(g.s)),g.s)
})
test('消耗的本区弹药不会变成货款或订单进度',()=>{
 const g=new Game()
 g.start();g.r.local=1;g.r.cargo=[0];g.special()
 assert.equal(g.r.local,0);assert.equal(g.finish().pay,0)
 assert.equal(g.s.delivered[0],0);assert.equal(g.process(1),0)
})
for(let i=0;i<6;i++)test('回收弹 '+i+' 命中、范围和特效',()=>{
 const g=new Game();g.start()
 const r=g.r
 r.enemies=r.enemies.slice(0,2)
 const [a,b]=r.enemies
 Object.assign(a,{x:100,y:100,hp:100})
 Object.assign(b,{x:120,y:100,hp:100})
 r.cargo=[i];r.local=Number(!i);g.special()
 assert.equal(r.shots.length,i===1?7:1)
 const shot=r.shots[0]
 Object.assign(shot,{x:100,y:100});g.impact(shot,a)
 assert.equal(a.hp,i===3?70:85)
 if(i===0)assert.equal(b.slow,3)
 if(i===2)assert(shot.life>0)
 if(i===4)assert.equal(b.hp,85)
 if(i===5){
  // 两怪中心最小间距为 14，原先瞬移到相距 5 会导致重叠。
  assert.equal(b.x,120);assert(b.vx<0)
  a.speed=b.speed=0
  for(let tick=0;tick<15;tick++)g.enemies(1/60)
  assert(b.x<115&&b.x-a.x>=13.999)
 }
})
test('满仓、死亡、倒计时、跨班解锁、首领转阶段',()=>{
 const g=new Game()
 g.start()
 const r=g.r
 r.drops=Array.from({length:20},()=>({x:r.x,y:r.y,id:0}))
 g.collect(.01);assert.equal(r.cargo.length,16);assert.equal(r.drops.length,4)
 r.hp=0;r.kills=zones[0][3]
 assert(g.tick(.01));assert.equal(g.s.delivered[0],16)
 g.start();g.tick(.01);assert(!g.r.boss)
 g.r.local=4;g.r.cargo=[0,0,0,0];g.tick(.01)
 assert(g.r.boss);assert(g.r.time>=25)
 g.r.time=.001;assert(g.tick(.01));assert.equal(g.s.delivered[0],orders[0])
 g.start();g.tick(.01)
 const boss=g.r.boss
 g.damage(boss,1e6,0);assert(boss.rage);g.damage(boss,1e6,0);assert(!boss.dead)
 for(let i=0;i<75;i++)g.tick(1/60)
 g.damage(boss,1e6,0);assert(g.tick(.01).clear)
 assert.equal(g.s.open,1)
})
test('拒绝损坏、越级或伪造字段的存档',()=>{
 for(const value of [{stage:4},{mod:5},{lv:[9]},{cash:'-5'},{won:true},{stock:null}]){
  assert.throws(()=>validate(JSON.stringify({...fresh(),...value})))
 }
 assert.throws(()=>validate('{'))
})
test('破甲压缩材料仅占一格，按三份交货，发射后整格扣除',()=>{
 for(const spend of [false,true]){
  const g=new Game()
  g.s.stage=g.s.open=1;g.start()
  const r=g.r,e=r.enemies[0]
  Object.assign(e,{id:1,armor:true,hp:100,x:r.x,y:r.y})
  g.damage(e,100,0);assert.equal(e.hp,78)
  g.damage(e,100,0,true);g.collect(.01)
  assert.equal(r.local,3);assert.equal(r.cargo.length,1)
  if(spend)g.special()
  const report=g.finish()
  assert.equal(report.units,spend?0:3)
  assert.equal(g.s.delivered[1],spend?0:3)
  assert.equal(g.s.stock[1],spend?0:6)
 }
})
