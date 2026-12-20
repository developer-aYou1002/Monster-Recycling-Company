const test=require('node:test'),assert=require('node:assert/strict')
const {Game}=require('../game'),ops=require('../systems'),weapons=require('../builds')
const restore=s=>require('../storage')(JSON.stringify(s))
function equipped(branch){
 const g=new Game(),s=g.s,{tool,mod}=weapons.specs[branch]
 Object.assign(s,{branch,mod,tool,open:5,won:true})
 s.lv[0]=9;s.crafted.fill(2000)
 return g
}
test('分流轮产守恒，第三个零件入库时也能读档，满仓后继续销售',()=>{
 const g=new Game(),s=g.s
 Object.assign(s,{plant:2,ratio:2,recipe:4})
 s.stock[0]=6000;s.lv[9]=9
 let saved=false
 for(let i=0;i<2400;i++){
  g.process(1/60)
  assert.equal(s.stock[0]+s.crafted[0]+s.billet+4*s.parts+12*s.packedTotal,6000)
  if(!saved&&s.parts===3){assert.deepEqual(restore(s),s);saved=true}
 }
 assert(saved);assert.deepEqual(s.items,[6,6,6]);assert.equal(s.packedTotal,18)
 assert.equal(ops.split(s,12),0)
 s.items[2]--;assert.equal(ops.target(s),2)
})
test('出勤消耗一次，修复只触发一次，燃料与远征强化叠加',()=>{
 const g=equipped(3),s=g.s
 Object.assign(s,{plant:2,items:[2,0,1],supply:1})
 assert(g.start());assert(!g.start());assert.equal(s.items[0],1)
 g.r.hp=2;g.hurt();assert(g.r.repair);assert(g.r.hp>1)
 g.r.hp=2;g.r.hurt=0;g.hurt();assert.equal(g.r.hp,1);g.finish()
 Object.assign(s,{trek:1,buffs:[3,0],supply:3})
 assert(g.start('trek'));assert.equal(g.r.burst,11);g.finish()
 assert(g.start('trek'));assert.equal(g.r.burst,6)
})
test('五套配装均能联动，单换核心保留副武器联动',()=>{
 for(let id=1;id<=5;id++){
  const g=equipped(id);g.start();assert(g.r.kit.link&&g.r.kit.core)
  g.finish();g.s.mod=-1;g.start();assert(g.r.kit.link&&!g.r.kit.core)
 }
})
test('冰场减速吸附、环刃拦弹、电塔首击仅补弹一次',()=>{
 for(const id of [3,4,5]){
  const g=equipped(id);g.start()
  const r=g.r,e=r.enemies[0];e.hp=1e8
  r.hazards.push({x:r.x+36,y:r.y,life:1})
  weapons.cast(g,{aim:e});weapons.step(g,.01)
  if(id===3){assert(e.slow>0&&r.magnet>0);assert.equal(r.kit.nodes[0].radius,68)}
  if(id===4){assert.equal(r.kit.blocked,1);assert.equal(r.burst,.25);assert.equal(r.hazards.length,0)}
  if(id===5){assert(r.kit.sparks.length);weapons.step(g,.7);assert.equal(r.free,1)}
 }
})
test('远征撤回可续，护运断开重计时，终战只授予当前主炮专精',()=>{
 let g=equipped(3)
 assert(g.start('trek'));g.r.kills=g.r.contract.goal;ops.objectives(g,.1);g.finish()
 assert(!g.start('trek'));assert(ops.choose(g.s,1));assert(!ops.choose(g.s,2))
 g.start('trek');g.finish();g=new Game(restore(g.s))
 assert(g.start('trek'));const r=g.r
 Object.assign(r,r.beacon);ops.objectives(g,.5);r.x+=50;ops.objectives(g,.1);assert.equal(r.hold,0)
 for(let i=0;i<3;i++){Object.assign(r,r.beacon);ops.objectives(g,.66)}
 assert(r.clear);g.finish();assert(!ops.choose(g.s,1));assert(ops.choose(g.s,2))
 g.s.branch=4;assert(g.start('trek'));assert(g.r.boss);g.r.clear=true;g.r.elapsed=8.31;g.finish()
 const s=restore(g.s)
 assert.deepEqual(s.mastery,[0,0,0,1,0]);assert.equal(s.record,8310);assert.equal(s.depth,0)
 assert.equal(s.trek,0);assert.deepEqual(s.buffs,[0,0]);assert.equal(s.clears,1)
 assert.equal(ops.trek({...s,clears:99}).tier,24)
})
test('拒绝未解锁分支、越界装配、重复强化与虚假专精',()=>{
 const s=equipped(5).s;s.plant=2
 for(const patch of [{lv:s.lv.map(()=>0)},{parts:4},{items:[0,7,1]},{trek:2,buffs:[2,2]},{mastery:[1,0,0,0,0]}])
  assert.throws(()=>restore({...s,...patch}))
})
