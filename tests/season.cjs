const test=require('node:test'),assert=require('node:assert/strict')
const {Game,fresh}=require('../game')
const tech=require('../combat'),validate=require('../storage')
function setup(id=0){
 const g=new Game()
 g.s.stage=g.s.open=id;g.start();g.spawn(0,100,true)
 const r=g.r,e=r.boss;r.enemies=[e];e.trickCD=0
 tech.boss(g,.01)
 return {g,r,e,h:e.trick}
}
test('胶王锁定原落点，跑开能躲避，停留只受一次伤害',()=>{
 for(const move of [0,80]){
  const {g,r,e,h}=setup()
  const hp=r.hp;r.x+=move
  tech.boss(g,1);tech.boss(g,.2)
  assert.equal(e.x,h.tx);assert.equal(r.hp,hp-(move?0:1))
 }
})
test('翼兽沿预告线往返，返程回到原位',()=>{
 const {g,e,h}=setup(1)
 tech.boss(g,1.12);assert.equal(e.x,h.endX)
 tech.boss(g,.72);assert.equal(e.x,h.x)
})
test('堡垒正面减伤，背击增伤，特殊命中永久拆除本轮装甲',()=>{
 const {g,e,h}=setup(2)
 tech.boss(g,.34)
 assert.equal(tech.armor(g,e,h.a+Math.PI,false),.2)
 assert.equal(tech.armor(g,e,h.a,false),1.35)
 tech.armor(g,e,h.a,true)
 assert.equal(tech.armor(g,e,h.a+Math.PI,false),1)
})
test('熔岩按脚印延迟激活，旧池会熄灭',()=>{
 const {g,r,h}=setup(3),hp=r.hp
 tech.boss(g,.45);assert.equal(r.hp,hp)
 r.x+=80;tech.boss(g,.24);assert.equal(r.hp,hp)
 r.x-=80;tech.boss(g,.1);assert.equal(r.hp,hp-1)
 r.hurt=0;h.age=3.4;tech.boss(g,.01);assert.equal(r.hp,hp-1)
})
test('电弧锁定前不伤人，双向旋转，内圈安全',()=>{
 const {g,r,e,h}=setup(4),hp=r.hp
 tech.boss(g,.78);assert.equal(r.hp,hp)
 tech.boss(g,.01);assert.equal(r.hp,hp-1)
 r.x=e.x+40;r.hurt=0;tech.boss(g,.01);assert.equal(r.hp,hp-1)
 assert.notEqual(h.rotation,h.a)
})
test('坍缩牵引玩家，仅绿环内获得超载，每轮结算一次',()=>{
 for(const d of [40,80,130]){
  const {g,r,e,h}=setup(5),hp=r.hp
  tech.boss(g,.5);assert.ok(r.x>240)
  h.age=1.84;r.x=e.x-d;tech.boss(g,.02);r.hurt=0;tech.boss(g,.2)
  assert.equal(r.hp,hp-(d===80?0:1));assert.equal(r.burst>0,d===80)
 }
})
test('爆破突进遵守场地边界，三目标减半冷却，冷却期间不能连发',()=>{
 const g=new Game();g.s.lv[0]=2;g.s.branch=1;g.start()
 const r=g.r;r.x=448
 for(const e of r.enemies){e.x=465;e.y=r.y}
 tech.skill(g,{skill:true,x:1,y:0},.016)
 assert.equal(r.x,470);assert.equal(r.skillCD,1.6);assert(r.hurt>0)
 tech.skill(g,{skill:true},.016);assert.equal(r.casts,1)
})
test('轨炮随蓄力增加伤害，按射线距离排序，侧面与背后不受伤',()=>{
 const g=new Game();g.s.branch=2;g.s.lv[0]=9;g.start()
 const r=g.r
 r.enemies=r.enemies.slice(0,4)
 r.enemies.forEach((e,i)=>Object.assign(e,{x:[355,280,200,285][i],y:r.y+(i===3?30:0),hp:5000}))
 tech.skill(g,{skill:true},.5);assert.equal(r.casts,0)
 tech.skill(g,{},.016)
 const [far,near,back,side]=r.enemies
 assert(far.hp<near.hp&&near.hp<5000);assert.equal(back.hp,5000);assert.equal(side.hp,5000)
})
test('智能副线先用低价货补弹，备满切换至高价货',()=>{
 const g=new Game(),s=g.s;s.plant=2;s.policy=3;s.reserve=7;s.stock=[5,0,0,0,0,5]
 g.process(1)
 assert.equal(s.reserve,8);assert.equal(s.stock[0],2);assert.equal(s.stock[5],4)
 assert.equal(s.cash,30)
})
test('均衡投资遵守资金底线，出勤时不花钱，不突破研究上限',()=>{
 const g=new Game(),s=g.s;s.auto=4;s.open=3;s.plant=3;s.cash=6199
 assert(!g.reinvest());s.cash++;assert(g.reinvest());assert.equal(s.cash,5000)
 s.cash=1e7;g.start();assert(!g.reinvest());g.finish()
 for(let i=0;i<50;i++)g.reinvest()
 assert.deepEqual(s.patents,[6,6,6]);assert(!g.reinvest())
})
test('深层合约独立于地图，撤回不推进，通关无伤多 25%，36 层封顶',()=>{
 const g=new Game(),s=g.s
 assert(!g.start(true));s.won=true;s.open=5;s.stage=4
 g.start(true);g.finish();assert.equal(s.depth,0)
 for(let n=0;n<36;n++){
  const c=g.contract();assert(g.start(true));assert.equal(g.r.z,n%6)
  if(n===1)g.hurt()
  g.r.clear=true;const r=g.finish()
  assert.equal(r.flawless,n===1?0:Math.round(c.bonus*.25))
  assert.equal(r.yieldRate,1+n%6+Math.floor(n/3))
  assert.equal(s.stage,4);assert.equal(s.depth,n+1)
 }
 assert.equal(g.patentCap(),30);assert(!g.start(true));assert(s.won)
})
test('旧版存档补齐总部字段；非法研究和合约存档被拒绝',()=>{
 const old=fresh()
 for(const key of ['auto','patents','floor','depth'])delete old[key]
 assert.deepEqual(validate(JSON.stringify(old)),fresh())
 for(const patch of [{depth:1},{floor:3},{auto:2},{patents:[1,1,1]},{open:5,won:true,depth:37}])
  assert.throws(()=>validate(JSON.stringify({...old,...patch})))
})
test('突进清空最后一群怪物时，无人机不向已消失的目标开火',()=>{
 const g=new Game();g.s.branch=1;g.s.lv[0]=2;g.s.lv[10]=1;g.start()
 const r=g.r
 for(const e of r.enemies){e.x=r.x+62;e.y=r.y}
 g.shoot(.01,{skill:true,x:1})
 assert(r.enemies.every(e=>e.dead))
 assert.equal(r.shots.length,0)
})
