// 仅接收当前版本的数值和布尔字段，避免把外部文本带入界面。
function validated(raw){
 const api=typeof module==='undefined'?{fresh,zones,mods,orders,upgrades}:{...require('./game'),...require('./contracts')}
 const data=JSON.parse(raw),model=api.fresh()
 // 1.0 与 1.1 存档沿用累计生产记录，默认装配第一份图纸。
 const extra=typeof module==='undefined'?systems:require('./systems')
 for(const field of Object.keys(extra.defaults()))if(data[field]===undefined)data[field]=model[field]
 for(const field of ['patents','auto','floor','depth','branch','plant','policy','reserve','relay'])if(data[field]===undefined)data[field]=model[field]
 if(data.plant>3||data.branch>5||data.policy>3||data.reserve>8||(!data.plant&&(data.reserve||data.policy))||(data.relay&&data.plant<3))throw Error('车间')
 if(data.tool===undefined)data.tool=0
 if(data.tool>2)throw Error('副武器')
 const validNum=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 for(const [field,value] of Object.entries(model)){
  const n=data[field]
  if(Array.isArray(value)){
   if(!Array.isArray(n)||n.length!==value.length||!n.every(x=>validNum(x)))throw Error(field)
  }else if(typeof value==='boolean'){
   if(typeof n!=='boolean')throw Error(field)
  }else if(!(field==='mod'&&n===-1)&&!validNum(n))throw Error(field)
  model[field]=n
 }
 const {branch,recipe,supply,items,parts,billet,ratio,feed,trek,buffs,clears,record}=model
 const {events,risk,packMode,keep,crates,batches}=model
 if([0,1,2].some(i=>!extra.tree.slotValid(model,model['slot'+i])))throw Error('配装方案')
 if(!extra.tree.valid(model))throw Error('技能树')
 if(model.bays.some((n,i)=>n>1||n&&i>=model.plant))throw Error('设备')
 if(!extra.charms.valid(model))throw Error('遗物')
 const seen=events.filter(Boolean)
 if(events.some((v,j)=>v>=extra.events.length||j>trek&&v)||new Set(seen).size!==seen.length||
  risk&&!events[trek]||seen.length&&!model.won&&!model.loop)throw Error('事件')
 if(packMode>2||keep>3||crates>3||crates>batches||model.plant<3&&(packMode||crates||batches))throw Error('联装')
 if(branch>=3&&model.lv[0]<branch)throw Error('分支')
 if(model.mastery.some(n=>n>1)||model.mastery.reduce((a,b)=>a+b,0)>clears)throw Error('专精')
 if(recipe>4||supply>3||items.some(n=>n>6)||parts>3||billet>60||ratio<1||ratio>3||feed>3||
  model.plant<2&&(recipe||supply||items.some(Boolean)||parts||billet||feed||model.packedTotal))throw Error('装配')
 if(trek>2||buffs.some((n,i)=>n>3||i>=trek&&n||i<trek-1&&!n)||buffs[0]&&buffs[0]===buffs[1]||
  !model.won&&!model.loop&&(trek||clears||record))throw Error('远征')
 const cap=model.loop||model.won?12+Math.floor(model.depth/2):6
 if(model.patents.some(n=>n>cap)||model.depth>36||model.auto>4||model.floor>2||
   model.auto&&model.plant!==3||model.depth&&!model.won&&!model.loop||
   (model.patents.some(Boolean)||model.auto)&&!model.loop&&model.open<3)throw Error('总部')
 if(model.stage>model.open||model.open>=api.zones.length||model.mod>=api.mods.length||model.loop>99)throw Error('区域')
 if(model.won&&model.open!==5)throw Error('结局')
 if(!model.loop&&!model.won&&model.mod>=model.open)throw Error('核心')
 if(model.lv.some((n,i)=>n>api.upgrades[i][3]))throw Error('等级')
 if(model.progress.some((n,i)=>n>api.zones[i][3])||model.delivered.some((n,i)=>n>api.orders[i]))throw Error('订单')
 return model
}
function downloadSave(){
 const url=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}))
 const link=document.createElement('a')
 link.href=url;link.download='怪物回收公司-第'+(s.loop+1)+'周目-'+s.runs+'班.json'
 link.click();setTimeout(()=>URL.revokeObjectURL(url),1500)
}
let imported
function selectSave(){
 const picker=document.createElement('input')
 picker.type='file';picker.accept='.json'
 picker.onchange=async()=>{
  const file=picker.files[0]
  if(!file)return
  try{
   if(file.size>100000)throw Error()
   const data=validated(await file.text())
   if(g.r||modal.hidden)return
   imported=data
   show('替换当前存档？','<p>将恢复第 '+(data.loop+1)+' 周目 · '+zones[data.stage][0]+'，累计出勤 '+data.runs+' 次。请先导出需要保留的旧进度。</p>',btn('options','取消')+btn('restore','确认导入','primary'))
  }catch{toast('存档格式不正确，当前进度已保留。')}
 }
 picker.click()
}
if(typeof module!=='undefined')module.exports=validated
