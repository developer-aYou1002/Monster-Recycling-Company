const {Game,fresh}=require('../../game'),b=require('../../builds')
// 固定第六区回归角色的升级和图纸。每种主炮使用原配及六套混搭。
const src={...fresh(),open:5,stage:5,lv:[13,9,4,8,7,11,6,8,10,9,3,6],crafted:[601,792,876,1231,1924,1782]}
for(let i=1;i<=5;i++){
 for(const pair of [b.specs[i],...b.mixes]){
  let times=[],wounds=0,won=0
  for(const chase of [0,1])for(let z=0;z<6;z++){
   let seed=7685+z
   Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
   const g=new Game(Object.assign(structuredClone(src),{branch:i,mod:pair.mod,tool:pair.tool,won:true,depth:z}))
   g.start(true)
   let result
   while(!result){
    const r=g.r,a=r.elapsed*1.62
    result=g.tick(1/60,{x:chase?r.boss.x-r.x:Math.cos(a),y:chase?r.boss.y-r.y:Math.sin(a),aim:r.boss,skill:true,alt:true})
   }
   times.push(+result.elapsed.toFixed(1));wounds+=result.wounds;won+=+result.clear
  }
  console.log(i,pair.name,won,wounds,(times.reduce((a,b)=>a+b)/12).toFixed(2),times.join('/'))
 }
}
