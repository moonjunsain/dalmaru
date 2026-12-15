async function pageTask(op, req = {}) {
 try {
  const host = location.hostname
  const luna = /(^|\.)lunatalk\.chat$/.test(host)
  if (!luna && !/(^|\.)eden-chat\.com$/.test(host) || location.protocol !== 'https:') throw Error('지원하지 않는 사이트')
  const platform = luna ? '루나톡' : '에덴'
  const visible = n => n.getClientRects().length && getComputedStyle(n).visibility !== 'hidden' && !n.closest('[hidden],[inert],[aria-hidden=true]')
  const dialog = [...document.querySelectorAll('dialog[open],[role=dialog],[aria-modal=true]')].filter(visible).pop()
  const root = dialog || document
  const sidebar=!luna&&[...root.querySelectorAll('button')].find(b=>visible(b)&&b.innerText.replace(/[\s+＋]/g,'')==='로어북항목추가')?.parentElement
  const collect = () => [...root.querySelectorAll('input,textarea,.cm-editor,.CodeMirror,.monaco-editor')].filter(n => {
   if(sidebar&&sidebar!==document.body&&sidebar.contains(n)&&n.closest('section')&&!sidebar.querySelector('textarea'))return false
   if (!visible(n) || n.disabled || n.readOnly || n.closest('form:has(input[type=password])')) return false
   if (n.matches('input') && !['text','number','checkbox'].includes(n.type)) return false
   if (n.parentElement.closest('.cm-editor,.CodeMirror,.monaco-editor')) return false
   return n.type==='number'||!/검색|search|비밀번호|인증번호|이메일/i.test([n.placeholder,n.autocomplete,n.getAttribute('aria-label')].join(' '))
  })
  const nodes = collect()
  const key = '__storyDeskV2'
  const read = n => n.type==='checkbox' ? String(n.checked) : n.matches('textarea,input') ? n.value : null
  const st = globalThis[key]
  const same = st && st.id===req.id && st.url===location.href && st.root===root && nodes.length===st.nodes.length && nodes.every((n,i)=>n===st.nodes[i] && read(n)===st.values[i] && n.placeholder===st.labels[i])
  const nearby = n => n.labels?.[0]?.innerText || n.getAttribute('aria-label') || n.previousElementSibling?.innerText?.slice(0,42) || ''
  const getHeading = () => [...root.querySelectorAll('h1,h2,h3,[role=tab][aria-selected=true],[data-state=active]')].filter(visible).map(n=>n.innerText).join('|')
  const heading=getHeading()
  const sleep=ms=>new Promise(r=>setTimeout(r,ms))
  const buttons=()=>[...root.querySelectorAll('button,[role=button]')].filter(visible)
  const clean=n=>n.innerText.replace(/[\s+＋]/g,'')
  const btn=s=>buttons().find(n=>clean(n)===s)
  const textNow=()=>(dialog||document.body).innerText.replace(/\s/g,'')
  const counters=()=>[...root.querySelectorAll('fieldset')].filter(n=>visible(n)&&n.querySelectorAll('button').length>=3&&/키워드|최근|턴/.test(n.innerText)).map(n=>n.querySelector('button').parentElement)
  const number=n=>Number(n?.children[1]?.innerText.trim().match(/\d+/)?.[0]??NaN)
  const radios=()=>[...root.querySelectorAll('[role=radio],input[type=radio]')].filter(visible)
  const radio=s=>radios().find(n=>[n.labels?.[0]?.innerText,n.getAttribute('aria-label'),n.parentElement.querySelector('label')?.innerText,n.parentElement.innerText].some(v=>v?.trim()===s))
  const marked=n=>!!n&&(n.checked||n.getAttribute('aria-checked')==='true'||n.dataset.state==='checked')
  const waitFor=async fn=>{for(let i=0;i<45;i++){await sleep(60);if(fn())return true}return false}
  const addName=luna?'항목추가':btn('로어북항목추가')?'로어북항목추가':'캐릭터추가'
  const addBtn=btn(addName)
  const identity=()=>location.href===st.url&&root===st.root&&(!dialog||dialog.isConnected)
  const safeClick=n=>{if(!identity()||!n||!visible(n)||n.disabled||n.getAttribute('aria-disabled')==='true')throw Error('필요한 버튼을 사용할 수 없어요.');n.click()}
  if (op==='probe') return {same:!!same && heading===st.heading&&st.add===(addBtn?addName:'')}
  if (op==='scan') {
   const state = {add:addBtn?addName:'',id:crypto.randomUUID(),nodes,root,values:nodes.map(read),labels:nodes.map(n=>n.placeholder),url:location.href,heading}
   globalThis[key]=state
   const fields=nodes.map((n,i)=>{
    const label=(n.labels?.[0]?.innerText||n.getAttribute('aria-label')||n.placeholder||nearby(n)).trim().slice(0,55)
    const kind=n.type==='checkbox'?'체크':n.type==='number'?'숫자':n.matches('textarea')?'본문':n.matches('input')?'한 줄':'코드'
    const value=state.values[i]||''
    const preset=/^(새\s*)?(캐릭터(\s*이름)?|로어북|페르소나|커맨드|시작\s*상황)\s*\d*$/.test(value)
    return {i,kind,label,preset,size:kind==='코드'?(n.querySelector('.cm-placeholder')?0:n.innerText.length):value.length,max:n.maxLength,match:Object.entries(req.paths).flatMap(([id,paths])=>paths.flatMap((p,j)=>document.querySelector(p)===n?[id+'-'+j]:[]))}
   })
   const text=(dialog||document.body).innerText.replace(/[+\s]/g,'')
   const hints=['새로어북만들기','새로어북','새에셋등록','내에셋','캐릭터방식고르기','배경세계관','시작대사','캐릭터입장대사','처음들어왔을때','매응답에적용할규칙','위키본문','에셋만들기','에셋수정','로어북제목','항목내용','캐릭터한줄소개','시작상황제목','목록에적용','캐릭터추가','시작상황추가','보조프롬프트','작품부제목','로어북편집','커맨드편집','커맨드추가','컴포넌트추가','사용지침','페르소나추가','별명','성별','공용코드','번역관리','위키그룹편집','판본언어','번역할언어선택','검색깊이'].filter(x=>text.includes(x))
   const lang=(dialog||text.includes('번역관리'))&&text.match(/(영어|일본어|중국어번체|중국어간체)판(?:편집|게시)/)?.[1]?.replace('중국어','중국어 ')||''
   return {section:[...root.querySelectorAll('h2')].filter(visible).map(clean),url:location.href,chips:nodes.slice(2).some(n=>n.matches('input')&&/키워드/.test(n.placeholder)&&keywordArea(n).area.querySelector('span button,button svg')),add:addBtn?addName:'',turns:counters().map(number),cmd:['함수','프롬프트'].find(k=>marked(radio(k)))||'',fresh:text.includes('새항목추가'),platform,fields,id:state.id,hints,lang,dialog:!!dialog}
  }
  if(op==='receipt'&&luna){
   const f=nodes.slice(-9),text=(dialog||document.body).innerText
   return {url:location.href,cancel:document.documentElement.dataset.sdLoreCancel==='1',
    ready:!!addBtn&&!addBtn.disabled&&f.length===9&&f.slice(0,4).every(n=>read(n)==='')&&textNow().includes('새항목추가'),
    hits:text.split(req.title).length-1,count:Number(textNow().match(/로어북항목\((\d+)개\)/)?.[1]||0)}
  }
  if(['inventory','ensure','folder'].includes(op)&&!luna){
   if(!same||!identity()||addName!=='로어북항목추가'||!btn('폴더추가'))throw Error('로어북 화면을 다시 확인하세요.')
   const norm=v=>String(v||'').normalize('NFC').replace(/\s+/g,' ').trim()
   const tree=btn('폴더추가').parentElement.parentElement
   const groups=()=>[...tree.querySelectorAll(':scope > section')]
   const head=s=>s?.firstElementChild
   const edit=s=>head(s)?.querySelector('input:not([type=hidden])')
   const label=s=>head(s)?.children[3]
   const named=s=>!!(edit(s)||label(s)?.matches('button,[role=button]'))
   const dirs=()=>groups().filter(named)
   const name=s=>named(s)&&!edit(s)?norm(label(s)?.textContent):''
   const paths=()=>groups().filter(s=>name(s)===norm(req.folder)&&(!req.folder?/폴더\s*밖/.test(head(s).textContent):named(s)))
   const find=()=>{const found=paths();return found.length===1?found[0]:null}
   const cell=li=>li.querySelector(':scope > div > div:nth-child(2)')
   const lines=s=>[...s.querySelectorAll('li')].filter(li=>cell(li)&&li.getClientRects().length&&!li.closest('[hidden],[aria-hidden=true]'))
   const titleOf=li=>norm(cell(li).innerText.split('\n')[0])
   const hit=(li,t)=>titleOf(li)===norm(t)
   const matches=s=>lines(s).filter(li=>hit(li,req.title))
   const rows=()=>groups().flatMap(matches)
   const total=()=>Number((tree.closest('form')||tree.parentElement).innerText.match(/(?:총|전체)\s*([\d,]+)\s*개/)?.[1]?.replaceAll(',',''))
   const cleanBody=v=>String(v??'').replace(/\r\n?/g,'\n').trim()
   async function readBody(li){
    const t=titleOf(li)
    const area=()=>{
     const tab=btn('고급'),ed=tab?.parentElement?.parentElement
     if(!ed)return null
     const input=[...ed.querySelectorAll('input')].find(n=>visible(n)&&['text','search'].includes(n.type))
     const boxes=[...ed.querySelectorAll('textarea')].filter(visible)
     return norm(input?.value)===t&&boxes.length===1?boxes[0]:null
    }
    if(!li.isConnected||!identity())throw Error('동명 항목 목록 변경')
    cell(li).click()
    await sleep(110)
    if(!area()&&!await waitFor(area))throw Error('동명 항목 본문 확인 실패 · '+t)
    const value=cleanBody(area().value)
    await sleep(65)
    if(!value||value!==cleanBody(area()?.value)||!li.isConnected||titleOf(li)!==t)throw Error('동명 항목 선택 확인 필요 · '+t)
    return value
   }
   const finish=async n=>{
    if(!n?.isConnected)return
    n.focus({preventScroll:true})
    n.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',keyCode:13,which:13,bubbles:true,cancelable:true}))
    await sleep(140)
    if(n.isConnected){n.blur();btn('폴더추가')?.focus({preventScroll:true})}
    if(n.isConnected){await sleep(120);if(n.isConnected)n.dispatchEvent(new FocusEvent("focusout",{bubbles:true,composed:true,relatedTarget:btn("폴더추가")}))}
    await sleep(250)
   }
   if(op==='inventory'){
    if([...(tree.closest('form')||tree.parentElement).querySelectorAll('input[placeholder*="검색"]')].some(n=>n.value.trim()))throw Error('로어북 검색어를 먼저 지워주세요.')
    for(const s of dirs())if(edit(s))await finish(edit(s))
    if(dirs().some(edit))throw Error('열린 폴더 이름을 확정한 뒤 폴더만 다시 정리하세요.')
    const count=()=>groups().reduce((n,s)=>n+lines(s).length,0)
    const expected=total()
    if(!Number.isInteger(expected))throw Error('로어북 총수를 확인하지 못했어요.')
    const expand=btn('전체펼치기')
    if(count()<expected&&expand&&!expand.disabled){safeClick(expand);await sleep(220)}
    for(const s of dirs()){
     if(count()===expected)break
     if(lines(s).length)continue
     const toggle=head(s).children[1],badge=[...head(s).children].slice(4).find(n=>/^\d+$/.test(n.textContent.trim()))
     if(badge?.textContent.trim()==='0'||!toggle?.matches('button')||toggle.disabled||/삭제|편집|추가|드래그/.test(toggle.title+' '+toggle.ariaLabel))continue
     if(toggle.getAttribute('aria-expanded')==='true'||s.children[1]&&visible(s.children[1])&&/끌어/.test(s.innerText))continue
     safeClick(toggle);await sleep(130)
    }
    if(count()!==expected&&!await waitFor(()=>count()===expected))throw Error('목록 '+count()+'/'+expected+'개 · 검색어와 접힌 폴더를 확인하세요.')
    const table=new Map(),all=groups().flatMap(lines),ids=new Map(),counts=new Map()
    req.titles.forEach((t,i)=>{const k=norm(t);if(!table.has(k))table.set(k,[]);table.get(k).push(i)})
    for(const li of all){const t=titleOf(li);counts.set(t,(counts.get(t)||0)+1)}
    const ambiguous=[]
    for(const li of all){
     const t=titleOf(li),options=table.get(t)||[]
     let index=options[0]??-1
     if(req.bodies&&options.length&&(options.length>1||counts.get(t)>1||req.bodies[index]!=null)){
      ambiguous.push(t)
      const body=await readBody(li)
      const exact=options.filter(i=>cleanBody(req.bodies[i])===body)
      index=exact.length===1?exact[0]:-1
     }
     ids.set(li,index)
    }
    if(groups().flatMap(lines).some(li=>!ids.has(li))||count()!==expected)throw Error('확인 중 목록이 바뀌었어요. 다시 정리하세요.')
    return {ambiguous,dirs:groups().map(s=>({name:name(s),members:lines(s).map(li=>ids.get(li)),empty:!lines(s).length&&(/끌어/.test(s.innerText)||/0$/.test(head(s).innerText.trim()))})),seen:all.map(li=>ids.get(li))}
   }
   if(op==='ensure'){
    if(paths().length>1)throw Error('폴더명 중복')
    if(find())return 'existing'
    if(dirs().some(edit))throw Error('확정되지 않은 폴더 이름이 있어요.')
    let idx
    if(req.reuse){
     const choices=dirs().filter(s=>name(s)===req.reuse)
     if(choices.length!==1||!/^새\s*폴더\s*\d+$/.test(req.reuse))throw Error('복구 대상이 바뀌었어요.')
     idx=dirs().indexOf(choices[0])
     if(lines(choices[0]).some(li=>!req.allowed.some(t=>hit(li,t))))throw Error('복구 대상에 다른 항목이 있어요.')
    }else{
     const before=dirs().map(name)
     safeClick(btn('폴더추가'))
     if(!await waitFor(()=>dirs().length===before.length+1))throw Error('추가된 폴더 확인 실패')
     await sleep(220)
     const after=dirs()
     const diff=after.filter(s=>edit(s)||!before.includes(name(s)))
     if(diff.length!==1)throw Error('새 폴더 식별 실패')
     idx=after.indexOf(diff[0])
    }
    const current=()=>dirs()[idx]
    for(let attempt=0;attempt<2;attempt++){
     if(!identity())throw Error('작업 화면 변경')
     if(!edit(current())){
      const b=label(current())
      if(!b?.matches('button,[role=button]')||!/^새\s*폴더\s*\d*$/.test(name(current())))throw Error('기본 폴더 이름을 확인하세요.')
      safeClick(b);await sleep(190)
      if(!edit(current())&&b.isConnected)b.dispatchEvent(new MouseEvent('dblclick',{bubbles:true}))
     }
     if(!await waitFor(()=>edit(current())))throw Error('이름 편집칸 확인 실패')
     const n=edit(current())
     n.focus();n.select()
     if(!document.execCommand('insertText',false,req.folder)||norm(n.value)!==norm(req.folder))set(n,req.folder)
     await sleep(280)
     if(n.isConnected&&norm(n.value)!==norm(req.folder))throw Error('폴더명 길이나 형식을 확인하세요.')
     if(attempt===0)await finish(n)
     else if(n.isConnected){n.blur();btn('폴더추가').focus({preventScroll:true})}
     await sleep(480)
     if(find()){await sleep(250);if(find())return req.reuse?'renamed':'created'}
    }
    throw Error('편집 종료 후 이름이 유지되지 않았어요. 이 폴더를 직접 변경하세요.')
   }
   if(!find())throw Error('대상 폴더를 확인할 수 없어요.')
   const all=rows()
   let row
   if(req.body){
    const candidates=all.filter(li=>name(li.closest('section'))===req.from)
    for(const li of candidates)if(await readBody(li)===cleanBody(req.body)){row=li;break}
   }else if(all.length===1)row=all[0]
   if(!row||!row.isConnected||name(row.closest('section'))!==req.from)throw Error('이동 전 원래 위치가 달라졌어요.')
   if(row.closest('section')===find())return 'kept'
   const handle=row.querySelector(':scope > div > button'),dest=find()
   if(!handle||!dest)throw Error('이동 손잡이나 폴더를 확인하세요.')
   const before=groups().map(s=>({folder:name(s),n:lines(s).length,t:matches(s).length}))
   const anchor=()=>lines(dest).at(-1)||dest.children[1]
   if(!anchor()||!visible(anchor()))throw Error('대상 폴더를 펼쳐 주세요.')
   const center=n=>{const r=n.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
   const scroll=n=>n.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
   const aim=()=>{
    if(!identity()||find()!==dest||!dest.isConnected)throw Error('드래그 중 대상 변경')
    const n=anchor()
    if(!n)throw Error('대상 영역이 사라졌어요.')
    const [x,y]=center(n),under=document.elementFromPoint(x,y)
    if(!under||!dest.contains(under)||!dest.children[1]?.contains(under))throw Error('대상 폴더가 가려져 이동을 취소했어요.')
    return [x,y]
   }
   scroll(handle);await sleep(30)
   const [x,y]=center(handle)
   if(!row.contains(document.elementFromPoint(x,y)))throw Error('이동할 항목이 가려졌어요.')
   const source=row.querySelector('[draggable=true]')||(row.draggable?row:null)
   if(source){
    const dt=new DataTransfer()
    const drag=(n,type,[clientX,clientY])=>n.dispatchEvent(new DragEvent(type,{bubbles:true,cancelable:true,dataTransfer:dt,clientX,clientY}))
    drag(source,'dragstart',[x,y])
    try{
     scroll(anchor());await sleep(45)
     const target=dest.children[1]
     drag(target,'dragenter',aim());drag(target,'dragover',aim());await sleep(40);drag(target,'drop',aim())
    }finally{drag(source,'dragend',[x,y])}
   }else{
    const send=(n,type,[clientX,clientY])=>n.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,clientX,clientY,pointerId:21,pointerType:'mouse',isPrimary:true,button:0,buttons:type==='pointerup'?0:1}))
    let released=false
    try{
     send(handle,'pointerdown',[x,y]);await sleep(20)
     send(handle,'pointermove',[x+14,y]);await sleep(50)
     scroll(anchor());await sleep(60)
     for(let i=0;i<3;i++){send(dest.children[1],'pointermove',aim());await sleep(32)}
     send(dest.children[1],'pointerup',aim());released=true
    }finally{if(!released)send(document,'pointercancel',[x,y])}
   }
   const placed=()=>{
    const now=groups()
    return identity()&&now.length===before.length&&before.every(({folder,n,t},j)=>{
     const s=now[j],delta=folder===req.folder?1:folder===req.from?-1:0
     return name(s)===folder&&lines(s).length===n+delta&&matches(s).length===t+delta
    })
   }
   if(!placed()&&!await waitFor(placed))throw Error('이동 결과가 예상과 달라 후속 이동 중지')
   await sleep(85)
   if(!placed())throw Error('이동 직후 위치 변경 · 후속 이동 중지')
   return 'moved'
  }
  if(!same||heading!==st.heading)throw Error('편집 대상이 변경됐어요. 자동 감지 후 다시 눌러주세요.')
  if(op==='action'){
   const {kind,value:v}=req
   const norm=s=>s.replace(/[\s·+＋]/g,'')
   const pick=(s,ns=buttons())=>ns.find(n=>norm(n.innerText)===norm(s))
   const click=async n=>{safeClick(n);await sleep(340);return true}
   if(kind==='region'&&!luna&&btn('프리셋추가')){
    const scope=()=>btn('모두해제')?.parentElement.parentElement
    const title=()=>scope()?.firstElementChild.querySelector('input')
    const grid=()=>scope()?.children[3]
    const member=name=>[...grid()?.querySelectorAll('button')||[]].find(x=>x.innerText.trim()===name)
    const count=()=>Number(scope()?.innerText.match(/(\d+)명\s*포함/)?.[1])
    const found=[...root.querySelectorAll('li')].filter(x=>x.innerText.split('\n').some(t=>t.trim()===v))
    if(found.length>1)throw Error('중복 지역명')
    if(found.length)await click(found[0].querySelector('[role=button]')||found[0])
    else await click(btn('프리셋추가'))
    if(!await waitFor(()=>title()&&grid()))throw Error('지역 이름 입력칸 확인 필요')
    if(found.length&&title().value!==v)throw Error('지역 선택 실패')
    if(!found.length){set(title(),v);await sleep(220);title()?.blur()}
    if(title()?.value!==v)throw Error('지역명 확인 필요')
    if(count()===req.names.length&&found.length&&req.names.length)throw Error('기존 지역의 인물 구성을 확인하고 건너뛰세요.')
    if(count()!==0)throw Error('기존 인물 선택을 확인하세요.')
    for(const [i,name] of req.names.entries()){
     await click(member(name))
     if(count()!==i+1)throw Error(name+' 선택 확인 필요')
    }
    return true
   }
   if(luna&&kind==='luna'){
    const link=[...document.querySelectorAll('a,button')].find(x=>visible(x)&&norm(x.innerText)===v)
    if(['새에셋등록','새로어북만들기','새로어북','에셋','로어북'].includes(v)&&link){safeClick(link);return true}
    if(v==='생성하기'&&textNow().includes('새로어북만들기')&&nodes[0]?.value===req.expected){safeClick(btn(v));return true}
    if(v==='등록'&&textNow().includes('에셋만들기')&&nodes[1]?.value===req.expected){
     const priv=buttons().find(x=>clean(x).includes('비공개')&&clean(x).includes('내캐릭터'))
     if(!priv)throw Error('비공개 선택 확인 필요')
     const selected=b=>b && (b.matches('[aria-pressed=true],[aria-checked=true],[aria-selected=true],[data-state=checked],.active,.selected')||b.querySelector('input:checked'))
     if(!selected(priv))await click(priv)
     const current=buttons().find(x=>clean(x).includes('비공개')&&clean(x).includes('내캐릭터'))
     if(!current||current.matches('[aria-pressed=false],[aria-checked=false],[aria-selected=false]')||(!selected(current)&&!/(?:^|\s)(?:bg|border)-(?:violet|purple|indigo|primary|accent|brand|\[#7[0-9a-f]{5}\])/i.test(current.className)))throw Error('비공개 확인 필요')
     safeClick(btn('등록'));return true
    }
    throw Error(v+' 화면을 열고 재개하세요.')
   }
   if(kind==='nav'){
    const list=luna?['이야기 설정','등장인물','시작 장면','규칙 참고 자료','소개 이미지','공개 설정']:['기본설정','작품 소개','상세 설정','캐릭터 설정','미디어 에셋','프리셋','시작 상황','추천 페르소나','로어북','커맨드','JSX 컴포넌트']
    if(dialog||!list.includes(v))throw Error('작품 편집 화면을 열어주세요.')
    const nav=buttons().filter(n=>!luna||!!n.closest('nav,aside')||!!n.parentElement.querySelector('button'))
    const match=(n,x)=>norm(n.innerText).replace(/(Beta|\d+|✓|✔)+$/gi,'')===norm(x)
    const first=nav.find(n=>match(n,list[0]))
    if(!first)throw Error('제작 메뉴를 찾지 못했어요.')
    const n=nav.find(n=>match(n,v)&&(luna||n.parentElement===first.parentElement))||nav.find(n=>match(n,v))
    const prev=list[list.indexOf(v)-1]
    if(!luna&&req.next&&btn('다음단계')&&prev&&nav.some(x=>match(x,prev)&&x.matches('[aria-selected=true],[data-state=active],.active')))return click(btn('다음단계'))
    if(n?.matches('[aria-selected=true],[data-state=active],.active'))return true
    return click(n||(!luna&&req.next?btn('다음단계'):null))
   }
   if(kind==='add'){
    if(!['시작상황추가','페르소나추가','커맨드추가','컴포넌트추가','공용코드','목록에적용'].includes(v))throw Error('추가 버튼 확인 필요')
    return click(btn(v))
   }
   if(kind==='errors'){
    return [...root.querySelectorAll('[aria-invalid=true],:user-invalid,[role=alert],.error,[class*="text-destructive"],[class*="text-red-"]')].filter(visible).map(n=>n.validationMessage||n.innerText||n.placeholder||'').find(x=>/초과|자 이내|자 이하|자 이상|너무 길|길이 제한|too long|characters or less/i.test(x))?.slice(0,130)||'ok'
   }
   if(kind==='select'){
    const n=[...root.querySelectorAll('select')].find(n=>visible(n)&&[...n.options].some(o=>norm(o.text).includes(req.anchor)))
    const o=n&&[...n.options].find(o=>norm(o.text)===norm(v)||req.anchor==='캐릭터'&&norm(o.text).includes(norm(v)))
    if(!o)throw Error(v+' 선택 항목을 확인하세요.')
    if(n.value!==o.value){n.value=o.value;n.dispatchEvent(new Event('change',{bubbles:true}));await sleep(430)}
    if(n.isConnected&&n.value!==o.value)throw Error(v+' 선택 미확인')
    return true
   }
   if(kind==='check'){
    const n=[...root.querySelectorAll('input[type=checkbox],[role=checkbox]')].find(n=>visible(n)&&norm(n.closest('label')?.innerText||n.parentElement.innerText).includes(v))
    if(!n)throw Error(v+' 체크박스 확인 필요')
    if(!!marked(n)!==req.on)await click(n)
    if(n.isConnected&&!!marked(n)!==req.on)throw Error(v+' 체크 상태 확인 필요')
    return true
   }
   if(kind==='tag'||kind==='setting'){
    if(kind==='setting'&&!['비공개','공개','링크 공개','NSFW','세이프티','v1','v1.5','v1.5 Core'].includes(v))throw Error('설정값을 확인하세요.')
    if(kind==='tag'&&!req.allowed.includes(v))throw Error(v+' · 목록에 없는 태그예요. 사용자 지정 태그를 확인하세요.')
    const cleanText=n=>norm(n.innerText).replace(/[×✕]$/,'')
    let options=buttons().concat([...root.querySelectorAll('span,div,label,li')].filter(n=>visible(n)&&n.childElementCount<2&&!n.closest('button')))
    const matches=s=>options.filter(n=>cleanText(n)===norm(s)&&!n.closest('nav,header,aside')&&!n.matches('button[type=submit]'))
    const hits=v==='@adult'?(matches('R-19').length?matches('R-19'):matches('R-18')):matches(v)
    const n=hits.find(n=>n.matches('button,[role=button]'))||hits.find(n=>getComputedStyle(n).cursor==='pointer')
    if(!n||kind==='tag'&& !/태그|장르/.test(textNow()))throw Error(v+' 선택 버튼을 확인하세요.')
    const status=n=>n.matches('[aria-pressed=true],[aria-selected=true],[aria-checked=true],[data-state=active],[data-state=on],.selected,.active,.checked')||/(?:^|[ _-])(selected|active|checked|bg-primary)(?:$|[ _-])/.test(n.className)||!!n.querySelector('input:checked')||!!n.querySelector('svg.lucide-check')

    if(status(n)||luna&&hits.some(x=>x!==n&&!n.contains(x)&&!x.contains(n)&&x.parentElement!==n.parentElement))return true
    const before=n.className+'|'+n.style.cssText
    const peer=[...n.parentElement.children].filter(x=>x!==n&&x.tagName===n.tagName)
    if(kind==='tag'&&peer.length>=2&&peer.every(x=>x.className===peer[0].className)&&n.className!==peer[0].className&&getComputedStyle(n).backgroundColor!==getComputedStyle(peer[0]).backgroundColor)return true
    await click(n)
    if(kind==='tag'&&n.isConnected&&!status(n)&&before===n.className+'|'+n.style.cssText&&!n.parentElement.querySelector('[aria-pressed]')&&!luna)throw Error(v+' 장르 선택을 확인하고 직접 완료하세요.')
    return true
   }
   if(kind==='custom'){
    const n=nodes.find(x=>/태그.*입력/.test(x.placeholder))
    if(!n)throw Error('태그 입력란을 확인하세요.')
    let area=n.parentElement.parentElement;while(area.parentElement&&!/해시태그|사용자 지정 태그|최대 5개/.test(area.innerText)&&area.parentElement.querySelectorAll('textarea,input').length===1)area=area.parentElement
    for(const word of v){
     const has=()=>[...area.querySelectorAll('span,button,div,li')].some(x=>norm(x.innerText).replace(/^#/,'').replace(/[×✕✖]$/,'')===norm(word))
     if(has())continue
     if(n.value||n.maxLength>=0&&word.length>n.maxLength)throw Error('태그 입력 확인 필요 · '+word)
     set(n,word);await sleep(120)
     const b=pick('추가',[...area.querySelectorAll('button')])
     if(b)safeClick(b)
     else n.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',keyCode:13,bubbles:true,cancelable:true}))
     if(!await waitFor(()=>!n.value&&has()))throw Error('태그 등록 확인 필요 · '+word)
    }
    return true
   }
   throw Error('작업 유형 오류')
  }
  if(op==='create'||op==='commit'){
   if(!addBtn||req.name!==addName||luna!==(op==='commit'))throw Error('항목 추가 화면을 확인하세요.')
   if(luna){
    const form=nodes.slice(-9)
    if(!textNow().includes('새항목추가')||form.length!==9||!req.values.every((v,i)=>read(form[i])===v))throw Error('새 로어북 항목의 입력값을 확인하세요.')
    safeClick(addBtn)
    return true
   }else{
    const before=collect(),v=before.map(read),old=textNow()
    safeClick(addBtn)
    if(!await waitFor(()=>{const ns=collect();return identity()&&ns[1]?.matches('textarea')&&!read(ns[1])&&(!read(ns[0])||/^(새\s*)?(캐릭터|로어북)\s*\d*$/.test(read(ns[0])))&&(before[0]!==ns[0]||v[1]||old!==textNow())}))throw Error('새 편집칸을 확인하지 못했어요.')
   }
   await sleep(180);return true
  }
  if(op==='prepare'){
   if(luna)throw Error('에덴 화면을 확인하세요.')
   if(req.cmd){
    const r=radio(req.cmd)
    if(!r||!textNow().includes('커맨드편집'))throw Error('커맨드 타입 버튼을 찾지 못했어요.')
    if(!marked(r))safeClick(r)
    if(!await waitFor(()=>marked(radio(req.cmd))))throw Error('커맨드 타입 전환 실패')
   }else{
    if(!textNow().includes('로어북편집'))throw Error('로어북 편집 창을 열어주세요.')
    if(!btn('항상'))safeClick(btn('고급'))
    if(!await waitFor(()=>btn('항상')))throw Error('고급 화면을 확인할 수 없어요.')
    if(req.global){
     if(!btn('항상').matches('[aria-pressed=true],[data-state=active]'))safeClick(btn('항상'))
     if(!await waitFor(()=>counters().length<=1||btn('항상')?.matches('[aria-pressed=true],[data-state=active]')))throw Error('항상 설정을 확인하세요.')
    }else{
     if(counters().length<2)safeClick(btn('특정키워드가나올때'))
     if(!await waitFor(()=>counters().length===2))throw Error('켜는 턴과 끄는 턴을 찾지 못했어요.')
    }
    const wanted=req.global?req.turns.slice(1):req.turns
    if(!req.global||counters().length){
     for(const [i,target] of wanted.entries()){
      if(!Number.isSafeInteger(target)||target<1||target>200)throw Error('턴수는 1~200 사이의 정수로 입력하세요.')
      for(let j=0;j<201;j++){
       const row=counters()[i],cur=number(row)
       if(cur===target)break
       if(!Number.isFinite(cur)||!row.children[2]?.matches('button'))throw Error('턴수 표시 형식을 확인하세요.')
       const step=Math.sign(target-cur)
       safeClick(row.children[step>0?2:0])
       if(!await waitFor(()=>number(counters()[i])===cur+step))throw Error('사이트의 턴수 한계를 확인하세요.')
      }
     }
     if(!wanted.every((v,i)=>number(counters()[i])===v))throw Error('턴수 확인 실패')
    }
   }
   await sleep(180);return true
  }
  if(op==='code'){
   const n=nodes[req.i]
   if(!marked(radio('함수'))||!n?.matches('.cm-editor,.CodeMirror,.monaco-editor'))throw Error('함수 편집기를 확인하세요.')
   const el=n.querySelector('.cm-content[contenteditable=true]')
   if(!el)throw Error('함수 코드를 복사해 직접 붙여넣으세요.')
   el.focus();const sel=getSelection();sel.selectAllChildren(el)
   el.dispatchEvent(new KeyboardEvent('keydown',{key:'a',ctrlKey:true,bubbles:true,cancelable:true}))
   const data=new DataTransfer();data.setData('text/plain',req.value)
   el.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}))
   await sleep(220)
   if([...el.querySelectorAll('.cm-line')].map(n=>n.textContent).join('\n').trim()!==req.value.trim())throw Error('함수 코드 전체를 확인하지 못했어요. 코드를 확인하고 필요하면 직접 붙여넣으세요.')
   return true
  }
  if(op==='locate'){
   const n=nodes[req.i]
   n.scrollIntoView({block:'center',behavior:'instant'})
   n.animate([{outline:'4px solid #ac82ff'},{outline:'4px solid #78eece'}],{duration:550,iterations:4,direction:'alternate'})
   return true
  }
  const entries=op==='undo'?st.undo:req.entries
  if(!entries?.length)throw Error('선택한 칸이 없어요.')
  if(op==='read')return entries.map(({i})=>read(nodes[i]))
  for(const {i,value,replace,keyword} of entries){
   const n=nodes[i]
   if(!n||read(n)===null)throw Error('대상 칸을 확인하세요.')
   if(op==='write'&&n.value&&!replace&&n.type!=='checkbox')throw Error('기존 내용이 있어요.')
   if(keyword && (luna||n.type!=='text'||!(/키워드/.test(n.placeholder+nearby(n)))))throw Error('키워드 입력 위치를 확인하세요.')
   if(n.type==='checkbox'&&!['true','false'].includes(value))throw Error('체크 값은 true 또는 false로 입력하세요.')
   if(n.type==='number'&&op!=='undo'){
    const clone=n.cloneNode()
    clone.value=value
    if(!clone.value||!clone.checkValidity())throw Error('숫자 범위를 확인하세요.')
   }
   if(!keyword && (n.maxLength>=0&&value.length>n.maxLength||n.matches('input')&&/[\r\n]/.test(value)))throw Error('글자 수 또는 줄바꿈을 확인하세요.')
  }
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  function set(n,value){
   if(n.type==='checkbox'){
    if(String(n.checked)!==value)n.click()
    return
   }
   const proto=n.matches('input')?HTMLInputElement.prototype:HTMLTextAreaElement.prototype
   Object.getOwnPropertyDescriptor(proto,'value').set.call(n,value)
   n.dispatchEvent(new Event('input',{bubbles:true,composed:true}))
   n.dispatchEvent(new Event('change',{bubbles:true}))
  }
  function keywordArea(n){
   for(let p=n.parentElement;p&&p!==document.body;p=p.parentElement){
    if(p.querySelectorAll('input[type=text],input:not([type])').length>1)break
    const button=[...p.querySelectorAll('button,[role=button]')].find(b=>b.innerText.trim()==='추가'&&visible(b)&&!(b.type==='submit'&&b.form))
    if(button)return {button,area:p.parentElement?.querySelectorAll('input').length===1?p.parentElement:p}
   }
   return {area:n.parentElement.parentElement}
  }
  async function register(n,raw){
   const words=[...new Set(raw.split(/[,，\n]/).map(s=>s.trim()).filter(Boolean))]
   for(const word of words){
    if(!n.isConnected||!visible(n)||n.value.trim())return false
    const exists=()=>{
     let area=keywordArea(n).area
     while(area.parentElement&&area.parentElement.querySelectorAll('input').length===1&&area!==document.body)area=area.parentElement
     return [...area.querySelectorAll('span,button,div,li')].some(el=>visible(el)&&el.innerText?.trim().replace(/\s*[×✕]$/,'')===word)
    }
    if(exists())continue
    set(n,word)
    await wait(65)
    if(!n.isConnected||n.value!==word)return false
    const {button}=keywordArea(n)
    if(button&&!button.disabled)button.click()
    else n.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',keyCode:13,which:13,bubbles:true,cancelable:true}))
    for(let j=0;j<12&&(n.value||!exists());j++)await wait(45)
    if(!n.isConnected||n.value||!exists())return false
   }
   return words.length>0
  }
  st.undo=[]
  const done=[]
  for(const {i,value,keyword} of entries){
   const n=nodes[i]
   if(!n.isConnected||!visible(n)||read(n)!==st.values[i]||n.disabled||n.readOnly)break
   if(keyword){
    if(await register(n,value))done.push(i)
    st.values[i]=read(n)
   }else{
    st.undo.push({i,value:read(n)})
    set(n,value)
    st.values[i]=value
    done.push(i)
   }
  }
  await wait(300)
  st.heading=getHeading()
  return done.filter(i=>nodes[i].isConnected&&read(nodes[i])===st.values[i])
 }catch(e){return {error:e.message}}
}
