const test=require('node:test'),assert=require('node:assert/strict')
const {Game}=require('../game'),ops=require('../systems'),builds=require('../builds')
const load=s=>require('../storage')(JSON.stringify(s))
function setup(){
 const g=new Game(),s=g.s
 Object.assign(s,{won:true,open:5,branch:3,plant:3})
 s.lv[0]=9;s.crafted.fill(900)
 return g
}
test('混搭工坊六项效果与主炮联动独立',()=>{
 builds.mixes.forEach(({tool,mod},i)=>{
  const g=setup();Object.assign(g.s,{tool,mod});g.start()
  const r=g.r;assert.equal(r.kit.mix,i)
  Object.assign(r,{burst:1,hp:1,casts:2,skillCD:5})
  builds.combo(g)
  assert([r.burst===2,r.skillCD===4&&r.tool.cd===0,r.magnet===2&&r.tool.cd===0,
    r.hp===3,r.free===2,r.kit.sparks.length>0][i])
  g.finish();g.s.crafted.fill(0);g.start();assert.equal(g.r.kit.mix,-1)
 })
})
test('联装线保留库存、满仓停机、按路线发货并回退单件',()=>{
 const g=setup(),s=g.s
 Object.assign(s,{items:[6,5,6],keep:2,packMode:1,supply:2})
 for(let i=0;i<10;i++)g.process(.1)
 assert.deepEqual(s.items,[3,2,3]);assert.equal(s.crates,3)
 g.start();assert.equal(g.r.item,2);g.finish()
 for(let i=0;i<3;i++){
  g.start('trek');assert.equal(g.r.item,4);assert.equal(g.r.burst,5)
  g.r.hp=2;g.hurt();assert(g.r.repair)
  g.r.skillCD=1;g.shoot(.3,{});assert(Math.abs(g.r.skillCD-.6)<1e-6);g.finish()
 }
 g.start('trek');assert.equal(g.r.item,2);g.finish()
 assert.equal(s.crates,0);assert.deepEqual(load(s),s)
})
test('连续轮产的 36 份原料合成一箱，剩余原料准确计账',()=>{
 const g=setup(),s=g.s
 Object.assign(s,{recipe:4,packMode:2,ratio:3,keep:0})
 s.crafted.fill(0);s.lv[9]=6;s.stock[0]=5000
 for(let i=0;i<4500;i++){
  g.process(1/60)
  assert.equal(s.stock[0]+s.crafted[0]+s.billet+s.parts*4+12*s.items.reduce((a,b)=>a+b)+36*s.crates,5000)
 }
 assert.equal(s.crates,3);g.start();assert.equal(g.r.item,4)
})
test('每段随机事件不重复，撤回读档不重抽，终战清空',()=>{
 let g=setup()
 for(let i=0;i<3;i++){
  const s=g.s
  ops.draw(s);s.risk=true
  const event=s.events[i];assert(event>0)
  assert.equal(new Set(s.events.filter(Boolean)).size,i+1)
  assert(g.start('trek'));g.finish();g=new Game(load(s));ops.draw(g.s)
  assert(g.start('trek'));assert.equal(g.r.event,event)
  g.r.clear=true;g.r.elapsed=4;g.finish()
  assert(!g.s.risk);if(i<2)assert(ops.choose(g.s,i+1))
 }
 assert.deepEqual(g.s.events,[0,0,0])
})
test('六种风险与奖金只作用于已接受的远征',()=>{
 for(let i=1;i<=6;i++){
  const g=setup(),s=g.s;s.events[0]=i
  const c=ops.trek(s);s.risk=true;assert(g.start());assert.equal(g.r.event,0);g.finish()
  assert(g.start('trek'));const r=g.r
  assert(r.contract.bonus>c.bonus)
  if(i===1)assert.equal(r.time,18)
  if(i===2)assert.equal(r.power,189)
  if(i===3){assert.equal(r.hp,g.stat(3)-3);assert.equal(r.burst,8)}
  if(i===4)assert.equal(r.magnet,60)
  if(i===5){r.free=1;g.special();assert.equal(r.free,1)}
  if(i===6)assert.equal(r.time,16)
 }
})
test('旧档自动补全，拒绝越界联装、重复事件与空接单',()=>{
 const s=setup().s
 for(const field of ['events','risk','keep','batches','crates','packMode'])delete s[field]
 assert.equal(load(s).keep,1)
 for(const patch of [{risk:true},{events:[7,0,0]},{trek:1,events:[2,2,0]},{keep:4},{crates:1},{packMode:3}])
  assert.throws(()=>load({...s,...patch}))
})
