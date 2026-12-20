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
 if(process.env.DEEP||process.env.TREK){
  await click('plant')
  for(let i=0;i<3;i++)await click('expand')
  await click('policy3');await click('relay');await click('back')
  await click('office');await click('floor2');await click('auto4')
  await shot('office');await click('back')
  assert(await run(()=>s.plant===3&&s.auto===4&&s.policy===3&&s.relay))
  for(let level=1;level<=36;level++){
   await click('evolve');await click('branch'+(level%2?1:2))
   await click('office');await click('deep')
   const result=await run(()=>{
    const press=(code,on)=>document.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
    const hud=document.querySelector('#hud'),b=hud.getBoundingClientRect()
    function aimAt(e,kind){
     hud.dispatchEvent(new PointerEvent(kind,{pointerId:1,clientX:b.x+b.width*e.x/480,clientY:b.y+b.height*e.y/270,bubbles:true}))
    }
    press('KeyE',true);press('Space',true)
    let casts=0,elapsed=0
    for(let n=0;n<370&&g.r;n++){
     const r=g.r,t=r.elapsed*1.6
     press('KeyD',Math.cos(t)>.2);press('KeyA',Math.cos(t)<-.2)
     press('KeyS',Math.sin(t)>.2);press('KeyW',Math.sin(t)<-.2)
     aimAt(r.boss,n?'pointermove':'pointerdown')
     casts=r.casts;elapsed=r.elapsed
     nextFrame()
    }
    for(let i=0;i<32;i++)nextFrame()
    return [s.depth,casts,Math.round(elapsed*10)/10,s.cash,s.patents,s.lv[0]]
   })
   console.log('合约',level,JSON.stringify(result))
   assert.equal(result[0],level);assert(result[1]>0)
   if(level===36)await shot('lastContract')
   await click('back');await click('tab0')
   if(await run(()=>s.cash>=g.cost(0)))await click('buy0')
  }
  await click('office');assert.equal(await page.locator('[data-do="deep"]').count(),0)
  await click('back')
 }
 if(process.env.TREK){
  // 从 36 层结算存档继续。所有配装、自动制造、段间选择均通过按钮完成。
  await click('assembly');await click('ratio2');await click('recipe4');await click('supply2');await click('back')
  for(let stage=0;stage<3;stage++){
   await click('evolve')
   await click('bundle'+(stage+3))
   await click('trek')
   const family=process.env.FAMILY===undefined?1:Number(process.env.FAMILY)
   await click('take'+family)
   assert(await run(()=>s.relics[s.trek]>0&&s.offer.every(n=>n===0)))
   if(stage===1){
    await click('perk1');await click('back');await page.reload()
    assert(await run(()=>s.trek===1&&s.buffs[0]===1&&s.recipe===4&&s.relics[1]>0))
    await click('trek');await click('depart')
    await click('return');await click('trek')
    assert(await run(()=>s.trek===1&&s.buffs[0]===1))
   }
   if(stage===2)await click('perk3')
   await click('depart')
   const report=await run(()=>{
    const key=(code,on)=>document.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
    const board=document.querySelector('#hud'),b=board.getBoundingClientRect()
    let elapsed=0
    for(let i=0;i<350&&g.r;i++){
     const r=g.r,p=r.beacon||r.boss||{x:240+Math.cos(i*.18)*90,y:144+Math.sin(i*.18)*65}
     key('KeyD',p.x>r.x+7);key('KeyA',p.x<r.x-7)
     key('KeyS',p.y>r.y+7);key('KeyW',p.y<r.y-7)
     key('KeyE',true);key('Space',!!r.boss||i%8===0)
     if(r.boss)board.dispatchEvent(new PointerEvent(i?'pointermove':'pointerdown',{pointerId:1,clientX:b.x+b.width*p.x/480,clientY:b.y+b.height*p.y/270,bubbles:true}))
     elapsed=r.elapsed;nextFrame()
    }
    for(let i=0;i<45;i++)nextFrame()
    return [s.trek,s.clears,s.packedTotal,s.mastery,Math.round(elapsed*10)/10]
   })
   console.log('远征',stage+1,JSON.stringify(report))
   assert.equal(report[0],(stage+1)%3)
   if(!stage)assert(report[2]>0)
   if(stage===2){assert.equal(report[1],1);assert.equal(report[3][4],1);await shot('trekWin')}
   await click('back')
  }
  await click('mods');await click('chip5')
 }
 await click('options')
 const download=page.waitForEvent('download')
 await click('export')
 const file=await (await download).path()
 require("../storage")(require("node:fs").readFileSync(file,"utf8"))
 await click('reset');await click('erase');await click('options')
 const dialog=page.waitForEvent('filechooser')
 await click('import');await (await dialog).setFiles(file)
 await click('restore')
 assert(await run(()=>s.mod===5&&s.won&&s.open===5))
 await click('map');await click('loop');await click('again')
 assert(await run(()=>s.loop===1&&s.open===0&&s.stage===0&&s.mod===5&&!s.won))
 if(process.env.TREK)assert(await run(()=>s.clears===1&&s.mastery[4]===1&&s.recipe===4&&s.packedTotal>0))
 if(process.env.DEEP)assert(await run(()=>s.depth===36&&s.patents[0]>0&&s.auto===4&&s.policy===3))
 await click('go');await run(()=>nextFrame());await click('return');await click('back')
 await click('options');await click('reset');await click('erase')
 assert(await run(()=>s.loop===0&&s.kills===0&&!s.help))
 assert.deepEqual(errors,[])
 console.log('通过全部区域、通关、周目及重置',runs)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
