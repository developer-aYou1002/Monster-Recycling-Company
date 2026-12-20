const test=require('node:test')
const assert=require('node:assert/strict')
const {Game}=require('../game')
const {step,kick}=require('../motion')
const body=(x,id=0)=>({x,y:128,id,size:7})
function scene(...enemies){return {enemies,debris:[]}}

test('同一冲量下轻怪飞得更远，离地后能回落',()=>{
 const a=body(100,1),b=body(230,2),r=scene(a,b)
 for(const e of r.enemies)kick(e,0,136)
 for(let i=0;i<6;i++)step(r,1/60)
 assert.ok(a.height>5&&a.x-100>2*(b.x-230))
 for(let i=0;i<60;i++)step(r,1/60)
 assert.equal(a.height,0)
})
test('怪物相撞传递动量，精确重叠时能稳定分开',()=>{
 const a=body(100),b=body(100),r=scene(a,b)
 step(r,1/60)
 assert.equal(b.x-a.x,14)
 kick(a,0,180)
 let hits=0
 step(r,1/120,()=>hits++)
 assert.ok(b.vx>a.vx&&a.vx>0)
 assert.ok(Math.abs(a.vx+b.vx-180*Math.exp(-7/120))<1e-6)
 assert.equal(hits,1)
})
test('撞角双轴反弹，低帧率下没有穿墙或穿过相邻目标',()=>{
 const a=body(472),r=scene(a)
 a.y=235;kick(a,Math.PI/4,600);step(r,.1)
 assert.ok(a.x<473&&a.y<236&&a.vx<0&&a.vy<0)
 const b=body(100),c=body(117)
 kick(b,0,250);step(scene(b,c),.1)
 assert.ok(c.x>b.x+13&&c.vx>0)
})
test('击倒的怪物能撞动邻居，不会重复掉落或伤害玩家',()=>{
 const g=new Game();g.start()
 const r=g.r,[a,b]=r.enemies
 r.enemies=[a,b]
 Object.assign(a,body(100),{speed:0})
 Object.assign(b,body(116),{speed:0})
 g.damage(a,100,0);g.damage(a,100,0)
 assert.equal(r.debris.length,1)
 g.enemies(1/60)
 assert.ok(b.vx>0)
 const hp=r.hp
 r.enemies=[];r.x=100;r.y=128
 for(let i=0;i<24;i++)g.enemies(1/60)
 assert.equal(r.hp,hp);assert.equal(r.debris.length,0)
 assert.equal(r.kills,1);assert.equal(r.drops.length,1)
})
test('订单跨品种、批量加工和停机时，出货记录与累计销售相符',()=>{
 const sales=[]
 const g=new Game(undefined,(type,e)=>{if(type==='sale')sales.push(e)})
 g.s.stock=[1,2,0,0,0,4]
 g.process(.1);assert.equal(sales.length,0)
 g.process(5);g.process(20)
 assert.deepEqual(sales.map(e=>[e.id,e.units]),[[0,1],[1,2],[5,4]])
 assert.equal(sales.reduce((n,e)=>n+e.revenue,0),g.s.sales)
 assert.deepEqual(g.s.crafted,[1,2,0,0,0,4])
 assert.equal(g.line,0)
})
test('黑洞牵引远处目标超过十像素并保留实体间距，范围外不受力',()=>{
 const g=new Game();g.start()
 const r=g.r,[a,b,c]=r.enemies
 r.enemies=[a,b,c]
 for(const [i,e] of r.enemies.entries())Object.assign(e,body(100+50*i),{hp:100,speed:0})
 g.impact({x:100,y:128,a:0,n:1,kind:5,hits:new Set()},a)
 for(let i=0;i<20;i++)g.enemies(1/60)
 assert.ok(b.x<120&&b.x-a.x>=13.999)
 assert.equal(c.x,200)
})
