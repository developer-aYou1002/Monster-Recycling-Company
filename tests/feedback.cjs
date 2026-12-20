// 从正常开局实际点击罐体，用命中事件的状态验证两种特效设置，避免依赖偶然的截图帧。
const {chromium}=require('playwright-core')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const calm of [false,true]){
   const p=await browser.newPage({viewport:{width:960,height:540}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.addInitScript(()=>{
    let raf,now=0
    window.requestAnimationFrame=fn=>{raf=fn}
    window.step=()=>raf(now+=16)
   })
   await p.goto(pathToFileURL(path.join(__dirname,'..',process.env.ENTRY||'index.html')).href)
   const click=name=>p.locator('[data-do="'+name+'"]:visible').last().click()
   if(calm){await click('options');await click('calm');await click('back')}
   await click('go');await click('launch')
   await p.mouse.move(730,382);await p.mouse.down()
   const result=await p.evaluate(()=>{
    for(let i=0;i<60&&!g.r.detonations;i++)step()
    const r=g.r,t=r.time
    const info={boom:r.detonations,flash:sceneFx.events.some(p=>p.type==='tank'),kick:sceneFx.kick,calm:s.calm}
    step();info.stopped=r.time===t
    for(let i=0;i<35;i++)step()
    info.moved=r.time<t;info.rested=sceneFx.kick===0
    return info
   })
   assert.equal(result.calm,calm);assert.equal(result.boom,1)
   assert.equal(result.flash,!calm);assert.equal(result.stopped,!calm)
   assert.equal(result.kick>0,!calm);assert(result.moved&&result.rested)
   assert.deepEqual(errors,[]);await p.close()
  }
  console.log('引爆、停顿恢复、镜头复位和减少特效通过')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
