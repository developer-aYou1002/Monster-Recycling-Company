const test=require('node:test'),assert=require('node:assert/strict')
const {Game,fresh}=require('../game')
const tree=require('../progression'),validate=require('../storage')
const load=s=>validate(JSON.stringify(s))
test('三条设备路线各需两个前置，旧档保留跳级购买',()=>{
 for(const [,,root,a,b,last] of tree.routes){
  const g=new Game();g.s.cash=50000
  const s=g.s
  assert(!g.buy(a)&&!g.buy(b)&&!g.buy(last))
  assert.equal(s.cash,50000)
  for(const [i,n] of tree.requirements[last]){
   while(tree.missing(s,i).length)assert(g.buy(root))
   assert(!g.buy(last))
   for(let j=0;j<n;j++)assert(g.buy(i))
  }
  assert(g.buy(last))
  const old=fresh();delete old.talents;old.lv[last]=1
  g.s=load(old);g.s.cash=50000
  assert.deepEqual(g.s.talents,[0,0,0,0,0])
  assert(g.buy(last))
 }
})
test('禁止越权学习和超支，进入新周目保留首通点数',()=>{
 const g=new Game(),s=g.s
 s.lv[0]=2
 assert(!tree.learn(g,2,1))
 assert(tree.learn(g,0,1))
 assert(!tree.learn(g,1,1))
 assert.throws(()=>load({...s,talents:[2,0,0,0,0]}),/技能树/)
 assert.throws(()=>load({...s,talents:[0,0,0,0,1]}),/技能树/)
 Object.assign(s,{open:5,won:true,depth:6})
 assert.equal(tree.free(s),7)
 Object.assign(s,{open:0,won:false,loop:1})
 assert.equal(tree.free(load(s)),7)
})
for(let b=0;b<5;b++)for(const n of [2,4]){
 test(tree.paths[b][n-1][0]+' · 前置、互斥、实战效果与重配',()=>{
  const g=new Game(),s=g.s
  s.lv[0]=9;s.branch=b+1
  assert(!tree.learn(g,b,n))
  assert(tree.learn(g,b,n-1))
  assert(!tree.learn(g,b,n===2?3:1))
  assert(tree.learn(g,b,n))
  assert.equal(tree.free(load(s)),1)
  g.start()
  assert(!tree.learn(g,b,0))
  const r=g.r
  r.hp=1
  const e=r.enemies[0]
  r.enemies=[Object.assign(e,{hp:1e8,x:302,y:149,guard:0})]
  const input={skill:true,x:1,aim:{x:302,y:149}}
  if(b<2)require('../combat').skill(g,input,.9)
  else{
   const builds=require('../builds')
   builds.cast(g,input);builds.step(g,.01)
  }
  const p=r.kit.nodes[0]
  if(b===0)assert(n===2?r.aftershock&&r.trail.radius===58:r.hp===3&&r.skillCD<2.5)
  if(b===1)assert(n===2?r.trail.width===14:r.free===2)
  if(b===2)assert(n===2?p.radius===63&&p.left>3:p.pulse<.32&&e.hp<1e8)
  if(b===3)assert.equal(p.orbit.length,n===2?7:5)
  if(b===4)assert(n===2?r.kit.nodes.length===2:r.skillCD<5)
  g.finish()
  assert(tree.learn(g,b,0))
  assert.equal(tree.free(s),4)
  assert(!tree.learn(g,b,0))
 })
}
