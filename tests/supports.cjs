const test=require('node:test'),assert=require('node:assert/strict')
const {Game,fresh}=require('../game'),tree=require('../progression'),load=require('../storage')
const restore=s=>load(JSON.stringify(s))
function setup(){
 const g=new Game()
 g.s.lv[0]=12;g.s.branch=1
 return g
}
test('旧存档默认没有支援与调校，拒绝伪造配装',()=>{
 const legacy=fresh()
 for(const k of ['supports','tuning','slot0','slot1','slot2'])delete legacy[k]
 const s=restore(legacy)
 assert.deepEqual(s.supports,[0,0,0,0,0])
 assert.deepEqual(s.tuning,[0,0,0])
 for(const [i,x] of [[1,1],[2,3],[3,1],[4,2],[9,1],[14,1]]){
  const forged=structuredClone(s)
  forged.slot0[0]=1;forged.slot0[i]=x
  assert.throws(()=>restore(forged),/配装/)
 }
})
test('支援双向绑定独立，重置清理关联，方案不会退回资金或回滚库存',()=>{
 const g=setup(),s=g.s
 assert(!tree.pair(g,0,2))
 assert(tree.learn(g,0,1)&&tree.learn(g,1,3))
 assert(!tree.pair(g,0,1))
 assert(tree.pair(g,0,2)&&tree.pair(g,1,1))
 assert(tree.preset(g,2,true))
 assert(tree.learn(g,1,0))
 assert.deepEqual(s.supports,[0,0,0,0,0])
 s.cash=51;s.stock[0]=15;s.lv[0]++
 assert(tree.preset(g,2));assert.equal(s.cash,51);assert.equal(s.stock[0],15)
 assert.equal(s.lv[0],13);assert.equal(tree.free(s),4)
 assert.deepEqual(restore(s).supports,[2,1,0,0,0])
 g.start()
 assert(!tree.pair(g,0,0)&&!tree.preset(g,2)&&!tree.preset(g,0,true))
})
test('调校按分支解锁，车间二选一，拾取修复与额外弹药生效',()=>{
 const g=setup(),s=g.s
 for(let i=0;i<3;i++){
  for(let k=1;k<=2;k++){
   assert(!tree.tune(g,i,k))
   s.lv[tree.routes[i][2+k]]=1
   assert(tree.tune(g,i,k))
   if(i===0&&k===1)assert.equal(g.stat(1),5.98)
   if(i===2&&k===1)assert.equal(g.stat(9),4)
   assert.equal(s.tuning[i],k)
  }
 }
 assert.equal(g.stat(9),3)
 g.start()
 const r=g.r
 assert.equal(r.free,3)
 r.hp=1;r.drops=Array.from({length:16},()=>({x:r.x,y:r.y,id:0}))
 g.collect(.016);assert.equal(r.hp,2)
 r.enemies=[];g.shoot(.016,{skill:true})
 assert.equal(r.skillCD,3.2*.85)
 assert(!tree.tune(g,1,1))
})
for(let id=1;id<=5;id++)for(const v of [2,4]){
 const g=setup(),s=g.s
 const main=id===1?2:1
 s.branch=main;s.talents[main-1]=1;s.talents[id-1]=v
 const effect=tree.assist(s,id)
 test(effect.name+' · 每次主动只触发一次，不递归',()=>{
  assert(tree.pair(g,main-1,id));g.start()
  const r=g.r
  r.hp=1;r.casts=1;r.gun=100
  const e=Object.assign(r.enemies[0],{hp:1e7,x:main===2?290:394,y:149,armor:true})
  r.enemies=[e];g.shoot(.016,{skill:true,aim:e})
  if(main===2)g.shoot(.016,{aim:e})
  assert.equal(r.casts,2);assert(r.echo)
  if(id===1)assert(v===2?!e.armor:r.hp===3)
  if(id===2)assert(v===2?r.shots.some(b=>b.evolved===2):r.free===2)
  if(id===3)assert(v===2?e.slow>0:!e.armor)
  if(id===4&&v===2){
   assert.equal(r.kit.blades.length,2)
   const x=r.kit.blades[0].x;g.shoot(.016,{})
   assert.notEqual(r.kit.blades[0].x,x)
   for(let i=0;i<100;i++)g.shoot(.016,{})
   assert.equal(r.kit.blades.length,0)
  }
  if(id===4&&v===4){
   r.hazards.push({x:r.x+25,y:r.y,a:0,v:0,life:3})
   g.enemies(.01);assert.equal(r.kit.blocked,1)
  }
  if(id===5)assert(v===2?r.kit.sparks.length>0:r.rapid>1)
  g.shoot(.01,{skill:true});assert.equal(r.casts,2)
 })
}
