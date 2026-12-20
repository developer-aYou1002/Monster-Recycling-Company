// Only use the Windows packaged profile on a fresh hosted runner.
// For a local macOS check, supply the matching Electron executable as argument 2.
const { _electron }=require('playwright-core')
const assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs')
const root=path.resolve(process.argv[2]),runtime=process.argv[3]
if(!runtime){
 assert.equal(process.platform,'win32')
 assert.equal(process.env.GITHUB_ACTIONS,'true')
 assert(!fs.existsSync(path.join(process.env.APPDATA,'MonsterRecyclingCompany')))
}
const profile=fs.mkdtempSync(path.join(root,'..','qa-'))
async function run(restart){
 const app=await _electron.launch({
  executablePath:runtime||path.join(root,'MonsterRecyclingCompany.exe'),
  args:runtime?[path.join(root,'resources','app'),'--user-data-dir='+profile]:[]
 })
 try{
  const p=await app.firstWindow(),errors=[]
  p.setDefaultTimeout(10000)
  p.on('pageerror',e=>errors.push(e.message))
  const click=a=>p.locator('[data-do="'+a+'"]:visible').last().click()
  await click('enterGame')
  assert(await p.evaluate(()=>!!window.desktopGame&&typeof require==='undefined'&&!failed))
  assert.equal(await p.evaluate(()=>s.runs),restart?1:0)
  await p.keyboard.press('l')
  if(!restart){
   await click('record0')
   await p.locator('[data-do=apply0]').waitFor()
  }
  await click('apply0')
  await p.locator('#go').waitFor()
  if(!restart){
   await p.keyboard.press('u')
   assert.equal(await p.locator('#workbench .node').count(),12)
   await p.keyboard.press('k')
   assert.equal(await p.locator('.fork .node:not(.origin)').count(),20)
   await p.keyboard.press('Escape')
   await click('go');await click('launch')
   await p.keyboard.down('d')
   await p.waitForFunction(()=>g.r?.x>255)
   await p.keyboard.up('d')
   await click('return');await click('back')
  }
  assert.deepEqual(errors,[])
  console.log(restart?'Saved shift restored':'Desktop, research and first shift passed')
 }finally{await app.close()}
}
run(false).then(()=>run(true)).catch(e=>{console.error(e);process.exitCode=1})
