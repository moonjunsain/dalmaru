let marks={},lastBook=''
const names9={work:'작품',book:'로어북',jsx:'JSX'}
function resetMarks(){$('appendPick').hidden=true;$('assetPick').hidden=true;$('syncRemoved').checked=false;lastBook="";marks={new:{},edit:{}};$('flowMsg').textContent=''}
function paint(paused=false){
 const edit=$('intent').value==='edit',lt=project?.platform==='루나톡'||screen?.platform==='루나톡'
 document.body.classList.toggle('edit',edit)
 document.body.classList.toggle('running',!!queue)
 $('switch').inert=!!queue
 $('meter').hidden=!queue
 if(queue){
  $('meter').max=queue.tasks.length;$('meter').value=queue.at
  const key=queue.tasks[queue.at]?.part
  if(key)marks[$('intent').value][key]=paused?'확인 필요':'진행 중'
 }
 $('marks').replaceChildren()
 for(const [k,title] of Object.entries(names9)){
  const s=document.createElement('span'),state=marks[$('intent').value]?.[k]||'대기'
  s.textContent=title+'\n'+state;s.className=state==='완료'?'ok':''
  $('marks').append(s)
 }
 $('go').textContent=edit?'전체 업데이트':'전체 입력'
 $('intent').disabled=!!queue
 $('workOnly').hidden=!lt
 $('appendLore').hidden=!project?.items.some(x=>x.body.trim())
 for(const key of ['go','workOnly','loreOnly','components'])$(key).hidden=!!project?.loreFile||(key==='workOnly'&&!lt)
 if(project?.loreFile)$('guide').textContent='대상 로어북 편집 화면에서 추가할 항목을 선택하세요.'
 $('syncLabel').hidden=!edit||!project?.removedLore?.length
 $('guide').textContent=edit?'기존 항목만 비교해요. 빈 원고는 유지하며 루나톡 로어북과 JSX 변경은 바로 저장돼요.':lt?'현재 페이지에 맞춰 시작하세요. 작품부터 시작할 때 아래 옵션으로 새 책을 연결할 수 있어요.':'제작 탭 어디서든 전체 입력을 시작할 수 있어요.'
}
function recordStep(row){
 if(row.gate===10&&!queue.edit)lastBook=queue.bookTitle

 if(queue.tasks[queue.at+1]?.part!==row.part)marks[$('intent').value][row.part]=queue.missed?.has(row.part)?'일부 제외':row.part==='work'?'입력 완료':row.part==='jsx'&&luna()&&!queue.auto&&!queue.edit?'입력 완료':'완료'
}
function finishMarks(){for(const key of queue.missed||[])marks[$('intent').value][key]='일부 제외'}
for(const id of ['bulk','single'])$(id).onclick=()=>{
 if(queue)return
 document.body.classList.toggle('manual',id==='single')
 for(const b of ['bulk','single'])$(b).setAttribute('aria-pressed',String(id===b))
}
$('intent').onchange=()=>{$('flowMsg').textContent='';paint()}
$('loreOnly').onclick=begin('book')
function sectionTasks(scope,edit){
 const lt=luna(),part=(rows,key)=>rows.map(r=>Object.assign(r,{part:key}))
 if(lt&&edit&&scope!=='work'){
  const m=scope==='book'?10:11
  const list=items(m).filter(x=>x.body.trim())
  return part(list.map(a=>{
   const title=m===10?a.title:a.name
   const row={label:names9[scope]+' · '+title,m,a}
   row.fn=async()=>{
    if(!title||m===10&&list.filter(x=>(m===10?x.title:x.name)===title).length!==1)throw Error('원고 이름 중복 또는 누락')
    await updateLuna(row)
   }
   return row
  }),scope)
 }
 const rows=plan(scope==='jsx')
 let key='work'
 for(const r of rows){
  if(r.gate===10||r.label==='로어북 열기'||r.m===22)key='book'
  if(r.label==='커맨드 열기')key='work'
  if(r.gate===11||r.label==='JSX 컴포넌트 열기')key='jsx'
  r.part=key
 }
 if(scope==='jsx')return part(rows,'jsx')
 if(scope==='book'){
  if(!removed91().length&&!project.items.some(x=>x.body.trim()))return []
  if(!lt)return rows.filter(r=>r.part==='book'&&(!edit||r.label!=='폴더 정리'))
  return [{label:'로어북 열기',gate:10,part:'book'},...rows.filter(r=>r.m===10)]
 }
 let result=rows
 if(lt){
  const cut=rows.findIndex(r=>r.gate)
  if(cut>=0){
   const linked=rows[cut].linked
   if(edit||!linked||marks.new.book==='완료'){
    result=rows.slice(0,cut)
    if(linked&&!edit&&marks.new.book==='완료'){
     result.push({label:'앞서 등록한 책 연결',part:'book',fn:async()=>{
      if(!lastBook)throw Error('등록한 책의 제목을 확인하세요.')
      await bookUi('link',{ids:[],title:lastBook})
     }})
    }else if(linked&&result.at(-1)?.label==='규칙 참고 자료 열기')result.pop()
   }else result=rows.filter(r=>r.part!=='jsx')
  }
 }
 if(edit)result=result.filter(r=>!r.gate&&!r.link&&!/^(지역 ·|폴더 정리|작품 유형|공개 범위|세이프티|기본 프롬프트|성인용|위키 공개|사용자 태그|지정 태그|장르|프리셋 열기)/.test(r.label))
 return result
}
async function execute9(func,...args){
 checkStop()
 if(await active()!==tid||lock&&lock.id!==tid)throw Error('탭이 바뀌었어요.')
 const [r]=await bridgeAPI.scripting.executeScript({target:{tabId:tid},world:'MAIN',func,args})
 if(r?.result?.error)throw Error(r.result.error)
 return r?.result
}
async function codeDiff(value){
 const r=await execute9(codeEditor,null,false,screen.url)
 if(typeof r?.code!=='string')throw Error('전체 코드 비교 불가 · 직접 확인하세요.')
 return r.code.replace(/\r\n/g,'\n')!==value.replace(/\r\n/g,'\n')
}
function find9(name,m,url,id="",op="수정"){
 if(location.href!==url||!name)return false
 const norm=v=>v.trim().normalize('NFC')
 const visible=n=>n.getClientRects().length&&!n.closest('[hidden],[inert],[aria-hidden=true]')
 if(m===10||m===11){
  const edits=[...document.querySelectorAll('a,button,[role=button]')].filter(n=>visible(n)&&norm(n.innerText)==='수정')
  const hits=new Map()
  for(const edit of edits){
   for(let p=edit.parentElement;p&&p!==document.body;p=p.parentElement){
    if(edits.filter(x=>p.contains(x)).length>1)break
    const del=[...p.querySelectorAll('button')].filter(n=>visible(n)&&norm(n.innerText)==='삭제')
    if(del.length!==1||m===11&&!p.textContent.includes('JSX'))continue
    const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT)
    let match=false
    while(w.nextNode())if(visible(w.currentNode.parentElement)&&norm(w.currentNode.data)===norm(name)){match=true;break}
    const ids=m===11?[...new Set([...p.textContent.matchAll(/<lunatalk_asset\s+id\s*=\s*["'](\d+)["']/g)].map(x=>x[1]))]:[]
    if(id)match=ids.length===1&&ids[0]===id
    if(match){hits.set(op==='삭제'?del[0]:edit,ids.length===1?ids[0]:'');break}
    if(p.querySelector('iframe')||p.querySelectorAll('button').length>6)break
   }
  }
  if(op==='검사')return hits.size
  if(op==='목록')return [...hits.values()]
  if(hits.size!==1)return false
  const [target]=hits.keys()
  if(op==='삭제'){
   const prev=window.confirm,notice=window.alert
   let used=false
   function ok(msg){if(used&&String(msg).replace(/\s/g,'')==='항목이삭제되었습니다.'){restore();return}return notice.call(window,msg)}
   function restore(){if(window.alert===ok)window.alert=notice}
   window.alert=ok
   window.confirm=msg=>{if(!used&&String(msg).replace(/\s/g,'')==='이항목을삭제하시겠습니까?'){used=true;return true}return prev.call(window,msg)}
   try{target.click()}finally{window.confirm=prev;if(!used)restore();else setTimeout(restore,15000)}
  }else target.click()
  return true
 }
 const exact=n=>norm(n.innerText)===norm(name)||m===26&&norm(n.innerText).replace(/\s*저장됨$/,'')===norm(name)||m===24&&norm(n.innerText)==='/'+name
 const leaves=[...document.querySelectorAll('h2,h3,h4,h5,span,strong,b,div,button,p,li,a')].filter(n=>visible(n)&&!n.closest('nav,header,.cm-editor,.CodeMirror')&&exact(n)&&![...n.children].some(c=>c.innerText&&exact(c)))
 const candidates=new Set()
 for(const n of leaves){
  if([10,11,30].includes(m)){
   for(let p=n.parentElement;p&&p!==document.body;p=p.parentElement){
    const edits=[...p.querySelectorAll('a,button')].filter(b=>visible(b)&&b.innerText.trim()==='수정')
    if(edits.length>1)break
    if(edits.length===1&&[...p.querySelectorAll('button')].some(b=>b.innerText.trim()==='삭제')){
     if(m!==11||p.innerText.includes('JSX'))candidates.add(edits[0])
     break
    }
   }
  }else candidates.add(n.closest('button,[role=button]')||n)
 }
 if(candidates.size!==1)return false
 const [target]=candidates
 if(target.closest('a')&&m!==11||target.matches('button[type=submit]'))return false
 target.click();return true
}
async function pickExisting(row){
 const {m,a}=row
 const name=m===26?a.name:values(m,a)[0].value
 if(!row.picked){
  if(items(m).filter(x=>(m===26?x.name:values(m,x)[0].value)===name).length>1)throw Error('프로젝트에 같은 이름이 여러 개예요.')
  const current=m===16&&detect()===16&&screen.fields.length&&(await run('read',{entries:[{i:0}]}))[0]===name
  if(!current&&!await execute9(find9,name,m,screen.url))throw Error('기존 항목을 하나로 식별하지 못했어요 · '+name)
  row.picked=true
 }
 await pause(450);await refreshScreen()
 if(m===26){
  const source=(await execute9(codeEditor,null,false,screen.url))?.code
  const fn=source?.match(/^\s*(?:export\s+(?:default\s+)?)?(?:function|const)\s+([\w$]+)/m)?.[1]
  const preview=await execute9(name=>[...document.querySelectorAll('input,textarea')].some(n=>n.getClientRects().length&&n.value.trim().match(/^<([\w$]+)(?:\s|\/|>)/)?.[1]===name),name)
  if(detect()!==26||!(fn===name||preview&&!fn)){row.picked=false;throw Error('JSX 선택 확인 필요 · '+name)}
 }else{
  if(detect()!==m||!screen.fields.length)throw Error('편집 화면 확인 필요')
  const val=(await run('read',{entries:[{i:0}]}))[0]
  if(val!==name&&!(m===24&&val==='/'+name)){row.picked=false;throw Error('선택한 항목 이름이 달라요.')}
 }
}
async function editForm9(m,vals,apply,url,token,assetSlug){
 if(location.href!==url||!/(^|\.)lunatalk\.chat$/.test(location.hostname))return
 const visible=n=>n.getClientRects().length&&!n.closest('[hidden],[inert],[aria-hidden=true]')
 const all=(p,q)=>[...p.querySelectorAll(q)].filter(visible)
 const text=n=>n.innerText.replace(/\s/g,'')
 let root=document
 if(m===10){
  root=all(document,'input').filter(n=>n.type==='text'&&n.value.trim()===vals[0].trim()).find(n=>{
   let p=n.parentElement
   while(p&&p!==document.body){if(all(p,'button').some(b=>text(b)==='취소')&&all(p,'textarea').length===1)return true;p=p.parentElement}
  })?.parentElement
  while(root&&root!==document.body&&!['저장','취소'].every(k=>all(root,'button').some(b=>text(b)===k)))root=root.parentElement
  if(!root||root===document.body)return
 }else if(!text(document.body).includes('에셋수정'))return
 const fields=all(root,'input,textarea').filter(n=>['text','number','checkbox','textarea'].includes(n.type)&&!n.closest('.CodeMirror,.cm-editor')&&!/검색/.test(n.placeholder))
 const shape=fields.map(n=>({text:'T',textarea:'B',number:'N',checkbox:'X'})[n.type]).join('')
 if(m===10&&shape!=='TBTTNNXNN'||m===11&&!shape.startsWith('TTTBB'))return
 if(m===10&&fields[0].value.trim()!==vals[0].trim()||m===11&&assetSlug!==undefined&&fields[1].value!==assetSlug)return {error:'이름 또는 에셋 고유 ID 불일치'}
 const read=n=>n.type==='checkbox'?String(n.checked):n.value
 const norm=(v,i)=>m===10&&[2,3].includes(i)?v.split(',').map(w=>w.trim()).filter(Boolean).join(','):v.replace(/\r\n/g,'\n')
 const changes=vals.map((v,i)=>i).filter(i=>!(m===11&&i===1)&&vals[i].trim()&&norm(read(fields[i]),i)!==norm(vals[i],i))
 for(const i of changes){
  const n=fields[i],max=n.maxLength
  if(max>=0&&vals[i].length>max)return {limit:max,i}
  if(n.disabled||n.readOnly)return {error:'읽기 전용 칸 확인 필요'}
 }
 if(apply==='write'){
  for(const i of changes){
   const n=fields[i]
   if(!n.isConnected)return {error:'수정창이 바뀌었어요.'}
   if(n.type==='checkbox')n.click()
   else{
    Object.getOwnPropertyDescriptor(n instanceof HTMLInputElement?HTMLInputElement.prototype:HTMLTextAreaElement.prototype,'value').set.call(n,vals[i])
    for(const k of ['input','change'])n.dispatchEvent(new Event(k,{bubbles:true}))
   }
   await new Promise(r=>setTimeout(r,65))
  }
 }
 if(apply==='save'||apply==='cancel'){
  if(changes.length)return {error:'수정값이 일치하지 않아 저장을 중단했어요.'}
  const label=apply==='cancel'?'취소':m===10?'저장':'수정저장'
  const buttons=all(root,'button,a').filter(b=>text(b)===label)
  if(buttons.length!==1||buttons[0].disabled)return {error:label+' 버튼 확인 필요'}
  if(apply==='save'){
   const messages=m===10?['항목이수정되었습니다.']:['수정되었습니다.안전검사를통과해바로반영됩니다.','수정되었습니다.']
   sessionStorage.setItem('sd9.pending',JSON.stringify({messages,until:Date.now()+45000,token}))
   const native=window.alert
   function restore(){if(window.alert===notice)window.alert=native}
   function notice(msg){
    restore()
    if(messages.includes(String(msg).replace(/\s/g,''))){
     sessionStorage.setItem('sd9.ok',token);sessionStorage.removeItem('sd9.pending');return
    }
    return native.call(window,msg)
   }
   window.alert=notice;setTimeout(restore,45000)
  }
  buttons[0].click()
 }
 return {changes,slug:m===11?fields[1].value:undefined}
}
async function updateLuna(row){
 const {a,m}=row,book=m===10
 const vals=values(m,a).map((x,i)=>row[i]??x.value)
 if(book)vals.shift()
 else vals.pop()
 if(!row.opened){
  if(book){
   if(detect()!==10)throw Error('기존 로어북 편집 화면을 열어주세요.')
   const title=(await run('read',{entries:[{i:0}]}))[0]
   if(![project.name,project.book].includes(title)&&!queue.bookApproved){
    if(!confirm('현재 로어북 «'+title+'»의 같은 제목 항목을 수정할까요?'))throw Error('대상 책 확인 필요')
    queue.bookApproved=true
   }
  }
  if(book){
   if(!await execute9(find9,vals[0],m,screen.url))throw Error('수정할 로어북 항목을 확인하세요.')
  }else{
   if(!screen.hints.includes('내에셋'))throw Error('내 에셋 목록을 열어주세요.')
   await openAsset92(row,vals[0])
  }
  row.opened=true
 }
 const form=op=>execute9(editForm9,m,vals,op,screen.url,row.token,row.assetSlug)
 if(!row.sent){
  let r
  for(let k=0;k<40;k++){
   await pause(250)
   try{if(book)await refreshScreen();else screen=await run('scan',{paths:profiles})}catch(e){if(await active()!==tid)throw e;continue}
   if(!book)queue.lock.url=screen.url
   r=await form('read')
   if(r)break
  }
  if(!r)throw Error('수정창과 입력칸을 확인하세요.')
  if(r.limit!=null)correction(row,r.i+(book?1:0),'한도 '+r.limit+'자',vals[r.i],r.limit)
  if(!book)row.assetSlug=r.slug
  const code=!book&&await codeDiff(a.body)
  if(r.changes.length){row.changed=true;await form('write')}
  if(code){row.changed=true;await insertCode(a.body,true)}
  await pause(240)
  if(!book&&await codeDiff(a.body))throw Error('코드 확인 실패')
  row.token=crypto.randomUUID()
  try{
   if(!await form(row.changed?'save':'cancel'))throw Error('수정창을 다시 확인하세요.')
  }catch(e){if(!/frame|context|navigation/i.test(e.message))throw e}
  row.sent=true
 }
 for(let i=0;i<55;i++){
  await pause(260);checkStop()
  if(await active()!==tid)throw Error('탭 변경')
  try{
   const result=await execute9((token,book)=>({
    saved:sessionStorage.getItem('sd9.ok')===token,
    back:book?!document.body.innerText.replace(/\s/g,'').includes('항목수정')&&document.body.innerText.includes('로어북'):document.body.innerText.replace(/\s/g,'').includes('내에셋')
   }),row.token,book)
   if(result?.back&&(!row.changed||result.saved)){
    screen=await run('scan',{paths:profiles});queue.lock.url=screen.url
    if(row.changed)queue.changed=(queue.changed||0)+1
    else queue.same=(queue.same||0)+1
    return
   }
  }catch{}
 }
 throw Error('저장 결과 또는 목록 복귀 미확인 · 중복 저장 방지 중')
}

function removed91(){
 if(!project||$('intent').value!=='edit'||!$('syncRemoved').checked||!Array.isArray(project.removedLore))return []
 return project.removedLore.filter(t=>t?.platform===project.platform&&t.title?.trim()&&!project.items.some(x=>x.id===t.id||x.title.trim()===t.title.trim()))
}
function makeTasks(scope,edit){
 const lt=luna(),tasks=[]
 const deletes=()=>removed91().map(({title})=>({label:'삭제 확인 · '+title,part:'book',fn:()=>delete91(title)}))
 if(!lt){
  const rows=sectionTasks(scope,edit)
  if(edit&&scope!=='jsx'&&removed91().length){
   const at=rows.findLastIndex(r=>r.part==='book')
   if(at>=0)rows.splice(at+1,0,...deletes())
  }
  return rows
 }
 const all=scope==='all',onBook=[9,10].includes(detect()),onJS=detect()===11||screen.hints.includes('내에셋')
 if(all&&onJS){
  const first=makeTasks('jsx',edit)
  return marks[edit?'edit':'new'].book==='완료'?first:first.concat(makeTasks('book',edit))
 }
 const work=scope==='work'||scope==='all'&&!onBook&&project.kind!=='로어북'&&project.kind!=='JSX'
 if(work){
  if(onBook||onJS)throw Error('작품 제작 화면에서 시작하세요.')
  const rows=sectionTasks('work',edit)
  tasks.push(...rows.filter(r=>scope==='all'||r.part==='work'))
  if(scope==='work')return tasks
 }
 if(scope!=='jsx'&&!tasks.some(r=>r.part==='book')&&(edit||!work||marks.new.book!=='완료')){
  const rows=[...sectionTasks('book',edit),...deletes()]
  if(rows.length&&edit)tasks.push({route:10,part:'book',label:'기존 로어북 편집 화면 열기'})
  tasks.push(...rows)
 }
 if(scope!=='book'&&(edit||!all||marks.new.jsx!=='완료'||onJS)){
  const rows=sectionTasks('jsx',edit)
  if(rows.length&&edit)tasks.push({route:11,part:'jsx',label:'내 콘텐츠 → 에셋 목록 열기'})
  tasks.push(...rows)
 }
 return tasks
}
function edenRemoval(title,op){
 const visible=n=>n.getClientRects().length
 const buttons=n=>[...n.querySelectorAll('button')].filter(visible)
 if(op==='confirm'){
  const matches=buttons(document).filter(b=>b.innerText.trim()==='삭제'&&b.parentElement.parentElement.innerText.includes('삭제하시겠습니까')&&b.parentElement.parentElement.innerText.split('\n').some(v=>v.trim()===title))
  if(matches.length===1){matches[0].click();return true}
  return false
 }
 const search=[...document.querySelectorAll('input[placeholder*="로어북"]')].find(n=>visible(n)&&n.placeholder.includes('검색'))
 if(!search||search.value)return -1
 let root=search.parentElement
 while(root&&root!==document.body&&!buttons(root).some(b=>/^(편집|완료)$/.test(b.innerText.trim())))root=root.parentElement
 if(!root||root===document.body)return -1
 while(root&&!root.querySelector('li')&&!buttons(root).some(b=>b.innerText.includes('폴더 추가')))root=root.parentElement
 if(!root||root===document.body)return -1
 const rows=[...root.querySelectorAll('li [role=button]')].filter(n=>visible(n)&&n.tagName!=='BUTTON'&&[n,...n.querySelectorAll('*')].some(x=>[...x.childNodes].some(t=>t.nodeType===3&&t.data.trim()===title)))
 if(op==='count')return rows.length
 if(op==='edit'||op==='done'){
  const b=buttons(root).filter(x=>x.innerText.trim()===(op==='edit'?'편집':'완료'))
  if(b.length===1){b[0].click();return true}
  return false
 }
 if(rows.length!==1||buttons(rows[0]).length!==1)return false
 buttons(rows[0])[0].click();return true
}
async function delete91(title){
 const lt=luna()
 if(detect()!==(lt?10:22))throw Error('로어북 편집 화면 확인 필요')
 const book=lt?(await run('read',{entries:[{i:0}]}))[0]:project.name
 if(lt&&book!==project.name&&book!==project.book)throw Error('책 제목이 달라 삭제를 중단했어요.')
 const count=()=>lt?execute9(find9,title,10,screen.url,'','검사'):execute9(edenRemoval,title,'count')
 if(await count()!==1)throw Error('삭제 대상이 없거나 중복돼요. 이미 삭제했다면 건너뛰세요.')
 if(!confirm(book+' · 현재 사이트에서 «'+title+'» 항목을 삭제할까요?'))throw Error('삭제 보류 · 건너뛰기 가능')
 await refreshScreen()
 if(lt){
  if((await run('read',{entries:[{i:0}]}))[0]!==book||!await execute9(find9,title,10,screen.url,'','삭제'))throw Error('삭제 대상 확인 필요')
 }else{
  const opened=await execute9(edenRemoval,title,'edit')
  await pause(400)
  if(!await execute9(edenRemoval,title,'remove'))throw Error('휴지통 버튼 확인 필요')
  await pause(400)
  if(!await execute9(edenRemoval,title,'confirm'))throw Error('사이트에서 항목명을 확인하고 직접 삭제한 뒤 건너뛰세요.')
  await pause(400)
  if(opened)await execute9(edenRemoval,title,'done')
 }
 for(let k=0;k<25;k++){await pause(250);if(await count()===0)return}
 throw Error('삭제 결과 확인 필요')
}

async function openAsset92(row,name){
 const find=(id,op)=>execute9(find9,name,11,screen.url,id,op)
 const candidates=await find('','목록')
 const ids=[...new Set(candidates.filter(Boolean))]
 if(row.assetChoice){
  const selected=row.assetChoice
  row.assetChoice=''
  if(await find(selected)){
   row.assetWait=false
   $('assetPick').hidden=true
   return
  }
 }else if(candidates.length===1&&await find('')){
  return
 }
 row.assetWait=true
 const list=$('assetOptions'),input=$('assetNumber')
 list.replaceChildren(new Option('숫자 ID 선택',''))
 for(const id of ids)list.add(new Option(id,id))
 list.hidden=candidates.length<=1||!ids.length
 input.hidden=!list.hidden
 input.value=String(row.a.siteAssetId||'')
 throw Error(candidates.length>1?'동일한 이름의 에셋이 여러 개예요. 숫자 ID를 선택하고 재개하세요.':'이름으로 찾지 못했거나 숫자 ID가 목록에 없어요. 화면의 숫자 ID를 입력하고 재개하세요.')
}
