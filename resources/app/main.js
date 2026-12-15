const {app,BrowserWindow,Menu,session,ipcMain,WebContentsView}=require('electron')
const path=require('node:path')
const sites=['https://www.eden-chat.com/','https://lunatalk.chat/']
const labels=['에덴','루나톡']
const secure={sandbox:true,contextIsolation:true,nodeIntegration:false,webSecurity:true,webviewTag:false}
let editor
function allowed(url,i){
 try{
 const u=new URL(url),host=new URL(sites[i]).hostname.replace(/^www\./,'')
 return u.protocol==='https:'&&!u.port&&[host,'google.com','firebaseapp.com','supabase.co','clerk.accounts.dev'].some(d=>u.hostname===d||u.hostname.endsWith('.'+d))
 }catch{return false}
}
function protect(w,i){
 const c=w.webContents
 w.on('page-title-updated',e=>e.preventDefault())
 const title=(url,info='')=>{if(!w.isDestroyed())w.setTitle(labels[i]+'   |   '+(allowed(url,i)?new URL(url).origin:'연결 대기')+'   '+info+'   ·   달마루')}
 c.on('did-navigate',(_,url)=>title(url))
 c.on('did-fail-load',(_,code,msg,url,main)=>{if(main&&code!==-3)title(url,'연결 실패 '+code)})
 for(const event of ['will-navigate','will-redirect'])c.on(event,(e,url)=>{
 const target=e.url||url
 if(!allowed(target,i)){e.preventDefault();title(c.getURL(),'지원 범위 밖의 주소로 이동 중단')}
 })
 c.setWindowOpenHandler(({url})=>allowed(url,i)||url==='about:blank'?{action:'allow',overrideBrowserWindowOptions:{width:820,height:760,webPreferences:{...secure,session:c.session}}}:{action:'deny'})
 c.on('did-create-window',child=>{child.removeMenu();protect(child,i)})
}
const fs=require('node:fs')
const tasks=new Set(require('./registry.json'))
const tabs=new Map()
let activeId,web=false,panel=true,width=374,bar,side
const current=()=>tabs.get(activeId)
const site=url=>sites.findIndex((base,i)=>{
 try{const d=new URL(base).hostname.replace(/^www\./,''),h=new URL(url).hostname;return allowed(url,i)&&(h===d||h.endsWith('.'+d))}catch{return false}
})
function meta(t){
 const c=t.c
 return {id:c.id,openerTabId:t.parent,url:c.getURL(),title:labels[t.i]+' · '+(c.getTitle()||'홈'),active:c.id===activeId,status:c.isLoadingMainFrame()?'loading':'complete'}
}
let pending
function state(){
 clearTimeout(pending);pending=setTimeout(renderState,65)
}
function renderState(){
 if(!web||!bar||bar.webContents.isDestroyed())return
 const t=current(),url=t?.c.getURL()||''
 let display=''
 try{const u=new URL(url);display=u.origin+(site(url)>=0?u.pathname:'')}catch{}
 if(panel)side.webContents.send('state',{navigation:true})
 bar.webContents.send('state',{tabs:[...tabs.values()].map(meta),url:display,zoom:Math.round(100*(t?.c.getZoomFactor()||1)),panel})
}
function layout(){
 if(!side||editor.isDestroyed())return
 const [w,h]=editor.getContentSize(),r=panel?Math.min(width,Math.floor(w*.45)):0
 bar.setBounds({x:0,y:0,width:w,height:84});bar.setVisible(web)
 side.setBounds({x:w-r,y:84,width:r||width,height:Math.max(1,h-84)});side.setVisible(web&&panel)
 for(const t of tabs.values()){
 const show=web&&t===current()
 t.v.setVisible(show)
 if(show||!t.v.getBounds().width)t.v.setBounds({x:0,y:84,width:w-r,height:Math.max(1,h-84)})
 }
 state()
}
function focusTab(id){
 if(!tabs.has(id))throw Error('닫힌 탭입니다.')
 activeId=id;layout();if(web)current().c.focus()
}
function closeTab(id){
 const t=tabs.get(id);if(!t)return
 tabs.delete(id);editor.contentView.removeChildView(t.v)
 if(!t.c.isDestroyed())t.c.close()
 if(activeId===id)activeId=[...tabs.keys()].at(-1)
 if(!tabs.size)web=false
 layout()
}
function addTab(url,activate=true,parent=activeId){
 const i=site(url);if(i<0)throw Error('에덴·루나톡 HTTPS 주소만 열 수 있어요.')
 const ses=session.fromPartition('persist:storydesk-lab-'+i)
 ses.setPermissionRequestHandler((_c,_p,cb)=>cb(false))
 ses.setPermissionCheckHandler(()=>false)
 const v=new WebContentsView({webPreferences:{...secure,session:ses,backgroundThrottling:true,...(i?{preload:path.join(__dirname,'luna.js')}:{})}})
 const c=v.webContents,id=c.id,t={v,c,parent,i}
 tabs.set(id,t);editor.contentView.addChildView(v)
 for(const ev of ['will-navigate','will-redirect'])c.on(ev,(e,u)=>{if(!allowed(e.url||u,i))e.preventDefault()})
 c.setWindowOpenHandler(({url})=>{
 if(site(url)===i&&!/auth|login|oauth|sign-in/i.test(url)){
 setImmediate(()=>addTab(url,true,id));return {action:'deny'}
 }
 return allowed(url,i)||url==='about:blank'?{action:'allow',overrideBrowserWindowOptions:{width:820,height:760,webPreferences:{...secure,session:ses,preload:undefined}}}:{action:'deny'}
 })
 c.on('did-create-window',child=>{child.removeMenu();protect(child,i)})
 for(const ev of ['did-navigate','did-navigate-in-page','page-title-updated','did-stop-loading'])c.on(ev,state)
 c.on('destroyed',()=>{if(!editor.isDestroyed()&&tabs.has(id))closeTab(id)})
 if(activate)activeId=id
 layout();c.loadURL(url).catch(()=>{});return meta(t)
}
const enter=()=>{web=true;if(!current())addTab(sites[0]);layout();side.webContents.send('state',{})}
const leave=()=>{web=false;layout();editor.webContents.focus()}
const invokeEditor=(method,arg=null)=>editor.webContents.executeJavaScript('window.'+method+'('+JSON.stringify(arg)+')')
ipcMain.handle('desk',async(e,op,a,b,args,world)=>{
 if(e.senderFrame!==e.sender.mainFrame)throw Error('접근 불가')
 if(e.sender===editor.webContents){if(op==='release')return require('./release').release(editor,a);if(op==='web'){if(a)panel=true;enter();if(a)side.webContents.send('state',{extract:true})}return}
 if(e.sender===bar.webContents){
 const t=current(),c=t?.c
 switch(op){
 case 'edit':return leave()
 case 'eden':case 'luna':return addTab(sites[+(op==='luna')])
 case 'close':return closeTab(a)
 case 'focus':return focusTab(a)
 case 'toggle':panel=!panel;return layout()
 case 'size':panel=true;width=width===374?460:width===460?320:374;return layout()
 case 'back':if(c.navigationHistory.canGoBack())c.navigationHistory.goBack();break
 case 'forward':if(c.navigationHistory.canGoForward())c.navigationHistory.goForward();break
 case 'refresh':c.reload();break
 case 'home':return c.loadURL(sites[t.i])
 case 'go':{const u=a.trim().startsWith('https://')?a.trim():'https://'+a.trim()
 if(site(u)<0)throw Error('에덴·루나톡 주소를 입력하세요.')
 if(site(u)!==t.i)return addTab(u)
 return c.loadURL(u)}
 case 'plus':case 'minus':c.setZoomFactor(Math.max(.5,Math.min(2,c.getZoomFactor()+(op==='plus'?.1:-.1))));state()
 }
 return
 }
 if(e.sender!==side.webContents)throw Error('접근 불가')
 switch(op){
 case 'list':return invokeEditor('deskProjects')
 case 'project':return invokeEditor('deskRead',a)
 case 'import':{const name=await invokeEditor('deskImport',a);leave();return name}
 case 'query':return [...tabs.values()].map(meta).filter(t=>!a.active||t.active)
 case 'create':return addTab(a.url,a.active!==false)
 case 'remove':return closeTab(a)
 case 'update':focusTab(a);return meta(current())
 case 'get':if(!tabs.has(a))throw Error('탭이 닫혔어요.');return meta(tabs.get(a))
 case 'script':{
 const t=tabs.get(a)
 if(!t||site(t.c.getURL())!==t.i||!tasks.has(b))throw Error('제작 화면에서 다시 감지하세요.')
 if((args?.[0]==='jsx'&&b.startsWith('async function readScreen')||b.startsWith('async function codeEditor'))&&t.i===0&&web&&current()===t)t.c.focus()
 const code='(()=>{if(location.origin!=='+JSON.stringify(new URL(t.c.getURL()).origin)+')throw Error("주소 변경");return ('+b+').apply(null,'+JSON.stringify(args||[])+')})()'
 const result=world==='MAIN'?await t.c.executeJavaScript(code):await t.c.executeJavaScriptInIsolatedWorld(1001,[{code}])
 return [{result}]
 }
 }
})
// Keep the previous name for compatibility with existing projects and site sessions.
app.setPath('userData',path.join(app.getPath('appData'),'StoryDesk Login Lab'))
if(!app.requestSingleInstanceLock())app.quit()
else app.whenReady().then(async()=>{
 Menu.setApplicationMenu(null)
 const local={...secure,preload:path.join(__dirname,'local.js')}
 editor=new BrowserWindow({icon:path.join(__dirname,"moon.png"),width:1520,height:960,minWidth:1020,minHeight:640,backgroundColor:'#15151f',webPreferences:local})
 function protectLocal(c){
 c.on('will-navigate',e=>e.preventDefault())
 c.setWindowOpenHandler(()=>({action:'deny'}))
 }
 protectLocal(editor.webContents)
 function makeView(){
 const v=new WebContentsView({webPreferences:local})
 protectLocal(v.webContents);v.setVisible(false);editor.contentView.addChildView(v);return v
 }
 bar=makeView();side=makeView()
 let frame;editor.on('resize',()=>{if(!frame)frame=setTimeout(()=>{frame=null;layout()},20)})
 editor.on('closed',()=>{for(const v of [side,bar,...[...tabs.values()].map(t=>t.v)])if(!v.webContents.isDestroyed())v.webContents.close();app.quit()})
 await Promise.all([bar.webContents.loadFile('bar.html'),side.webContents.loadFile('panel.html')])
 await editor.loadFile('editor.html')
 layout()
})
