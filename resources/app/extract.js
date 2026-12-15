;(function(){
async function readScreen(op,arg){try{
 const host=location.hostname, luna=/(^|\.)lunatalk\.chat$/.test(host)
 if(!luna&&!/(^|\.)eden-chat\.com$/.test(host))throw Error('제작 사이트에서 실행하세요.')
 const visible=e=>e?.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'
 const all=(s,r=document)=>[...r.querySelectorAll(s)].filter(visible)
 const txt=e=>(e?.innerText||e?.textContent||'').trim()
 const flat=s=>s.replace(/[\s·+＋]/g,'')
 const btn=(s,r=document)=>all('button,a,[role=tab],[role=button]',r).filter(e=>flat(txt(e))===flat(s))
 const one=(a,m)=>{if(a.length!==1)throw Error(m+' 확인 필요 ('+a.length+')');return a[0]}
 const sleep=ms=>new Promise(r=>setTimeout(r,ms))
 async function wait(f,msg){
  for(let i=0;i<35;i++){const x=f();if(x)return x;await sleep(120)}
  throw Error(msg+' 대기 시간 초과')
 }
 const click=async e=>{
  if(!visible(e)||e.disabled||e.form&&e.type==='submit')throw Error('버튼 확인 필요')
  e.click();await sleep(380)
 }
 const fields=(r=document)=>all('input:not([type]),input[type=text],input[type=number],textarea',r).filter(e=>!/검색/.test(e.placeholder)&&!e.closest('.cm-editor,.CodeMirror'))
 const inputs=r=>fields(r).filter(e=>e.tagName==='INPUT')
 const areas=r=>fields(r).filter(e=>e.tagName==='TEXTAREA')
 const form=()=>one(all('main form').filter(f=>fields(f).length||all('select',f).length||btn('컴포넌트 추가',f).length||btn('세이프티',f).length||all('li',f).length||txt(f).includes('추가')),'제작 폼')
 const active=e=>e?.matches(':checked,[aria-pressed=true],[aria-selected=true],[aria-checked=true],[data-state=active],[data-state=checked],.selected,.active')||e?.querySelector('input:checked')
 // Read committed chips only. The input value may be an unsubmitted draft.
 const unique=a=>[...new Set(a.filter(Boolean))]
 function labelOf(e){
  const c=e.cloneNode(true)
  c.querySelectorAll('button,svg,input,[aria-hidden=true],.sr-only').forEach(x=>x.remove())
  return c.textContent.trim().replace(/\s*[✕×✖]$/,'').trim()
 }
 function chosen(e){
  if(!e)return false
  if(e.matches('[aria-pressed=false],[aria-selected=false],[aria-checked=false],[data-state=off],[data-selected=false]'))return false
  return !!(active(e)||e.matches('[data-state=on],[data-selected=true],[data-active=true],.checked')||
   e.querySelector('svg.lucide-check,[data-icon=check]')||
   /(?:^|\s)(?:is-selected|is-active|bg-(?:primary|accent|violet-500|purple-500)|border-primary|text-primary)(?:\/\d+)?(?:\s|$)/.test(e.className))
 }
 function chips(input,scope){
  if(!input)return []
  let found=[]
  for(let p=input.parentElement;p&&p!==scope;p=p.parentElement){
   if(all('input:not([type=hidden]),textarea',p).filter(n=>n!==input).length)break
   const chipNodes=new Set()
   for(const b of all('button,[role=button],svg.lucide-x,[aria-label*=삭제],[aria-label*=제거]',p)){
    if(/^(추가|등록|초기화|모두 삭제)$/.test(txt(b)))continue
    const part=b.closest('button,[role=button]')||b
    if(labelOf(part)&&!/^(삭제|제거|닫기|지우기)$/.test(labelOf(part))&&!part.contains(input))chipNodes.add(part)
    else {
     let node=part.parentElement
     while(node&&node!==p&&!node.contains(input)&&!labelOf(node))node=node.parentElement
     if(node&&node!==p&&!node.contains(input)&&node.querySelectorAll('button').length<=1)chipNodes.add(node)
    }
   }
   for(const node of all('[data-keyword],[data-tag],.chip,.tag,span',p)){
    if(node.contains(input))continue
    if(node.matches('[data-keyword],[data-tag],.chip,.tag')||/[×✕✖]$/.test(txt(node)))chipNodes.add(node)
   }
   found=unique([...chipNodes].map(labelOf).filter(v=>v&&!/^(추가|등록|삭제|제거|키워드|끄는 키워드|켜는 키워드|전체 삭제)$/.test(v)))
   if(found.length)break
  }
  return found
 }
 function colored(e){
  // The active outline on Eden is blue, even if its background stays transparent.
  const s=getComputedStyle(e)
  return [s.backgroundColor,s.borderTopColor,s.color].reduce((best,v)=>{
   const [r,g,b,a=1]=v.match(/[\d.]+/g)?.map(Number)||[]
   return Math.max(best,a*(b-Math.min(r,g))||0)
  },0)
 }
 function selected(nodes){
  const known=nodes.filter(chosen)
  const scores=nodes.map(colored)
  const low=Math.min(...scores),high=Math.max(...scores)
  return nodes.filter((e,i)=>known.includes(e)||(!e.matches('[aria-pressed],[aria-checked],[aria-selected],[data-selected],[data-state]')&&
    high-low>=20&&scores[i]>=low+(high-low)*.7&&scores[i]>=32))
 }
 function genres(f){
  const names='시뮬레이션 로맨스 판타지/SF 드라마 무협/사극 GL BL 공포/추리 액션 코믹/일상 스포츠/학원 기타'.split(' ')
  const name=e=>names.find(n=>flat(n)===flat(labelOf(e)))
  const fields=all('fieldset',f).find(g=>all('button',g).filter(name).length>1)
  const opts=all('button,label,[role=button]',fields||f).filter(name)
  const picked=selected(opts)
  return unique(picked.map(name)).join(', ')
 }
 function lunaTags(f){
  const search=all('input',f).find(e=>/태그\s*검색/.test(e.placeholder))
  const custom=all('input',f).find(e=>/태그.*입력/.test(e.placeholder))||all('input[type=text],input:not([type])',f).find(e=>e!==search)
  const clean=s=>s.replace(/^#/,'').trim()
  const free=chips(custom,f).map(clean)
  if(custom&&!free.length){
   const strip=custom.parentElement.previousElementSibling
   if(strip?.matches('div,ul')&&!strip.querySelector('input,textarea,select')){
    for(const c of all(':scope > span,:scope > div,:scope > li',strip)){
     const v=clean(labelOf(c))
     if(v&&v.length<=40&&!/태그 입력|표시됩니다|선택하세요/.test(v))free.push(v)
    }
   }
  }
  let box=search?.parentElement
  while(box&&box!==f&&box.children.length<3&&!box.parentElement.contains(custom)&&box.parentElement!==f)box=box.parentElement
  const chosenNames=[]
  if(box){
   const groups=[...box.children].filter(n=>visible(n)&&!n.contains(search)&&!n.contains(custom)&&!n.matches('h1,h2,h3,h4,label,legend')&&txt(n)!=='태그')
   const options=groups.at(-1)
   for(const g of groups.slice(0,-1)){
    const chips=all(':scope > *',g)
    for(const c of chips.length?chips:[g]){
     const v=clean(labelOf(c))
     if(v&&!/선택한 태그|표시됩니다|태그 검색|최대|선택하세요/.test(v)&&v.length<=40)chosenNames.push(v)
    }
   }
   if(options){
    const choices=all(':scope > *',options).filter(e=>labelOf(e)&&labelOf(e).length<=40)
    chosenNames.push(...selected(choices).map(e=>clean(labelOf(e))))
    for(const e of all('button,span,div,label,li,[role=button]',options))
     if(chosen(e)&&labelOf(e).length<=40)chosenNames.push(clean(labelOf(e)))
   }
  }
  return {lunaTags:unique(chosenNames).join(', '),customTags:unique(free).join(', ')}
 }
 function code(){
  const root=one(all('.cm-editor,.CodeMirror'),'코드 편집기')
  const c=root.querySelector('.cm-content')
  const doc=c?.cmTile?.root?.view?.state?.doc||root.cmTile?.root?.view?.state?.doc||c?.cmView?.view?.state?.doc||c?.cmView?.rootView?.view?.state?.doc
  if(doc&&typeof doc.sliceString==='function')return doc.sliceString(0,doc.length)
  if(root.CodeMirror)return root.CodeMirror.getValue()
  if(!c||all('.cm-gap,.cm-gapElement,.cm-widgetBuffer',c).length||[...c.children].some(n=>!n.matches('.cm-line,.cm-placeholder')))throw Error('코드 전체를 확인할 수 없어요.')
  const lines=all('.cm-line',c)
  if(!lines.length||lines.some(n=>n.querySelector('.cm-foldPlaceholder,.cm-lineWrappingPlaceholder')))throw Error('접힌 코드를 펼쳐주세요.')
  return lines.map(l=>l.querySelector('.cm-placeholder')?'':l.textContent).join('\n')
 }
 const cards=()=>btn('수정').flatMap(link=>{
  const card=link.parentElement?.parentElement
  const id=txt(card).match(/lunatalk_asset\s+id\s*=\s*["']?(\d+)/i)?.[1]
  if(!id||!link.href||new URL(link.href).origin!==location.origin)return []
  return [{id,href:link.href,label:txt(card).split('\n')[0].slice(0,70)}]
 })
 if(op==='probe'){
  const list=luna?cards():[]
  const kind=!luna?'eden':list.length?'list':btn('중복 확인').length||/에셋 이름/.test(document.body.innerText)&&all('.cm-editor,.CodeMirror').length?'asset':/로어북 기본 정보|로어북 항목\s*\(/.test(document.body.innerText)?'book':btn('이야기 설정').length?'main':'unknown'
  return {kind,list,luna}
 }
 if(op==='asset'){
  await wait(()=>all('.cm-editor,.CodeMirror').length&&document.body.innerText.includes('에셋 이름')&&inputs()[0]?.value,'에셋')
  await sleep(450)
  const f=inputs(),a=areas()
  if(f.length<3||a.length<2||!f[1].value||all('button,label,[role=radio]').some(e=>/^Worker/i.test(txt(e))&&active(e)))throw Error('JSX 에셋 폼을 확인하세요.')
  const body=code()
  if(!body.trim())throw Error('빈 코드입니다.')
  if(!f[0].value.trim())throw Error('이름을 확인하세요.');return {name:f[0].value,asset:f[1].value,shortDescription:f[2].value,longDescription:a[0].value,lunaExample:a[1].value,body,g:7,siteId:arg||''}
 }
 const result={docs:[],items:[],folders:[],warnings:[]}
 const add=(name,g,body,props={})=>result.docs.push({name,g,body:body||'',...props})
 const warn=m=>result.warnings.push(m)
 if(op==='book'){
  if(!luna||!document.body.innerText.includes('새 항목 추가'))throw Error('기존 로어북 편집 화면을 열어주세요.')
  const header=inputs()[0],name=header?.value
  const count=Number(document.body.innerText.match(/로어북 항목\s*\((\d+)개\)/)?.[1])
  const rows=()=>btn('수정').filter(e=>e.tagName==='BUTTON'&&btn('삭제',e.parentElement).length===1)
  if(!name||count!==rows().length||btn('취소').length)throw Error('수정창을 닫고 항목 목록 전체를 확인하세요.')
  result.bookName=name
  function modal(){
   for(let e of btn('취소')){
    for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){
     if(txt(p).includes('항목 수정')&&btn('저장',p).length===1&&areas(p).length===1)return p
    }
   }
  }
  for(let i=0;i<count;i++){
   if(!header.isConnected||header.value!==name||rows().length!==count)throw Error('로어북 변경 감지')
   const button=rows()[i],before=txt(button.parentElement.parentElement.parentElement)
   await click(button)
   const box=await wait(modal,'항목 수정')
   try{
    const f=all('input:not([type=hidden]),textarea',box)
    if(f.length!==9||f[1].tagName!=='TEXTAREA'||f[6].type!=='checkbox'||!f[0].value||!before.includes(f[0].value)||[4,5,7,8].some(k=>!Number.isFinite(f[k].valueAsNumber)))throw Error('항목 필드 확인 필요 '+(i+1))
    const [title,body,keys,ban,depth,order,,min,max]=f.map(e=>e.type==='number'?e.valueAsNumber:e.value)
    result.items.push({title,body,keys,ban,depth,order,global:f[6].checked,min,max,folder:''})
   }finally{
    await click(one(btn('취소',box),'수정 취소'))
    await wait(()=>!visible(box),'수정창 닫기')
   }
  }
  return result
 }
 async function tab(name){
  const filters=()=>all('button,[role=tab],[role=button]').filter(e=>flat(txt(e)).replace(/(?:Beta|\d+|✓|✔)+$/gi,'')===flat(name)&&(luna?e.closest('aside nav'):e.closest('header')))
  await click(one(filters(),name))
  await wait(()=>all('main form').length,name)
  await sleep(180)
  return form()
 }
 if(op==='main'&&luna){
  let f=await tab('이야기 설정')
  const type=all('select',f)[0]?.selectedOptions[0]?.textContent||''
  const wiki=btn('위키 가이드',f).length||type.includes('위키')
  result.variant=wiki?'위키 모드':/시뮬/.test(type)?'시뮬레이션 게임':/인물 카드/.test(type)?'인물 카드형':'캐릭터 기본'
  if(wiki&&all('label',f).some(e=>txt(e).includes('그룹 에디터')&&active(e)))throw Error('위키 전체 원고를 위해 단일 에디터를 열어주세요.')
  const body=one(areas(f),'세계관 또는 위키').value
  add('배경 세계관',0,wiki?'':body)
  if(wiki)add('위키',3,body)
  if(!wiki&&btn('등장인물').length)add('등장인물',0,one(areas(await tab('등장인물')),'등장인물').value)
  add('매 응답 규칙',0,one(areas(await tab('규칙·참고 자료')),'규칙').value)
  f=await tab('시작 장면')
  add('기본 시작 장면',1,areas(f)[0]?.value)
  if(areas(f).length!==1)warn('추가 장면 확인 필요')
  f=await tab('소개·이미지')
  if(inputs(f).length<2)throw Error('작품 제목 확인 필요')
  result.name=inputs(f)[0].value
  add('한 줄 소개',2,inputs(f)[1].value)
  add('작품 소개',2,one(areas(f),'작품 소개').value)
  f=await tab('공개 설정')
  const visibility=all('select',f).map(e=>e.selectedOptions[0]?.textContent).find(v=>/^(공개|비공개|링크\s*공개)$/.test(v))
  const tags=lunaTags(f)
  const adult=all('input[type=checkbox]',f).find(e=>/성인용/.test(txt(e.closest('label')||e.parentElement)))
  add('공개 설정 메모',2,'',{visibility,...tags,rating:adult?(adult.checked?'성인용':'일반'):undefined})
  warn('공개 범위·태그·등급과 추가 장면은 원본과 대조하세요.')
  return result
 }
 if(luna)throw Error('추출 화면 확인 필요')

 const rows=()=>all('li',form()).filter(e=>!e.querySelector('li')&&txt(e))
 const folder=s=>{
  const h=s?.querySelector(':scope > div:first-child')
  if(!h||!h.querySelector('button')||txt(h).startsWith('폴더 밖'))return ''
  const label=h.children[3]
  if(label?.matches('button,[role=button]')&&txt(label))return txt(label).replace(/\s+›\s+/g,'/')
  const name=txt(h).split('\n').find(v=>v&&!/^\d+$|^폴더 밖$/.test(v))
  return (name||'').replace(/\s+›\s+/g,'/')
 }
 async function each(label,visit){
  const f=await tab(label)
  if(all('input',f).some(e=>/검색/.test(e.placeholder)&&e.value))throw Error(label+' 검색을 해제하세요.')
  const total=txt(form()).match(/(?:총|전체)\s*(\d+)\s*(?:개|명)/)?.[1]
  if(label==='로어북'&&total!=null)for(let k=0;k<15&&rows().length!==+total;k++)await sleep(120)
  const n=rows().length
  if(total!=null&&+total!==n)throw Error(label+' 목록 '+n+'/'+total+' · 펼치기와 필터 확인')
  if(!n&&total==null&&!/아직\s*등록된\s*컴포넌트가\s*없/.test(txt(form())))throw Error(label+' 목록 확인 필요')
  for(let i=0;i<n;i++){
   const list=rows(),row=list[i]
   if(!row||list.length!==n)throw Error('목록 변경 감지')
   const target=label==='JSX 컴포넌트'?all(':scope > button',row).find(b=>txt(b)):row.querySelector(':scope > div > div[role=button],:scope > div > div:nth-child(2)')
   if(!target||/^(삭제|수정|추가)$/.test(txt(target)))throw Error(label+' 선택 확인 필요')
   const title=txt(target).split('\n')[0].replace(/(저장됨|편집중|저장 중|수정됨)$/,'').trim()
   const path=folder(row.closest('section'))
   await click(target)
   if(label!=='JSX 컴포넌트')await wait(()=>inputs(form())[0]?.value&&flat(txt(row.isConnected?row:rows()[i])).includes(flat(inputs(form())[0].value)),'선택한 항목')
   await visit(form(),title,path,i)
  }
 }
 if(op==='main'){
  let f=await tab('기본설정')
  const pick=options=>options.find(k=>btn(k,f).some(active))
  const meta={visibility:pick(['공개','링크 공개','비공개']),promptVersion:pick(['v1','v1.5','v1.5 Core']),rating:pick(['NSFW','세이프티'])==='NSFW'?'성인용':pick(['세이프티'])?'일반':undefined}
  f=await tab('작품 소개')
  if(inputs(f).length<2||!areas(f).length)throw Error('작품 소개 확인 필요')
  result.name=inputs(f)[0].value
  add('한 줄 소개',2,inputs(f)[1].value)
  add('작품 소개',2,areas(f)[0].value)
  meta.comment=areas(f)[1]?.value
  meta.tags=unique([...chips(areas(f).find(e=>/태그/.test(e.placeholder)),f),...all('span,button',f).map(labelOf).filter(t=>/^#[^#]+$/.test(t))].map(t=>t.replace(/^#/,''))).join(', ')
  meta.genres=genres(f)
  if(!meta.genres)warn('장르가 감지되지 않았어요. 아래에서 직접 보완할 수 있어요.')
  add('공개 설정 메모',2,'',meta)
  add('배경 세계관',0,one(areas(await tab('상세 설정')),'상세 설정').value)
  warn('장르·공개 설정·태그는 선택 표시를 확인하세요. 이미지·프리셋·번역 제외')
  for(const label of ['캐릭터 설정','시작 상황','추천 페르소나','커맨드']){
   try{await each(label,(f,title,path,i)=>{
    const [name,desc,age,gender]=inputs(f).map(e=>e.value)
    const [body,assist]=areas(f).map(e=>e.value)
    if(label==='캐릭터 설정')add(name,6,body)
    if(label==='시작 상황')add(i?name:'기본 시작 장면',1,body,{sceneName:name,desc,assist})
    if(label==='추천 페르소나')add('추천 페르소나',4,body,{person:name,nickname:desc,age,gender})
    if(label==='커맨드'){
     const fn=all('.cm-editor,.CodeMirror').length>0
     add(name,8,fn?code():body,{cmd:name,description:desc,cmdType:fn?'함수':'프롬프트'})
    }
   })}catch(e){warn(label+' · '+e.message)}
  }
 }else if(op==='lore'){
  await tab('로어북')
  const tree=()=>one(btn('폴더 추가',form()),'폴더 추가').parentElement.parentElement
  const groups=()=>all(':scope > section',tree())
  const entries=s=>all('li',s).filter(li=>li.querySelector(':scope > div > div:nth-child(2)'))
  const header=s=>s.firstElementChild
  const named=s=>header(s)?.children[3]?.matches('button,[role=button]')
  const name=s=>named(s)?txt(header(s).children[3]).replace(/\s+›\s+/g,'/'):''
  const total=()=>Number(txt(form()).match(/(?:총|전체)\s*([\d,]+)\s*개/)?.[1]?.replaceAll(',',''))
  const check=()=>{
   if(all('input',form()).some(e=>/검색/.test(e.placeholder)&&e.value))throw Error('로어북 검색어를 지운 뒤 다시 시도하세요.')
  }
  check()
  const expected=total()
  if(!Number.isInteger(expected))throw Error('로어북 전체 개수를 확인하지 못했어요.')
  const count=()=>entries(tree()).length
  const expand=btn('전체 펼치기',form())
  if(count()<expected&&expand.length===1&&!expand[0].disabled)await click(expand[0])
  const initial=groups().map(name)
  if(expected&&initial.length===0)throw Error('로어북 폴더 목록을 찾지 못했어요.')
  for(let j=0;j<initial.length&&count()<expected;j++){
   const s=groups()[j]
   if(!s||name(s)!==initial[j])throw Error('폴더 순서가 바뀌었어요.')
   if(!named(s)||entries(s).length)continue
   const h=header(s),toggle=h.children[1]
   if(!toggle?.matches('button')||!h.children[0]?.matches('button')||toggle.disabled)continue
   const badge=Array.from(h.children).slice(4).find(e=>/^\d+$/.test(txt(e)))
   if(badge&&txt(badge)==='0')continue
   const hint=[toggle.title,toggle.getAttribute('aria-label'),txt(toggle)].join(' ')
   if(/삭제|편집|추가|이동|드래그/.test(hint))continue
   // A collapsed section may retain a hidden div and ul. Only its visible entries count.
   await click(toggle)
   for(let k=0;k<10&&!entries(groups()[j]).length;k++)await sleep(90)
  }
  for(let k=0;k<15&&count()!==expected;k++)await sleep(120)
  check()
  if(count()!==expected)throw Error('로어북 '+count()+'/'+expected+'개 확인 · 목록이 비어 있는 폴더 '+groups().filter(s=>named(s)&&!entries(s).length).length+'개. 필터 또는 폴더 상태를 확인하세요.')
  result.folders=initial.filter(Boolean)
  const target=li=>li?.querySelector(':scope > div > div:nth-child(2)')
  const plan=groups().flatMap((s,j)=>entries(s).map((li,k)=>({j,k,path:name(s),title:txt(target(li)).split('\n')[0].trim()})))
  if(plan.length!==expected)throw Error('폴더별 합계와 로어북 총수가 달라요.')
  const editor=()=>one(btn('고급',form()),'고급 탭').parentElement.parentElement
  for(const [i,item] of plan.entries()){
   const {j,k,path,title}=item
   try{
    const s=groups()[j],el=target(entries(s)[k])
    if(!title||name(s)!==path||txt(el).split('\n')[0].trim()!==title)throw Error('목록 순서 변경')
    await click(el)
    const selected=()=>flat(inputs(editor())[0]?.value||'')===flat(title)
    await wait(selected,'선택한 이름')
    if(!btn('항상',editor()).length)await click(one(btn('고급',editor()),'고급'))
    await wait(()=>selected()&&btn('항상',editor()).length,'고급 설정')
    const f=editor(),always=one(btn('항상',f),'항상')
    const body=one(areas(f),'본문').value
    const counters=all('fieldset',f).filter(e=>all('button',e).length>=3)
    const depth=counters.map(e=>{
     const box=all('button',e)[0].parentElement.children[1]||e
     const v=Number(txt(box).match(/\d+/)?.[0]||txt(e).match(/최근\s*(\d+)\s*턴/)?.[1])
     return Number.isInteger(v)&&v>0?v:undefined
    })
    const ks=inputs(f).slice(1).map(e=>chips(e,f).join(', '))
    const global=chosen(always)||/항상\s*켜짐/.test(txt(entries(groups()[j])[k]))||counters.length===1&&ks.length===1
    const offOnly=global&&counters.length===1
    const onDepth=offOnly?undefined:depth[0],offDepth=offOnly?depth[0]:depth[1]
    const keys=global&&ks.length===1?'':ks[0]||'',ban=global&&ks.length===1?ks[0]:ks[1]||''
    if(!global&&(!keys||!onDepth||!offDepth||ks.length!==2)||global&&counters.length&&!offDepth)warn(title+' · 키워드와 턴 확인 필요')
    result.items.push({title:inputs(f)[0].value,body,folder:path,global,order:i+1,keys,ban,depth:onDepth,onDepth,offDepth})
   }catch(e){throw Error((i+1)+'/'+expected+' · '+(path||'폴더 밖')+' · '+e.message)}
  }
  if(total()!==expected||count()!==expected)throw Error('추출 도중 목록이 변경됐어요.')
 }else if(op==='jsx'){
  await tab('JSX 컴포넌트')
  const sidebar=()=>one(btn('공용 코드',form()),'공용 코드').parentElement
  const buttons=()=>all('ul > li',sidebar()).map(li=>{
   const children=all(':scope > button',li)
   return children.find(b=>/^[A-Za-z_$][\w$]*$/.test(component(b)))
  })
  const component=b=>txt(b).split('\n')[0].replace(/\s*(저장됨|저장 안 됨|편집중|저장 중|수정됨)$/,'').trim()
  const names=buttons().map(b=>b&&component(b))
  if(names.some(n=>!n)||new Set(names).size!==names.length)throw Error('컴포넌트 목록 이름 확인 필요')
  if(!names.length&&!/아직\s*등록된\s*컴포넌트가\s*없/.test(txt(form())))throw Error('컴포넌트 목록이 비어 있어요.')
  function lengthOfEditor(){
   let n=one(all('.cm-editor,.CodeMirror'),'코드 편집기')
   while(n&&n.tagName!=='FORM'){
    const m=txt(n).match(/([\d,]+)\s*\/\s*1,?000,?000(?!\d)/)
    if(m)return Number(m[1].replaceAll(',',''))
    n=n.parentElement
   }
  }
  let shield
  const release=()=>{
   shield?.remove()
   shield=null
   window.removeEventListener('pagehide',release)
  }
  function blockClicks(){
   if(shield?.isConnected)return
   shield=document.createElement('div')
   shield.setAttribute('data-storydesk-copy','')
   shield.style.cssText='position:fixed!important;inset:0!important;z-index:2147483647!important;background:rgba(12,12,25,.12);cursor:progress;pointer-events:auto!important;touch-action:none'
   const note=document.createElement('div')
   note.style.cssText='position:absolute;top:16px;left:50%;transform:translateX(-50%);background:#292541;color:white;border:1px solid #9181fb;padding:12px 18px;border-radius:12px;font:14px system-ui;box-shadow:0 4px 18px #0005'
   note.textContent='JSX 전체 복사 중 · 추출이 끝날 때까지 웹 화면 클릭이 잠겨요'
   shield.attachShadow({mode:'closed'}).append(note)
   for(const type of ['pointerdown','mousedown','touchstart','click','dblclick','auxclick','contextmenu','wheel'])shield.addEventListener(type,e=>{e.preventDefault();e.stopImmediatePropagation()},{passive:false})
   document.documentElement.append(shield)
   window.addEventListener('pagehide',release,{once:true})
  }
  async function selectCopy(expected){
   const root=one(all('.cm-editor',form()),'코드 편집기')
   const el=one(all('.cm-content[contenteditable=true]',root),'코드 입력칸')
   const scroll=root.querySelector('.cm-scroller'),top=scroll?.scrollTop,left=scroll?.scrollLeft
   blockClicks()
   el.focus({preventScroll:true})
   if(document.activeElement!==el)throw Error('코드 칸 포커스 확인 필요')
   let actual=0
   try{
    for(let attempt=0;attempt<2;attempt++){
     if(attempt===0){
      for(const type of ['keydown','keyup'])el.dispatchEvent(new KeyboardEvent(type,{key:'a',code:'KeyA',ctrlKey:true,keyCode:65,which:65,bubbles:true,cancelable:true}))
     }else document.execCommand('selectAll')
     await sleep(90)
     if(!el.isConnected||document.activeElement!==el)throw Error('코드 칸이 바뀌었어요.')
     const sel=getSelection()
     if(!sel||sel.isCollapsed||!el.contains(sel.anchorNode)||!el.contains(sel.focusNode))continue
     const data=new DataTransfer()
     el.dispatchEvent(new ClipboardEvent('copy',{bubbles:true,cancelable:true,clipboardData:data}))
     const copied=data.getData('text/plain').replace(/\r\n?/g,'\n')
     actual=copied.length
     if(copied&&expected!=null&&(actual===expected||Array.from(copied).length===expected))return copied
     const visibleText=sel.toString().replace(/\r\n?/g,'\n')
     if(visibleText&&visibleText.length===expected)return visibleText
    }
    throw Error('전체 선택 복사 '+actual+'/'+(expected??'길이 미확인')+'자')
   }finally{
    if(document.activeElement===el){
     el.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',code:'ArrowLeft',keyCode:37,bubbles:true,cancelable:true}))
     el.blur()
    }
    if(scroll){scroll.scrollTop=top;scroll.scrollLeft=left}
   }
  }
  async function readFull(name){
   let reason='편집기 로딩 지연'
   for(let i=0;i<8;i++){
    try{
     const f=form(),preview=inputs(f)[0],usage=areas(f)[0]
     if(name&&(!preview||!usage)||!name&&preview)throw Error('편집 화면 전환 확인 필요')
     const expected=lengthOfEditor()
     let body,fromCopy=false
     try{
      body=code()
      if(expected!=null&&body.length!==expected&&Array.from(body).length!==expected)throw Error('길이 불일치')
     }catch(err){
      if(expected===0&&all('.cm-content',f).length===1&&!txt(all('.cm-content',f)[0]))body=''
      else if(i<2)throw err
      else{body=await selectCopy(expected);fromCopy=true}
     }
     if(expected!=null&&expected!==body.length&&expected!==Array.from(body).length)throw Error('코드 길이 '+body.length+'/'+expected)
     if(name){
      const match=preview.value.trim().match(/^<([\w$]+)/)
      if(match&&match[1]!==name)throw Error('미리보기 전환 대기')
      if(!body.trim()||!new RegExp('(?:function|const|let|class|var)\\s+'+name.replaceAll('$','\\$')+'(?![\\w$])').test(body))throw Error('컴포넌트 이름과 코드 확인 필요')
     }
     await sleep(100)
     if((fromCopy?expected!==lengthOfEditor():body!==code())||preview&&!preview.isConnected)throw Error('코드 변경 중')
     return {body,example:preview?.value||'',usage:usage?.value||''}
    }catch(e){reason=e.message;await sleep(125)}
   }
   throw Error(reason)
  }
  try{
  for(const [i,name] of names.entries()){
   try{
    const b=buttons()[i]
    if(!b||component(b)!==name)throw Error('목록이 변경됐어요.')
    await click(b)
    const {body,example,usage}=await readFull(name)
    add(name,7,body,{example,usage})
   }catch(e){warn((i+1)+'/'+names.length+' '+name+' · '+e.message)}
  }
  if(names.length&&!result.docs.length)throw Error(result.warnings[0]+' · '+names.length+'개 모두 미추출')
  try{
   await click(one(btn('공용 코드',form()),'공용 코드'))
   const {body:shared}=await readFull('')
   if(shared&&result.docs.length)result.docs[0].shared=shared
   else if(shared)add('공용 코드',3,shared,{custom:true})
  }catch(e){warn('공용 코드 · '+e.message)}
  result.componentCount=names.length
  }finally{release()}
 }else throw Error('추출 범위 확인 필요')
 return result
}catch(e){return {error:e.message}}}
function build(platform,parts,id){
 const main=parts.main||{},book=parts.book||{},jsx=parts.jsx||{}
 const docs=[...main.docs||[],...jsx.docs||[],...parts.assets||[]].map(d=>({...d,id:id()}))
 if(!docs.length&&!book.items?.length&&!book.folders?.length)throw Error('아직 담은 내용이 없어요.')
 const defaults=['배경 세계관','등장인물','매 응답 규칙','기본 시작 장면','한 줄 소개','작품 소개','공개 설정 메모','프롬프트','HTML','위키','프리셋','추천 페르소나','번역 메모','이미지 코드 · 설명']
 const base=defaults.map((name,i)=>{
  const g=[0,0,0,1,2,2,2,3,3,3,4,4,4,5][i]
  const n=docs.findIndex(d=>d.name===name&&d.g===g)
  return n<0?{id:id(),name,g,body:''}:docs.splice(n,1)[0]
 })
 const items=(book.items||[]).map(x=>({...x,id:id(),refs:[],note:'',star:false,ep:x.keys.startsWith('!')}))
 return {format:'StoryDesk/1',id:id(),platform,kind:'작품 전체',name:main.name||book.bookName||docs[0]?.name||platform+' 추출',variant:main.variant||'캐릭터 기본',external:true,linked:false,pack:false,type:'character',items,folders:book.folders||[],tabs:[],trash:[],positions:{},book:'',base:[],docs:base.concat(docs),opened:[base[0].id],focusId:base[0].id,removedLore:[]}
}
async function mount(){
 const host=document.getElementById('sdRead10')
 const modeBar=document.getElementById('switch')
 const root=host.attachShadow({mode:'open'})
 root.innerHTML=`<style>
 :host{display:block;color:#f3f2ff;font:13px/1.6 system-ui,"Malgun Gothic",sans-serif;overflow-wrap:anywhere}
 *{box-sizing:border-box}
 [hidden]{display:none!important}
 fieldset{min-width:0;border:0;padding:0;margin:0}
 article{margin:0 0 14px;padding:14px;border:1px solid #36364a;border-radius:14px;background:#1e1e2c}
 .row{display:flex;align-items:center;justify-content:space-between;gap:6px}
 b{font-size:14px}
 small,p{font-size:12px;line-height:1.65;color:#bdbbd2;word-break:keep-all}
 p{margin:7px 0 12px}
 button,input{font:inherit;color:inherit;background:#302f44;border:1px solid #43435b;padding:9px 5px;border-radius:8px;min-width:0}
 button{cursor:pointer;font-weight:600}button:hover{filter:brightness(1.18)}
 button:disabled{cursor:default;opacity:.45}
 button:focus-visible,input:focus{outline:2px solid #ab99ff}
 #site{color:#82e3cc;background:#183534;padding:3px 10px;border-radius:20px;font-weight:700}
 #probe,#reset{font-size:12px;background:transparent;padding:5px 9px}
 #reset{border:0;color:#d6c4d9}
 #actions,.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
 #actions button:only-of-type,#all,#actions button:not([hidden]):has(~ #all[hidden]){grid-column:1/-1}
 .go{background:#7056e3;border-color:#876eff;color:white;width:100%;padding:11px 0}
 .stats{margin:10px 0}.stats span{text-align:center;border:1px solid #39394c;background:#191924;border-radius:9px;padding:8px 0;color:#bdbbd2;font-size:11px}
 .stats strong{display:block;font-size:16px;color:#f0eeff}
 #names button{margin:0 4px 6px 0;font-size:12px;padding:4px 8px}
 #list{max-height:200px;overflow:auto;margin:8px 0}#list label{padding:6px}
 label{display:block;color:#c9c7e3;font-size:12px;margin-top:7px}
 input[type=text]{display:block;width:100%;padding:8px;background:#14141e;margin-top:4px;font-size:13px}
 input[type=checkbox]{accent-color:#967aff}
 details{border-top:1px solid #39384b;margin:10px 0;padding:9px 0 0}
 summary{cursor:pointer;color:#d9d1ff;font-weight:600}
 #summary{color:#fff;font-weight:600}
 #warn,pre{font:inherit;white-space:pre-wrap;color:#ffca91;font-size:12px;margin:10px 0}
 pre{color:#c1b5ff;background:#26223d;border-radius:8px;padding:10px}
 pre:empty,#warn:empty{display:none}
 #save{margin:8px 0}#review{max-height:350px;overflow:auto;padding:0 3px}
 </style>
 <fieldset><article><div class="row"><span id="site">연결 대기</span><button id="probe">다시 감지</button></div>
 <p id="hint"></p><p id="nextStep" style="color:#89ddc9"></p><div id="actions" hidden><button id="main">메인 정보</button><button id="book">로어북</button><button id="jsx">JSX</button><button id="all" class="go">전체 추출</button></div>
 <div id="pick" hidden><label>에셋 ID로 담기<input id="ids" type="text" placeholder="예) 1185, 1186"></label><div id="list"></div><button class="go" id="take">선택한 JSX 담기</button></div>
 <pre role="status"></pre></article>
 <article><div class="row"><b>담은 자료</b><button id="reset">비우기</button></div>
 <div id="summary"></div><div class="stats"></div><div id="names"></div>
 <div id="review"></div><div id="warn"></div>
 <button class="go" id="toDesk">새 프로젝트로 열기</button><button id="save">JSON 저장</button><small>입력 작업을 마친 뒤 추출하세요. 패널을 닫으면 담은 자료가 사라져요. 작품을 바꿀 때는 저장 후 비워주세요.</small></article></fieldset>`
 const sections={main:'메인 정보',book:'로어북',jsx:'JSX'}
 const $=s=>root.querySelector(s), status=s=>$('pre').textContent=s
 let platform='',parts={},tab,info,busy=false
 function guide(){
  const rest=[!parts.main&&'작품 편집',!parts.book&&'로어북',!parts.assets?.length&&'JSX 에셋'].filter(Boolean)
  $('#nextStep').textContent=platform==='루나톡'&&info?.luna&&Object.keys(parts).length?(rest.length?'필요하면 '+rest.join(' 또는 ')+' 화면으로 이동하세요. 지금 담은 자료만 저장해도 돼요.':'세 종류를 모두 담았어요. 내용을 확인한 뒤 새 프로젝트로 열어주세요.'):''
 }
 function paint(){
  guide()
  const expanded=new Set([...root.querySelectorAll('details[open]')].map(d=>d.dataset.key))
  const {main,book,jsx,assets=[]}=parts
  const publicDoc=main?.docs.find(d=>d.name==='공개 설정 메모')
  const count=assets.length+(jsx?.docs.filter(d=>d.g===7).length||0)
  $('#summary').textContent=main?.name||book?.bookName||platform||''
  $('.stats').replaceChildren()
  for(const [name,n] of [['메인 정보',main?'담음':'—'],['로어북',book?.items.length??'—'],['JSX',count||'—']]){
   const card=document.createElement('span'),num=document.createElement('strong')
   num.textContent=n;card.append(name,num);$('.stats').append(card)
  }
  $('#toDesk').disabled=$('#save').disabled=!main&&!book?.items.length&&!book?.folders.length&&!jsx?.docs.length&&!count
  $('#warn').textContent=[main,book,jsx].flatMap(x=>x?.warnings||[]).join('\n')
  const review=$('#review')
  review.replaceChildren()
  function group(name,open,key=name){
   const d=document.createElement('details'),title=document.createElement('summary')
   d.dataset.key=key;d.open=open||expanded.has(key);title.textContent=name;d.append(title);review.append(d);return d
  }
  function field(parent,obj,key,name){
   const l=document.createElement('label'),input=document.createElement('input')
   input.type='text';input.value=obj[key]||'';input.placeholder='없음 · 쉼표로 구분'
   input.oninput=()=>{obj[key]=input.value}
   l.append(name,input);parent.append(l)
  }
  if(publicDoc){
   const d=group('분류와 태그 확인',true)
   for(const [key,name] of platform==='에덴'?[['genres','장르'],['tags','해시태그']]:[['lunaTags','지정 태그'],['customTags','사용자 지정 태그']])field(d,publicDoc,key,name)
  }
  if(book){
   for(const x of book.items){
    const d=group((x.folder?x.folder+' › ':'')+x.title+' · '+(x.global?'항상 포함':x.keys||'키워드 확인'),!x.global&&!x.keys,'book'+book.items.indexOf(x))
    field(d,x,'keys',platform==='에덴'?'켜는 키워드':'키워드')
    field(d,x,'ban',platform==='에덴'?'끄는 키워드':'금지 키워드')
    const tip=document.createElement('small')
    tip.textContent=platform==='에덴'?'켜기 '+(x.onDepth??'—')+'턴 · 끄기 '+(x.offDepth??'—')+'턴':'검색 깊이 '+x.depth+' · 순서 '+x.order
    d.append(tip)
   }
  }
  $('#names').replaceChildren()
  for(const a of assets){
   const b=document.createElement('button')
   b.textContent=a.name+' · '+(a.siteId||a.asset)+' ×'
   b.onclick=()=>{assets.splice(assets.indexOf(a),1);paint()}
   $('#names').append(b)
  }
 }
 async function run(fn){
  if(busy)return
  busy=$('fieldset').disabled=modeBar.inert=true
  try{status('확인 중…');await fn()}catch(e){bridgeIssue('READ',e.message,platform||info?.platform);status(e.message)}
  finally{busy=$('fieldset').disabled=modeBar.inert=false;paint()}
 }
 async function inject(t,op,arg=''){
  const [v]=await bridgeAPI.scripting.executeScript({target:{tabId:t},world:'MAIN',func:readScreen,args:[op,arg]})
  if(!v?.result||v.result.error)throw Error(v?.result?.error||'화면을 읽지 못했어요. 해당 편집 화면에서 자동 감지를 기다리거나 다시 감지하세요.')
  return v.result
 }
 let timer,checking=false
 function schedule(){
  clearTimeout(timer)
  if(!host.hidden)timer=setTimeout(detectChange,300)
 }
 desktop.listen(schedule)
 async function detectChange(){
  if(host.hidden||busy||checking||document.hidden||window.sdInputBusy())return
  checking=true
  try{
   const [t]=await bridgeAPI.tabs.query({active:true})
   if(!t||t.status!=='complete')return
   if(info&&!info.luna&&tab?.id===t.id&&tab.url===t.url)return
   const p=await inject(t.id,'probe')
   if(host.hidden||busy||tab?.id===t.id&&tab.url===t.url&&JSON.stringify(info)===JSON.stringify(p))return
   const now=(await bridgeAPI.tabs.query({active:true}))[0]
   if(!busy&&now?.id===t.id&&now.url===t.url)await probe(t,p)
  }catch{if(!busy&&!host.hidden){info=null;$('#actions').hidden=$('#pick').hidden=true;$('#hint').textContent='제작 화면을 열면 자동으로 연결해요.';guide()}}
  finally{checking=false}
 }
 setInterval(detectChange,2400)
 async function probe(known,detected){
  const previousTab=tab
  const t=known||(await bridgeAPI.tabs.query({active:true,currentWindow:true}))[0]
  info=null
  $('#site').textContent='연결 대기'
  $('#hint').textContent='에덴 또는 루나톡 제작 화면을 열고 자동 감지를 기다리거나 다시 감지하세요.'
  $('#actions').hidden=$('#pick').hidden=true
  const p=detected||await inject(t.id,'probe')
  $('#actions').hidden=['list','unknown'].includes(p.kind)
  tab=t;info=p;guide()
  const k=p.kind
  $('#site').textContent=p.luna?'루나톡':'에덴'
  $('#hint').textContent=({eden:'제작 탭에서 범위를 고르세요.',main:'작품 편집',book:'로어북 편집',asset:'열린 에셋 편집',list:'내 에셋',unknown:'제작 화면을 연 뒤 자동 감지를 기다리거나 다시 감지하세요.'})[k]
  for(const key of ['main','book','jsx','all'])$('#'+key).hidden=p.luna&&k!==(key==='jsx'?'asset':key)
  $('#pick').hidden=k!=='list'
  $('#list').replaceChildren();$('#ids').value=''
  for(const x of p.list){
   const l=document.createElement('label'),i=document.createElement('input')
   i.type='checkbox';i.value=x.id;l.append(i,' '+x.id+' · '+x.label);$('#list').append(l)
  }
  if(!known||previousTab?.id!==t.id||previousTab.url!==t.url)status('')
 }
 async function check(){
  const [t]=await bridgeAPI.tabs.query({active:true,currentWindow:true})
  if(!info||t.id!==tab.id||t.url!==tab.url)throw Error('화면이 바뀌었어요. 자동 감지를 기다리거나 다시 감지하세요.')
  const p=await inject(t.id,'probe')
  if(p.kind!==info.kind||p.luna!==info.luna)throw Error('자동 감지를 기다리거나 다시 감지하세요.')
  const site=p.luna?'루나톡':'에덴'
  if(platform&&platform!==site)throw Error('이전 플랫폼 자료를 저장하고 비워주세요.')
  platform=site
  return p
 }
 function put(a){
  const list=parts.assets??=[]
  const i=list.findIndex(x=>a.siteId&&x.siteId?x.siteId===a.siteId:x.asset===a.asset)
  if(i<0)list.push(a)
  else if(confirm(a.name+' · 담은 에셋을 교체할까요?'))list[i]=a
 }
 async function collect(key){
  const p=await check()
  if(key==='jsx'&&p.kind==='asset'){put(await inject(tab.id,'asset'));status('열린 JSX를 읽었어요.');return}
  const logs=[]
  for(const k of key==='all'?['main','book','jsx']:[key]){
   if(parts[k]&&!confirm(sections[k]+' · 담은 자료를 교체할까요?'))continue
   await check()
   status(sections[k]+' 읽는 중…')
   try{
    const data=await inject(tab.id,k==='book'&&!p.luna?'lore':k)
    if(data.warnings.length)bridgeIssue(k.toUpperCase(),data.warnings.join(' '),platform)
    if(parts[k]&&data.warnings.length&&!confirm(data.warnings.join('\n')+'\n교체할까요?'))continue
    if(k==='jsx'&&!data.docs.length){logs.push('JSX · 등록된 컴포넌트가 없어요.');continue}
    parts[k]=data
    logs.push(sections[k]+' · '+(k==='jsx'?data.docs.filter(x=>x.g===7).length+'/'+data.componentCount+'개 · ':'')+(data.warnings.length?'확인할 내용이 있어요':'담았어요'))
   }catch(e){bridgeIssue(k.toUpperCase(),e.message,platform);logs.push(sections[k]+' · '+e.message)}
   paint()
  }
  status(logs.join('\n'))
 }
 async function take(){
  const ids=[...new Set([...root.querySelectorAll('#list :checked')].map(e=>e.value).concat($('#ids').value.split(/[,\s]+/)).filter(Boolean))]
  if(!ids.length)throw Error('에셋을 선택하세요.')
  const logs=[]
  for(const id of ids){
   const p=await check()
   const hits=p.list.filter(x=>x.id===id)
   if(!/^\d+$/.test(id)||hits.length!==1){logs.push(id+' · 목록에 일치하는 ID가 하나여야 해요.');continue}
   const href=hits[0].href
   if(new URL(href).origin!==new URL(tab.url).origin)throw Error('다른 사이트의 링크입니다.')
   status(id+' 읽는 중…')
   const child=await bridgeAPI.tabs.create({url:href,active:false})
   try{
    let ok=false
    for(let n=0;n<60;n++){
     await new Promise(r=>setTimeout(r,200))
     const t=await bridgeAPI.tabs.get(child.id)
     if(t.status==='complete'&&t.url===href){ok=true;break}
    }
    if(!ok)throw Error('편집 링크 확인 필요')
    const a=await inject(child.id,'asset',id)
    if((await bridgeAPI.tabs.get(child.id)).url!==href)throw Error('페이지 변경 감지')
    put(a);paint();logs.push(id+' · '+a.name)
   }catch(e){bridgeIssue('ASSET',e.message,'루나톡');logs.push(id+' · '+e.message+' 직접 수정 화면을 열고 자동 감지를 기다리거나 다시 감지하세요.')}
   finally{
    const t=await bridgeAPI.tabs.get(child.id).catch(()=>null)
    if(t&&!t.active&&t.url===href)await bridgeAPI.tabs.remove(t.id)
   }
  }
  status(logs.join('\n'))
 }
 const capture=document.getElementById('capture')
 capture.onclick=()=>{
  if(document.body.classList.contains('running')||window.sdInputBusy()||busy)return
  document.body.classList.add('extracting')
  for(const b of modeBar.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===capture))
  host.hidden=false;run(probe)
 }
 for(const id of ['single','bulk'])document.getElementById(id).addEventListener('click',()=>{
  if(busy)return
  host.hidden=true;document.body.classList.remove('extracting')
  capture.setAttribute('aria-pressed','false')
 })
 paint()
 $('#probe').onclick=()=>run(probe)
 for(const k of ['main','jsx','book','all'])$('#'+k).onclick=()=>run(()=>collect(k))
 $('#take').onclick=()=>run(take)
 $('#reset').onclick=()=>{if(confirm('담은 자료를 모두 비울까요?')){parts={};platform='';paint();status('')}}
 $('#toDesk').onclick=()=>run(async()=>{
  const q=build(platform,parts,()=>crypto.randomUUID())
  const name=await desktop.call('import',q)
  status(name+' · 새 프로젝트를 열었어요. 다른 작품은 비우기 후 담으세요.')
 })
 $('#save').onclick=()=>run(async()=>{
  const q=build(platform,parts,()=>crypto.randomUUID())
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(q,null,2)],{type:'application/json'}))
  a.download=q.name.replace(/[\\/:*?"<>|]/g,'_')+'.storydesk.json'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  status('다운로드 요청 완료 · 달마루에서 열어 내용을 확인하세요.')
 })
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount()
})();
