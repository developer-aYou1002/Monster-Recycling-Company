const {app,BrowserWindow,ipcMain,Menu}=require('electron')
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const profile=path.join(app.getPath('appData'),'MonsterRecyclingCompany')
if(app.isPackaged||!app.commandLine.hasSwitch('user-data-dir'))app.setPath('userData',profile)
const root=app.getPath('userData'),file=path.join(root,'save.json')
const page=path.join(__dirname,'game.html')
const url=pathToFileURL(page).href
let win
if(!app.requestSingleInstanceLock())app.quit()
else{
 app.on('second-instance',()=>{if(win){win.restore();win.focus()}})
 app.on('window-all-closed',()=>app.quit())
 app.whenReady().then(()=>{
  Menu.setApplicationMenu(null)
  const fullscreen=path.join(root,'fullscreen')
  win=new BrowserWindow({title:'怪物回收公司',width:1280,height:720,useContentSize:true,
   minWidth:800,minHeight:480,backgroundColor:'#0b0d1a',show:false,
   fullscreen:process.platform!=='darwin'&&fs.existsSync(fullscreen),icon:path.join(__dirname,'icon.png'),
   webPreferences:{preload:path.join(__dirname,'preload.cjs'),nodeIntegration:false,contextIsolation:true,sandbox:true}})
  const contents=win.webContents
  contents.setWindowOpenHandler(()=>({action:'deny'}))
  contents.on('will-navigate',e=>e.preventDefault())
  contents.on('will-attach-webview',e=>e.preventDefault())
  contents.session.setPermissionRequestHandler((_w,_p,reply)=>reply(false))
  contents.session.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(_d,reply)=>reply({cancel:true}))
  function toggle(){
   const mac=process.platform==='darwin'
   const full=mac?!win.isSimpleFullScreen():!win.isFullScreen()
   if(mac)win.setSimpleFullScreen(full)
   else win.setFullScreen(full)
   try{if(full)fs.writeFileSync(fullscreen,'1');else fs.rmSync(fullscreen,{force:true})}catch{}
  }
  const trusted=e=>e.sender===contents&&e.senderFrame?.url===url
  ipcMain.on('display',e=>{if(trusted(e))toggle()})
  ipcMain.on('exit',e=>{if(trusted(e))win.close()})
  ipcMain.on('profile',(e,data)=>{
   e.returnValue=handle(e,data)
  })
  function handle(e,data){
   if(!trusted(e))return false
   try{
    if(data===undefined)return fs.existsSync(file)?fs.readFileSync(file,'utf8'):null
    if(typeof data!=='string'||data.length>100000||!Array.isArray(JSON.parse(data).lv))return false
    fs.writeFileSync(file+'.tmp',data,{flush:true})
    fs.renameSync(file+'.tmp',file)
    return true
   }catch{return false}
  }
  win.once('ready-to-show',()=>{win.show();if(process.platform==='darwin'&&fs.existsSync(fullscreen))win.setSimpleFullScreen(true)})
  win.loadFile(page)
 })
}
