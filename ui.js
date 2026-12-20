const $=s=>document.querySelector(s),modal=$('#modal'),hud=$('#hud'),key='mrc.save.1'
const num=n=>n.toLocaleString('en-US'), money=n=>'◈ '+num(n)
let failed=false,protectedSave=false
function read(){
 try{
  const s=window.desktopGame?desktopGame.read():localStorage.getItem(key)
  if(s===false)throw Error()
  if(!s)return fresh()
  return validated(s)
 }catch{failed=true;protectedSave=true;return fresh()}
}
const g=new Game(read(),eventFx),s=g.s
function save(){
 if(protectedSave)return
 try{
  if(window.desktopGame){if(!desktopGame.write(JSON.stringify(s)))throw Error()}
  else localStorage.setItem(key,JSON.stringify(s))
 }
 catch{if(!failed)toast('自动存档失败，本次进度仅在当前页面保留');failed=true}
}
let lastBounce=0,noticeTime=0,audio,beat=0
function toast(text,seconds=1.6){
 $('#notice').hidden=false;$('#notice').textContent=text;noticeTime=seconds
}
function tone(freq,end,dur=.08,vol=.035,wave='square'){
 if(!audio||s.muted)return
 const t=audio.currentTime,o=audio.createOscillator(),v=audio.createGain()
 o.type=wave;o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(end,t+dur)
 v.gain.value=vol;v.gain.exponentialRampToValueAtTime(.0001,t+dur)
 o.connect(v).connect(mixer());o.start();o.stop(t+dur)
}
function eventFx(type,e,d){
 if(type==='sale'||type==='pack'){ship({...e,pack:type==='pack'});return}
 if(type==='repair'||type==='beacon'){
  toast(type==='repair'?'修复胶囊生效 · 耐久恢复':'货箱已送达 '+g.r.beacons+'/3',1)
  tone(420,1400,.23);return
 }
 if(type==='support'){combatSound('support');return}
 if(type==='deploy'){combatSound(['','','','rail','scatter','arc'][d]);return}
 if(type==='invest'){
  cards()
  return
 }
 if(type==='tell'){tone(180,460,.22,.05,'triangle');return}
 if(type==='dash'||type==='beam'||type==='slam'){
  combatSound(type==='beam'?'rail':'scatter')
  if(!s.calm)sceneFx.kick=Math.max(sceneFx.kick,2)
  if(type==='dash'&&d>=3)toast('突进命中 '+d+' 只 · 冷却减半',.95)
  if(type==='beam'&&d>=2)toast('贯穿 '+d+' 只 · 后排增伤',.95)
  return
 }
 if(type==='safe'||type==='shatter'){toast(type==='safe'?'安全环内 · 超载':'堡垒装甲破碎',1);combatSound('break');return}
 if(type==='counter'){
  animateEvent('break',e);combatSound('break');tone(455,1540,.32,.08,'triangle')
  toast('截击成功 · 取消弹幕，进入超载',1.2);return
 }
 if(type==='relay'){toast('自动转运 '+d+' 箱 · 货舱已腾空一半');tone(490,1150,.24);return}
 if(type==='rail'||type==='scatter'||type==='volley'){
  combatSound(type)
  if(!s.calm&&type!=='volley')sceneFx.kick=Math.max(sceneFx.kick,type==='rail'?1.2:1.6)
  return
 }
 if(type==='crash'){
  animateEvent('hit',e)
  if(clock-lastBounce>.09){lastBounce=clock;tone(164,53,.08,.034,'triangle')}
  return
 }
 animateEvent(type,e);effect(type,e,d);combatSound(type)
 if(type==='bounce'&&clock-lastBounce>.09){lastBounce=clock;tone(510,950,.1,.025,'triangle')}
 if(type==='call')toast('进入光圈停留片刻 · 绿站卸货修复，金站弹药超载',2.6)
 if(type==='ship'||type==='supply'){
  const r=g.r
  tone(400,1400,.43)
  toast(r.route<0?(type==='ship'?'转运完成 · 修复耐久，磁吸 5 秒':'超载启动 · 赠送 8 发本区弹药'):routes[r.route].join(' · '),2.6)
 }
 if(type==='pick'&&!g.r.contract&&e.id===g.r.z&&g.r.local+s.delivered[e.id]>=orders[e.id]&&g.r.local+s.delivered[e.id]-(e.units||1)<orders[e.id])toast('本区材料已够，留在货舱可完成订单',1.25)
 if(type==='hurt')tone(110,22,.25,.07)
 if(type==='burst'){tone(330,1320,.45);toast('超载！双倍射速 · 额外双弹道',1)}
 if(type==='rage'){tone(95,540,.44);toast('首领暴走！护盾持续 1 秒，注意交叉弹幕',1.25)}
 if(type==='boss'){tone(220,55,.66);noticeTime=0;$('#notice').hidden=true}
}
function music(){
 if(s.muted||!audio||clock<beat)return
 const n=Math.floor(clock*4)%16
 const f=[110,0,165,220,0,165,247,0,98,0,147,220,196,147,0,123][n]
 if(f)tone(f,f,.22,.023,'triangle')
 if(n%4===0)tone(98,36,.16,.05,'sine')
 beat=(Math.floor(clock*4)+1)/4
}
let tab=0,clock=0,autosave=0,stamp=0,belt=0,beltOut=0,frame=0
const branches=builds.specs.map(w=>w.name)
function btn(action,label,cls=''){return '<button class="'+cls+'" data-do="'+action+'">'+label+'</button>'}
function cards(){
 $('.trees').innerHTML=btn('tree0',sprite(8)+'<div>强化树<small>升级设备　U</small></div>')+btn('tree1',sprite(20)+'<div>技能树<small>'+growth.free(s)+' SP 可用　K</small></div>')
 $('nav').innerHTML=growth.routes.map(([n],i)=>btn('tab'+i,n,i===tab?'active':'')).join('')
 $('#cards').innerHTML=diamond(tab,true)
 const ally=growth.assist(s,s.supports[s.branch-1])
 const label=s.branch?(s.mastery[s.branch-1]?'★ ':'')+branches[s.branch]+(ally?' + '+ally.name:' '+g.evolution()+' 阶'):'主炮进化'
 $('#detail').innerHTML='<div class="choices">'+btn('evolve',label,'evolve')+btn('plant','扩建 '+s.plant+'/3')+btn('mods',s.mod<0?'核心改装':mods[s.mod][0])+'</div>'
 economy()
}
function economy(){
 $('#office').textContent=g.labOpen()?'总部 · '+s.patents.reduce((a,b)=>a+b):'总部'
 $('#wallet').textContent=money(s.cash)
 const stock=s.stock.reduce((a,b)=>a+b,0)
 const eta=stock?'清空约 '+Math.ceil(stock/(g.stat(9)+g.auxRate()))+' 秒':'精炼售价 '+g.stat(8)+'%'
 const factory=$('#factory')
 if(!factory.children.length)factory.innerHTML='<div class="line"><span><strong>●</strong>　回收车间</span><span id="stock"></span><span id="rate" class="gold"></span><button id="tools" data-do="designs"></button>'+btn('bay0','全景')+btn('line','明细')+'</div><small></small>'
 $('#stock').textContent='待加工　'+num(stock)+' 件'
 $('#rate').textContent=(g.stat(9)+g.auxRate())+' 件 / 秒'
 $('#tools').textContent='⚙ '+toolLabel()
 $('#factory small').textContent='累计销售 '+money(s.sales)+'　·　'+eta+'　·　出勤 '+s.runs+' 次'
 treeStatus()
 for(const i of growth.routes[tab].slice(2)){
  const p=$('#price'+i),cost=g.cost(i)
  p.textContent=smallPrice(i)
  p.classList.toggle('funded',s.cash>=cost)
 }
}
function base(){
 $('#title').hidden=true
 modal.hidden=true;hud.hidden=true;$('#base').hidden=false
 const z=s.stage,q=zones[z],remaining=q[3]-s.progress[z]
 $('#mission').innerHTML='<small>SECTOR　0'+(z+1)+'　/　06　·　第 '+(s.loop+1)+' 周目</small><h1>'+q[0]+'</h1><p>'+'击倒 '+s.progress[z]+'/'+q[3]+'　·　'+types[z][0]+' '+s.delivered[z]+'/'+orders[z]+'<br>'+(!remaining&&s.delivered[z]>=orders[z]?'首领已现身':'完成双目标迎战')+'　'+q[1]+'</p>'
 sky(clock,s.stage);machine();cards();save()
}
function show(title,content,actions){
 $('#notice').hidden=true
 if(pad.enabled)content=content.replaceAll('WASD 或方向键移动','左摇杆移动').replaceAll('按住左键','按住战场').replaceAll('按 Q','点换弹').replaceAll('右键或空格','按住回收弹').replaceAll('按 Esc','点 Ⅱ').replaceAll('移动 WASD　·　左键瞄准　·　空格发射回收弹','左摇杆移动，按住战场瞄准，右手按住回收弹连发').replaceAll('按 E 使用分支技能，左键瞄准。轨炮按住 E','点技能施放。轨炮按住技能').replaceAll('按 E ','点技能键')
 modal.innerHTML='<div class="box"><h2>'+title+'</h2>'+content+'<div class="line">'+actions+'</div></div>'
 modal.hidden=false
}
function guide(start=false){
 if(start){
  const items=[[0,'移动与射击','WASD 走位，自动开火。<br>按住左键瞄准黄色回收罐。'],[4,'运回 20 份凝胶','靠近残骸收集。货舱只有 16 格，进绿圈卸货或分班运回。'],[12,'解锁主动技能','返厂后按 U，脉冲枪升到 2 级。按 K 学专精，出勤按 E 释放。']]
  show('第一班　/　苔港堆场','<div class="induction">'+items.map(([i,title,tip],j)=>'<div>'+sprite(i)+'<b>0'+(j+1)+'　'+title+'</b><p>'+tip+'</p></div>').join('')+'</div><p>击倒 66 只并交齐材料，首领就会出现。进度跨班保留，空格发射会消耗货物。</p>',btn('back','返回')+btn('launch','开始第一次出勤 ▶','primary'))
  return
 }
 show('新员工手册 · 出勤指南','<p><strong>01　猎捕</strong>　WASD 或方向键移动，自动射击最近目标。按住左键手动瞄准，打爆黄箭头回收罐可破甲并获得三份材料。连续击杀触发超载。</p><p><strong>02　回收</strong>　靠近彩色残骸自动入库。按 Q 轮换材料，右键或空格发射选中材料，留到回厂则能卖钱。用回收弹打碎金色护甲，掉落三倍压缩材料。</p><p><strong>03　支援</strong>　首领出现前，第 7、24 秒可进绿圈卸货回血，或进金圈取弹超载。两次停靠组合强化，持续到本班结束。</p><p><strong>04　交班</strong>　倒计时结束或耐久耗尽自动回厂，保留全部收获。击杀和本区材料双目标跨局累计，达标召唤首领。首领出现红色弹道时，用回收弹直接命中可截击，冷却 4 秒。</p><p><strong>05　扩建</strong>　货款用于升级，累计加工解锁自动副武器。击败六区首领，清除母巢。按 Esc 暂停。</p><p><strong>06　研发</strong>　U 打开强化树，脉冲枪升至 2 级后按 K 学习专精。方向键选择，回车确认学习或强化。可免费重置单列，出勤时按 E 释放技能。再学另一把主炮的专精，点列底「设为支援」联动。强化树底部可免费切换调校。</p>',btn('book','材料图鉴')+btn('back','返回','primary'))
}
function report(r){
 if(r.contract?.trek){
  const c=r.contract
  show('远征 '+c.leg+'/3 · '+systems.names[c.leg]+(r.clear?'成功':'撤回'),'<p>'+(r.clear?(c.leg===3?(s.branch?'★ '+branches[s.branch]+' · '+builds.mastery[s.branch]:'整轮完成，下一轮路线和强度已更新。'):'选择下一段强化，可在出发前换装。'):'保留已完成的路段和强化，可再次挑战本段。')+'</p>'+relicRack(r.charms)+breakdown(r),btn('back','返回车间')+btn('trek','远征路线','primary'))
  return
 }
 if(r.contract){
  const note=r.clear?'合约奖金 '+money(r.bonus)+(r.flawless?'（含无伤 '+money(r.flawless)+'）':'')+'　·　累计全区原料加成 +'+Math.floor(s.depth/3):'合约层数未变，调整装备后可以重试。'
  show('深层合约　'+r.contract.level+' / 36　'+(r.clear?'完成':'撤回'),'<p>'+note+'</p>'+breakdown(r),btn('office','查看总部','primary')+btn('back','返回车间'))
  return
 }
 const win=r.clear&&r.z===5
 const detail=r.counts.map((n,i)=>n?'<span style="white-space:nowrap">'+types[i][0]+' × '+n+'</span>':'').filter(Boolean).join('　')
 const reason=r.clear?'区域净化完成':r.hp<=0?'耐久耗尽 · 安全撤离':r.time<=0?'本班结束':'提前返厂'
 const msg=r.clear?(win?'母巢已关闭。你把最后一枚星核装上了回收车，整座城市的灯再次亮了起来。':'新区域已开放 · '+zones[r.z+1][0]):r.boss?'首领血量重置，材料达标可直接再战。':[s.progress[r.z]<r.quota?'再击倒 '+(r.quota-s.progress[r.z])+' 只':'',s.delivered[r.z]<orders[r.z]?'再带回 '+(orders[r.z]-s.delivered[r.z])+' 份'+types[r.z][0]:''].filter(Boolean).join('，')+' 即可挑战首领。'
 show(win?'★ 全区净化 · 第 '+(s.loop+1)+' 周目通关':reason,
 '<p>'+msg+(r.clear?'<br><strong>核心已解锁 · '+mods[r.z][0]+'</strong>　可在车间切换。':'')+'</p>'+breakdown(r)+'<small>'+detail+'　·　原料 ×'+r.yieldRate+'　'+(r.bonus?'含首领奖金 '+money(r.bonus):'按当前精炼售价估算')+'</small>',
 btn('map','区域地图')+btn('back','返回车间升级 ▶','primary'))
}
const keys=new Set()
let aim=null,right=false,queuedSkill=false
function release(){pad.reset();queuedSkill=false;keys.clear();aim=null;right=false}
function start(deep=false){
 frame=0
 release();clearFx();particles.length=0;noticeTime=0;s.help=true;if(!g.start(deep))return;save()
 $('#base').hidden=true;modal.hidden=true;hud.hidden=false
 if(deep==='trek'&&!g.r.boss)toast(g.r.beacon?'护运 · 依次进入绿色货箱圈，停留 0.65 秒':'清场 · 限时击倒 '+g.r.contract.goal+' 只怪物',2)
 if(!deep)toast(districts[s.stage].join(' · ')+(s.stage?'　金甲怪用回收弹破甲 ×3':''),3.5)
 hud.innerHTML='<div class="bar"><div id="health"></div><div id="goal"></div><div id="heat"></div><div id="toolHUD"></div><em id="timer"></em>'+btn('pause','Ⅱ')+'</div><div id="boss"></div><div class="bar bottom"><div id="bag"></div><div id="ammo"></div><div id="stats"></div>'+btn('return','返厂')+'</div>'
 hud.insertAdjacentHTML('beforeend','<div id="chain" hidden><b>0</b> 连击</div>')
 pad.render();updateHud()
}
function updateHud(){
 const r=g.r,q=zones[r.z],id=r.free?r.freeId:r.cargo.at(-1)
 const meter=(a,b)=>'<meter min="0" max="'+b+'" value="'+a+'"></meter>'
 pad.update(r)
 const maxHP=r.maxHP
 $('#health').innerHTML='耐久 '+r.hp+' / '+maxHP+meter(r.hp,maxHP)
 $('#goal').innerHTML=r.boss?(r.boss.guard>0?'护盾中 · ':r.boss.lockAngle!=null&&!(r.boss.counterCD>0)?'可截击 · ':r.boss.rage?'暴走 · ':'')+q[1]+meter(r.boss.hp,r.boss.max):'击倒 '+Math.min(r.quota,s.progress[r.z]+r.kills)+' / '+r.quota+'<br>'+types[r.z][0]+' '+Math.min(orders[r.z],s.delivered[r.z]+r.local)+' / '+orders[r.z]
 if(r.contract?.trek&&!r.boss){
  const n=r.contract.leg===1?r.kills:r.beacons
  $('#goal').innerHTML='远征 '+systems.names[r.contract.leg]+' '+n+'/'+r.contract.goal+meter(n,r.contract.goal)
 }
 $('#heat').innerHTML=(r.burst>0?'超载 '+r.burst.toFixed(1)+'s':'超载充能')+meter(r.burst>0?r.burst*25:r.heat,100)
 $('#toolHUD').textContent=r.tool.rank?toolLabel()+' · '+Math.max(0,r.tool.cd).toFixed(1)+'s':'左键引爆回收罐'
 if(r.evo)$('#toolHUD').textContent='E '+builds.specs[s.branch].skill+' · '+(r.skillCD>0?r.skillCD.toFixed(1)+'s':r.charge?Math.floor(r.charge/.86*100)+'%':'就绪')+(r.tool.rank?'\n'+$('#toolHUD').textContent:'')
 $('#boss').textContent=r.boss?.trick?techniques.tips[r.z]+(r.z===5?'　'+Math.max(0,1.85-r.boss.trick.age).toFixed(1)+'s':''):''
 $('#notice').classList.toggle('lower',r.y<81)
 $('#timer').textContent=Math.ceil(r.time)+' 秒'+(r.contract&&!r.wounds?' ★':'')
 $('#bag').style.color=r.cargo.length===capacity(g)?gold:''
 $('#bag').innerHTML='货舱 '+r.cargo.length+' / '+capacity(g)+(r.cargo.length===capacity(g)?' · 满':'')+meter(r.cargo.length,capacity(g))
 $('#ammo').innerHTML=id==null?'靠近残骸吸取':'<em>'+types[id][0]+(r.free?' 免费×'+r.free:r.packed.at(-1)===3?' ×3':'')+' · '+types[id][1]+'</em>　右键 / 空格'+(r.free?'':'　Q 切换')
 if(pad.enabled){
  $('#ammo').textContent=id==null?'吸取残骸':types[id][0]+' · '+types[id][1]
  $('#toolHUD').textContent=r.evo?builds.specs[s.branch].skill:'轻触瞄准'
 }
 if(!pad.enabled&&r.evo){
  const node=(r.path?' · '+growth.paths[s.branch-1][r.path-1][0]:'')+(r.assist?' + '+r.assist.name:'')
  const label=$('#toolHUD').textContent.split('\n')
  $('#toolHUD').innerHTML=sprite(11+s.branch)+'<div>'+label[0]+'<br><small>'+(label[1]||branches[s.branch])+node+'</small></div>'
 }
 if(r.event===5)$('#ammo').textContent='电路过载 · 禁用回收弹'
 $('#stats').textContent=routeHint()
 const chain=$('#chain')
 chain.hidden=r.combo<=0||r.chain<3||pad.enabled
 if(!chain.hidden){
  chain.classList.toggle('large',r.chain>=10)
  chain.classList.toggle('quiet',s.calm)
  chain.style.setProperty('--remain',Math.min(100,r.combo*80)+'%')
  const n=chain.querySelector('b')
  if(+n.textContent!==r.chain){
   n.textContent=r.chain
   if(!s.calm&&r.chain%10===0)n.animate([{transform:'scale(1.36)'},{transform:'scale(1)'}],{duration:185})
  }
 }
 hud.classList.toggle('hot',r.burst>0)
 $('#goal').classList.toggle('elite',!!r.boss)
 $('#timer').classList.toggle('low',r.time<=8)
}
function pause(){
 release()
 show('暂停出勤','<p>移动 WASD　·　左键瞄准　·　空格发射回收弹</p><p>按 E 使用分支技能，左键瞄准。轨炮按住 E 蓄力，松开发射。红线出现时让回收弹直接命中首领，可取消本次弹幕并超载，冷却 4 秒。首领出现前，第 7、24 秒开放支援站。每次开放 12 秒，站稳 0.38 秒停靠。绿站卸货、修复 2 点、全场吸附 5 秒。金站补给 8 发免费弹并超载 4 秒。</p>'+routes.map(([name,desc],i)=>'<p><strong>'+['绿＋绿','绿＋金','金＋金'][i]+'　'+name+'</strong>　'+desc+'</p>').join(''),btn('return','提前返厂')+btn('resume','继续出勤','primary'))
}
function finish(r){
 noticeTime=0;$('#notice').hidden=true;release();save()
 if(r.clear&&r.boss&&!s.calm){finalBlow(r);return}
 base();report(r);tone(370,740,.38)
}
function linePanel(){
 show('生产明细 · 自动加工','<p>每秒加工 '+(g.stat(9)+g.auxRate())+' 件，主线按下表顺序进料。出勤继续运转。</p><div id="ledger"></div>',btn('back','返回'))
 ledger()
}
function ledger(){
 const panel=$('#ledger')
 if(!panel||modal.hidden)return
 const next=s.stock.findIndex(Boolean),stock=s.stock.reduce((a,b)=>a+b,0)
 const state=next<0?'全线待机　·　出发回收原料':types[next][0]+' 加工中　·　约 '+Math.ceil((stock-g.line)/(g.stat(9)+g.auxRate()))+' 秒清空'
 const rows=types.map(([name,,v],i)=>{
  const c=pigment(i),aux=s.plant&&i===g.nextAux(),active=i===next||aux
  const status=aux?(i===next?'双线':'副线'):active?'主线':s.stock[i]?'排队':'待机'
  return '<div class="lot" style="--color:'+c+'"><span class="'+(active?'live':'')+'">'+status+'</span><b>'+name+' → '+products[i]+'</b><span>余 '+num(s.stock[i])+'</span><span>已售 '+num(s.crafted[i])+'</span><em>'+money(Math.round(6*v*g.stat(8)/100))+' / 件</em></div>'
 }).join('')
 const receipts=shipments.filter(b=>!b.pack).slice(-3).reverse().map(b=>'<span>'+products[b.id]+' ×'+num(b.units)+' <em>+'+num(b.revenue)+'</em></span>').join('')
 panel.innerHTML='<div class="line"><strong>'+state+'</strong>累计 '+money(s.sales)+'</div>'+rows+'<p>本次打开游戏 · 最近三批成交</p><div class="receipts">'+(receipts||'等待首批出货')+'</div>'
}
function options(){
 show('设置与记录','<p>总击倒 '+num(s.kills)+'　·　最佳连击 '+s.best+'　·　出勤 '+s.runs+' 次</p><p>'+(window.desktopGame?'本地存档 · F11 或 Alt + Enter 切换全屏。':'自动保存到当前浏览器。')+'出勤中退出会丢失本班收获。</p>',(window.desktopGame?btn('fullscreen','切换全屏')+btn('quit','退出游戏'):'')+btn('mute',s.muted?'开启声音':'关闭声音')+btn('calm',s.calm?'恢复特效':'减少特效')+btn('export','导出')+btn('import','导入')+btn('reset','重置存档')+btn('back','返回','primary'))
}
function act(a){
 if(!audio&&window.AudioContext){try{audio=new AudioContext()}catch{audio=null}}
 if(audio?.state==='suspended')audio.resume()
 tone(590,770)
 if(!g.r&&a==='presets')return presetPanel()
 if(!g.r&&/^(record|apply|overwrite)[012]$/.test(a)){
  const id=+a.at(-1),write=!a.startsWith('apply')
  if(a.startsWith('record')&&s['slot'+id][0])return show('覆盖方案 '+(id+1)+'？','<p>原方案会被当前配装替换，保留全部设备等级与资源。</p>',btn('presets','取消')+btn('overwrite'+id,'确认覆盖','primary'))
  if(!growth.preset(g,id,write))return toast('空方案 · 按 L 保存当前配装')
  save();cards()
  if(write)presetPanel()
  else base()
  toast('方案 '+(id+1)+(write?' 已保存':' 已启用 · '+branches[s.branch]))
  return
 }
 if(treeAct(a))return
 if(a.startsWith('buy')){
  const i=+a.slice(3)
  if(growth.missing(s,i).length)return treeAct('inspect'+i)
  if(!g.buy(i))return toast(g.cost(i)===Infinity?'已满级':'还差 '+money(g.cost(i)-s.cash))
  let reward=''
  if(i===0){
   const unlocked=builds.specs.filter(w=>w.level===s.lv[0]).map(w=>w.name)
   const gains=[]
   if(unlocked.length)gains.push('解锁 '+unlocked.join('、'))
   if(s.lv[0]%2===0)gains.push('技能点 +1')
   if([2,5,9].includes(s.lv[0]))gains.push('进化至 '+g.evolution()+' 阶')

   if(s.lv[0]===2)s.branch=1
   if(gains.length)reward=gains.join(' · ')+'　K 技能树'
  }
  cards();save();tone(520,1200,.24)
  if(!modal.hidden&&$('#workbench')){
   board(0)
   if(!s.calm)$('#workbench .selected').classList.add('powerUp')
  }
  else if(tab===routeFor(i))$('[data-do="buy'+i+'"]').classList.add('bought')
  if(reward)toast(reward,2.4)
  return
 }
 if(a.startsWith('patent')){
  if(!g.invest(+a.slice(6)))return toast('资金不足或已达当前上限')
  save();economy();officeStatus();tone(380,1280,.28);return
 }
 if(a.startsWith('auto')&&s.plant===3&&g.labOpen()){
  s.auto=+a.slice(4);save();officePanel();return
 }
 if(a.startsWith('floor')){s.floor=+a.slice(5);save();officePanel();return}
 if(a.startsWith('bundle')){
  const id=+a.slice(6),w=builds.specs[id]
  if(!canBuild(id))return toast('主炮、副武器或核心尚未解锁')
  s.branch=id;s.tool=w.tool;s.mod=w.mod;base();toast('已装配 '+w.name+' · 双联动',1.3);return
 }
 if(a.startsWith('bay'))return workshopView(+a.slice(3))
 if(a.startsWith('install')){
  const i=+a.slice(7)
  if(g.installBay(i)){save();economy();workshopView(i)}
  else toast('请检查扩建等级和可用资金')
  return
 }
 if(a.startsWith('take')){if(relics.take(s,+a.slice(4))){save();trekPanel()}return}
 if(a==='mixes')return mixPanel()
 if(a.startsWith('hybrid')){
  const m=builds.mixes[+a.slice(6)]
  if(!available(m))return
  s.tool=m.tool;s.mod=m.mod;save();mixPanel();return
 }
 if(a==='packing')return packingPanel()
 if(a.startsWith('packMode')||a.startsWith('keep')){
  if(s.plant<3)return
  s[a.slice(0,-1)]=+a.at(-1);save();packingPanel();return
 }
 if(a==='risk'){s.risk=!s.risk;save();trekPanel();return}
 if(a.startsWith('recipe')&&s.plant>=2){s.recipe=+a.slice(6);g.machineTime=0;save();assemblyPanel();return}
 if(a.startsWith('supply')&&s.plant>=2){s.supply=+a.slice(6);save();assemblyPanel();return}
 if(a.startsWith('ratio')&&s.plant>=2){s.ratio=+a.slice(5);save();assemblyPanel();return}
 if(a.startsWith('perk')){if(systems.choose(s,+a.slice(4)))save();trekPanel();return}
 if(a.startsWith('branch')){
  const level=builds.specs[+a.slice(6)].level
  if(s.lv[0]<level)return toast('主炮达到 Lv.'+level+' 后解锁')
  s.branch=+a.slice(6);base();toast('已装配 '+branches[s.branch]);return
 }
 if(a.startsWith('policy')&&s.plant){s.policy=+a.slice(6);save();plantPanel();return}
 if(a.startsWith('equip')){
  const id=+a.slice(5)
  if(research(s,id)){s.tool=id;save();base();toast('装配成功 · '+toolLabel())}
  return
 }
 if(a.startsWith('focus')){
  const i=+a.slice(5)
  tab=routeFor(i);base()
  treeAct('inspect'+i)
  return
 }
 if(a.startsWith('chip')){s.mod=+a.slice(4);base();return}
 if(a.startsWith('tab')){tab=+a.slice(3);cards();return}
 if(a.startsWith('zone')){s.stage=+a.slice(4);base();return}
 switch(a){
 case 'back':if(!$('#title').hidden)vistas.title();else base();break
 case 'map':vistas.mapPanel();break
 case 'title':vistas.title();break
 case 'enterGame':base();break
 case 'manualTitle':guide();break
 case 'mods':show('核心改装 · 选择一枚装备','<div id="modlist">'+mods.map(([name,info],i)=>
  '<button data-do="chip'+i+'" class="row '+(s.mod===i?'active':'')+'" '+(!s.loop&&!s.won&&i>=s.open?'disabled':'')+'><div>'+name+'　·　'+zones[i][1]+'<small>'+info+'</small></div></button>').join('')+'</div><small>击败对应首领后解锁。核心加成在基础属性之外计算。</small>',btn('back','返回'));break
 case 'line':linePanel();break
 case 'office':officePanel();break
 case 'deep':start(true);break
 case 'assembly':assemblyPanel();break
 case 'trek':trekPanel();break
 case 'depart':start('trek');break
 case 'evolve':evolvePanel();break
 case 'plant':plantPanel();break
 case 'expand':
  if(!g.expand())return toast('还差 '+money(g.expansion()-s.cash))
  cards();save();plantPanel();tone(390,1410,.35);break
 case 'relay':if(s.plant===3){s.relay=!s.relay;save();plantPanel()}break
 case 'fullscreen':window.desktopGame?.toggle();break
 case 'quit':save();window.desktopGame?.quit();break
 case 'options':options();break
 case 'designs':designs();break
 case 'mute':s.muted=!s.muted;save();options();break
 case 'calm':s.calm=!s.calm;save();options();break
 case 'guide':guide();break
 case 'book':show('材料图鉴',types.map(([n,f],i)=>'<div class="line"><span style="color:'+pigment(i)+'">'+n+'</span>'+f+'<em>单价 '+money(Math.round(types[i][2]*6*g.stat(8)/100))+'</em></div>').join(''),btn('guide','返回手册'));break
 case 'go':s.help?start():guide(true);break
 case 'launch':start();break
 case 'pause':pause();break
 case 'resume':modal.hidden=true;break
 case 'return':finish(g.finish());break
 case 'loop':show('开启下一周目？','<p>保留资金、库存与全部强化，重置区域进度。敌人生命每周目提高 52%（第六周目封顶），出勤报酬与原料产出提升。</p>',btn('map','取消')+btn('again','开始挑战','primary'));break
 case 'again':s.loop++;s.won=false;s.stage=s.open=0;s.progress.fill(0);s.delivered.fill(0);base();break
 case 'reset':show('清除所有进度？','<p>此操作无法撤销。</p>',btn('erase','确认清除')+btn('options','取消','primary'));break
 case 'export':downloadSave();break
 case 'import':selectSave();break
 case 'restore':protectedSave=failed=false;Object.assign(s,imported);g.machineTime=g.aux=g.line=0;shipments.length=0;tab=0;base();break
 case 'erase':protectedSave=failed=false;Object.assign(s,fresh());g.machineTime=g.aux=g.line=0;shipments.length=0;tab=0;base();break
 }
}
document.onclick=e=>{const b=e.target.closest('button');if(b){b.blur();act(b.dataset.do)}}
document.onkeydown=e=>{
 if(!$('#title').hidden){
  if(e.code==='Escape')vistas.title()
  if(e.code==='Enter'&&modal.hidden&&!e.repeat&&!e.target.closest('button'))act('enterGame')
  return
 }
 if(!g.r&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.repeat){
  if(e.code==='KeyL'&&(modal.hidden||$('#workbench')||$('#loadouts'))){act('presets');return}
  if((modal.hidden||$('#presets'))&&/^Digit[123]$/.test(e.code)){act('apply'+(+e.code.at(-1)-1));return}
 }
 if(!modal.hidden&&$('#workbench')&&e.code.startsWith('Arrow')){
  e.preventDefault();treeArrow(e.code);return
 }
 if(!g.r&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.repeat&&(modal.hidden||$('#workbench'))){
  if(e.code==='KeyK'||e.code==='KeyU'){act(e.code==='KeyK'?'tree1':'tree0');return}
  if(!modal.hidden&&$('#workbench')&&e.code==='Enter'&&!e.target.closest('button')){
   e.preventDefault()
   $('#workbench .commands button.primary')?.click()
   return
  }
 }
 if(e.code==='Escape'&&!e.repeat){
  if(g.r)modal.hidden?pause():act('resume')
  else if(!modal.hidden)base()
 }
 if(!g.r||!modal.hidden)return
 if(!e.repeat&&e.code==='KeyQ')cycleAmmo()
 if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
 if(e.code==='KeyE'&&!e.repeat)queuedSkill=true
 if(e.code==='Space'&&!e.repeat){g.r.manual=!!aim;g.special()}
 keys.add(e.code)
}
function cycleAmmo(){
 if(!g.r.free){
  const bag=g.r.cargo,id=bag.at(-1),idx=bag.findIndex(i=>i!==id)
  if(idx>=0){bag.push(...bag.splice(0,idx+1));g.r.packed.push(...g.r.packed.splice(0,idx+1))}
  updateHud()
 }
}
document.onkeyup=e=>keys.delete(e.code)
function pointer(e){
 const b=canvas.getBoundingClientRect()
 return {x:(e.clientX-b.left)*480/b.width,y:(e.clientY-b.top)*270/b.height}
}
hud.oncontextmenu=e=>e.preventDefault()
hud.onpointerdown=e=>{
 if(e.pointerType==='touch')return pad.down(e)
 if(e.target.closest('button'))return
 hud.setPointerCapture(e.pointerId);aim=pointer(e);right=e.button===2
 if(right&&g.r){g.r.manual=true;g.r.aim=angle(g.r,aim);g.special()}
}
hud.onpointermove=e=>{if(e.pointerType==='touch')return pad.move(e);if(aim)aim=pointer(e)}
hud.onpointerup=hud.onpointercancel=e=>{if(e.pointerType==='touch')return pad.up(e);aim=null;right=false}
hud.onlostpointercapture=pad.up
window.onblur=()=>{if(g.r&&modal.hidden)pause();save()}
window.onpagehide=save
if(pad.enabled){
 matchMedia('(orientation: portrait)').addEventListener('change',()=>{if(g.r&&modal.hidden&&!finale)pause()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&g.r&&modal.hidden&&!finale)pause()})
}
function input(){
 const down=(a,b)=>Number(keys.has('Key'+a)||keys.has('Arrow'+b))
 const touch=pad.read()
 const skill=touch.skill||queuedSkill||keys.has('KeyE');queuedSkill=false
 return {x:touch.x||down('D','Right')-down('A','Left'),y:touch.y||down('S','Down')-down('W','Up'),aim,skill,alt:touch.alt||right||keys.has('Space')}
}
function loop(now){
 const dt=Math.min(.1,(now-stamp)/1000);stamp=now
 if(noticeTime>0)noticeTime-=dt
 if(noticeTime<=0)$('#notice').hidden=true
 if(!$('#title').hidden){
  clock+=dt
  if(frame++%2===0)vistas.intro(s.calm?0:clock)
  requestAnimationFrame(loop);return
 }
 if(finale){showFinale(dt);requestAnimationFrame(loop);return}
 if(!g.r||modal.hidden){
  clock+=dt;autosave+=dt
  const ranks=s.stock.some(Boolean)?blueprints.map((_,i)=>research(s,i)):null
  const prior=s.reserve
  const sale=g.process(dt)
  if(sale&&ranks){
   const i=ranks.findIndex((n,j)=>n<research(s,j))
   if(i>=0){
    if(!g.r&&!modal.hidden&&$('#designs'))designs()
    toast(blueprints[i].name+' · '+(ranks[i]?'研发升级':'研发完成')+'，回厂查看图纸',2.5)
   }
   if(!modal.hidden&&$('#designs')&&frame%12===0&&!modal.matches(':active'))designs()
  }
  if(autosave>3){autosave=0;save()}
  if(g.r){
   const hadBoss=!!g.r.boss
   music()
   const hold=Math.min(sceneFx.freeze,dt)
   sceneFx.freeze-=hold
   const count=Math.ceil((dt-hold)*60)
   for(let i=0;i<count;i++){
    const result=g.tick((dt-hold)/count,input())
    if(result){finish(result);break}
   }
   if(g.r){field(g,clock,dt);if(frame%4===0||g.r.boss&&!hadBoss)updateHud()}
  }
  if(!g.r&&!finale){
   const running=s.stock.some(Boolean)
   if(running)belt+=dt*Math.min(4,g.stat(9))
   if(shipments.some(b=>!b.pack&&!b.lane&&clock-b.at<.94))beltOut+=dt*2.83
   if(frame%2===0){sky(clock,s.stage);machine()}
   if(!modal.hidden&&frame%3===0){
    const t=s.calm?.6:clock
    if($('.zoneTiles'))vistas.mapArt(t)
    if($('#demonstration'))vistas.preview(t)
   }
   if(frame%2===0&&!modal.hidden&&$('#workshop'))drawWorkshop()
   if(frame%6===0&&!modal.hidden&&$('#packing'))packStatus()
   if(frame%3===0&&!modal.hidden&&$('#assemblyState'))assemblyStatus()
   if(sale||prior!==s.reserve){economy();ledger();plantStatus();officeStatus()}
  }
 }
 frame++;requestAnimationFrame(loop)
}
base();if(window.desktopGame)vistas.title();if(failed)toast('原存档无法读取，已暂停覆盖。可在设置中导出或导入进度。',7)
requestAnimationFrame(loop)
function advice(r){
 const stock=s.stock.reduce((a,b)=>a+b,0)
 const list=[
  [!s.lv[0]&&s.runs===1,0,'脉冲枪升至 2 级，按 K 选择第一项专精'],
  [r.hp<=0,3,'耐久耗尽，提升防护后能多扛几次攻击'],
  [r.fullTime>=4,5,'满仓 '+Math.floor(r.fullTime)+' 秒，扩仓能减少漏捡'],
  [stock/(g.stat(9)+g.auxRate())>g.stat(6),9,'积压超过一班，提速可更快拿到货款'],
  [r.boss&&!r.clear,0,'首领尚未击破，加强单发伤害'],
  [r.kills>r.boxes*2,4,'回收箱数不到击倒数的一半，扩大吸附范围'],
  [r.units>30,8,'本班原料充足，提高每件售价'],
  [true,0,'提升火力，加快下一班清场'],
  [true,1,'缩短开火间隔，更快触发超载']
 ]
 return list.find(([ok,i])=>ok&&Number.isFinite(g.cost(i)))
}
function breakdown(r){
 const value=r.counts.reduce((sum,n,i)=>sum+n*Math.round(types[i][2]*6*g.stat(8)/100),0)*r.yieldRate
 const pick=advice(r)
 const path=r.stops.map(i=>i?'武装':'卸货').join(' → ')
 const label=r.route>=0?routes[r.route][0]:path||'未停靠'
 const kpi=(name,n)=>'<div><small>'+name+'</small><b>'+n+'</b></div>'
 const badge='<div class="reportBand">'+sprite(r.clear?20:5)+'<div><small>SECTOR 0'+(r.z+1)+'　/　第 '+s.runs+' 班</small><b>'+zones[r.z][0]+'　·　'+branches[s.branch]+'</b></div><strong>+'+money(r.pay+r.bonus)+'</strong></div>'
 const summary=badge+'<div class="metrics">'+kpi('本班击倒',r.kills)+kpi('破甲',r.armored)+kpi('峰值连击',r.peak)+kpi('发射耗材',r.spent)+kpi('引爆',r.detonations)+'</div>'
 const finance='<div class="line"><span>本班用时　<em>'+r.elapsed.toFixed(1)+' 秒</em></span><span>全部出售估值　<strong>'+money(value)+'</strong></span></div>'
 const freight='<p>'+(r.invested?'自动投资 '+money(r.invested)+'　':'')+label+'　·　截击 '+r.counters+' 次　·　已转运 '+r.shipped+' 箱　·　随身 '+r.cargo.length+' 箱　·　合计 '+r.units+' 份</p>'
 if(!pick)return summary+finance+freight
 const [,i,reason]=pick
 return summary+finance+freight+btn('focus'+i,'<span>'+reason+'</span><b>'+upgrades[i][0]+'　'+money(g.cost(i))+' ▸</b>','focus')
}
function routeHint(){
 const r=g.r
 if(!r.contract&&!r.boss&&r.cargo.length>=capacity(g)&&s.delivered[r.z]+r.local<orders[r.z])return r.pads.length?'满舱 · 进绿圈卸货':'满舱 · 可返厂交货'
 if(r.echo&&r.elapsed-r.echo.at<1.2)return '◆ '+r.assist.name+' · '+r.assist.desc
 if(r.pointBlank>r.elapsed)return '爆破增伤 '+(r.pointBlank-r.elapsed).toFixed(1)+'s'
 if(r.beacon)return '护运 · 进入绿圈停留 '+Math.max(0,.65-r.hold).toFixed(1)+' 秒'
 if(r.item&&r.elapsed<2.2)return '已携带 '+(r.item===4?'联装箱':systems.supplies[r.item])
 if(r.event)return '⚡ '+systems.events[r.event][0]
 if(r.kit.mix>=0)return '◆ '+builds.mixes[r.kit.mix].name+' · '+r.kills+' 击倒'
 if(r.kit.blocked)return '拦截 '+r.kit.blocked+' 发 · '+r.kills+' 击倒'
 if(sceneFx.clear>0&&sceneFx.streak>=3)return '连消 × '+sceneFx.streak+'　·　'+r.kills+' 击倒'
 if(r.pads.length){
  const left=r.stops.length?routes[r.stops[0]][0]:'卸货回血＋吸附'
  const right=r.stops.length?routes[1+r.stops[0]][0]:'武装＋8 发'
  return '◀ '+left+'　｜　'+right+' ▶'
 }
 if(r.route>=0)return routes[r.route][0]+' · 转运 '+r.shipped+' 箱'
 if(r.magnet>0)return '磁力全开 '+Math.ceil(r.magnet)+'s'
 if(r.shipped)return '已转运 '+r.shipped+' 箱'
 return '击倒 '+r.kills+(r.armored?'　破甲 '+r.armored:'')
}

function toolLabel(){
 const i=s.tool,tier=research(s,i)
 return tier?blueprints[i].name+' '+['','Ⅰ','Ⅱ','Ⅲ','★'][tier]:'研发图纸'
}
function designs(){
 const list=blueprints.map((b,i)=>{
  const lv=research(s,i),factor=[1,4,12,12][lv]
  const req=lv>=3?products[i+3]+' '+Math.min(80,s.crafted[i+3])+'/80　★ '+b.final:b.parts.map(([id,n])=>products[id]+' '+Math.min(s.crafted[id],n*factor)+'/'+n*factor).join('　')
  const rows='<div><b style="color:'+pigment(i)+'">'+b.icon+'　'+b.name+'</b>　'+(lv?'Lv.'+lv:'研发中')+'<small>'+b.desc+'　·　'+b.tiers[lv?lv-1:0]+b.unit+'</small><small>'+(lv===4?'★ '+b.final+' · 已满级':(lv?'下一级　':'解锁　')+req)+'</small></div>'
  return '<div class="design">'+rows+(lv?btn('equip'+i,i===s.tool?'已装配':'装配',i===s.tool?'active':''):'<span>锁定</span>')+'</div>'
 }).join('')
 show('研发室 · 自动副武器','<p>累计加工成品就能解锁和升级，不消耗材料。出勤时装备一件，整班生效。第一件自动装配。</p><div id="designs">'+list+'</div>',btn('line','生产明细')+btn('back','返回车间','primary'))
}
function plantStatus(){
 const el=$('#plantState')
 if(!el||modal.hidden)return
 const id=g.nextAux()
 el.textContent='资金 '+money(s.cash)+'　·　副线 '+(s.plant?(id<0?'待机':types[id][0]+' 加工中'):'未建设')+'　·　备弹 '+s.reserve+'/8'
}
function plantPanel(){
 const names=['分拣副线','双速机组','自动物流塔']
 const more=['增加主线一半产能，解锁自动分流和备弹。','副线提速至与主线相同。','货舱满载时自动转运前半舱，冷却 8 秒。']
 const build=s.plant===3?btn('relay','满仓自动转运　'+(s.relay?'已开启':'已关闭'),s.relay?'active':''):btn('expand','建造 '+names[s.plant]+'　'+money(g.expansion()),'primary')
 const policy=s.plant?'<div class="choices">'+['积压优先','高价优先','自动备弹','智能分拣'].map((n,i)=>btn('policy'+i,n,i===s.policy?'active':'')).join('')+'</div><p>'+['优先出售数量最多的原料。','优先出售单价最高的原料。','副线用积压原料一比一备弹，不计销量。备满后恢复出售。','优先用最便宜的原料备弹，满 8 发自动改卖高价货。'][s.policy]+'</p>':''
 show('车间扩建　'+s.plant+' / 3','<p id="plantState"></p>'+names.map((n,i)=>'<div class="facility '+(i<s.plant?'built':'')+'"><b>0'+(i+1)+'　'+n+'</b><span>'+more[i]+'</span></div>').join('')+policy+'<p>主线 '+g.stat(9)+' 件/秒　+　副线 '+g.auxRate()+' 件/秒。备弹下次出勤自动装填为当地回收弹，未用完的备弹不跨班。</p>',build+btn('bay0','全景车间')+btn('line','生产明细')+btn('back','返回'))
 plantStatus()
}
const departments=['火力','精炼','物流']
function officeStatus(){
 if(modal.hidden||!$('#budget'))return
 $('#budget').textContent='资金 '+money(s.cash)+'　·　每项上限 '+g.patentCap()+' 级　·　全区原料 +'+Math.floor(s.depth/3)
 const stats=['伤害 ×'+(1.095**s.patents[0]).toFixed(2),'售价 '+g.stat(8)+'%','总产能 '+(g.stat(9)+g.auxRate())+'/秒']
 departments.forEach((_,i)=>{
  const row=$('[data-do="patent'+i+'"]'),cost=g.price(i)
  row.disabled=!Number.isFinite(cost)
  row.querySelector('b').textContent=departments[i]+' Lv.'+s.patents[i]+'　'+stats[i]
  row.querySelector('em').textContent=row.disabled?'达上限':money(cost)
  row.querySelector('meter').value=s.patents[i]
 })
}
function officePanel(){
 if(!g.labOpen())return show('总部 · 长期研究','<p>打通沉铁车站后，可将金币投资到火力、精炼和物流。研究等级跨周目保留。</p><p>建成物流塔可自动投资。首次通关六区后，开放 36 层深层合约。</p>',btn('back','返回'))
 const c=g.contract()
 const desc=['每级主炮伤害乘 1.095','每级售价增加 15 个百分点','每级基础产能 +16%，加快满仓转运']
 const rows=departments.map((_,i)=>btn('patent'+i,'<div><b></b><small>'+desc[i]+'</small></div><meter min="0" max="'+g.patentCap()+'"></meter><em></em>','row study')).join('')
 const auto=s.plant===3?'<div class="choices">'+['手动','投火力','投精炼','投物流','均衡'].map((n,i)=>btn('auto'+i,n,s.auto===i?'active':'')).join('')+'</div><div class="choices"><span>保留资金</span>'+[0,5000,25000].map((n,i)=>btn('floor'+i,num(n),i===s.floor?'active':'')).join('')+'</div><small>先选保留资金，再开启自动投资。每次车间成交或交班买一级，均衡优先补最低项。</small>':'<p>建成自动物流塔可解锁自动投资与资金保留。</p>'
 const next=c?'第 '+c.level+' 层　'+zones[c.z][1]+' · 35 秒 · '+money(c.bonus)+'　无伤 +25%':s.depth===36?'全部 36 层已完成':'首次通关六区后解锁 36 层合约'
 show('总部研究　·　跨周目保留','<strong id="budget"></strong>'+rows+auto+'<div class="contract"><b>'+next+'</b><small>每过 2 层，研究上限 +1。每过 3 层，所有区域原料倍率 +1。</small></div>',btn('plant','车间扩建')+btn('back','返回')+(c?btn('deep','挑战合约 ▶','primary'):''))
 officeStatus()
}
function canBuild(i){
 const w=builds.specs[i]
 return s.lv[0]>=w.level&&research(s,w.tool)>0&&(s.won||s.loop||s.open>w.mod)
}
function presetPanel(){
 const describe=p=>{
  const b=p.branch-1,skill=p.talents[b],ally=growth.assist(p,p.supports[b])
  const tuning=p.tuning.map((k,t)=>k?growth.modes[t][k-1][0]:'').filter(Boolean)
  return '<div class="specLine" style="--hue:'+(builds.specs[p.branch].color||gold)+'">'+sprite(b<0?0:12+b)+'<div><b>'+branches[p.branch]+(skill?' · '+growth.paths[b][skill-1][0]:'')+(ally?' ＋ '+ally.name:'')+'</b><small>'+blueprints[p.tool].name+(research(s,p.tool)?'':'（研发中）')+'　/　'+(mods[p.mod]?.[0]||'无核心')+'</small><small>调校　'+(tuning.join(' · ')||'无')+'　｜　已用 '+growth.spent(p)+' SP</small></div></div>'
 }
 const now=describe(s)
 const slots=[0,1,2].map(i=>{
  const slot=s['slot'+i],p=slot[0]?growth.unpack(slot):null
  return '<div class="specSlot"><em>0'+(i+1)+'</em>'+(p?describe(p):'<div class="specLine">空方案</div>')+
    btn('record'+i,p?'覆盖':'保存当前')+(p?btn('apply'+i,'启用　'+(i+1),'primary'):'')+'</div>'
 }).join('')
 show('配装方案　/　L','<div id="presets"><div class="specSlot current"><strong>当前</strong>'+now+btn('evolve','换武器')+btn('tree1','技能树')+btn('tree0','强化树')+'</div>'+slots+'</div><p>车间按 1 / 2 / 3 切换整套装备、专精、支援与调校。资金、设备等级和库存保持不变。</p>',btn('back','返回车间　Esc'))
}
function evolvePanel(){
 const rows=builds.specs.slice(1).map((w,j)=>{
  const i=j+1,unlocked=s.lv[0]>=w.level
  const link=s.tool===w.tool&&research(s,w.tool),core=s.mod===w.mod
  const pair=(on,name,desc)=>'<small class="'+(on?'linked':'')+'">'+(on?'◆ ':'◇ ')+name+' · '+desc+'</small>'
  return '<div class="loadout" style="--c:'+w.color+'">'+sprite(11+i)+'<div><b>'+(s.mastery[i]?'★ ':'')+w.name+'</b>　'+w.passive+'　·　'+w.action+
   pair(link,blueprints[w.tool].name,w.link)+pair(core,mods[w.mod][0],w.core)+'</div><div>'+
   btn('branch'+i,!unlocked?'Lv.'+w.level:s.branch===i?'已装备':'换主炮',s.branch===i?'active':'')+
   '<button data-do="bundle'+i+'" '+(canBuild(i)?'':'disabled')+'>整套装配</button></div></div>'
 }).join('')
 show('武器流派 · '+branches[s.branch],'<div id="loadouts">'+rows+'</div><small>◆ 已匹配装备。换主炮保留副武器和核心，整套装配同时切换三件。Lv.5 / 9 升阶。</small>',btn('mixes','混搭工坊','primary')+btn('presets','配装　L')+btn('branch0','脉冲枪')+btn('designs','副武器')+btn('mods','核心')+btn('back','返回','primary'))
}
function assemblyPanel(){
 if(s.plant<2)return show('自动装配线','<p>建成双速机组后可将主线部分原料分给装配线。12 份原料加工为 3 个零件，再自动合成一件出勤补给。</p>',btn('plant','前往扩建','primary')+btn('back','返回'))
 const options=(action,values,sel,base=0)=>'<div class="choices">'+values.map((name,i)=>btn(action+(i+base),name,sel===i+base?'active':'')).join('')+'</div>'
 show('自动装配线 · 出勤补给','<canvas id="assemblyArt" width="448" height="46"></canvas><div id="assemblyState"></div><b>主线分流比例</b>'+options('ratio',['25%','50%','75%'],s.ratio,1)+
  '<b>自动制造</b>'+options('recipe',['暂停',...systems.supplies.slice(1),'轮产'],s.recipe)+
  '<b>出勤自动携带一件</b>'+options('supply',systems.supplies,s.supply)+
  '<p>胶囊在半血时修复至多 4 点。电芯使主动技能冷却缩短 25%。燃料开场超载 5 秒。轮产优先补最少的一类。每类存 6 件，满仓恢复销售。</p>',btn('packing','联装线 × '+s.crates)+btn('plant','副线策略')+btn('back','返回','primary'))
 assemblyStatus()
}
function assemblyStatus(){
 const state=!s.recipe?'已暂停':s.items[systems.target(s)]===6?'满仓':s.parts>=3?'封装中':s.billet>=4?'冲压中':s.stock.some(Boolean)?'进料中':'待料'
 assemblyArt(state)
 $('#assemblyState').innerHTML='<div class="assembly"><b>原料<br>'+s.billet+' / 60</b>→<b>零件<br>'+s.parts+' / 3</b>→<b>'+state+'<br>累计 '+num(s.packedTotal)+'</b></div><small>4 份原料 → 1 个零件　·　3 个零件 → 1 件补给</small><div class="line">'+s.items.map((n,i)=>'<strong>'+systems.supplies[i+1]+' × '+n+'</strong>').join('')+'</div>'
}
function trekPanel(){
 systems.draw(s);save()
 const c=systems.trek(s)
 if(!c)return show('轮换远征','<p>通关六区后开启。每轮依次清场、护送三批货物、挑战首领。每段结算保留收益，段间可换装和选择强化。</p>',btn('back','返回'))
 const [name,desc]=systems.events[s.events[s.trek]]
 const incident='<div class="incident"><div><b>⚡ '+name+'</b><small>'+desc+'</small></div>'+btn('risk',s.risk?'已接单 · 取消':'接受挑战',s.risk?'active':'')+'</div>'
 const pick=s.trek&&!s.buffs[s.trek-1]
 const goals=['','击倒 '+c.goal+' 只怪物','依次进入三处绿圈，每处停留 0.65 秒','击败'+zones[c.z][1]]
 const route=[1,2,3].map(i=>'<div class="leg '+(i===c.leg?'current':'')+'">0'+i+'　'+systems.names[i]+'<br>'+zones[(s.clears+i+2)%6][0]+'</div>').join('')
 const perks=systems.perks.slice(1).map((name,i)=>'<button data-do="perk'+(i+1)+'" '+(pick&&!s.buffs.includes(i+1)?'':'disabled')+' class="'+(s.buffs.includes(i+1)?'active':'')+'">'+name+'</button>').join('')
 const stars=s.mastery.reduce((a,b)=>a+b,0)
 const info='<p><em>武器专精 '+stars+'/5</em>　'+(s.branch?(s.mastery[s.branch-1]?'已获':'斩首通关解锁')+' · '+builds.mastery[s.branch]:'装配进化武器后完成斩首可解锁专精')+'</p>'
 show('轮换远征 · 第 '+(s.clears+1)+' 轮','<div class="choices">'+route+'</div>'+incident+draftPanel()+'<div class="contract"><b>'+goals[c.leg]+'　·　'+c.time+' 秒　·　'+money(c.bonus)+'</b><small>强度 '+c.tier+' / 24　·　斩首纪录 '+(s.record?(s.record/1000).toFixed(2)+' 秒':'暂无')+'</small></div><p>'+(pick?'选择一项本轮强化，选定后不可更换。':'完成前两段各选一次强化，整轮结束后重置。')+'</p><div class="choices perks">'+perks+'</div><p>'+branches[s.branch]+'　·　'+toolLabel()+'　·　'+(s.packMode&&s.crates?'联装箱 × '+s.crates:s.supply?systems.supplies[s.supply]+' × '+s.items[s.supply-1]:'无补给')+'</p>'+info+'<small>撤回保留已完成的路段。每轮轮换区域，强度随通关轮数和深层合约层数提升。</small>',btn('back','返回')+btn('evolve','调整流派')+btn('assembly','装配')+(pick?'':btn('depart',s.relics[s.trek]?'出发 ▶':'跳过遗物出发','primary')))
}

function available(m){
 return s.branch&&research(s,m.tool)&&(s.won||s.loop||s.open>m.mod)
}
function mixPanel(){
 const rows=builds.mixes.map((m,i)=>{
  const active=s.tool===m.tool&&s.mod===m.mod&&available(m)
  return '<button class="hybrid '+(active?'selected':'')+'" data-do="hybrid'+i+'" '+(available(m)?'':'disabled')+'><b>'+m.name+'</b>　'+blueprints[m.tool].name+' × '+mods[m.mod][0]+'<small>'+m.desc+'</small></button>'
 }).join('')
 show('混搭工坊 · '+branches[s.branch],'<p>保留进化主炮，同时更换副武器和核心。解锁两件装备即可使用，匹配主炮的联动仍生效。</p>'+rows,btn('evolve','查看主炮')+btn('back','返回车间','primary'))
}
function packingPanel(){
 if(s.plant<3)return show('联装线','<p>建成物流塔后可将三种补给合装，出勤同时获得修复、冷却和超载。</p>',btn('assembly','返回')+btn('plant','前往扩建','primary'))
 const options=(field,list)=>'<div class="choices">'+list.map((n,i)=>btn(field+i,n,s[field]===i?'active':'')).join('')+'</div>'
 show('物流塔 · 联装线','<div id="packing"></div><b>自动合装与发货</b>'+options('packMode',['停机','仅远征携带','每班携带'])+'<b>各留多少件散装补给</b>'+options('keep',['不留','1 件','2 件','3 件'])+'<p>每种消耗 1 件，自动合成一箱。出勤优先使用联装箱，同时获得三种效果。缺箱时按装配页设置携带单件。建议搭配轮产。</p>',btn('assembly','调整配方')+btn('back','返回车间','primary'))
 packStatus()
}
function packStatus(){
 const missing=s.items.findIndex(n=>n<=s.keep)
 const status=!s.packMode?'停机':s.crates===3?'仓满待发':missing<0?'合装中':'等待'+systems.supplies[missing+1]
 $('#packing').innerHTML='<div class="assembly">'+s.items.map((n,i)=>'<b>'+systems.supplies[i+1]+'<br>'+n+' / 6</b>').join('')+' → <em>联装箱<br>'+s.crates+' / 3</em></div><p>'+status+'　·　累计 '+s.batches+' 箱　·　'+(s.recipe===4?'轮产中':'未开轮产')+'</p>'
}

function relicIcon(id){
 const x=(id-1)%3,y=relics.family(id)
 return '<i class="relicIcon" style="background-position:'+x*50+'% '+y*50+'%"></i>'
}
function relicRack(ids){
 const levels=relics.counts(ids)
 return '<div class="relicRack">'+ids.filter(Boolean).map(id=>'<span>'+relicIcon(id)+relics.names[id][0]+'</span>').join('')+
  levels.map((n,i)=>{
   const [name,color,two,three]=relics.families[i]
   return n>=2?'<small style="color:'+color+'">'+name+' ×'+n+'　'+two+(n===3?' · '+three:'')+'</small>':''
  }).join('')+'</div>'
}
function draftPanel(){
 if(s.relics[s.trek])return relicRack(s.relics)
 const levels=relics.counts(s.relics)
 const tiles=s.offer.map((id,i)=>{
  const [name,color,two,three]=relics.families[i],n=levels[i]
  return '<button class="artifact" style="--tint:'+color+'" data-do="take'+i+'">'+relicIcon(id)+'<b>'+name+' · '+relics.names[id][0]+'</b><small>'+relics.names[id][1]+'</small><small class="'+(n>=1?'on':'')+'">② '+two+'</small><small class="'+(n===2?'on':'')+'">③ '+three+'</small></button>'
 }).join('')
 return relicRack(s.relics)+'<div class="draft">'+tiles+'</div><small>本段任选一件，选择后锁定至本轮结束。凑齐同系 2 / 3 件追加效果。</small>'
}
