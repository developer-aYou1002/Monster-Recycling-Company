const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.addInitScript(()=>{
  let raf,now=0,seed=103
  window.requestAnimationFrame=cb=>{raf=cb}
  Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
  window.ticks=n=>{for(let i=0;i<n;i++)raf(now+=100)}
 })
 await page.goto(pathToFileURL(path.join(__dirname,'..',process.env.ENTRY||'index.html')).href)
 const shot=async name=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})}
 const click=a=>page.locator('[data-do="'+a+'"]:visible').last().click({timeout:2000})
 await click('go');await click('launch')
 await page.evaluate(()=>ticks(71))
 await shot('pads')
 const fly=async i=>page.evaluate(i=>{
  const press=(code,on)=>document.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
  for(let n=0;n<105&&g.r?.pads.length;n++){
   const r=g.r,p=r.pads[i],dx=p.x-r.x,dy=p.y-r.y
   press('KeyW',dy< -6);press('KeyS',dy>6);press('KeyA',dx< -6);press('KeyD',dx>6)
   ticks(1)
  }
  for(const code of ['KeyW','KeyS','KeyA','KeyD'])press(code,false)
  return g.r?.stops
 },i)
 assert.deepEqual(await fly(0),[0])
 await page.evaluate(()=>ticks(4))
 await shot('ship')
 await page.evaluate(()=>{while(g.r&&g.r.elapsed<24.2)ticks(1)})
 await shot('second')
 assert.deepEqual(await fly(1),[0,1])
 await page.evaluate(()=>ticks(4))
 await shot('combo')
 await page.keyboard.press('Space')
 assert.equal(await page.evaluate(()=>g.r.free),7)
 await click('return')
 await shot('bill')
 const a=await page.locator('.focus').getAttribute('data-do')
 await click(a)
 assert(await page.locator('#workbench .selected').isVisible())
 assert.equal(await page.locator('#workbench .selected').getAttribute('data-do'),'inspect'+a.slice(5))
 assert.deepEqual(errors,[])
 console.log('实机输入通过：两站停靠、免费弹、结算、跳转建议')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
