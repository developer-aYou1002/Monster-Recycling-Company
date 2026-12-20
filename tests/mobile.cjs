// Chrome 真触点协议，独立新档。无需依赖本机已有存档。
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const c=await page.context().newCDPSession(page),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(require('path').resolve(process.env.ENTRY||'怪物回收公司.html')).href)
  const tap=id=>page.locator('[data-do="'+id+'"]:visible').last().tap({timeout:2500})
  const point=async(id,n)=>{
   const b=await page.locator('[data-pad="'+id+'"]').boundingBox()
   const viewport=page.viewportSize()
   assert(b.x>=0&&b.y>=0&&b.x+b.width<=viewport.width+1&&b.y+b.height<=viewport.height+1)
   return {x:b.x+b.width/2,y:b.y+b.height/2,id:n}
  }
  const touch=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
  await tap('go');await tap('launch')
  for(const [width,height] of [[390,844],[844,390],[320,568],[667,375]]){
   if(width!==390){
    await page.setViewportSize({width,height})
    await tap('resume')
   }
   const stick=await point('move',1),alt=await point('alt',2)
   await point('skill',3);await point('swap',4)
   const origin=await page.evaluate(()=>g.r.x)
   await touch('Start',stick,alt)
   await touch('Move',{...stick,x:stick.x+30},alt)
   await page.waitForFunction(x=>g.r.x>x+4&&input().alt,origin,{timeout:1600})
   await touch('Cancel')
   assert(await page.evaluate(()=>{const i=input();return !i.x&&!i.y&&!i.alt&&!i.skill&&!i.aim}))
   console.log('触控通过',width,height)
  }
  await tap('pause');await tap('return')
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
