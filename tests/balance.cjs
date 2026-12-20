const {Game}=require('../game')
let seed=Number(process.env.SEED||42)
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
const g=new Game(),s=g.s
let seconds=0
for(let i=0;i<100&&!s.won;i++){
 g.start()
 let result
 while(!result){
  const r=g.r,a=r.elapsed*1.4
  const target=process.env.HUNT&&r.cargo.length>4&&r.packed.at(-1)===1&&r.alt<=0&&r.enemies.find(e=>e.armor&&Math.hypot(e.x-r.x,e.y-r.y)<100)
  result=g.tick(1/60,{x:Math.cos(a)*86+240-r.x,y:Math.sin(a)*65+144-r.y,aim:target,alt:target||(!process.env.SAVE_ALL&&r.cargo.length>=g.stat(5)-1)})
  g.process(1/60);seconds+=1/60
 }
 g.process(6)
 const cash=s.cash
 for(;;){
  const choices=s.lv.map((n,i)=>[i,g.cost(i)*[.4,.85,.3,1,1.5,1,2,2,.9,3,.55,4][i]]).filter(([i])=>g.cost(i)<=s.cash)
  if(!choices.length)break
  g.buy(choices.sort((a,b)=>a[1]-b[1])[0][0])
 }
 if(i<6||result.clear||i%10===0)console.log(i+1,result.z,result.clear?'✓':'-',result.hp,result.kills,result.cargo.length,cash,s.lv.join(','),Math.round(seconds))
}
if(!s.won)process.exitCode=1
