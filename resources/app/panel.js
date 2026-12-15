const $=id=>document.getElementById(id)
const modes={
 2:['배경 세계관','배경 세계관'],3:['등장인물','등장인물'],4:['시작 장면','시작 대사'],5:['규칙·참고 자료','매 응답 규칙'],6:['소개·이미지','캐릭터명','한 줄 소개','작품 소개'],8:['위키 모드','위키 본문'],9:['로어북 만들기','로어북 제목'],10:['로어북 항목','로어북 제목','항목 제목','항목 내용','키워드','금지 키워드','검색 깊이','순서','글로벌 항목','최소 턴','최대 턴'],11:['JSX 에셋','에셋 이름','고유 ID','짧은 설명','상세 설명','사용 예시','JSX 코드'],
 14:['작품 소개','작품 제목','작품 부제목','작품 소개'],15:['상세 설정','상세 설정'],16:['캐릭터 설정','이름','상세 설정'],19:['시작 상황','제목','설명','시작 대화','보조 프롬프트'],22:['로어북 항목','이름','내용','키워드','끄는 키워드'],24:['커맨드','이름','설명','프롬프트 / 함수'],26:['JSX 컴포넌트','코드','미리보기','사용 지침'],27:['공용 코드','공용 코드'],30:['시작 상황 추가','제목','설명','시작 대화'],20:['추천 페르소나','이름','별명','나이','성별','상세 설정'],28:['번역 관리'],31:['직접 연결','선택한 원고']
}
let pendingCharacter=null
let project,screen,tid,cards=[],indices={},practice=false,mode=0,busy=false
const luna=()=>screen.platform==='루나톡'
const group=m=>({4:1,30:1,19:1,10:'book',22:'book',16:6,11:7,26:7,27:7,24:8,31:'all'})[m]
function items(m){
 const g=group(m)
 if(g==='book')return project.items
 if(g==='all')return [...project.docs,...project.items]
 return project.docs.filter(d=>d.g===g||(g===7&&d.name==='JSX')||(g===8&&d.name==='커맨드'))
}
const selected=()=>items(mode)[$('item').selectedIndex]
function values(m,a){
 const find=name=>project.docs.find(d=>d.name===name)
 const get=(o,k='body',alt='')=>({obj:o,key:k,value:String(o?.[k]||alt)})
 const persona=find('추천 페르소나')
 const world=get(project.docs[0]),title=get(project,'name'),intro=[title,get(find('한 줄 소개')),get(find('작품 소개'))]
 const lore=[get(a,'title'),get(a),get(a,'keys'),get(a,'ban')]
 const book=get(project,'name')
 return ({2:[world],3:[get(find('등장인물'))],4:[get(a)],5:[get(find('매 응답 규칙'))],6:intro,8:[get(find('위키'))],9:[book],10:[book,...lore,...['depth','order','global','min','max'].map(k=>({obj:a,key:k,value:String(a?.[k]??(k==='global'?false:0))}))],20:[get(persona,'person'),get(persona,'nickname'),get(persona,'age'),get(persona,'gender'),get(persona)],28:[],11:[get(a,'name'),get(a,'asset'),get(a,'shortDescription'),get(a,'longDescription'),get(a,'lunaExample'),get(a)],14:intro,15:[world],16:[get(a,'name'),get(a)],19:[get(a,'sceneName',a?.name),get(a,'desc'),get(a),get(a,'assist')],22:lore,24:[get(a,'cmd',a?.name),get(a,'description'),get(a)],26:[get(a),get(a,'example'),get(a,'usage')],27:[get(a,'shared','')],30:[get(a,'sceneName',a?.name),get(a,'desc'),get(a)],31:[get(a)]})[m]
}
function message(s,err=false,id='result'){if(err)bridgeIssue(id==='progress'?'BATCH':'INPUT',s,screen?.platform,mode);$(id).textContent=s;$(id).classList.toggle('error',err)}
function option(el,name,value){el.add(new Option(name,value))}
function demo(){
 const doc=(name,g,body,extras={})=>({name,g,body,id:crypto.randomUUID(),...extras})
 return {format:'StoryDesk/1',id:crypto.randomUUID(),name:'별빛 우체국',platform:'공통',kind:'작품 전체',variant:'캐릭터 기본',external:true,linked:false,pack:false,type:'character',book:'별빛 우체국',folders:[],positions:{},tabs:[],base:[],trash:[],opened:[],media:{},docs:[
 doc('배경 세계관',0,'자정에만 문을 여는 우체국. 잃어버린 편지는 별이 되어 돌아온다.'),doc('등장인물',0,'# 하늘\n밤 근무를 맡은 우편집배원.'),doc('매 응답 규칙',0,'장면 끝에 우체국 시계의 시각을 표시한다.'),doc('기본 시작 장면',1,'“{{user}} 님 앞으로 편지가 왔어요.”',{sceneName:'첫 배달',desc:'자정의 우체국',assist:'비가 내리는 밤으로 시작한다.'}),doc('한 줄 소개',2,'도착할 곳을 잃은 편지들의 밤'),doc('작품 소개',2,'별빛 우체국에서 첫 야간 근무를 시작한다.'),doc('공개 설정 메모',2,''),doc('위키',3,'# 우체국\n자정에 문을 연다.'),doc('하늘',6,'밤 근무를 맡은 우편집배원.'),doc('별이',6,'길을 찾는 고양이.'),doc('별빛 카드',7,'function StarCard(){ return <div>별빛 우체국</div> }',{asset:'star-card',usage:'편지를 받을 때 표시',example:'<StarCard />',shared:'const title = "별빛 우체국"'}),doc('우편함',8,'남아 있는 편지의 수를 표시한다.',{cmd:'우편함',description:'편지 확인',cmdType:'프롬프트'})],items:['편지','우표'].map((title,i)=>({id:crypto.randomUUID(),title,keys:title,body:['잃어버린 편지는 별이 된다.','별빛 우표는 자정에 빛난다.'][i],order:i+1,folder:'',ep:false,global:false,min:0,max:0,depth:1,ban:'',note:'',refs:[],star:false}))}
}
async function active(){
 const [tab]=await bridgeAPI.tabs.query({active:true,currentWindow:true})
 if(!tab?.id||!/^https:\/\/(?:[a-z0-9-]+\.)*(lunatalk\.chat|eden-chat\.com)\//i.test(tab.url||''))throw Error('루나톡 또는 에덴의 제작 탭을 열고 사이트 접근을 허용하세요.')
 return tab.id
}
async function run(op,args={}){
 const id=await active()
 if(lock&&id!==lock.id)throw Error('탭이 바뀌었어요.')
 if(op!=='scan'&&id!==tid)throw Error('탭이 바뀌었어요. 다시 감지하세요.')
 const [reply]=await bridgeAPI.scripting.executeScript({target:{tabId:id},func:pageTask,args:[op,{id:screen?.id||'',...args}]})
 if(!reply?.result)throw Error('화면 또는 입력값이 바뀌었어요. 다시 감지하세요.')
 if(reply.result.error)throw Error(reply.result.error)
 if(op==='scan')tid=id
 return reply.result
}
function detect(){
 const h=k=>screen.hints.includes(k),f=screen.fields,t=f.filter(x=>x.kind==='본문'),code=f.some(x=>x.kind==='코드')
 if(luna()){
 if(h('검색깊이')&&h('항목내용'))return 10
 if(h('로어북제목'))return h('항목내용')||t.length?10:9
 if(h('에셋만들기')||h('에셋수정')||code&&f.length>=5)return 11
 if((h('시작상황제목')||h('목록에적용'))&&t.length>=2)return 30
 if(h('캐릭터입장대사')||h('시작대사')||t.some(x=>/첫 대화|처음.*(?:시작|채팅|대화)/.test(x.label)))return 4
 if(screen.section?.includes('시작장면')&&t.length===1)return 4
 if(screen.section?.includes('등장인물')&&t.length===1)return 3
 if(screen.section?.includes('규칙·참고자료')&&t.length===1)return 5
 if(h('위키그룹편집'))return 31
 if(h('위키본문'))return 8
 if(h('캐릭터한줄소개'))return 6
 if(h('매응답에적용할규칙')&&!h('시작대사')&&t.length&&!h('캐릭터방식고르기')&&!h('시작대사')&&!/인물|캐릭터의|등장/.test(t[0].label))return 5
 if(h('시작대사'))return 4
 if(h('캐릭터방식고르기')&&t.length)return 2
 if(t.length===1&&/인물|캐릭터/.test(t[0].label))return 3
 }else{
 if(h('번역관리')&&(h('판본언어')||h('번역할언어선택')||screen.dialog&&!t.length&&f.some(x=>x.kind==='체크'))&&!screen.lang)return 28
 if(t.length&&h('별명')&&h('성별')&&(h('페르소나추가')||f.length===5))return 20
 if(h('커맨드편집'))return 24
 if(screen.add==='로어북항목추가')return 22
 if(screen.add==='캐릭터추가')return 16
 if(h('로어북편집'))return 22
 if(h('캐릭터추가')&&t.length)return 16
 if(h('보조프롬프트'))return 19
 if(screen.section?.includes('상세설정')&&t.length===1)return 15
 if(h('작품부제목'))return 14
 if(code&&h('사용지침'))return 26
 if(code&&h('공용코드'))return 27
 if(t.length===1&&/세계관|행동 원칙/.test(t[0].label))return 15
 }
 const ids=Object.keys(profiles).filter(id=>(+id<12)===luna()&&profiles[id].every((_,j)=>f.some(x=>x.match.includes(id+'-'+j))))
 return ids.length===1?Number(ids[0]):31
}
function choose(m){
 mode=+m
 $('mode').value=mode
 $('language').textContent=screen.lang?screen.lang+'판 · 저장된 번역문만 사용해요.':''
 $('fill').hidden=$('all').parentElement.hidden=$('tools2').hidden=mode===28
 const arr=items(mode),g=group(mode)
 $('itemRow').hidden=!g
 $('item').replaceChildren()
 arr.forEach((a,i)=>option($('item'),(i+1)+' · '+(a.sceneName||a.title||a.cmd||a.name||'제목 없음'),i))
 $('item').selectedIndex=indices[g]??Math.max(0,arr.findIndex(x=>x.mainScene))
 $('next').hidden=!g
 draw()
}
function node(tag,text,parent){
 const n=document.createElement(tag);n.textContent=text;parent.append(n);return n
}
function draw(){
 cards=[];$('cards').replaceChildren();message('')
 const a=selected(),g=group(mode),f=screen.fields
 controls(a)
 $('next').disabled=!a||$('item').selectedIndex>=items(mode).length-1
 $('tip').textContent=!a&&g?'프로젝트에 해당 항목이 없어요. 직접 연결로 다른 문서를 선택할 수 있어요.':mode===31?'자동 판별이 어려워요. 원고와 대상 칸을 직접 선택하세요.':mode===22?'키워드를 하나씩 추가해요. 끄는 키워드는 고급 탭에서 입력하며 등록 취소는 직접 해주세요.':mode===24?'타입을 먼저 전환하고 내용을 입력해요.':mode===10?'로어북 제목은 공유 항목이에요. 내용은 1,000자 이내로 준비하세요.':'연결된 칸을 자동 선택했어요. 교체할 내용은 입력 전에 확인하세요.'
 if(mode===28){
  $('tip').textContent='사이트에서 원하는 언어의 편집하기를 누르세요. 판본이 열리면 번역문을 연결해요.'
  for(const lang of ['영어','일본어','중국어 번체','중국어 간체']){
   const translated=[...project.docs,...project.items].filter(x=>x.translations?.[lang]?.text)
   node('article',lang+' · 프로젝트 번역 '+translated.length+'개',$('cards'))
  }
 }
 if(mode===9)$('tip').textContent='프로젝트 이름을 제목 초안으로 사용해요. 제목은 사본으로 가져오지 않아요.'
 if(mode===10&&a?.body?.length>1000)$('tip').textContent='1,000자를 초과했어요. 달마루에서 분할한 후 다시 열어주세요.'
 if(!g||a)values(mode,a).forEach((src,j)=>{
 const translated=screen.lang&&src.obj?.translations?.[screen.lang]
 if(screen.lang){
  src.value=src.key==='body'?translated?.text||'':''
 }
 const name=modes[mode][j+1],box=node('article','',$('cards')),line=node('div','',box)
 line.className='line'
 const check=node('input','',line);check.type='checkbox';check.setAttribute('aria-label',name)
 node('b',name,line)
 const copy=node('button','복사',line),loc=node('button','위치',line)
 const text=node('textarea','',box);text.rows=src.value.length>65?4:2;text.value=src.value;text.placeholder='내용 없음 · 이곳에서 임시 입력 가능';text.setAttribute('aria-label',name+' 원고')
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(text.value);copy.textContent='복사됨';setTimeout(()=>copy.textContent='복사',1200)}catch{text.select();message('Ctrl+C로 복사하세요.',true)}}
 const dest=node('select','',box);dest.setAttribute('aria-label',name+' 대상')
 option(dest,'연결 안 함','')
 for(const x of f)option(dest,(x.i+1)+' · '+x.kind+' '+x.label+(x.size?' ('+x.size+'자)':''),x.i)
 const info=node('small','',box)
 const shape=({2:'B',3:'B',4:'B',5:'B',6:'TTB',8:'B',9:'T',10:'TTBTTNNXNN',20:'TTNTB',11:'TTTBBC',14:'TTB',15:'B',16:'TB',19:'TTBB',22:'TBTT',24:'TTB',26:'CTB',27:'C',30:'TBB'})[mode]
 const type=x=>x.kind==='숫자'?'N':x.kind==='체크'?'X':x.kind==='본문'?'B':x.kind==='코드'?'C':'T'
 const match=f.find(x=>x.match.includes(mode+'-'+j)&&type(x)===shape?.[j])
 const pos=mode===30?f.slice(-3):mode===10?f: f.filter(x=>x.kind!=='체크')
 const layout=pos.map(type).join('')
 const same=shape&&(layout.startsWith(shape)||mode===20&&layout==='TTTTB'||mode===22&&/^TBT?$/.test(layout))
 let target=match||(same?pos[j]:null)
 if(mode===10&&layout.endsWith('TBTTNNXNN'))target=j===0?match:pos.slice(-9)[j-1]
 if(mode===22&&j>=2)target=f.filter(x=>x.kind==='한 줄'&&/키워드/.test(x.label))[j-2]||target
 if(mode===22&&screen.turns.length===1&&layout==='TBT'&&j>=2)target=j===3?pos[2]:null
 if(mode===20&&pos.length===5&&/^TT[TN]TB$/.test(layout))target=pos[j]
 if(mode===16&&layout.endsWith('TB'))target=pos.slice(-2)[j]
 if(mode===19&&layout.endsWith('TTBB'))target=pos.slice(-4)[j]
 if(mode===4&&pos.length===1&&layout==='B')target=pos[0]
 if(mode===24&&/^TT[BC]$/.test(layout))target=pos[j]
 if(mode===11&&layout.startsWith('TTTBBC'))target=pos[j]
 if(mode===26&&layout.startsWith('CTB'))target=pos[j]
 if(target)dest.value=target.i
 const field=()=>dest.value===''?null:f[+dest.value]
 const card={keyword:mode===22&&j>=2,check,text,field,src,name,info,refresh}
 cards.push(card)
 function refresh(initial=false){
 const x=field(),n=text.value.length,max=mode===10&&j===2?1000:x?.max
 const err=!x?'대상 선택 필요':x.kind==='코드'&&![11,24,26,27].includes(mode)?'코드 위치 확인':max>=0&&n>max?'한도 초과':x.kind==='한 줄'&&text.value.includes('\n')?'줄바꿈 불가':''
 check.disabled=!!err;loc.disabled=!x
 if(err)check.checked=false
 else if(initial)check.checked=!!(x&&n&&mode!==31&&!(mode===10&&j===0)&&!(screen.lang&&translated?.source!==src.obj?.body))
 info.textContent=screen.lang&&!n?'저장된 번역 없음':screen.lang&&translated?.source!==src.obj?.body?'원문 변경 · 번역 검토 후 선택':n+'자'+(max>=0?' / '+max+'자':'')+' · '+(err||(x.size?'기존 '+x.size+'자 · 체크 시 교체':x!==target?'직접 연결':'빈 칸'))
 info.className=err||x?.size?'warn':''
 }
 dest.onchange=()=>{refresh();check.checked=!!field()&&!check.disabled&&!!text.value};text.oninput=()=>{refresh();check.checked=!check.disabled&&!!text.value}
 loc.onclick=guard(()=>run('locate',{i:field().i}))
 refresh(true)
 })
 syncAll()
}
async function scan(append=false){
 if(!project)throw Error('먼저 프로젝트를 열거나 예제로 연습을 선택하세요.')
 $('work').hidden=true
 screen=await run('scan',{paths:profiles})
 const mismatch=['에덴','루나톡'].includes(project.platform)&&screen.platform!==project.platform
 $('target').textContent=screen.platform+' · 감지된 입력칸 '+screen.fields.length+'개'
 if(mismatch&&!append)throw Error('현재 사이트는 '+screen.platform+'이에요. 달마루에서 대상 플랫폼으로 이식한 파일을 열어주세요.')
 $('mode').replaceChildren()
 for(const [id,[label]] of Object.entries(modes))if(+id===31||(+id<12||+id===30)===luna())option($('mode'),label,id)
 $('opt').hidden=!luna();$('flow').hidden=false;$('work').hidden=false;$('undo').disabled=true
 paint();const detected=detect()
 if(detected===16&&pendingCharacter!==null&&screen.fields.length===2&&(screen.fields[0].preset||!screen.fields[0].size)&&!screen.fields[1].size){
  indices[6]=pendingCharacter
  pendingCharacter=null
 }
 if(detected===30&&items(30).length>1&&!indices[1])indices[1]=1
 if(detected===27)indices[7]=Math.max(0,items(27).findIndex(d=>d.shared?.trim()))
 if(detected===4)indices[1]=0
 choose(detected)
 message(detected===28?'번역 관리 · 판본 선택':screen.fields.length?'자동 감지 중 · '+modes[mode][0]:'항목 추가 또는 편집 창을 열면 자동으로 연결해요.',false,'status')
}
function guard(fn){return async(...args)=>{
 if(busy)return
 busy=true
 const visible=!$('work').hidden
 try{await fn(...args)}catch(e){message(e.message||String(e),true,document.body.classList.contains('manual')&&visible&&!$('work').hidden?'result':'status')}finally{busy=false}
}}
async function load(p,sample=false){
 if(p?.imageStudio){p={...p};delete p.imageStudio}
 if(p?.format==='LunaDesk/1'||p?.format===undefined&&Array.isArray(p?.items)){
  p={format:'StoryDesk/1',name:String(p.name||'로어북'),kind:'로어북',docs:[],items:p.items,loreFile:true}
 }
 if(p?.format!=='StoryDesk/1'||!Array.isArray(p.docs)||!Array.isArray(p.items)||[...p.docs,...p.items].some(x=>!x||typeof x.body!=='string'))throw Error('달마루의 프로젝트 저장 파일(.storydesk.json)을 선택하세요.')
 message('',false,'progress');pendingCharacter=null;project=p;resetMarks();practice=sample;indices={}
 $('project').textContent=(sample?'연습 · ':'')+p.name
 $('info').textContent=(p.platform||'로어북 파일')+' · 문서 '+p.docs.length+'개 · 로어북 '+p.items.length+'개'
 try{await scan()}catch(e){if(!p.items.length||!screen?.platform||p.platform===screen.platform)throw e;$('flow').hidden=false;paint();message(e.message+' 로어북 항목 추가는 사용할 수 있어요.',false,'status')}
}
async function file(f){if(f)await load(JSON.parse(await f.text()))}
$('open').onclick=()=>$('file').click()
$('file').onchange=guard(async e=>{const f=e.target.files[0];e.target.value='';await file(f)})
document.ondragover=e=>{e.preventDefault();$('drop').classList.add('hover')}
document.ondragleave=()=>$('drop').classList.remove('hover')
document.ondrop=e=>{e.preventDefault();$('drop').classList.remove('hover');if(!queue)guard(()=>file(e.dataTransfer.files[0]))()}
$('sample').onclick=guard(()=>load(demo(),true))
$('scan').onclick=guard(scan)
$('mode').onchange=()=>choose($('mode').value)
$('item').onchange=()=>{indices[group(mode)]=$('item').selectedIndex;draw()}
$('next').onclick=guard(async()=>{
 indices[group(mode)]=$('item').selectedIndex+1
 await scan()
 message('다음 원고를 선택했어요.')
})
function chosen(read=false){
 const pick=cards.filter(c=>c.check.checked&&!c.check.disabled&&(read?c.src.obj&&c.field().size:c.text.value.length))
 if(!pick.length)throw Error(read?'내용이 있는 대상 칸을 체크하세요.':'입력할 내용과 대상 칸을 체크하세요.')
 if(new Set(pick.map(c=>c.field().i)).size!==pick.length)throw Error('한 칸에 여러 원고를 연결할 수 없어요.')
 return pick
}
async function manual(){
 if(!(await run('probe')).same){await scan();message('새 화면에 맞춰 연결을 갱신했어요. 내용을 확인하고 채우기를 누르세요.');return}
 let confirmed=false
 if(!screen.lang&&(mode===22||mode===24)&&selected()){
  const a=selected(),saved=cards.map(c=>[c.text.value,c.check.checked,c.check.disabled])
  const opts=mode===24?{cmd:a.cmdType||'프롬프트'}:{global:$('always').checked,turns:[0,1].map(i=>Number($('turn'+i).value))}
  if(practice||screen.fields.some(x=>x.size&&!x.preset||x.kind==='코드')){
   if(!confirm((practice?'연습 데이터가 실제 사이트에 입력됩니다. ':'')+'항목의 유형·설정과 선택한 내용을 변경할까요?'))return
   confirmed=true
  }
  await prepare(a,opts)
  cards.forEach((c,i)=>{c.text.value=saved[i][0];c.refresh(true);if(!saved[i][2]&&!c.check.disabled)c.check.checked=saved[i][1];if(opts.global&&i===2)c.check.checked=false})
 }
 const pick=chosen(),existing=pick.filter(c=>c.field().size&&!c.field().preset&&!['체크','숫자'].includes(c.field().kind))
 if((practice||existing.length)&&!confirmed&&!confirm((practice?'연습 데이터가 실제 사이트에 입력됩니다. ':'')+(existing.length?'기존 내용 '+existing.length+'개를 교체합니다. ':'')+'계속할까요?'))return
 const entries=pick.map(c=>({i:c.field().i,value:c.text.value,keyword:c.keyword,replace:!!c.field().size}))
 const code=pick.find(c=>c.field().kind==='코드')
 const plain=entries.filter(e=>e.i!==code?.field().i)
 const done=plain.length?await run('write',{entries:plain}):[]
 if(code){await insertCode(code.text.value);done.push(code.field().i)}
 if(mode===16&&done.length===2&&$('item').selectedIndex+1<items(16).length)pendingCharacter=$('item').selectedIndex+1
 $('undo').disabled=!pick.some(c=>!c.keyword&&done.includes(c.field().i))
 for(const c of pick){
 c.check.checked=false
 if(done.includes(c.field().i)){if(c.keyword){c.info.textContent='키워드 등록 확인';continue}c.field().size=c.text.value.length;c.refresh();c.info.textContent='입력 확인 · '+c.field().size+'자'}
 }
 syncAll()
 message(done.length+' / '+entries.length+'칸 입력 확인'+(done.length!==entries.length?' · 미확인 칸은 다시 감지하세요.':' · 사이트 저장 전 확인하세요.'),done.length!==entries.length)
}
$('fill').onclick=guard(manual)
$('undo').onclick=guard(async()=>{const done=await run('undo');pendingCharacter=null;await scan();message(done.length+'칸 복원 확인')})
$('pull').onclick=guard(async()=>{
 if(screen.lang)throw Error('사본 가져오기는 한국어 원본에서 사용하세요.')
 const pick=chosen(true).filter(c=>!(mode===10||mode===9)||c.name!=='로어북 제목')
 if(pick.some(c=>c.field().kind==='코드'))throw Error('코드 칸을 해제하고 가져오세요.')
 if(!pick.length)throw Error('로어북 제목은 사본에 반영하지 않아요. 항목을 선택하세요.')
 if(practice)throw Error('가져오기는 실제 달마루 프로젝트를 연 뒤 사용하세요.')
 if(!confirm(pick.map(c=>c.name).join(', ')+' 내용을 사이트에서 읽어 프로젝트 사본에 반영할까요?'))return
 const vals=await run('read',{entries:pick.map(c=>({i:c.field().i,value:''}))})
 const q=structuredClone(project)
 pick.forEach((c,i)=>{
 const {obj,key}=c.src
 const o=obj===project?q:project.docs.includes(obj)?q.docs[project.docs.indexOf(obj)]:q.items[project.items.indexOf(obj)]
 o[key]=typeof o[key]==='number'?Number(vals[i]):typeof o[key]==='boolean'?vals[i]==='true':vals[i]
 if(key==='cmd')o.name=vals[i]
 })
 q.id=crypto.randomUUID();q.name+=' · 가져온 사본'
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(q)],{type:'application/json'}));link.download='Dalmaru-import-'+Date.now()+'.storydesk.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 message('사본을 다운로드했어요. 원본 파일은 그대로예요.')
})

function syncAll(){
 const valid=cards.filter(c=>!c.check.disabled&&c.text.value)
 $('all').checked=valid.length>0&&valid.every(c=>c.check.checked)
 $('all').indeterminate=!$('all').checked&&valid.some(c=>c.check.checked)
}
$('all').onchange=()=>{for(const c of cards)c.check.checked=$('all').checked&&!c.check.disabled&&!!c.text.value;syncAll()}
$('cards').addEventListener('change',syncAll)
let polling=false
setInterval(async()=>{
 if(document.body.classList.contains("extracting")||!project||busy||queue||polling||document.hidden)return
 polling=true
 try{
  const id=await active()
  const previous=screen
  const changed=id!==tid||!screen||!(await run('probe')).same
  if(previous!==screen)return
  if(changed&&!busy)await guard(scan)()
 }catch{
  if(!busy){$('work').hidden=true;screen=null;message('제작 탭으로 돌아가면 자동으로 연결해요.',false,'status')}
 }finally{polling=false}
},700)
let stopping=false,lock=null
const pause=ms=>new Promise(r=>setTimeout(r,ms))
const turns=a=>[a.onDepth??a.depth??5,a.offDepth??5].map(Number)
function controls(a){
 $('shiftRow').hidden=mode!==10
 $('retry').hidden=$('foldersRow').hidden=mode!==22
 const show=!screen.lang&&([10,16,22].includes(mode)&&screen.add||mode===3)
 $('batch').hidden=!show||(!a&&mode!==3)
 $('start').textContent=mode===3?'등장인물 전체 채우기':(mode===16?'캐릭터':'로어북')+' · 선택한 항목부터 끝까지 추가 ('+(items(mode).length-$('item').selectedIndex)+')'
 const e=$('extra');e.replaceChildren()
 if(!a||screen.lang)return
 if(mode===24)node('b','유형 · '+(a.cmdType||'프롬프트')+' 자동 선택',e)
 if(mode===22){
  const lab=node('label','항상 포함 ',e),cb=node('input','',lab);cb.type='checkbox';cb.id='always';cb.checked=!!a.global
  const row=node('div','',e);row.className='line'
  turns(a).forEach((v,i)=>{
   const l=node('label',i?'끄는 턴':'켜는 턴',row),n=node('input','',l)
   n.id='turn'+i;n.type='number';n.min=1;n.value=v
  })
  cb.onchange=()=>row.firstElementChild.hidden=cb.checked;cb.onchange()
  node('small','고급 탭 자동 전환 · 일괄 추가는 프로젝트 저장값을 사용해요.',e)
 }
}
async function refreshScreen(){
 screen=await run('scan',{paths:profiles})
 if(lock&&(screen.lang||screen.platform!==lock.platform||screen.url!==lock.url))throw Error('작업 화면이 바뀌었어요.')
}
async function prepare(a,opts){
 await run('prepare',opts)
 await refreshScreen()
 if(detect()!==mode)throw Error('유형 전환 후 화면이 변경됐어요.')
 draw()
}
function checkStop(){if(stopping)throw Error('사용자가 중지했어요. 현재 항목은 직접 확인하세요.')}
$('stop').onclick=()=>{stopping=true;$('stop').textContent='중지 중…'}
$('start').onclick=guard(async()=>{
 if(mode===3){if(!cards[0]?.field()||cards[0].check.disabled)throw Error('등장인물 칸을 확인하세요.');cards[0].check.checked=true;await manual();return}
 const list=items(mode),first=$('item').selectedIndex,m=mode,add=screen.add
 if(![10,16,22].includes(m)||first<0||!add||screen.lang||detect()!==m)throw Error('대상 편집 화면을 확인하세요.')
 if(!(await run('probe')).same)throw Error('화면이 바뀌었어요. 다시 감지하세요.')
 if(!confirm((practice?'연습용 자료입니다. ':'')+(list.length-first)+'개를 프로젝트 저장값으로 추가합니다. 기존 목록과 중복될 수 있어요. 일괄 취소는 지원하지 않습니다. 계속할까요?'))return
 lock={id:tid,platform:screen.platform,url:screen.url};stopping=false;pendingCharacter=null
 $('stop').hidden=false;$('stop').textContent='중지';$('start').hidden=true
 const frozen=['retry','foldersRow','shiftRow','item','mode','cards','extra','tools','drop','fill','tools2','pull','all']
 frozen.forEach(k=>$(k).inert=true)
 const notes=[];let summary=''
 let i=first,err=''
 try{
  for(;i<list.length;i++){
   checkStop()
   const a=list[i],title=m===16?a.name:a.title
   indices[group(m)]=i
   message((i-first+1)+' / '+(list.length-first)+' · '+title,false,'progress')
   if(!title?.trim()||!a.body.trim()||m===10&&a.body.length>1000||m===22&&!a.global&&!a.keys?.trim())throw Error('제목·본문·키워드 또는 글자 수를 확인하세요.')
   if(m===22&&!a.global&&turns(a).some(v=>!Number.isSafeInteger(v)||v<1||v>200))throw Error('턴수 범위를 확인하세요.')
   if(m===10){
    const f=screen.fields.slice(-9)
    if(!screen.fresh||f.length!==9||f.slice(0,4).some(x=>x.size))throw Error('새 항목 추가의 빈 입력칸에서 시작하세요.')
   }else{
    const f=screen.fields
    const blank=i===first&&f.length>=2&&f[1].kind==='본문'&&!f[1].size&&(!f[0].size||f[0].preset)&&!screen.chips
    if(!blank){await run('create',{name:add});await refreshScreen()}
    checkStop()
    if(detect()!==m||screen.fields[1]?.size||screen.fields[0]?.size&&!screen.fields[0].preset)throw Error('빈 항목을 확인할 수 없어요.')
    if(m===22)await prepare(a,{turns:turns(a),global:!!a.global})
   }
   checkStop()
   const fields=m===10?screen.fields.slice(-9):screen.fields
   const shape=fields.map(x=>({'한 줄':'T','본문':'B','체크':'X','숫자':'N'})[x.kind]||'?').join('')
   if(m===10?shape!=='TBTTNNXNN':m===16?shape!=='TB':a.global?!/^TBT?$/.test(shape):shape!=='TBTT')throw Error('입력칸 구성이 달라요.')
   const vals=values(m,a).slice(m===10?1:0).slice(0,fields.length).map(x=>x.value)
   if(m===22&&a.global){
    if(fields.length===3)vals[2]=a.ban||''
    else if(a.ban)throw Error('끄는 키워드 칸이 없어요.')
   }
   const entries=fields.map((x,j)=>({i:x.i,value:vals[j],keyword:m===22&&j>=2,replace:x.preset||['숫자','체크'].includes(x.kind)})).filter(e=>e.value!=='')
   if((await run('write',{entries})).length!==entries.length)throw Error('일부 입력을 확인하지 못했어요.')
   checkStop()
   if(m===22){await refreshScreen();if((!a.global||screen.turns.length)&&!(a.global?turns(a).slice(1):turns(a)).every((v,j)=>screen.turns[j]===v))throw Error('입력 후 턴수가 달라졌어요.')}
   if(m===10)await commitLuna(add,vals)
   await pause(180)
   await refreshScreen()
   if(screen.add!==add||detect()!==m)throw Error('목록을 다시 확인하세요.')
  }
  if(m===22&&$('folders').checked)summary=await organize(list.slice(first),notes)
 }catch(e){if(i===list.length)notes.push(e.message);else err=e.message}finally{
  try{if(await active()===lock.id)await scan()}catch{}
  lock=null;frozen.forEach(k=>$(k).inert=false);$('stop').hidden=true;$('start').hidden=false
  message((i-first)+'개 완료 · '+(err?(i+1)+'번째 확인 필요\n'+err:'사이트에서 목록을 확인하고 저장하세요.')+(summary?'\n'+summary:'')+(notes.length?'\n'+notes.join('\n'):''),!!err||!!notes.length,'progress')
 }
})
// Installed only during one requested add. Leave unrelated dialogs untouched.
function lunaDialogs(order,allow,clear=false){
 const key=Symbol.for('storydesk.lore.dialogs')
 if(typeof window[key]==='function')window[key]()
 if(clear)return true
 const a=window.alert,c=window.confirm
 let timer
 function restore(){
  clearTimeout(timer)
  if(window.alert===notice)window.alert=a
  if(window.confirm===ask)window.confirm=c
  if(window[key]===restore)delete window[key]
 }
 function notice(msg){
  restore()
  if(/^(?:로어북)?항목(?:이)?(?:등록|추가)(?:되었습니다|됐습니다)[.!]?$/.test(String(msg).replace(/\s/g,'')))return
  return a.call(window,msg)
 }
 function ask(msg){
  const s=String(msg).replace(/\s/g,'')
  if(/^(?:로어북)?(?:새)?항목을(?:등록|추가)하시겠습니까[?]$/.test(s))return true
  if(allow&&s==='순서'+order+'에이미항목이있습니다.해당위치에삽입하면기존항목들의순서가뒤로밀립니다.계속하시겠습니까?')return true
  const ok=c.call(window,msg)
  if(!ok){document.documentElement.dataset.sdLoreCancel='1';restore()}
  return ok
 }
 delete document.documentElement.dataset.sdLoreCancel
 window[key]=restore;window.alert=notice;window.confirm=ask;timer=setTimeout(restore,30000)
 return true
}
async function dialogMode(order,clear=false){
 if(await active()!==lock.id)throw Error('탭이 바뀌었어요.')
 await bridgeAPI.scripting.executeScript({target:{tabId:lock.id},world:'MAIN',func:lunaDialogs,args:[order,$('shift').checked,clear]})
}
async function commitLuna(add,vals){
 const before=await run('receipt',{title:vals[0]})
 await dialogMode(vals[5])
 try{
  checkStop()
  try{await run('commit',{name:add,values:vals})}catch(e){
   if(!/frame|removed|context|navigation|화면 또는 입력값/i.test(e.message))throw e
  }
  for(let k=0;k<100;k++){
   await pause(300);checkStop()
   let r
   try{r=await run('receipt',{title:vals[0]})}catch(e){if(await active()!==lock.id)throw e;continue}
   if(r.url!==lock.url)throw Error('로어북 주소가 변경됐어요. 등록 목록을 확인하세요.')
   if(r.cancel)throw Error('사이트에서 추가를 취소했어요.')
   if(r.ready&&r.hits>0&&(r.hits>before.hits||r.count>before.count)){
    await pause(200);return
   }
  }
  throw Error('등록 결과 미확인 · 재시도 전에 목록을 확인하세요.')
 }finally{try{await dialogMode(vals[5],true)}catch{}}
}
async function organize(rows,notes,repair=false){
 const norm=s=>String(s||'').normalize('NFC').replace(/\s+/g,' ').trim()
 const assignments=rows.filter(a=>a.title?.trim()&&(repair||a.folder)).map(a=>({title:norm(a.title),folder:norm((a.folder||'').split('/').join(' › ')),body:a.body}))
 const titles=assignments.map(x=>x.title)
 const freq=new Map()
 for(const x of project.items){const t=norm(x.title);freq.set(t,(freq.get(t)||0)+1)}
 const bodies=assignments.map(x=>freq.get(x.title)>1?x.body:null)
 const folders=[...new Set(assignments.map(a=>a.folder).filter(Boolean))]
 const task=async(op,args={})=>{
  checkStop()
  screen=await run('scan',{paths:{}})
  checkStop()
  if(screen.lang||lock&&(screen.platform!==lock.platform||screen.url!==lock.url))throw Error('작업 화면이 바뀌었어요.')
  if(detect()!==22||screen.add!=='로어북항목추가')throw Error('로어북 탭을 확인하세요.')
  return run(op,args)
 }
 message('폴더별 위치와 같은 이름의 항목 확인 중…',false,'progress')
 let before=await task('inventory',{titles,bodies})
 const locate=(inv,i)=>inv.seen.filter(j=>j===i).length===1?inv.dirs.find(d=>d.members.includes(i))?.name:undefined
 const single=i=>locate(before,i)!==undefined
 const usable=folders.filter(folder=>assignments.some((a,i)=>a.folder===folder&&single(i)))
 const plan=new Map()
 const blanks=before.dirs.filter(d=>/^새\s*폴더\s*\d+$/.test(d.name)&&!folders.includes(d.name))
 const empty=blanks.filter(d=>d.empty&&!d.members.length)
 for(const folder of usable){
  if(before.dirs.some(d=>d.name===folder))continue
  const candidates=blanks.filter(d=>d.members.length&&d.members.every(i=>i>=0&&single(i)&&assignments[i].folder===folder))
  const candidate=candidates.length===1?candidates[0]:repair?empty.shift():null
  if(candidate)plan.set(folder,candidate.name)
 }
 if(plan.size&&!confirm('기본 폴더의 이름을 복구할까요?\n'+[...plan].map(([f,n])=>n+' → '+f).join('\n')))throw Error('폴더 정리를 취소했어요.')
 let renamed=0,created=0
 for(const folder of usable){
  const found=before.dirs.filter(d=>d.name===folder)
  if(found.length>1)throw Error('폴더 이름이 겹쳐요 · '+folder)
  if(found.length)continue
  message('폴더 준비 · '+folder,false,'progress')
  const r=await task('ensure',{folder,reuse:plan.get(folder)||'',allowed:assignments.filter(a=>a.folder===folder).map(a=>a.title)})
  if(r==='renamed')renamed++
  if(r==='created')created++
 }
 if(renamed||created)before=await task('inventory',{titles,bodies})
 const queue=[]
 for(const [i,a] of assignments.entries()){
  const from=locate(before,i)
  if(from!==undefined&&from!==a.folder)queue.push({...a,from,i})
 }
 let failure=''
 for(const [j,a] of queue.entries()){
  checkStop()
  const {title,folder,from,i}=a
  message('폴더 이동 '+(j+1)+' / '+queue.length+' · '+title+' → '+(folder||'폴더 밖'),false,'progress')
  try{await task('folder',{title,folder,from,body:bodies[i]})}
  catch(e){if(stopping)checkStop();failure=title+' · '+e.message;break}
 }
 checkStop()
 if(queue.length)await pause(160)
 const after=queue.length?await task('inventory',{titles,bodies}):before
 checkStop()
 let moved=0,kept=0,missing=0
 if(failure)notes.push(failure+' · 위치 정리를 다시 실행하면 남은 항목만 확인해요.')
 assignments.forEach(({folder,title},i)=>{
  const dest=locate(after,i)
  if(dest===folder&&after.dirs.filter(d=>d.name===folder).length===1){
   if(locate(before,i)===folder)kept++;else moved++
  }else{
   missing++
   if(missing<=8)notes.push(title+' · '+(dest===undefined?'목록 또는 동명 항목 확인 필요':(dest||'폴더 밖')+' → '+(folder||'폴더 밖')))
  }
 })
 if(missing>8)notes.push('그 외 '+(missing-8)+'개 미확인')
 return '이동 '+moved+'개 · 위치 유지 '+kept+'개 · 미확인 '+missing+'개'+(renamed||created?'\n이름 복구 '+renamed+'개 · 새 폴더 '+created+'개':'')
}
$('retry').onclick=guard(async()=>{
 if(mode!==22||screen.lang||detect()!==22||screen.add!=='로어북항목추가')throw Error('에덴 로어북 원본 화면을 열어주세요.')
 if(!confirm('“'+project.name+'” 기준으로 폴더 밖을 포함해 잘못 배치된 항목만 이동합니다. 같은 이름은 본문으로 확인합니다. 필요한 폴더만 만들고 본문은 추가하거나 수정하지 않아요. 계속할까요?'))return
 lock={id:tid,platform:screen.platform,url:screen.url};stopping=false
 const notes=[]
 let status=''
 const frozen=['item','mode','cards','extra','tools','drop','fill','tools2','pull','all','foldersRow','retry','start']
 frozen.forEach(k=>$(k).inert=true)
 $('stop').hidden=false;$('stop').textContent='중지'
 try{status=await organize(project.items,notes,true)}
 catch(e){status=e.message}
 finally{
  try{if(await active()===lock.id)await scan()}catch{}
  lock=null;frozen.forEach(k=>$(k).inert=false);$('stop').hidden=true
  message([status,...notes].join('\n'),!!notes.length||stopping,'progress')
 }
})
async function codeEditor(value,allow,expected){
 const sleep=ms=>new Promise(r=>setTimeout(r,ms))
 const clean=s=>s.replace(/\r\n?/g,'\n')
 const visible=()=>[...document.querySelectorAll('.cm-editor,.CodeMirror')].filter(n=>n.getClientRects().length&&!n.closest('[hidden],[inert],[aria-hidden=true]'))
 const list=visible(),root=list[0]
 if(location.href!==expected)return '페이지가 변경됐어요.'
 if(list.length!==1)return '코드 편집기 한 개를 열어주세요.'
 const el=root.querySelector('.cm-content[contenteditable=true]'),cm=root.CodeMirror
 const valid=()=>{const all=visible();return location.href===expected&&all.length===1&&all[0]===root&&(!el||root.contains(el))}
 const view=()=>[el?.cmTile?.root?.view,root.cmTile?.root?.view,el?.cmView?.view,el?.cmView?.rootView?.view,root.cmView?.view].find(v=>v?.state?.doc&&(!v.contentDOM||v.contentDOM===el))
 const model=()=>{
  if(cm?.getValue)return cm.getValue()
  const doc=view()?.state.doc
  return doc?.sliceString?doc.sliceString(0,doc.length):doc?.toString()
 }
 function length(){
  for(let n=root.parentElement;n&&n.tagName!=='BODY';n=n.parentElement){
   const m=n.innerText.match(/([\d,]+)\s*\/\s*1,?000,?000(?!\d)/)
   if(m)return Number(m[1].replaceAll(',',''))
  }
 }
 const fits=(s,n)=>n==null||s.length===n||Array.from(s).length===n
 let shield,top,left
 const scroll=root.querySelector('.cm-scroller')
 function protect(){
  if(shield)return
  top=scroll?.scrollTop;left=scroll?.scrollLeft
  shield=document.createElement('div')
  shield.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#10102126;cursor:progress;display:flex;align-items:flex-start;justify-content:center;touch-action:none'
  const label=document.createElement('div')
  label.style.cssText='margin:16px;padding:10px 18px;border-radius:12px;background:#292541;color:white;font:14px system-ui'
  label.textContent='코드 전체 확인 중 · 잠시 클릭이 잠겨요'
  shield.attachShadow({mode:'closed'}).append(label)
  for(const k of ['pointerdown','mousedown','click','contextmenu','wheel'])shield.addEventListener(k,e=>{e.preventDefault();e.stopImmediatePropagation()},{passive:false})
  document.documentElement.append(shield)
 }
 async function select(){
  protect();el.focus({preventScroll:true})
  if(!valid()||document.activeElement!==el)throw Error('코드 칸 포커스를 확인하세요.')
  for(const type of ['keydown','keyup'])el.dispatchEvent(new KeyboardEvent(type,{key:'a',code:'KeyA',ctrlKey:true,keyCode:65,which:65,bubbles:true,cancelable:true}))
  await sleep(85)
  if(!valid()||document.activeElement!==el)throw Error('코드 칸이 변경됐어요.')
 }
 async function read(wanted){
  const source=model()
  if(typeof source==='string')return clean(source)
  if(!el)return
  const n=length()
  if(!root.querySelector('.cm-gap,.cm-gapElement,.cm-foldPlaceholder,.cm-widgetBuffer')&&[...el.children].every(l=>l.matches('.cm-line,.cm-placeholder'))){
   const text=[...el.querySelectorAll('.cm-line')].map(l=>l.querySelector('.cm-placeholder')?'':l.textContent).join('\n')
   if(fits(text,n)&&(n!=null||text===wanted||!text&&(!el.textContent.trim()||!!el.querySelector('.cm-placeholder'))))return text
  }
  await select()
  for(let j=0;j<2;j++){
   if(j){document.execCommand('selectAll');await sleep(70)}
   const sel=getSelection()
   if(!valid()||document.activeElement!==el||!sel||sel.isCollapsed||!el.contains(sel.anchorNode)||!el.contains(sel.focusNode))continue
   const data=new DataTransfer()
   el.dispatchEvent(new ClipboardEvent('copy',{bubbles:true,cancelable:true,clipboardData:data}))
   const copied=clean(data.getData('text/plain'))
   if(copied&&fits(copied,n)&&(n!=null||copied===wanted))return copied
   const text=clean(sel.toString())
   if(n!=null&&text&&fits(text,n))return text
  }
 }
 try{
  const wanted=value===null?undefined:clean(value)
  const existing=await read(wanted)
  if(value===null)return {code:existing}
  if(existing===wanted)return true
  if(!valid())return '입력 대상이 바뀌었어요.'
  if(!allow&&(existing==null||existing.trim()))return '기존 코드가 있거나 전체 확인이 필요해요.'
  const v=view()
  if(cm?.setValue)cm.setValue(wanted)
  else if(v?.dispatch)v.dispatch({changes:{from:0,to:v.state.doc.length,insert:wanted}})
  else if(el){
   if(existing==null)return '기존 코드 전체를 확인할 수 없어 입력을 멈췄어요.'
   if(existing)await select()
   else{protect();el.focus({preventScroll:true})}
   if(!valid()||document.activeElement!==el)return '입력 대상이 바뀌었어요.'
   const data=new DataTransfer();data.setData('text/plain',wanted)
   el.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}))
  }else return '지원하지 않는 편집기예요.'
  let last
  for(const delay of [180,240,420]){
   await sleep(delay)
   if(!valid())return '입력 후 코드 칸이 변경됐어요. 재개 전에 확인하세요.'
   last=await read(wanted)
   if(last===wanted){await sleep(100);if(valid()&&clean(model()??last)===wanted)return true}
  }
  return '코드 대조 실패 · 원본 '+wanted.length+'자 / 입력 '+(last==null?'확인 불가':last.length+'자')+' · 해당 항목을 확인하세요.'
 }catch(e){return {error:e.message}}
 finally{
  if(shield){
   if(document.activeElement===el){el.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',code:'ArrowLeft',keyCode:37,bubbles:true,cancelable:true}));el.blur()}
   shield.remove()
   if(scroll){scroll.scrollTop=top;scroll.scrollLeft=left}
  }
 }
}
async function insertCode(value,allow=true){
 if(await active()!==tid||lock&&lock.id!==tid)throw Error('탭 변경')
 const [r]=await bridgeAPI.scripting.executeScript({target:{tabId:tid},world:'MAIN',func:codeEditor,args:[value,allow,screen.url]})
 if(r.result!==true)throw Error(r.result?.error||r.result||'코드 입력 실패')
}

window.sdInputBusy=()=>!!busy
