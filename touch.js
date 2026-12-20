// 每个触点独立持有一种操作，避免放开技能时同时松开摇杆或准星。
const pad=(()=>{
 const enabled=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches
 const held=new Map()
 let x=0,y=0,queued=false
 function render(){
  if(!enabled)return
  const r=g.r
  const event=r.event?systems.events[r.event]:null
  const title=event?event[0]:r.contract?.trek?'轮换远征 · '+systems.names[r.contract.leg]:zones[r.z][0]
  const note=event?event[1]:r.kit.mix>=0?builds.mixes[r.kit.mix].desc:'左摇杆移动 · 轻触战场瞄准 · 按住回收弹连发'
  hud.insertAdjacentHTML('beforeend','<div id="callout"><small>SECTOR 0'+(r.z+1)+'　/　'+branches[s.branch]+(r.kit.mix>=0?'　◆ '+builds.mixes[r.kit.mix].name:'')+'</small><b>'+title+'</b><span>'+note+'</span></div>')
  hud.insertAdjacentHTML('beforeend','<div id="controls"><div data-pad="move" id="stick"><i></i></div><div data-pad="swap">换弹</div><div data-pad="skill"></div><div data-pad="alt">回收弹</div></div>')
 }
 function reset(){
  x=y=0;queued=false;held.clear()
  if(!enabled)return
  const knob=$('#stick i')
  if(knob)knob.style.transform=''
  hud.querySelectorAll('.pressed').forEach(n=>n.classList.remove('pressed'))
 }
 function move(e){
  const id=held.get(e.pointerId)
  if(id==='aim')aim=pointer(e)
  if(id!=='move')return
  const knob=$('#stick i'),b=knob.parentElement.getBoundingClientRect()
  const dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2
  const d=Math.hypot(dx,dy),scale=Math.min(1,b.width*.34/(d||1))
  x=d>6?dx/d:0;y=d>6?dy/d:0
  knob.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)'
 }
 function down(e){
  if(e.target.closest('button')||!g.r||!modal.hidden)return
  const node=e.target.closest('[data-pad]'),id=node?.dataset.pad||'aim'
  if([...held.values()].includes(id))return
  held.set(e.pointerId,id);hud.setPointerCapture(e.pointerId)
  node?.classList.add('pressed')
  if(id==='skill')queuedSkill=true
  if(id==='alt')queued=true
  if(id==='swap')cycleAmmo()
  move(e)
 }
 function up(e){
  const id=held.get(e.pointerId)
  if(!id)return
  held.delete(e.pointerId)
  hud.querySelector('[data-pad="'+id+'"]')?.classList.remove('pressed')
  if(id==='aim')aim=null
  if(id==='move'){x=y=0;$('#stick i').style.transform=''}
 }
 function read(){
  const ids=[...held.values()],alt=queued||ids.includes('alt')
  queued=false
  return {x,y,alt,skill:ids.includes('skill')}
 }
 function update(r){
  if(!enabled)return
  const skill=$('[data-pad="skill"]')
  skill.textContent=!r.evo?'Lv.2':r.skillCD>0?r.skillCD.toFixed(1):r.charge?Math.round(r.charge/.86*100)+'%':s.branch===2?'蓄力':'技能'
  skill.classList.toggle('ready',!!r.evo&&r.skillCD<=0)
  $('[data-pad="alt"]').textContent=r.event===5?'封锁':r.free?'免费 '+r.free:'回收弹'
 }
 return {enabled,render,reset,move,down,up,read,update}
})()
