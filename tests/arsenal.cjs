const test=require('node:test'),assert=require('node:assert/strict')
const {Game,fresh}=require('../game')
const {research,toolStep}=require('../arsenal')
const validate=require('../storage')
test('旧版存档迁移并继承生产记录，禁止越界图纸',()=>{
 const data=fresh()
 delete data.tool;data.crafted[0]=40
 const s=validate(JSON.stringify(data))
 assert.equal(s.tool,0);assert.equal(research(s,0),2)
 assert.throws(()=>validate(JSON.stringify({...s,tool:3})))
})
test('生产跨档保持当前战斗配置，下一班生效',()=>{
 const g=new Game();g.s.crafted[0]=9;g.s.stock[0]=1
 g.start();g.process(1)
 assert.equal(g.r.tool.rank,0);g.finish();g.start();assert.equal(g.r.tool.rank,1)
})
test('手动锁罐引爆弹穿过前排，爆破不伤玩家，冷却期间不重复掉落',()=>{
 const g=new Game();g.start()
 const r=g.r,p=r.tanks[0]
 r.enemies=[Object.assign(r.enemies[0],{x:180,y:115,hp:500,armor:true})]
 g.shoot(.01,{})
 assert(!r.shots[0].fuse)
 r.shots=[];r.gun=0
 for(let i=0;i<45;i++)g.shoot(1/60,{aim:p})
 assert.equal(r.detonations,1);assert.equal(r.drops[0].units,3)
 assert.equal(r.hp,5);assert.equal(r.armored,0)
})
test('无敌人时可主动引爆，范围内金甲破裂',()=>{
 const g=new Game();g.start()
 const r=g.r,p=r.tanks[0]
 r.enemies=[];g.shoot(1/60,{aim:p})
 assert.equal(r.shots[0].fuse,p)
 g.spawn(0,90);Object.assign(r.enemies[0],{x:p.x+20,y:p.y,hp:100,armor:true})
 for(let i=0;i<36;i++)g.shoot(1/60,{aim:p})
 assert.equal(r.armored,1)
})
for(let id=0;id<3;id++)test('副武器最高改造 '+id,()=>{
 const g=new Game();g.s.crafted.fill(1000);g.s.tool=id;g.s.crafted[id+3]=79
 assert.equal(research(g.s,id),3);g.s.crafted[id+3]=80
 g.start()
 const r=g.r,e=r.enemies[0];r.enemies=[e]
 Object.assign(e,{x:r.x+45,y:r.y,hp:500,armor:id===1,boss:false})
 assert.equal(r.tool.rank,4)
 toolStep(g,e,1)
 if(id===0)assert.equal(e.hp,500-3*(2.5+4))
 if(id===1){
  for(let j=0;j<70;j++)toolStep(g,e,1/60)
  assert.equal(r.armored,1)
 }
 if(id===2)assert(e.x<r.x+40&&e.slow>1)
})
