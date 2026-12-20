const {chromium}=require('playwright-core')
const path=require('node:path'),{pathToFileURL}=require('node:url')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true})
const p=await b.newPage({viewport:{width:1440,height:900}})
p.on('pageerror',console.error)
await p.goto(pathToFileURL(path.join(__dirname,'../怪物回收公司.html')).href)
await p.click('#go');await p.click('[data-do="launch"]')
console.log("平均帧率 / 帧间隔 P95 毫秒 / 击杀 / 音频",await p.evaluate(async()=>{
 // 仅压测使用满级配置，独立临时浏览器不会覆盖用户存档。
 g.finish();s.stage=s.open=5;s.lv=upgrades.map(u=>u[3]);start()
 for(let i=0;i<80;i++)g.spawn()
 const begin=performance.now(),initial=frame
 const times=[];let prev=begin
 await new Promise(resolve=>{
  function measure(t){times.push(t-prev);prev=t;if(t-begin>6000)resolve();else requestAnimationFrame(measure)}
  requestAnimationFrame(measure)
 })
 return [Math.round((frame-initial)/6),times.sort((a,b)=>a-b)[Math.floor(times.length*.95)],g.r?.kills,audio.state]
}))
await b.close()
})()
