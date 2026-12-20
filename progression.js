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
 // Each paid side node unlocks its own free calibration. Only one per track runs.
 const modes=[
  [['连发','普攻射速 +15%'],['快充','主动冷却 −15%']],
  [['脉冲','8 击倒吸附 1 秒'],['回春','捡 16 箱回血 1']],
  [['加班','加工速度 +30%'],['备弹','开局送 3 发弹']]
 ]
 const assists=[
  [['震爆','近身范围破甲'],['救援','每 2 次修复耐久']],
  [['追射','沿瞄准线补射贯穿弹'],['供弹','补充本区回收弹']],
  [['寒雾','目标周围减速冻伤'],['裂冰','目标周围冲击破甲']],
  [['飞轮','射出回旋刃'],['护刃','消除近身敌弹']],
  [['跳电','连锁打击附近目标'],['过驱','短时提升普攻射速']]
 ]
 function assist(s,id,v=s.talents[id-1]){
  if(!v)return null
  const [name,desc]=assists[id-1][v>2?1:0]
  const rank=v%2?1:2
  const value=[null,[['46','62'],['1','2']],[['3 倍','5 倍'],['1 发','2 发']],[['42','58'],['3 倍','5 倍']],[['1 片','2 片'],['0.6 秒','1 秒']],[['3 次','5 次'],['0.8 秒','1.2 秒']]][id][v>2?1:0][rank-1]
  return {id,name,rank,right:v>2,desc:desc+' · '+value}
 }
 function pair(g,b,id){
  const s=g.s
  if(g.r||!Number.isInteger(b)||!Number.isInteger(id)||!s.talents[b]||id===b+1||id&&!s.talents[id-1])return false
  s.supports[b]=id
  return true
 }
 function tune(g,t,k){
  if(g.r||!Number.isInteger(t)||!routes[t]||![1,2].includes(k)||!g.s.lv[routes[t][2+k]])return false
  g.s.tuning[t]=g.s.tuning[t]===k?0:k
  return true
 }
 // Snapshot only reversible build choices. All levels and resources stay live.
 function unpack(slot){
  const [,branch,tool,core]=slot
  return {branch,tool,mod:core-1,talents:slot.slice(4,9),supports:slot.slice(9,14),tuning:slot.slice(14)}
 }
 function slotValid(s,slot){
  if(!slot[0])return slot.every(x=>!x)
  const p=unpack(slot)
  if(slot[0]!==1||p.branch>5||p.branch&&s.lv[0]<level[p.branch-1]||p.tool>2||p.mod>=6)return false
  if(!s.loop&&!s.won&&p.mod>=s.open)return false
  return valid({...s,...p})
 }
 function preset(g,i,write=false){
  if(g.r||![0,1,2].includes(i))return false
  const s=g.s,key='slot'+i
  if(write)s[key]=[1,s.branch,s.tool,s.mod+1,...s.talents,...s.supports,...s.tuning]
  else{
   if(!s[key][0]||!slotValid(s,s[key]))return false
   Object.assign(s,unpack(s[key]))
  }
  return true
 }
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
  if(!n)g.s.supports=g.s.supports.map((id,i)=>i===b||id===b+1?0:id)
  g.s.talents[b]=n
  return true
 }
 function valid(s){
  if(s.supports.some((id,i)=>id&&(!s.talents[i]||id===i+1||!s.talents[id-1])))return false
  if(s.tuning.some((v,i)=>v&&(v>2||!s.lv[routes[i][2+v]])))return false
  return !s.talents.some((v,i)=>v>4||v&&s.lv[0]<level[i])&&free(s)>=0
 }
 return {spent,unpack,slotValid,preset,modes,tune,assist,pair,routes,requirements,missing,paths,level,total,free,owns,reason,learn,valid}
})()
if(typeof module!=='undefined')module.exports=growth
