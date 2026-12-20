const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(String(e)))
  const click=a=>p.locator('[data-do="'+a+'"]:visible').last().click({timeout:3000})
  const key=k=>p.keyboard.press(k)
  await p.goto(pathToFileURL(path.resolve(__dirname,'..',process.env.ENTRY||'index.html')).href)
  await click('title');await key('Enter')
  await key('u')
  assert(await p.locator('[data-do=investNode]').isDisabled())
  await click('inspect10')
  assert.equal(await p.locator('.requirements button').count(),2)
  await key('Escape')
  await click('options')
  const chooser=p.waitForEvent('filechooser')
  await click('import')
  const old=require('../game').fresh()
  delete old.talents;old.cash=200000
  await (await chooser).setFiles({name:'legacy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))})
  await click('restore')
  await key('u');await click('inspect0')
  for(let i=0;i<6;i++)await key('Enter')
  assert.equal(await p.evaluate(()=>s.lv[0]),6)
  await key('k');await key('ArrowDown');await key('Enter')
  await key('ArrowDown');await key('Enter')
  assert.equal(await p.evaluate(()=>s.talents[0]),2)
  await click('retrain');await click('node43');await click('allocate');await click('useWeapon')
  for(const [width,height] of [[800,480],[1280,720],[1920,1080],[2560,1080]]){
   await p.setViewportSize({width,height})
   for(const a of ['node44','node12','inspect10','inspect0']){
    await click(a.startsWith('node')?'tree1':'tree0');await click(a)
    assert(await p.evaluate(()=>{
     const box=document.querySelector('#modal .box')
     return box.scrollHeight<=box.clientHeight+1&&[...box.querySelectorAll('.node,.commands button')].every(el=>{
      const r=el.getBoundingClientRect()
      return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight
     })
    }),width+' '+a)
   }
  }
  await p.reload()
  assert(await p.evaluate(()=>s.talents[4]===3&&s.branch===5&&s.lv[0]===6))
  await key('k');await click('node01');await click('allocate');await click('pair1')
  await key('u');await click('inspect1');await key('Enter');await click('tune01')
  await key('l');await click('record0')
  await click('record0');await click('presets')
  await click('tree1');await click('node01');await click('retrain')
  assert(await p.evaluate(()=>s.supports[4]===0))
  await key('Escape');await p.reload();await key('1')
  assert(await p.evaluate(()=>s.supports[4]===1&&s.tuning[0]===1))
  await click('go');await click('launch');await key('e')
  await p.waitForFunction(()=>g.r?.echo?.radius===46,null,{timeout:2500})
  await key('2');assert(await p.evaluate(()=>s.supports[4]===1))
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
