// Edition links are local to this workspace. Values are compared in the receiving syntax.
const editionPairs=()=>db.editionPairs??=[]
function autoLinked(a,b){
 return a!==b&&a.id!==b.id&&family(a)===family(b)&&editionPairs().some(pair=>pair.includes(a.id)&&pair.includes(b.id))
}
function peers(a){return db.list.filter(b=>autoLinked(a,b))}
function disconnect(a,b){
 db.editionPairs=editionPairs().filter(pair=>!pair.includes(a.id)||b&&!pair.includes(b.id))
}
const editionFields={body:'본문',keys:'켜는 키워드',ban:'끄는 키워드',desc:'설명',assist:'보조 프롬프트',sceneName:'장면 이름',title:'제목'}
function slot(x,key='body'){return {get:()=>x[key]??'',set:v=>x[key]=v}}
function storySlots(q){
 const wiki=wikiMode(q),isEden=q.platform==='에덴'
 const settings=wiki?wikiDoc(q):q.docs[0],rules=ruleDoc(q),actors=roster(q)
 if(!settings||!rules||!actors)return null
 const marker=/^# \[인물\] 등장인물[ \t]*\n/m
 const cut=()=>wiki?settings.body.search(marker):-1
 const base=()=>cut()<0?settings.body:settings.body.slice(0,cut()).trimEnd()
 const castText=()=>isEden?merged(q):wiki?(cut()<0?'':settings.body.slice(cut()).replace(marker,'').replace(/^\n/,'').replace(/^#{2,4} /gm,h=>h.slice(1))):actors.body
 function setActors(v){
 if(!isEden){
 if(!wiki)actors.body=v
 else settings.body=base()+(v?'\n\n# [인물] 등장인물\n\n'+v.replace(/^(#{1,3}) /gm,'#$1 '):'')
 return
 }
 const parts=parseCast(v)
 for(const a of cast(q)){
 const text=parts.find(y=>y.name===a.name).body
 a.body=a.body.startsWith('# '+a.name+'\n')?text:text.replace(/^# [^\n]+\n/,'')
 }
 }
 function safeActors(v){
 if(v===castText())return true
 if(!isEden)return !wiki||cut()>=0&&settings.body.match(/^# \[인물\] 등장인물[ \t]*$/gm)?.length===1
 const parts=parseCast(v),all=cast(q)
 return parts.length===all.length&&all.length>0&&parts.every((x,i)=>x.name===all[i].name&&x.body.startsWith('# '+x.name+'\n')&&parts.filter(y=>y.name===x.name).length===1)
 }
 function split(v){
 if(isEden||!rules.body)return [v,rules.body]
 if(v===rules.body)return ['',rules.body]
 if(v===base())return [v,'']
 if(v.endsWith('\n\n'+rules.body))return [v.slice(0,-rules.body.length-2),rules.body]
 if(v.startsWith(base()+'\n\n'))return [base(),v.slice(base().length+2)]
 if(!base())return ['',v]
 return null
 }
 return [{get:()=>isEden?base():joinSettings(base(),rules.body),safe:v=>!!split(v),set:v=>{
 const [b,r]=split(v)
 settings.body=b+(cut()<0?'':'\n\n'+settings.body.slice(cut()))
 if(!isEden)rules.body=r
 }},{get:castText,safe:safeActors,set:setActors}]
}
function editionRows(a,b){
 const rows=[],skipped=[],maps=callMap(b,a)
 function add(key,name,left,right,raw=false){
 const incoming=right.get(),issues=new Set()
 const value=raw?incoming:translateCalls(incoming,a,maps,issues)
 const current=left.get()
 rows.push({key,name,left,right,value,current,incoming,issues,allowed:v=>!issues.size&&(!left.safe||left.safe(v))})
 }
 if(a.kind===kinds[0]&&b.kind===kinds[0]){
 const x=storySlots(a),y=storySlots(b)
 if(x&&y){
 add('settings','작품 설정 · 배경과 규칙',x[0],y[0])
 add('actors','등장인물',x[1],y[1])
 }
 }
 for(const group of ['docs','items']){
 const lore=group==='items',pool=b[group]
 const byId=new Map(pool.map(x=>[x.id,x]))
 const identity=x=>lore?x.title:JSON.stringify([x.g,x.name])
 function unique(rows){
 const map=new Map()
 for(const x of rows){const k=identity(x);map.set(k,map.has(k)?null:x)}
 return map
 }
 const src=unique(pool),dst=unique(a[group])
 for(const x of a[group]){
 if(!lore&&(isJSX(x)||[4,5,6,8].includes(x.g)||['HTML','공개 설정 메모'].includes(x.name)||a.kind===kinds[0]&&[a.docs[0],ruleDoc(a),roster(a),wikiDoc(a)].includes(x)))continue
 const name=lore?'로어북 · '+title(x):x.sceneName||x.name
 const k0=identity(x)
 const y=byId.get(x.id)||(dst.get(k0)===x&&k0?src.get(k0):null)
 if(!y||lore&&(x.splitOrigin||y.splitOrigin||x.mergedParts||y.mergedParts)||!lore&&(isJSX(y)||y.g!==x.g)){skipped.push(name);continue}
 for(const k of lore?['body','title','keys','ban']:x.g===1?['body','desc','assist','sceneName']:['body']){

 add(group+x.id+'/'+y.id+'/'+k,name+(k==='body'?'':' · '+editionFields[k]),slot(x,k),slot(y,k),['title','keys','ban'].includes(k))
 }
 }
 }
 return {rows,skipped}
}
function limitMessages(q){
 const list=[],check=(label,n,max)=>{if(n>max)list.push(q.name+' · '+label+' '+n.toLocaleString()+' / '+max.toLocaleString()+'자 초과')}
 if(q.platform==='루나톡'){
 for(const x of q.items)check(title(x),x.body.length,1000)
 if(wikiMode(q)){check('위키',wikiDoc(q).body.length,400000);check('매 응답 규칙',ruleDoc(q).body.length,8000)}
 else if(q.kind===kinds[0]&&q.variant==='캐릭터 기본')check('배경·등장인물·규칙 합계',q.docs.slice(0,3).reduce((n,d)=>n+d.body.length,0),13000-4000*!!q.linked-1000*(!q.external&&!!q.pack))
 }
 return list
}
const syncState=new Map(),recentContent=new Map(),timers=new Map()
function rememberPair(a,b,apply=false){
 const k=JSON.stringify([a.id,b.id]),prev=syncState.get(k),next=new Map()
 const {rows}=editionRows(b,a)
 let pending=0
 for(const r of rows){
 const last=prev?.get(r.key)
 if(r.current===r.value&&!r.issues.size){next.set(r.key,r.current);continue}
 if(apply&&last!==undefined&&r.current===last&&r.allowed(r.value)){
 r.left.set(r.value);next.set(r.key,r.left.get())
 }else{
 if(last!==undefined&&last===r.current)next.set(r.key,last)
 pending++
 }
 }
 syncState.set(k,next)
 return pending
}
function refreshPairs(){
 syncState.clear()
 for(const a of db.list)for(const b of peers(a))rememberPair(a,b)
}
function historyContent(q){
 return json([q.name,q.platform,q.variant,q.docs,q.items,q.folders,q.presets,q.removedLore,q.imageStudio,q.external,q.linked,q.pack])
}
async function autoRecord(q){
 clearTimeout(timers.get(q.id));timers.delete(q.id)
 if(!db.list.includes(q))return
 const content=historyContent(q)
 if(recentContent.get(q.id)===content)return
 recentContent.set(q.id,content)
 try{
 await versionOp('put',{project:q.id,key:id(),time:Date.now(),name:'자동 저장',auto:true,data:clone(q)})
 const list=await versionOp('list',q.id)
 for(const r of list.filter(v=>v.auto).sort((a,b)=>b.time-a.time).slice(20))await versionOp('delete',r.key)
 }catch(e){recentContent.delete(q.id);toast('자동 저장 기록을 남기지 못했어요. 저장 공간을 확인하세요.')}
}
function scheduleRecord(q){
 if(!recentContent.has(q.id))recentContent.set(q.id,null)
 clearTimeout(timers.get(q.id))
 timers.set(q.id,setTimeout(()=>autoRecord(q),2200))
}
function showEditionWarning(messages){
 document.querySelectorAll('.editionWarning').forEach(el=>el.remove())
 if(!messages.length)return
 const host=(mode==='desk'?$('#budget'):$('.counts'))||$('footer')
 if(!host)return
 const note=document.createElement('button');note.className='editionWarning';note.title=messages.join('\n')
 note.textContent=messages[0]+(messages.length>1?' 외 '+(messages.length-1)+'건':'')
 note.onclick=()=>{modal('연동 확인','<div class="sdlist">'+messages.map(m=>'<p>'+esc(m)+'</p>').join('')+'</div><button id="reviewSync">이식본 비교하기</button>');$('#reviewSync').onclick=()=>versions('editions')}
 host.append(note)
}
let syncFrame=0
window.editionSave=()=>{
 if(!db.list.length)return
 const messages=[]
 if(peers(p).length)messages.push(...limitMessages(p))
 scheduleRecord(p)
 for(const q of peers(p)){
 const n=rememberPair(p,q,!busy)
 rememberPair(q,p)
 scheduleRecord(q)
 messages.push(...limitMessages(q))
 if(n)messages.push(q.name+' · 차이가 있는 '+n+'개 항목 비교')
 }
 cancelAnimationFrame(syncFrame)
 syncFrame=requestAnimationFrame(()=>showEditionWarning(messages))
}
for(const q of db.list)recentContent.set(q.id,historyContent(q))
refreshPairs()
window.editionSave()
