// The miniature tree and full-screen workbench share the same prerequisites.
const sprite=i=>'<i class="pix" style="background-position:'+i%6*20+'% '+Math.floor(i/6)*100/3+'%"></i>'
const routeFor=id=>growth.routes.findIndex(row=>row.slice(2).includes(id))
const tierLabel=(i,n)=>g.stat(i,n)+['','/秒',' 发',' 点','',' 箱',' 秒',' 倍','%','/秒',' 架','%'][i]
const chipIcons=[[12,2,18,17],[13,2,18,1],[14,6,15,12],[15,10,19,1],[16,10,9,16]]
let boardMode=0,markedUpgrade=0,markedBranch=0,markedSkill=0
function nodeState(active,available,selected){
 return 'node'+(active?' owned':available?' available':' locked')+(selected?' selected':'')
}
function wire(x,y,X,Y,on,color){
 const mid=(y+Y)/2
 return '<path d="M'+x+' '+y+' V'+mid+' H'+X+' V'+Y+'" fill="none" stroke="'+(on?color:'#435371')+'" stroke-width="'+(on?.56:.36)+'" '+(on?'':'stroke-dasharray="1 0.7"')+' vector-effect="none"/>'
}
function wiring(paths){
 return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+paths+'</svg>'
}
function diamond(track,small=false){
 const [label,color,...ids]=growth.routes[track]
 const pos=[[50,17],[25,50],[75,50],[50,83]]
 const connections=[[0,1],[0,2],[1,3],[2,3]].map(([a,b])=>{
  const id=ids[b],req=growth.requirements[id].find(([i])=>i===ids[a])
  return wire(...pos[a],...pos[b],s.lv[ids[a]]>=req[1],color)
 }).join('')
 const tiles=ids.map((id,j)=>{
  const [x,y]=pos[j],l=s.lv[id],ready=!growth.missing(s,id).length
  return '<button data-do="'+(small?'buy':'inspect')+id+'" style="left:'+x+'%;top:'+y+'%" class="'+nodeState(l,ready,!small&&id===markedUpgrade)+'">'+sprite(id)+'<span>'+upgrades[id][0]+'</span><small id="'+(small?'price':'tag')+id+'"></small></button>'
 }).join('')
 return '<div class="network diamond" style="--hue:'+color+'">'+wiring(connections)+tiles+'</div>'
}
function smallPrice(i){
 const n=s.lv[i],cost=g.cost(i)
 const required=growth.missing(s,i)[0]
 return required?upgrades[required[0]][0]+' Lv.'+required[1]:n===upgrades[i][3]?'Lv.'+n+' · 满级':'Lv.'+n+' · '+money(cost)
}
function tuningRow(t){
 const active=s.tuning[t]
 return '<div class="calibration">'+growth.modes[t].map(([name,desc],i)=>{
  const id=growth.routes[t][3+i],on=active===i+1,ready=s.lv[id]>0
  return btn(ready?'tune'+t+(i+1):'inspect'+id,'<b>'+(on?'✓ ':ready?'◇ ':'')+name+'</b><small>'+desc+'</small><small>'+(on?'已启用':ready?'点击启用':upgrades[id][0]+' Lv.1')+'</small>',on?'live':ready?'can':'dormant')
 }).join('')+'</div>'
}
function supportRow(id){
 const focus=s.branch-1,skill=growth.assist(s,id),on=s.supports[focus]===id
 const label=focus===id-1?'◆ 主炮':on?'✓ 支援中':!skill?'未学习':!s.talents[focus]?'主炮未专精':'设为支援'
 const can=focus!==id-1&&s.talents[focus]&&skill
 return btn(can?'pair'+id:'node'+(id-1)+'0','<b>'+label+'</b><small>'+(skill?skill.name+' '+(skill.rank===2?'II':'I'):'—')+'</small>', 'assistRow '+(on?'live':can?'can':'dormant'))
}
function skillColumn(b){
 const id=b+1,w=builds.specs[id],v=s.talents[b],open=s.lv[0]>=w.level
 const wires=[0,1].map(k=>{
  const x=k?75:25,chosen=growth.owns(v,1+k*2)
  const path=wire(50,17,x,50,open&&(!v||chosen),w.color)+wire(x,50,x,83,chosen,w.color)
  return chosen?'<g class="learned">'+path+'</g>':path
 }).join('')
 const cells=growth.paths[b].map(([name],i)=>{
  const n=i+1,owned=growth.owns(v,n)
  return '<button class="'+nodeState(owned,!growth.reason(s,b,n),markedBranch===b&&markedSkill===n)+'" style="left:'+(n>2?75:25)+'%;top:'+(i%2?83:50)+'%" data-do="node'+b+n+'">'+sprite(chipIcons[b][i])+'<span>'+name+'</span><small>'+(owned?'已学习':(i%2?2:1)+' SP')+'</small></button>'
 }).join('')
 return '<div class="track" style="--hue:'+w.color+'"><h3>'+(s.branch===id?'◆ ':'')+w.name+'</h3><div class="network fork">'+wiring(wires)+'<button data-do="node'+b+'0" class="origin '+nodeState(open,true,markedBranch===b&&!markedSkill)+'">'+sprite(12+b)+'<span>'+w.skill+'</span><small>'+(open?s.branch===id?'装备中':'已解锁':'主炮 Lv.'+w.level)+'</small></button>'+cells+'</div>'+supportRow(id)+'</div>'
}
function board(mode=boardMode){
 if(g.r)return
 boardMode=mode
 const scroll=!modal.hidden&&$('#workbench .tracks')?.scrollLeft
 const skills=mode===1
 const tracks=skills?growth.paths.map((_,i)=>skillColumn(i)).join(''):growth.routes.map(([name,color],i)=>'<div class="track" style="--hue:'+color+'"><h3>'+name+'</h3>'+diamond(i)+tuningRow(i)+'</div>').join('')
 const tabs=btn('tree0','强化树　U',skills?'':'active')+btn('tree1','技能树　K',skills?'active':'')
 const ally=growth.assist(s,s.supports[s.branch-1])
 const line=skills?(ally?branches[s.branch]+' ＋ '+ally.name+'　·　'+ally.desc:'两把主炮各学 1 项，点下方「设为支援」随 E 联动'):'分支调校　·　每列底部二选一，免费切换'
 show('研发中心','<div id="workbench" class="'+(skills?'skills':'hardware')+'"><div class="treeTop">'+tabs+'<span class="hintLine">'+line+'</span><em id="treeCash"></em><strong>可用 '+growth.free(s)+' / '+growth.total(s)+' SP</strong>'+btn('back','返回　Esc')+'</div><div class="treeBody"><div class="tracks">'+tracks+'</div><div class="inspector"></div></div></div>','')
 inspect()
 const list=$('#workbench .tracks')
 list.scrollLeft=scroll||0
 const active=list.querySelector('.selected')
 if(active){
  const bounds=active.getBoundingClientRect(),area=list.getBoundingClientRect()
  if(bounds.left<area.left||bounds.right>area.right)list.scrollLeft+=bounds.x+bounds.width/2-area.x-area.width/2
 }
}
function inspect(){
 const el=$('#workbench .inspector')
 if(!el)return
 let icon,name,label,description,action,detail,accent,help
 if(!boardMode){
  const i=markedUpgrade,n=s.lv[i],max=upgrades[i][3],req=growth.requirements[i],missing=growth.missing(s,i)
  icon=i;name=upgrades[i][0];label='强化等级　'+n+' / '+max
  accent=growth.routes[routeFor(i)][1]
  description=upgrades[i][1]
  detail='<div class="compare">'+tierLabel(i,n)+(n<max?'　→　<strong>'+tierLabel(i,n+1)+'</strong>':'　MAX')+'</div><div class="ticks">'+Array.from({length:max},(_,j)=>'<i class="'+(j<n?'lit':'')+'"></i>').join('')+'</div>'
  help=i===0?'每升 2 级获得 1 SP。达到 2 / 3 / 4 / 5 级解锁新武器，按 K 查看。':req.length?req.map(([id,lv])=>btn('inspect'+id,(s.lv[id]>=lv?'✓ ':'◇ ')+upgrades[id][0]+' Lv.'+lv)).join(''):'基础节点 · 无前置'
  const t=routeFor(i),k=growth.routes[t].indexOf(i)-2
  if(k===1||k===2)help+='<p>调校 · '+growth.modes[t][k-1].join('　')+'</p>'
  action=n===max?'<strong>已达最高等级</strong>':missing.length?btn('inspect'+missing[0][0],'查看前置　▸'):btn('investNode','强化　'+money(g.cost(i)),'primary')+'<small id="shortage"></small>'
 }else{
  const b=markedBranch,n=markedSkill,w=builds.specs[b+1],v=s.talents[b]
  icon=n?chipIcons[b][n-1]:12+b;accent=w.color
  name=n?growth.paths[b][n-1][0]:w.skill
  label=w.name+'　/　'+(n?(n<3?'左路':'右路'):'主动技能')
  description=n?growth.paths[b][n-1][1]:w.action
  detail=n?'<p>'+w.skill+'　→　'+growth.paths[b][n<3?0:2][0]+(n%2?'':'　→　'+name)+'</p>':'<p>'+w.passive+'<br>按 E 使用武器技能</p>'
  const reason=growth.reason(s,b,n)
  const preview=n&&!growth.owns(v,n)?n:v
  const ally=growth.assist(s,b+1,preview)
  help=ally?'支援预览 · '+ally.name+'　'+ally.desc+(v?'。重置解除联动。':'。学后可支援其他专精。'):'左右互斥。主炮每 2 级、首通每区、合约每 6 层各得 1 SP。'
  action=(n?(reason?'<strong>'+reason+'</strong>':btn('allocate','学习　'+(n%2?1:2)+' SP','primary')):'')+
   (s.lv[0]<w.level?btn('inspect0','主炮强化至 Lv.'+w.level):s.branch!==b+1?btn('useWeapon','装备'+w.name,n?'':'primary'):'<small>当前武器已装备</small>')+
   (v?btn('retrain','重置本列　返还 '+(v%2?1:3)+' SP'):'')
 }
 el.style.setProperty('--hue',accent)
 el.innerHTML='<div class="blueprint">'+(boardMode?'<canvas id="demonstration" width="180" height="88"></canvas>':sprite(icon))+'</div><small>'+label+'</small><h2>'+name+'</h2><p>'+description+'</p>'+detail+'<div class="requirements">'+help+'</div><div class="commands">'+action+'</div>'
 if(boardMode)vistas.preview(s.calm?.6:clock)
 treeStatus()
}
function treeStatus(){
 if(modal.hidden||!$('#treeCash'))return
 $('#treeCash').textContent=money(s.cash)
 if(boardMode)return
 upgrades.forEach((u,i)=>{
  const tag=$('#tag'+i)
  tag.textContent=smallPrice(i);tag.classList.toggle('funded',g.cost(i)<=s.cash)
 })
 if($('#shortage')){
  const gap=g.cost(markedUpgrade)-s.cash
  $('#shortage').textContent=gap>0?'还差 '+money(gap):'回车强化'
  $('[data-do="investNode"]').disabled=gap>0
 }
}
function treeAct(a){
 if(g.r)return false
 if(a==='tree0'||a==='tree1'){
  if(a==='tree1'&&s.branch&&modal.hidden){markedBranch=s.branch-1;markedSkill=0}
  board(+a.at(-1))
 }else if(a.startsWith('tune')){
  const t=+a[4],k=+a[5]
  if(growth.tune(g,t,k)){
   markedUpgrade=growth.routes[t][2+k];save();cards();board(0);tone(440,880,.18)
  }
 }else if(a.startsWith('pair')){
  const id=+a[4],b=s.branch-1
  if(growth.pair(g,b,s.supports[b]===id?0:id)){
   markedBranch=id-1;markedSkill=s.talents[id-1]
   save();cards();board(1);tone(370,1110,.26)
  }
 }else if(a.startsWith('inspect')){
  markedUpgrade=+a.slice(7);board(0)
 }else if(a.startsWith('node')){
  markedBranch=+a[4];markedSkill=+a[5];board(1)
 }else if(a==='allocate'||a==='retrain'){
  if(growth.learn(g,markedBranch,a==='retrain'?0:markedSkill)){
   if(a==='retrain')markedSkill=0
   save();cards();board(1)
   if(!s.calm)$('#workbench .selected').classList.add('powerUp')
   tone(510,1080,.24)
  }
 }else if(a==='useWeapon'){
  if(s.lv[0]>=growth.level[markedBranch]){s.branch=markedBranch+1;save();cards();board(1)}
 }else if(a==='investNode'){
  act('buy'+markedUpgrade)
 }else return false
 return true
}

// Traverse the actual on-screen geometry, including both sides of each fork.
function treeArrow(code){
 const current=$('#workbench .selected')
 if(!current)return
 const mid=el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}
 const [x,y]=mid(current),vertical=code==='ArrowDown'||code==='ArrowUp'
 const sign=code==='ArrowDown'||code==='ArrowRight'?1:-1
 let nearestNode,best=Infinity
 for(const el of document.querySelectorAll('#workbench .node')){
  const [X,Y]=mid(el)
  const forward=sign*(vertical?Y-y:X-x),cross=Math.abs(vertical?X-x:Y-y)
  if(forward<2)continue
  const d=forward+cross*2.7
  if(d<best){best=d;nearestNode=el}
 }
 if(nearestNode)nearestNode.click()
}
