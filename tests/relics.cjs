const test=require('node:test'),assert=require('node:assert/strict')
const {Game}=require('../game'),ops=require('../systems'),relic=require('../relics')
const load=s=>require('../storage')(JSON.stringify(s))
function ready(){
 const g=new Game()
 Object.assign(g.s,{open:5,won:true,branch:3,plant:3,cash:50000})
 g.s.lv[0]=9
 return g
}
test('九件遗物分系抽取与三段锁定，读档、撤回、换枪均不可重复选',()=>{
 for(let i=0;i<3;i++){
  let g=ready()
  for(let j=0;j<3;j++){
   const s=g.s
   ops.draw(s);const pool=s.offer.slice()
   assert.deepEqual(pool.map(relic.family),[0,1,2])
   assert(!pool.some(id=>s.relics.includes(id)))
   ops.draw(s);assert.deepEqual(s.offer,pool)
   assert(relic.take(s,i));assert(!relic.take(s,i))
   g.start('trek');g.finish();s.branch=4
   g=new Game(load(s));ops.draw(g.s)
   assert.deepEqual(g.s.offer,[0,0,0])
   assert(g.start('trek'));assert.equal(g.r.sets[i],j+1)
   g.r.clear=true;g.r.elapsed=6;g.finish()
   if(j<2)ops.choose(g.s,j+1)
  }
  assert.deepEqual(g.s.relics,[0,0,0])
 }
})
test('熔火连射和超载，鸣雷减速，森灵复活仅一次，普通战斗不继承',()=>{
 for(let i=0;i<3;i++){
  const g=ready(),s=g.s
  Object.assign(s,{trek:2,buffs:[1,2],relics:[1,2,3].map(n=>n+i*3)})
  g.start();assert.deepEqual(g.r.charms,[]);g.finish();g.start('trek')
  const r=g.r
  g.shoot(.016,{skill:true,aim:{x:20,y:20}})
  if(!i){assert.equal(r.burst,3);assert(r.rapid>1)}
  if(i===1){assert(r.kit.sparks.length);assert(r.enemies.some(e=>e.slow>=1.5))}
  if(i===2){
   assert.equal(r.hp,g.stat(3)+9)
   r.hp=1;r.hurt=0;g.hurt();assert(r.revived&&r.hp>1)
   r.hp=1;r.hurt=0;g.hurt();assert.equal(r.hp,0)
  }
 }
})
test('设备扣款一次、吞吐和装配速度、战斗转运补弹',()=>{
 const g=ready(),s=g.s,base=g.auxRate()
 for(let i=0;i<3;i++){assert(g.installBay(i));assert(!g.installBay(i))}
 assert.equal(s.cash,13100);assert(g.auxRate()>base)
 s.recipe=2;s.billet=4;g.process(.125);assert.equal(s.parts,1)
 s.relay=true;g.start();g.r.cargo=Array(g.stat(5)).fill(0);g.r.packed=g.r.cargo.map(()=>1)
 g.tick(.016);assert.equal(g.r.free,2)
})
test('旧版存档补齐字段，拒绝重复、跨段或无基础设施升级',()=>{
 const s=ready().s
 for(const key of ['relics','offer','bays'])delete s[key]
 assert.deepEqual(load(s).relics,[0,0,0])
 for(const patch of [{relics:[1,2,0]},{offer:[1,3,7]},{relics:[2,0,0],offer:[2,4,8]},{plant:1,bays:[0,1,0]}])
  assert.throws(()=>load({...s,...patch}))
})
