// Each route is a diamond. Paid upgrades from older saves stay usable.
const growth=(()=>{
 const routes=[
  ['火力武装','#ffa550',0,1,2,10],
  ['外勤装备','#5cebc1',3,4,5,6],
  ['车间技术','#86baff',8,9,11,7]
 ]
 const requirements=[[],[[0,1]],[[0,2]],[],[[3,1]],[[3,1]],[[4,1],[5,1]],[[9,1],[11,1]],[],[[8,1]],[[1,2],[2,1]],[[8,1]]]
 const missing=(s,id)=>s.lv[id]?[]:requirements[id].filter(([p,n])=>s.lv[p]<n)
 const paths=[
  [['爆燃','突进爆炸半径从 44 增至 58。'],['余震','落地 0.42 秒后再引爆一次，造成 5 倍基础伤害并破甲。'],['滑步','突进冷却缩短 25%。'],['急救','突进命中至少一个目标，回复 2 点耐久。']],
  [['宽轨','贯穿光束半宽增加 5。'],['穿心','每穿过一个目标，后排增伤从 35% 提至 60%。'],['速充','蓄力速度提高 40%。'],['反馈','满蓄力命中后，补充 2 发本区回收弹。']],
  [['寒潮','冰场半径增加 14。'],['永冻','延长冰场 1 秒，并在结束时额外碎冰一次。'],['碎晶','碎冰脉冲间隔从 0.45 秒降至 0.32 秒。'],['霜爆','每次布置冰场时立刻触发一轮范围破甲冲击。']],
  [['齿轮','环刃增加两片。'],['绞杀','环刃对同一目标的命中间隔从 0.16 秒降至 0.11 秒。'],['偏转','刀片拦截半径从 11 增至 16。'],['熔铸','本班每拦截 3 发敌弹，回收 1 发本区弹。']],
  [['扩容','电塔连锁次数增加两次。'],['共振','每次架塔额外在脚下生成一座短效电塔，持续 2 秒。'],['稳压','电塔近身加速半径从 58 增至 82。'],['蓄电','站在加速圈内，电塔每次放电缩短 0.14 秒技能冷却。']]
 ]
 const level=[2,2,3,4,5]
 function total(s){
  return Math.floor(s.lv[0]/2)+(s.loop||s.won?6:s.open)+Math.floor(s.depth/6)
 }
 function spent(s){return s.talents.reduce((n,v)=>n+[0,1,3,1,3][v],0)}
 const free=s=>total(s)-spent(s)
 const owns=(v,n)=>v===n||(v===2&&n===1)||(v===4&&n===3)
 function reason(s,b,n){
  const v=s.talents[b]
  if(s.lv[0]<level[b])return '脉冲枪达到 Lv.'+level[b]
  if(owns(v,n))return '已学习'
  if(v&&Math.ceil(v/2)!==Math.ceil(n/2))return '需先重置本列'
  if(n%2===0&&v!==n-1)return '先学习「'+paths[b][n-2][0]+'」'
  if(free(s)<(n%2?1:2))return '技能点不足'
  return ''
 }
 function learn(g,b,n){
  if(g.r||!Number.isInteger(b)||b<0||b>=5||!Number.isInteger(n)||n<0||n>4)return false
  if(n&&reason(g.s,b,n))return false
  if(!n&&!g.s.talents[b])return false
  g.s.talents[b]=n
  return true
 }
 function valid(s){
  return !s.talents.some((v,i)=>v>4||v&&s.lv[0]<level[i])&&free(s)>=0
 }
 return {routes,requirements,missing,paths,level,total,free,owns,reason,learn,valid}
})()
if(typeof module!=='undefined')module.exports=growth
