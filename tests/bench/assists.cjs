// Equal gear. Baseline spends 3 SP, paired builds spend 6 SP for comparison. Two builds per support, six bosses each.
const {Game,fresh}=require('../../game'),builds=require('../../builds')
const base={...fresh(),open:5,stage:5,won:true,lv:[13,9,4,8,7,11,6,8,10,9,3,6],crafted:[601,792,876,1231,1924,1782]}
for(let i=1;i<=5;i++){
 const {tool,mod}=builds.specs[i]
 for(let j=0;j<=5;j++)if(i!==j)for(const v of j?[2,4]:[0]){
  let wins=0,time=0,injuries=0,casts=0
  for(let depth=0;depth<6;depth++){
   let seed=7685+depth
   Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
   const g=new Game({...structuredClone(base),branch:i,mod,tool,depth})
   g.s.talents[i-1]=2
   if(j)g.s.talents[j-1]=v
   g.s.supports[i-1]=j;g.start(true)
   let result
   while(!result){
    const r=g.r,a=r.elapsed*1.62
    result=g.tick(1/60,{x:Math.cos(a),y:Math.sin(a),aim:r.boss,skill:true,alt:true})
   }
   wins+=+result.clear;time+=result.elapsed;injuries+=result.wounds;casts+=result.casts
  }
  console.log(i,j,v,wins,(time/6).toFixed(2),injuries,casts)
 }
}
