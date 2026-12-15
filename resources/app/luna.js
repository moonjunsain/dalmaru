const {contextBridge}=require('electron')
if(process.isMainFrame&&location.protocol==='https:'&&/(^|\.)lunatalk\.chat$/.test(location.hostname))
contextBridge.executeInMainWorld({func:()=>{// Keep success receipts across same-tab redirects and early references to alert.
(()=>{
 const native=window.alert
 const allowed=new Set(['로어북이생성되었습니다.','항목이수정되었습니다.','수정되었습니다.안전검사를통과해바로반영됩니다.','수정되었습니다.'])
 window.alert=function(message){
  try{
   const pending=JSON.parse(sessionStorage.getItem('sd9.pending')||'null')
   if(pending&&allowed.has(String(message).replace(/\s/g,''))&&Date.now()<pending.until&&pending.messages.includes(String(message).replace(/\s/g,''))){
    sessionStorage.removeItem('sd9.pending')
    sessionStorage.setItem('sd9.ok',pending.token)
    return
   }
  }catch{}
  return native.call(window,message)
 }
})()
}})