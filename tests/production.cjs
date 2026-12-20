const test=require('node:test'),assert=require('node:assert/strict')
const {Game,pattern,fresh}=require('../game')
const validated=require('../storage')
test('1.4 旧档保留进度，拒绝非法分流和弹仓',()=>{
 const old=fresh();old.cash=213;old.lv[0]=9
 for(const field of ['branch','plant','reserve','policy','relay'])delete old[field]
 const s=validated(JSON.stringify(old))
 assert.equal(s.cash,213);assert.equal(s.lv[0],9);assert.equal(s.reserve,0)
 for(const patch of [{plant:4},{branch:6},{plant:1,reserve:9},{relay:true},{policy:2}])
  assert.throws(()=>validated(JSON.stringify({...s,...patch})))
})
test('副线取最高价，主线按顺序，切换后优先清积压',()=>{
 const g=new Game(),s=g.s
 assert.equal(g.expand(),false);s.cash=65;assert(g.expand());assert.equal(s.cash,0)
 s.stock=[4,7,0,0,0,1];s.policy=1
 assert.equal(g.process(1),30)
 assert.deepEqual(s.stock,[2,7,0,0,0,0])
 s.policy=0;g.process(1)
 assert.deepEqual(s.stock,[0,6,0,0,0,0])
 assert.equal(s.sales,50)
})
test('自动备弹消耗原料，不重复计算售价，满仓恢复销售，仅发放一次',()=>{
 const g=new Game(),s=g.s
 s.stock[0]=40;s.policy=2;s.plant=2
 for(let i=0;i<600;i++)g.process(1/60)
 assert.equal(s.reserve,8);assert.equal(s.crafted[0],32);assert.equal(s.sales,192)
 g.start();assert.equal(g.r.free,8);assert.equal(s.reserve,0)
 g.finish();g.start();assert.equal(g.r.free,0)
})
test('物流塔按整箱转运，压缩材料计三份，冷却期间不再触发',()=>{
 const g=new Game(),s=g.s;s.cash=2000
 for(let j=0;j<3;j++)assert(g.expand())
 assert.equal(g.expand(),false);s.relay=true;g.start()
 const r=g.r;r.cargo=Array(16).fill(0);r.packed=Array(16).fill(1);r.packed[0]=3
 g.tick(.01);assert.equal(r.shipped,8);assert.equal(r.manifest[0],10)
 r.cargo.push(...Array(8).fill(0));r.packed.push(...Array(8).fill(1));g.tick(.01)
 assert.equal(r.shipped,8);assert.equal(g.finish().units,26);assert.equal(s.stock[0],26)
})
for(const branch of [1,2])test('主炮分支 '+branch+' 各阶按齐射周期追加进化弹',()=>{
 for(const [index,lv] of [2,5,9].entries()){
  const g=new Game();g.s.branch=branch;g.s.lv[0]=lv;g.start()
  const r=g.r
  for(let j=1;j<=6-index;j++){
   r.gun=0;g.shoot(0,{aim:{x:440,y:149}})
   const rounds=r.shots.filter(b=>b.evolved)
   if(j<6-index){assert.equal(rounds.length,0);continue}
   assert.equal(rounds.length,branch===1?5+2*index:1)
   assert.equal(rounds[0].pierce,branch===1?1:4+index)
   assert(rounds.some(b=>b.breaker))
  }
 }
})
test('六位首领在普通和暴走阶段锁定预告方向，移动后仍按原角度发射',()=>{
 for(let i=0;i<6;i++)for(const rage of [false,true]){
  const g=new Game();g.s.stage=i;g.start();g.spawn(0,100,true)
  const r=g.r,e=r.boss;e.rage=rage;e.cd=.51;g.enemies(.01)
  const expected=pattern(e,e.lockAngle)
  assert.equal(expected.length,[5,3,8,12,5,16][i]+(rage?[2,3,4,6,3,8][i]:0))
  r.y+=70;e.cd=.001;g.enemies(.01)
  assert.deepEqual(r.hazards.map(h=>h.a),expected.map(h=>h.a))
  assert.equal(e.lockAngle,null);assert(e.recovery>0)
 }
})
test('回收弹可截击，普通弹、冷却中和护盾期间均不能打断',()=>{
 const g=new Game();g.start();g.spawn(0,100,true)
 const r=g.r,e=r.boss
 function hit(kind){g.impact({kind,n:1,x:e.x,y:e.y,hits:new Set(),a:0},e)}
 e.lockAngle=0;hit(-1);assert.equal(r.counters,0)
 hit(2);assert.equal(e.lockAngle,null);assert.equal(r.counters,1);assert(r.burst>0)
 e.lockAngle=0;hit(2);assert.equal(r.counters,1)
 e.counterCD=0;e.guard=.5;hit(2);assert.equal(r.counters,1)
})
