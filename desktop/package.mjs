// Run after extracting the official Electron distribution into a clean staging folder.
import * as R from 'resedit'
import {PNG} from 'pngjs'
import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const here=path.dirname(fileURLToPath(import.meta.url)),base=path.dirname(here)
const work=path.resolve(process.argv[2])
if(fs.readFileSync(path.join(work,'version'),'utf8').trim()!=='45.8.2')throw Error('Expected Electron 45.8.2')
execFileSync(process.execPath,[path.join(base,'build.cjs')])
const resources=path.join(work,'resources'),app=path.join(resources,'app')
fs.mkdirSync(app,{recursive:true})
for(const file of ['main.cjs','preload.cjs','package.json'])fs.copyFileSync(path.join(here,'app',file),path.join(app,file))
fs.copyFileSync(path.join(base,'怪物回收公司.html'),path.join(app,'game.html'))
fs.rmSync(path.join(resources,'default_app.asar'),{force:true})
const sheet=PNG.sync.read(fs.readFileSync(path.join(base,'art/crew14.png')))
function icon(n){
 const img=new PNG({width:n,height:n})
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=Math.floor(x*48/n),v=Math.floor(y*48/n)
  const off=4*(v*sheet.width+u)
  sheet.data.copy(img.data,4*(y*n+x),off,off+4)
 }
 return PNG.sync.write(img)
}
fs.writeFileSync(path.join(app,'icon.png'),icon(256))
const target='MonsterRecyclingCompany.exe'
const original=path.join(work,'electron.exe')
const exe=R.NtExecutable.from(fs.readFileSync(original),{ignoreCert:true}),res=R.NtExecutableResource.from(exe)
R.Resource.IconGroupEntry.replaceIconsForResource(res.entries,1,1033,[16,32,48,64,128,256].map(n=>R.Data.RawIconItem.from(icon(n),n,n,32)))
const [vi]=R.Resource.VersionInfo.fromEntries(res.entries)
vi.setFileVersion(2,1,0,0,1033);vi.setProductVersion(2,1,0,0,1033)
for(const lang of vi.getAllLanguagesForStringValues())vi.setStringValues(lang,{
 FileDescription:'怪物回收公司',ProductName:'Monster Recycling Company',
 CompanyName:'',InternalName:'MonsterRecyclingCompany',OriginalFilename:target})
vi.outputToResourceEntries(res.entries)
res.outputResource(exe)
fs.writeFileSync(path.join(work,target),Buffer.from(exe.generate()))
fs.unlinkSync(original)
