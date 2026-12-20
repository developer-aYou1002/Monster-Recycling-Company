// Generate SteamPipe configuration only. No credentials or network calls.
const fs=require('node:fs'),path=require('node:path')
const [app,depot,dir]=process.argv.slice(2)
if(!dir||![app,depot].every(id=>/^[1-9][0-9]*$/.test(id)))throw Error('node steam-build.cjs APPID DEPOTID unpacked-directory')
const root=path.resolve(dir),parent=path.dirname(root)
if(!fs.existsSync(path.join(root,'MonsterRecyclingCompany.exe'))||!fs.existsSync(path.join(root,'resources/app/game.html')))throw Error('Please select the extracted PC build')
const build=path.join(parent,'steam-build-'+app)
const quote=p=>p.split(path.sep).join('/')
fs.mkdirSync(path.join(build,'output'),{recursive:true})
fs.writeFileSync(path.join(build,'app_build_'+app+'.vdf'),`"AppBuild"
{
 "AppID" "${app}"
 "Desc" "Monster Recycling Company 2.0 Windows x64"
 "ContentRoot" "${quote(root)}"
 "BuildOutput" "${quote(path.join(build,'output'))}"
 "Depots"
 {
  "${depot}"
  {
   "FileMapping"
   {
    "LocalPath" "*"
    "DepotPath" "."
    "Recursive" "1"
   }
  }
 }
}
`)
console.log(build)
