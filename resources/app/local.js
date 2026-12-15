const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('desktop',{call:(op,...args)=>ipcRenderer.invoke('desk',op,...args),listen:fn=>ipcRenderer.on('state',(_,data)=>fn(data))})
document.addEventListener('click',e=>{if(e.isTrusted&&e.target.id==='labLaunch')ipcRenderer.invoke('desk','web',!!document.getElementById('welcome'))},true)
