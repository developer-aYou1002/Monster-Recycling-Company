// 仅加速浏览器帧时钟。按键、购买、结算及存档均经正式界面，禁止修改游戏状态。
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 await page.addInitScript(()=>{
  let time=0,callback
  window.requestAnimationFrame=cb=>{callback=cb}
  window.nextFrame=()=>callback(time+=100)
  let seed=137
  Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 })
 await page.goto(pathToFileURL(path.join(__dirname,'..',process.env.ENTRY||'index.html')).href)
 const run=fn=>page.evaluate(fn)
 const click=a=>page.locator('[data-do="'+a+'"]:visible').last().click({timeout:3000})
 const shot=async name=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})}
 await run(()=>nextFrame())
 await shot('factory')
 await click('options');await click('mute');await click('back')
 await click('guide');await shot('guide');await click('book');await click('guide');await click('back')
 await click('go');await click('launch')
 await page.mouse.move(700,285);await page.mouse.down()
 await run(()=>nextFrame());await page.mouse.up()
 await page.keyboard.press('Escape');await click('resume')
 await click('return');await click('back')
 await click('line');await click('back')
 let win=false,seen=new Set(),runs=0
 for(;runs<60&&!win;runs++){
  await click('go')
  const step=async()=>run(()=>{
   function key(code,on){document.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))}
   for(let i=0;i<800&&g.r;i++){
    const r=g.r,a=r.elapsed*1.4
    const dx=Math.cos(a)*86+240-r.x,dy=Math.sin(a)*65+144-r.y
    key('KeyD',dx>4);key('KeyA',dx< -4);key('KeyS',dy>4);key('KeyW',dy< -4)
    key('Space',r.cargo.length>=g.stat(5)-1)
    const boss=r.boss
    nextFrame()
    if(!boss&&g.r?.boss)return true
   }
   return false
  })
  if(await step()){
   const z=await run(()=>s.stage)
   if(!seen.has(z))await shot('boss'+z)
   seen.add(z);await step()
  }
  if(await run(()=>!!finale)){
   await run(()=>{for(let i=0;i<9;i++)nextFrame()})
   await shot('core'+(seen.size-1))
   await run(()=>{for(let i=0;i<8;i++)nextFrame()})
  }
  const data=await run(()=>[s.stage,s.won,s.kills,s.cash,s.progress[s.stage],s.delivered[s.stage]])
  win=data[1]
  console.log(runs+1,...data)
  assert(await run(()=>!g.r&&!modal.hidden))
  if(win)await shot('victory')
  await click('back')
  if(process.env.SWAP){
   const tool=await run(()=>s.stage>=4?2:s.stage>=2?1:0)
   if(await run(()=>s.tool)!==tool){
    await click('designs')
    await shot('design'+tool)
    if(await page.locator('[data-do="equip'+tool+'"]').count())await click('equip'+tool)
    else await click('back')
   }
  }
  if(runs===2){
   const before=await run(()=>JSON.stringify(s))
   await page.reload()
   assert.equal(await run(()=>JSON.stringify(s)),before)
  }
  await run(()=>{
   const tap=id=>document.querySelector('[data-do="'+id+'"]').click()
   for(let i=0;i<60;i++)nextFrame()
   for(let j=0;j<80;j++){
    const list=s.lv.map((n,i)=>[i,g.cost(i)*[.4,.85,.3,1,1.5,1,2,2,.9,3,.55,4][i]]).filter(([i])=>g.cost(i)<=s.cash)
    if(!list.length)break
    const i=list.sort((a,b)=>a[1]-b[1])[0][0]
    tap('tab'+Math.floor(i/4));tap('buy'+i)
   }
  })
 }
 assert(win);assert.equal(seen.size,6)
 if(process.env.SWAP){
  assert(await run(()=>s.tool===2))
  await click('designs');await shot('research');await click('back')
 }
 await click('mods');await shot('chips');await click('chip5')
 await click('options')
 const download=page.waitForEvent('download')
 await click('export')
 const file=await (await download).path()
 await click('reset');await click('erase');await click('options')
 const dialog=page.waitForEvent('filechooser')
 await click('import');await (await dialog).setFiles(file)
 await click('restore')
 assert(await run(()=>s.mod===5&&s.won&&s.open===5))
 await click('map');await click('loop');await click('again')
 assert(await run(()=>s.loop===1&&s.open===0&&s.stage===0&&s.mod===5&&!s.won))
 await click('go');await run(()=>nextFrame());await click('return');await click('back')
 await click('options');await click('reset');await click('erase')
 assert(await run(()=>s.loop===0&&s.kills===0&&!s.help))
 assert.deepEqual(errors,[])
 console.log('通过全部区域、通关、周目及重置',runs)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
