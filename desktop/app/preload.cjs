const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('desktopGame',{
 read:()=>ipcRenderer.sendSync('profile'),write:data=>ipcRenderer.sendSync('profile',data),
 toggle:()=>ipcRenderer.send('display'),quit:()=>ipcRenderer.send('exit')
})

window.addEventListener('keydown',event=>{
 if(event.code==='F11'||event.altKey&&event.code==='Enter'){
  event.preventDefault()
  event.stopImmediatePropagation()
  if(!event.repeat)ipcRenderer.send('display')
 }
},true)
