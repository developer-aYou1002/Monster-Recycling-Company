// 同系只抽尚未持有的遗物。候选与已选结果分开存，撤回后不能刷新。
const relics=(()=>{
 const families=[
  ['熔火','#ffac61','击杀充能翻倍','每次技能至少超载 3 秒'],
  ['鸣雷','#70e1ff','技能刷新副武器','连锁雷击翻倍并减速'],
  ['森灵','#73f5b1','每 5 秒恢复 2 点','致命伤回半血一次']]
 const names=[null,
  ['炽芯','超载伤害 +30%'],['钨弹','距离 70 内伤害 +25%'],['涡轮','施放技能后快射 2 秒'],
  ['冰棱','减速目标受伤 +30%'],['线圈','主动冷却恢复速度 +35%'],['雷牙','施放技能连锁 5 个目标'],
  ['芽心','每击杀 10 只恢复 2 点'],['磁石','施放技能吸附 3 秒并补 1 发'],['叶盾','上限 +4，开局无敌 2 秒']]
 const family=id=>Math.floor((id-1)/3)
 const counts=ids=>families.map((_,i)=>ids.filter(v=>v&&family(v)===i).length)
 function draw(s){
  if(s.relics[s.trek]||s.offer[0])return
  for(let i=0;i<3;i++){
   const pool=[1,2,3].map(n=>i*3+n).filter(id=>!s.relics.includes(id))
   s.offer[i]=pool[Math.floor(Math.random()*pool.length)]
  }
 }
 function take(s,index){
  if(!Number.isInteger(index)||!s.offer[index]||s.relics[s.trek])return false
  s.relics[s.trek]=s.offer[index];s.offer.fill(0);return true
 }
 function valid(s){
  const ids=s.relics.filter(Boolean)
  return new Set(ids).size===ids.length&&!s.relics.some((id,i)=>id>9||id&&i>s.trek)&&
   (!(ids.length||s.offer.some(Boolean))||s.won||s.loop)&&
   (s.offer.every(id=>!id)||!s.relics[s.trek]&&s.offer.every((id,i)=>family(id)===i&&!ids.includes(id)))
 }
 function deploy(s,r){
  r.charms=r.contract?.trek?s.relics.filter(Boolean):[]
  r.sets=counts(r.charms);r.rapid=0;r.regen=5
  if(r.charms.includes(9)){r.hp+=4;r.hurt=2}
 }
 function cast(g,weapons){
  const r=g.r
  if(r.charms.includes(3))r.rapid=r.elapsed+2
  if(r.charms.includes(8)){r.magnet=Math.max(r.magnet,3);r.free++;r.freeId=r.z}
  if(r.sets[0]===3)r.burst=Math.max(r.burst,3)
  if(r.sets[1]>=2)r.tool.cd=0
  if(r.charms.includes(6))weapons.arc(g,r,5,g.stat(0)*(r.sets[1]===3?14:7),160,null,true,r.sets[1]===3)
 }
 return {families,names,family,counts,draw,take,valid,deploy,cast}
})()
if(typeof module!=='undefined')module.exports=relics
