const test=require('node:test'),assert=require('node:assert/strict')
const {Game}=require('../game')
const {capacity,stationStep}=require('../dispatch')
function visit(g,i,at){
 const r=g.r
 r.elapsed=at;stationStep(g,.01)
 const {x,y}=r.pads[i]
 Object.assign(r,{x,y})
 for(let n=0;n<24;n++)stationStep(g,1/60)
 assert.equal(r.pads.length,0)
}
test('未停稳、离开、超时均不结算；首领不撤销已开放的站',()=>{
 const g=new Game()
 g.start();const r=g.r
 r.elapsed=7;stationStep(g,.1)
 r.x=63;r.y=87;r.boss={}
 stationStep(g,.2);r.x=95;stationStep(g,.01)
 r.x=63;stationStep(g,.25);assert.equal(r.stops.length,0)
 stationStep(g,.14);assert.deepEqual(r.stops,[0])
 r.boss=null;r.elapsed=24;stationStep(g,.1)
 r.elapsed=36;stationStep(g,.1)
 assert.equal(r.pads.length,0);assert.deepEqual(r.stops,[0])
})
test('绿色双站转运压缩材料，只入账一次，换班重置',()=>{
 const g=new Game();g.start()
 const r=g.r
 r.cargo=[0,1];r.packed=[3,1];r.local=3;r.hp=1
 visit(g,0,7);assert.equal(r.hp,3);assert.equal(r.cargo.length,0)
 assert.equal(g.process(5),0)
 r.cargo.push(0);r.packed.push(1);r.local++
 visit(g,0,24)
 assert.equal(capacity(g),32)
 const result=g.finish()
 assert.deepEqual([result.units,result.boxes,result.pay,g.s.delivered[0]],[5,3,6,4])
 assert.deepEqual(g.s.stock,[4,1,0,0,0,0])
 g.start();assert.equal(capacity(g),16);assert.equal(g.r.route,-1)
})
test('武装站免费弹用尽才消耗原货，双站追加弹道',()=>{
 const g=new Game();g.start();const r=g.r
 r.cargo=[0];r.packed=[3];r.local=3
 visit(g,1,7);visit(g,1,24)
 for(let n=0;n<16;n++){r.alt=0;g.special()}
 assert.deepEqual([r.shots.length,r.local,r.spent],[32,3,0])
 r.alt=0;g.special();assert.equal(r.local,0);assert.equal(r.spent,1)
})
for(const pair of [[0,1],[1,0]])test('混合路线近身破甲 '+pair.join('→'),()=>{
 const g=new Game();g.start();const r=g.r
 visit(g,pair[0],7);visit(g,pair[1],24)
 const e=r.enemies[0]
 Object.assign(e,{x:r.x,y:r.y,armor:true,hp:100})
 g.special();assert.equal(e.armor,false);assert.equal(r.armored,1)
})
test('双武装直送压缩箱，不生成重复掉落，订单及加工按三份计',()=>{
 const g=new Game();g.start();const r=g.r
 visit(g,1,7);visit(g,1,24)
 for(let i=0;i<5;i++)g.damage(r.enemies[i],500,0)
 r.enemies[5].armor=true;g.damage(r.enemies[5],500,0,true)
 assert.deepEqual([r.drops.length,r.shipped,r.local],[5,1,3])
 assert.equal(g.finish().units,3);assert.equal(g.s.stock[0],3)
})
