const allowedTags=['@adult',...'시뮬레이션 로맨스 판타지/SF 드라마 무협/사극 GL BL 공포/추리 액션 코믹/일상 스포츠/학원 기타 2026크리스마스 여름위키대회 남성 여성 남성향 여성향 로맨스 순애 구원 후회 집착 피폐 소꿉친구 가족 유명인 츤데레 얀데레 판타지 천사 요정 악마 엘프 빌런 현대판타지 동양판타지 대체역사 무협 TS물 BL GL 페티쉬 BDSM 퍼리 근육 버튜버 애니메이션 뱀파이어 밀리터리 아포칼립스 무인도 SF 로봇 오피스 자캐 신화 영화드라마 괴물 동물 수인 동화 책 메이드＆집사 수녀 외계인 이세계 마법 공포 게임_캐릭터 히어로 히로인 도미넌트 서큐버스 NTR NTL 고어 하렘 백합 조난 재난 일상 청춘 드라마 학생 힐링 개그 새드엔딩 교육 생산성 게임 스포츠 시뮬 추리 던전 감옥 방탈출'.split(' ').map(x=>x.replace('_',' ').replace('＆',' & '))]
let queue=null
const words=v=>[...new Set(String(v||'').split(/[,，\n]/).map(x=>x.trim().replace(/^#/,'')).filter(Boolean))]
function plan(only){
 const tasks=[],doc=n=>project.docs.find(x=>x.name===n),pub=doc('공개 설정 메모')||{}
 const add=(label,fn)=>tasks.push({label,fn})
 const action=async(kind,value,extra={})=>{
  checkStop();await refreshScreen();if(screen.lang)throw Error('번역 창을 닫아주세요.')
  return run('action',{kind,value,allowed:kind==='tag'?allowedTags:[],...extra})
 }
 const nav=(s,next=false)=>add(s+' 열기',()=>action('nav',s,{next}))
 const step=(m,a,i=0,extra={})=>{
  if(!a?.body?.trim()&&![6,14].includes(m))return
  const row={label:modes[m][0]+' · '+(a?.sceneName||a?.title||a?.name||project.name),m,a,i,...extra}
  row.fn=()=>fillStep(row,action)
  tasks.push(row)
 }
 const groupRows=m=>items(m).forEach((a,i)=>step(m,a,i))
 const set=(k,v)=>{if(v&&v!=='변경 안 함')add(k+' · '+v,()=>action('setting',v))}
 const tags=(s,v)=>words(v).forEach(x=>add(s+' · '+x,()=>action('tag',x)))
 const custom=v=>{
  if(!words(v).length)return
  const row={label:'사용자 태그',value:v}
  row.fn=()=>{
   if(!luna()&&words(row.value).length>5)correction(row,'value','해시태그는 최대 5개예요.',row.value)
   return action('custom',words(row.value))
  }
  tasks.push(row)
 }
 const scenes=items(19),jsx=items(26).filter(x=>x.body.trim())
 const lore=()=>{groupRows(luna()?10:22)
 if(!luna()&&project.items.some(x=>x.folder&&x.body.trim()))add('폴더 정리',async()=>{
  const notes=[];await organize(project.items.filter(x=>x.body.trim()),notes)
  if(notes.length)throw Error(notes.join('\n'))
 })}
 const components=()=>{
  const shared=[...new Set(jsx.map(x=>x.shared).filter(x=>x?.trim()))].join('\n')
  if(shared)step(27,{name:'공용 코드',shared,body:shared})
  groupRows(26)
 }
 if(!luna()){
  if(only){nav('JSX 컴포넌트');components();return tasks}
  nav('기본설정')
  set('공개 범위','비공개')
  set('세이프티',pub.rating==='성인용'?'NSFW':pub.rating==='일반'?'세이프티':'')
  set('기본 프롬프트',pub.promptVersion)
  nav('작품 소개',true);step(14)
  tags('장르',pub.genres);custom(pub.tags)
  if(project.docs[0]?.body){nav('상세 설정',true);step(15,project.docs[0])}
  if(items(16).length){nav('캐릭터 설정');groupRows(16)}
  if(project.presets?.length){
   nav('프리셋')
   for(const region of project.presets){
    const names=region.members.map(id=>items(16).find(d=>d.id===id)?.name)
    add('지역 · '+region.name,async()=>{
     if(!region.name.trim()||names.some(n=>!n||items(16).filter(x=>x.name===n).length!==1))throw Error('지역명 또는 인물 중복 확인')
     await action('region',region.name,{names})
    })
   }
  }
  if(scenes.length){nav('시작 상황');groupRows(19)}
  const persona=doc('추천 페르소나')
  if(persona?.body){nav('추천 페르소나',true);step(20,persona)}
  if(project.items.length||removed91().length){nav('로어북');lore()}
  if(items(24).length){nav('커맨드');groupRows(24)}
  if(jsx.length){nav('JSX 컴포넌트');components()}
 }else{
  if(!only&&project.kind!=='로어북'){
   nav('이야기 설정')
   if(project.variant)add('작품 유형',()=>action('select',project.variant==='캐릭터 기본'?'캐릭터':project.variant.split(' ')[0],{anchor:'캐릭터'}))
   if(project.variant==='위키 모드')step(8,doc('위키'))
   else{
    step(2,project.docs[0])
    if(doc('등장인물')?.body){nav('등장인물');step(3,doc('등장인물'))}
   }
   if(scenes.length){nav('시작 장면');step(4,scenes[0]);scenes.slice(1).forEach((a,i)=>step(30,a,i+1))}
   if(doc('매 응답 규칙')?.body){nav('규칙 참고 자료');step(5,doc('매 응답 규칙'))}
   nav('소개 이미지');step(6);nav('공개 설정')
   add('공개 범위',()=>action('select','비공개',{anchor:'비공개'}))
   if(pub.rating==='성인용'){
    add('성인용 태그',()=>action('tag','@adult'))
    add('성인용 체크',()=>action('check','성인용콘텐츠',{on:true}))
   }
   if(project.variant==='위키 모드')add('위키 공개',()=>action('check','위키자료페이지',{on:false}))
   tags('지정 태그',words(pub.lunaTags??pub.tags).filter(x=>!/^R-1[89]$/i.test(x)).join(','))
   custom(pub.customTags)
   if(project.items.some(a=>a.body?.trim())){
    const linked=$('auto').checked
    if(linked)nav('규칙 참고 자료')
    tasks.push({label:linked?'캐릭터 로어북 생성':'로어북 편집에서 새 항목 추가 화면을 여세요.',gate:10,linked})
    lore()
    if(linked)tasks.push({label:'작품에 로어북 연결',fn:linkBook,link:true})
   }
  }
  if(!only&&project.kind==='로어북'){tasks.push({label:'로어북 열기',gate:10});lore()}
  jsx.forEach((a,i)=>{tasks.push({label:'에셋 만들기 열기 · '+a.name,gate:11});step(11,a,i)})
 }
 return tasks
}
function correction(row,key,msg,val,max){
 queue.fix={row,key,max}
 $('fix').hidden=false;$('fix').value=val;$('fix').oninput=()=>{$('counter').textContent=$('fix').value.length+'자'+(max?' / '+max+'자':'')};$('fix').oninput()
 throw Error(msg+'\n아래에서 수정 후 재개하세요. 원본 파일은 유지돼요.')
}
async function fillStep(row,act){
 const {m,a,i}=row
 const check=(v,key,label,max)=>{if(max>=0&&v.length>max)correction(row,key,label+' '+v.length+' / '+max+'자',v,max)}
 const get=()=>values(m,a).map((x,j)=>row[j]??x.value)
 if(m===10)check(get()[2],2,'항목 내용',1000)
 if(m===14)check(get()[1],1,'작품 부제목',30)
 if(m===24)check(get()[0],0,'명령어',20)
 await refreshScreen()
 const buttons={19:'시작상황추가',20:'페르소나추가',24:'커맨드추가',26:'컴포넌트추가',27:'공용코드',30:'시작상황추가'}
 const need=buttons[m]
 const blank=()=>screen.fields.filter(x=>x.kind!=='체크').every(x=>!x.size||x.preset)
 if(m===11&&row.sent)throw Error("등록 결과를 확인한 뒤 건너뛰세요.")
 if(m===10&&row.sent)throw Error('이미 등록됐는지 확인하고 건너뛰세요. 재등록은 차단했어요.')
 if(m===22&&!a.global&&!a.keys?.trim())throw Error('켜는 키워드가 없어요. 수동으로 처리하거나 건너뛰세요.')
 if(m===10&&(!screen.fresh||!row.open&&screen.fields.slice(-9,-5).some(x=>x.size)))throw Error('새 항목 추가 화면을 확인하세요.')
 if(queue.edit&&[16,19,20,22,24,26,30].includes(m)){await pickExisting(row);row.open=true}
 if(!row.open){
  if([16,22].includes(m)){
   if(detect()!==m||!screen.add)throw Error('해당 편집 화면을 여세요.')
   if(queue.append||!screen.fields.length||!blank()||screen.chips){
    row.open=true;await run('create',{name:screen.add})
   }
  }else if(need&&(m===26||m===27||m===30||detect()!==m||!blank())){
   if(!screen.hints.includes(need))throw Error(need+' 버튼을 확인하세요.')
   await act('add',need);row.open=true;row.created=true
  }
  row.open=true
 }
 await refreshScreen()
 if(m===24)await waitCommand(false)
 if(m===22||m===24){
  if(detect()!==m)throw Error('대상 편집 화면을 확인하세요.')
  if(m===24){
   const cmd=a.cmdType||'프롬프트'
   await run('prepare',{cmd})
   await waitCommand(cmd)
  }else await run('prepare',m===22?{global:!!a.global,turns:turns(a)}:{cmd:a.cmdType||'프롬프트'})
  await refreshScreen()
 }
 if(m===19&&a.mainScene&&i>0)await act('check','대표시작상황',{on:true})
 await refreshScreen()
 if(detect()!==m&&!(m===3&&screen.fields.length===1&&screen.fields[0].kind==='본문'))throw Error(modes[m][0]+' 화면을 확인하세요.')
 indices[group(m)]=m===27?Math.max(0,items(27).findIndex(d=>d.shared?.trim())):i;choose(m)
 const vals=get(),entries=[]
 if(m===14&&queue.pub.comment)vals.push(row[3]??queue.pub.comment)
 let code
 for(const [j,value] of vals.entries()){
  if(!value.trim()||m===10&&!j||m===22&&a.global&&j===2)continue
  const f=m===14&&j===3?screen.fields.filter(x=>x.kind==='본문')[1]:cards[j]?.field()
  const label=modes[m][j+1]||'코멘트'
  if(!f)throw Error(label+' 연결을 확인하세요.')
  check(value,j,label,f.max)
  if(f.kind==='코드'){code=value;continue}
  if(f.kind==='한 줄'&&/[\r\n]/.test(value))correction(row,j,label+' 줄바꿈을 지워주세요.',value)
  const keyword=m===22&&j>=2
  entries.push({i:f.i,value,keyword,replace:true})
 }
 if(new Set(entries.map(x=>x.i)).size!==entries.length)throw Error('입력칸 중복')
 checkStop()
 if(entries.length){
  const old=await run('read',{entries})
  const todo=entries.filter((e,k)=>e.keyword||old[k]!==e.value)
  if(!queue.edit&&!(m===26&&row.created)&&todo.some(e=>{const f=screen.fields[e.i];return f.size&&!f.preset&&!['숫자','체크'].includes(f.kind)})&&!confirm(row.label+'에 기존 내용이 있어요. 교체할까요?'))throw Error('기존 내용 유지 · 직접 완료하거나 건너뛰세요.')
  if(todo.length&&(await run('write',{entries:todo})).length!==todo.length)throw Error('일부 칸 미확인')
 }
 if(code&&(!queue.edit||await codeDiff(code))){checkStop();await refreshScreen();if(detect()!==m)throw Error('코드 위치 변경');
  if(m===24){
   try{await insertCode(code,true)}catch(e){
    if(!/코드 위치|편집기|코드 입력 실패|코드 칸/.test(e.message))throw e
    await waitCommand('함수')
    if((await run('read',{entries:[{i:0}]}))[0]!==vals[0])throw e
    await insertCode(code,true)
   }
  }else await insertCode(code,queue.edit||m===26||m===11)}
 const err=await act('errors','')
 if(err!=='ok'){
  const j=vals.findIndex((v,k)=>v&&err.includes(modes[m][k+1]||'__'))
  if(j>=0)correction(row,j,err,vals[j])
  throw Error(err+' · 사이트에서 수정 후 이 단계만 건너뛰세요.')
 }
 if(m===22&&(!a.global||screen.turns.length)&&!(a.global?turns(a).slice(1):turns(a)).every((v,j)=>screen.turns[j]===v))throw Error('입력 후 턴수를 확인하세요.')
 if(m===30&&!queue.edit)await act('add','목록에적용')
 if(m===10){
  if(row.sent)throw Error('목록에서 이미 등록됐는지 확인하세요.')
  row.sent=true;await commitLuna(screen.add,vals.slice(1))
 }
}
const showFlow=(msg,paused=false)=>{
 paint(paused);$('counter').hidden=!queue?.fix;$('opt').inert=!!queue;$('flowMsg').textContent=msg
 $('assetPick').hidden=!paused||!queue?.tasks[queue.at]?.assetWait;
 $('again').hidden=!paused;$('halt').hidden=paused||!queue
 $('launch').hidden=!!queue;$('work').inert=!!queue;$('tools').inert=!!queue;$('drop').inert=!!queue
}
async function drive(){
 stopping=false
 try{
  while(queue.at<queue.tasks.length){
   checkStop()
   const row=queue.tasks[queue.at]
   showFlow((queue.at+1)+' / '+queue.tasks.length+'  ·  '+row.label)
   if(row.route){
    lock=null;await scan()
    if(!luna()||(row.route===10?detect()!==10:!screen.hints.includes('내에셋')&&!screen.hints.includes('에셋수정')))throw Error(row.label+' 후 재개하세요.')
    queue.lock=lock={id:tid,url:screen.url,platform:screen.platform}
   }else if(row.gate){
    lock=null
    if(row.gate===11&&!row.sent){
     await scan()
     if(!luna()||!screen.hints.includes('에셋만들기')&&!(queue.auto&&screen.hints.includes('새에셋등록'))){
      row.waiting=true;throw Error((queue.auto?'내 콘텐츠 → 에셋 목록':'빈 에셋 만들기 화면')+'을 열고 재개하세요. 작품은 먼저 저장하세요.')
     }
    }
    if(queue.auto){
     if(row.linked)await openLinked(row)
     lock=null;await openLuna(row);row.waiting=true
    }
    if(!row.waiting&&!(row.gate===10&&detect()===10||row.gate===11&&detect()===11)){row.waiting=true;throw Error('같은 창에서 전용 페이지를 연 뒤 재개하세요. 이전 화면은 먼저 직접 저장하세요.')}
    await scan()
    if(!luna()||detect()!==row.gate||row.gate===11&&!screen.hints.includes('에셋만들기'))throw Error('새 편집 화면이 필요해요.')
    if(row.gate===11&&screen.fields.slice(0,2).some(x=>x.size))throw Error('빈 에셋 만들기 화면을 열어주세요.')
    if(row.gate===10&&(!screen.fresh||screen.fields.slice(-9,-5).some(x=>x.size)))throw Error('새 로어북 항목 칸을 비워주세요.')
    queue.lock={id:tid,url:screen.url,platform:screen.platform}
    lock=queue.lock
    if(row.gate===10)queue.bookTitle=(await run('read',{entries:[{i:0}]}))[0]
   }else{
    if(!row.link&&!(queue.edit&&row.m===11&&row.opened))await refreshScreen()
    if(screen.lang)throw Error('번역 창을 닫아주세요.')
    await row.fn();if(row.m===11&&queue.auto)await submitAsset(row)
   }
   recordStep(row);queue.at++
  }
  const summary=queue.skipped.join(', ')
  const stats=queue.same||queue.changed?('변경 '+(queue.changed||0)+' · 동일 '+(queue.same||0)+'\n'):'';finishMarks();queue=null;showFlow(stats+'입력 순서 종료 · 사이트에서 확인 후 저장하세요.'+(summary?'\n건너뜀 · '+summary:''))
 }catch(e){
  if(!stopping)bridgeIssue('FLOW',e.message,screen?.platform,queue.tasks[queue.at]?.gate)
  showFlow((queue.at+1)+' / '+queue.tasks.length+' · '+queue.tasks[queue.at]?.label+'\n'+e.message,true)
 }finally{lock=null;stopping=false}
}
function begin(only){return guard(async()=>{
 await scan()
 if(screen.lang||!only&&screen.dialog)throw Error('기본 작품 제작 화면으로 돌아가세요.')
 const edit=$('intent').value==='edit'
 const scope=only===true?'jsx':only==='book'?'book':only==='work'?'work':'all'
 const tasks=makeTasks(scope,edit)
 if(!tasks.length)throw Error('이 작업에 사용할 원고가 없어요.')
 
 if(!confirm(edit?project.name+' · 현재 대상과 비교하여 다른 값만 반영합니다. 루나톡 로어북·JSX는 실제 저장되며 사용 중인 곳에 반영될 수 있어요. 계속할까요?':project.name+' · '+screen.platform+'\n'+tasks.length+'단계 진행 · 빈 원고는 건너뜁니다. 새 작품에서 시작하세요. 반복 항목은 중복될 수 있고 코드 미리보기가 실행될 수 있습니다. 루나톡 로어북은 항목별로 등록됩니다. '+(luna()&&$('auto').checked?'새 캐릭터 로어북 생성·작품 연결과 비공개 에셋 자동 등록을 허용할까요?':'최종 저장은 직접 진행하세요.')+''))return
 lock={id:tid,url:screen.url,platform:screen.platform}
 queue={edit,scope,auto:!edit&&luna()&&$('auto').checked,tasks,at:0,skipped:[],lock,pub:project.docs.find(d=>d.name==='공개 설정 메모')||{}}
 await drive()
})}
$('workOnly').onclick=begin('work');$('go').onclick=begin(false);$('components').onclick=begin(true)
$('halt').onclick=()=>{stopping=true}
$('resume').onclick=guard(async()=>{
 const assetTask=queue.tasks[queue.at]
 if(assetTask?.assetWait){
  const id=($('assetOptions').hidden?$('assetNumber').value:$('assetOptions').value).trim()
  if(!/^\d+$/.test(id)){
   showFlow(assetTask.label+' · 루나톡 숫자 ID를 입력하거나 선택하세요.',true)
   return
  }
  assetTask.assetChoice=id
 }
 if(queue.fix){const {row,key}=queue.fix;row[key]=$('fix').value
 if(row.m){const src=values(row.m,row.a)[key];if(src?.obj)src.obj[src.key]=row[key]}
 $('counter').textContent='';queue.fix=null;$('fix').hidden=true}
 if(!queue.tasks[queue.at]?.gate)lock=queue.lock
 await drive()
})
$('skip').onclick=guard(async()=>{
 const r=queue.tasks[queue.at]
 if(!confirm(r.label+' 단계를 건너뛸까요?'))return
 queue.missed??=new Set();queue.missed.add(r.part);queue.skipped.push(r.label);queue.at++
 if(r.route)while(queue.tasks[queue.at]?.part===r.part)queue.at++
 if(r.gate)while(queue.at<queue.tasks.length&&!queue.tasks[queue.at].gate)queue.at++
 queue.fix=null;$('fix').hidden=true;lock=queue.lock
 await drive()
})
$('cancelFlow').onclick=()=>{queue=null;$('fix').hidden=true;showFlow('중단했어요. 이미 입력한 내용은 유지돼요.')}

function notice8(book){
 if(book)sessionStorage.setItem('sd9.pending',JSON.stringify({messages:['로어북이생성되었습니다.'],until:Date.now()+60000,token:'create'}))
 const original=window.alert
 const ask=window.confirm
 function confirmBook(msg){
  if(/^(?:새)?(?:캐릭터)?로어북을(?:생성|등록)하시겠습니까[?]$/.test(String(msg).replace(/\s/g,''))){
   window.confirm=ask;return true
  }
  return ask.call(window,msg)
 }
 if(book)window.confirm=confirmBook
 function restore(){if(window.alert===ok)window.alert=original;if(window.confirm===confirmBook)window.confirm=ask}
 function ok(s){
  restore()
  if(book&&String(s).replace(/\s/g,'')==='로어북이생성되었습니다.'){sessionStorage.removeItem('sd9.pending');document.documentElement.dataset.sdRegistered='yes';return}
  if(!/^(?:에셋이등록되었습니다\.(?:안전검사를통과해바로사용할수있습니다\.)?|(?:새)?(?:캐릭터)?로어북(?:이|을)?(?:성공적으로)?(?:생성|등록|추가)(?:되었|됐|했)습니다[.!]?(?:(?:이제)?(?:항목을추가(?:해보세요|하세요|할수있습니다)|(?:로어북)?편집(?:페이지|화면)(?:으)?로이동합니다)[.!]?)?)$/.test(String(s).replace(/\s/g,'')))return original.call(window,s)
  document.documentElement.dataset.sdRegistered='yes'
 }
 delete document.documentElement.dataset.sdRegistered
 window.alert=ok;setTimeout(restore,30000)
}
async function lunaClick(value,expected){
 const id=tid
 if(await active()!==id||!luna())throw Error('루나톡 탭 확인 필요')
 if(expected)await bridgeAPI.scripting.executeScript({target:{tabId:id},world:'MAIN',func:notice8,args:[value==='생성하기']})
 try{await run('action',{kind:'luna',value,expected:expected||''})}
 catch(e){if(!/frame|context|navigation|화면 또는 입력값/i.test(e.message))throw e}
 await pause(600)
}
async function until8(id,test){
 for(let k=0;k<45;k++){
  checkStop()
  if(await active()!==id)throw Error('탭 변경')
  try{await refreshScreen();if(luna()&&test())return}catch{}
  await pause(300)
 }
 throw Error('전환 미확인 · 해당 화면을 열고 재개하세요.')
}
async function openLuna(row){
 await scan()
 if(!luna())throw Error('루나톡을 열어주세요.')
 const id=tid
 if(row.gate===10){
  if(detect()!==10&&detect()!==9){
   const link=screen.hints.find(x=>['새로어북만들기','새로어북'].includes(x))
   if(!link)throw Error('새 로어북 만들기 또는 로어북 편집 화면에서 재개하세요.')
   await lunaClick(link);await until8(id,()=>detect()===9)
  }
  if(detect()===9){
   if(row.sent)throw Error('생성한 로어북 편집 화면에서 재개하세요.')
   const name=row.origin?.title||project.name
   await bookUi("type")
   await refreshScreen()
   if(screen.fields[0]?.size||!name)throw Error('새 로어북 제목 칸을 비워주세요.')
   await run('write',{entries:[{i:0,value:name}]});await refreshScreen()
   await bookUi('type');await refreshScreen();checkStop();row.sent=true;await lunaClick('생성하기',name)
   await until8(id,()=>detect()===10&&screen.fresh)
  }
 }else if(detect()!==11){
  await lunaClick('새에셋등록')
  await until8(id,()=>detect()===11&&screen.hints.includes('에셋만들기'))
 }
}
async function submitAsset(row){
 if(row.sent)throw Error('등록 여부를 확인하고 건너뛰세요.')
 const id=tid
 row.sent=true
 await lunaClick('등록',row[1]??row.a.asset)
 lock=null
 await until8(id,()=>screen.hints.includes('새에셋등록')&&screen.hints.includes('내에셋'))
 queue.lock=lock={id,url:screen.url,platform:screen.platform}
}

async function bookUi(op,data={}){
 const id=await active()
 if(id!==tid||!luna()||lock&&id!==lock.id)throw Error('대상 탭 확인 필요')
 const [res]=await bridgeAPI.scripting.executeScript({target:{tabId:id},func:bookPage,args:[op,screen.url,data]})
 if(!res?.result||res.result.error)throw Error(res?.result?.error||'로어북 화면을 확인하세요.')
 return res.result
}
async function bookPage(op,url,data){
 if(location.href!==url||!/(^|\.)lunatalk\.chat$/.test(location.hostname))return
 const txt=n=>n.innerText.replace(/\s/g,'')
 const buttons=(root,label)=>[...root.querySelectorAll('button')].filter(n=>n.getClientRects().length&&txt(n)===label)
 const set=(s,value)=>{
  Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,value)
  for(const type of ['input','change'])s.dispatchEvent(new Event(type,{bubbles:true}))
 }
 const wait=ms=>new Promise(r=>setTimeout(r,ms))
 if(op==='type'){
  const pick=()=>[...document.querySelectorAll('select')].filter(s=>s.getClientRects().length).flatMap(s=>[...s.options].filter(o=>txt(o)==='캐릭터로어북'&&!o.disabled))
  const opts=pick()
  if(opts.length!==1)return {error:'캐릭터 로어북 유형 확인 필요'}
  if(!opts[0].selected)set(opts[0].closest('select'),opts[0].value)
  await wait(250)
  return pick()[0]?.selected
 }
 const section=()=>{
  const bs=buttons(document,'로어북만들기')
  if(bs.length!==1)return
  let area=bs[0].parentElement
  while(area&&!area.querySelector('select'))area=area.parentElement
  if(!area||area.querySelectorAll('select').length!==1||!txt(area).includes('캐릭터로어북사용'))return
  return {create:bs[0],refresh:buttons(area,'목록새로고침')[0],s:area.querySelector('select'),area}
 }
 const x=section()
 if(!x||!x.refresh)return {error:'규칙·참고 자료에서 캐릭터 로어북 사용을 확인하세요.'}
 const key=t=>t.trim().normalize('NFC')
 const options=s=>[...s.options].filter(o=>key(o.text)===key(data.title)&&!o.disabled)
 const empty=s=>s.selectedIndex<0||txt(s.options[s.selectedIndex])==='사용안함'
 if(op==='inspect'){
  x.refresh.click();await wait(650)
  const y=section()
  if(!y||!empty(y.s))return {error:'기존 연결을 유지합니다. 새 책을 만들려면 사용안함으로 변경하세요.'}
  if(options(y.s).length)return {error:'동일 제목이 있어요. 중복 생성을 중단했어요. 기존 책을 직접 선택하고 이 단계를 건너뛰세요.'}
  return {ids:[...y.s.options].map(o=>o.value)}
 }
 if(op==='open'&&empty(x.s)&&!options(x.s).length&&!x.create.disabled){x.create.click();return true}
 if(op!=='link')return
 for(let k=0;k<4;k++){
  const y=section()
  if(!y)break
  y.refresh.click();await wait(700+k*250)
  const z=section()
  if(!z)continue
  const matches=options(z.s).filter(o=>!data.ids.includes(o.value))
  if(matches.length>1)return {error:'동일 제목이 여러 개예요. 직접 선택하세요.'}
  if(!matches.length)continue
  const value=matches[0].value
  if(!empty(z.s)&&z.s.value!==value)return {error:'기존 연결을 확인하세요.'}
  const count=txt(z.area).replace(/,/g,'').match(/연결시(\d+)자.*현재작성(\d+)자/)
  if(count&&+count[2]>+count[1])return {error:'연결 한도 '+count[1]+'자 초과 · 원고 수정 후 재개하세요.'}
  if(z.s.value!==value)set(z.s,value)
  await wait(500)
  return section()?.s.value===value&&options(section().s).some(o=>o.selected)
 }
 return {error:'새 책을 찾지 못했어요. 목록 확인 후 재개하세요.'}
}
async function openLinked(row){
 if(!row.origin){
  lock=queue.lock
  await refreshScreen()
  const title=project.name.trim()
  if(!title)throw Error('프로젝트 제목이 필요해요.')
  const {ids}=await bookUi('inspect',{title})
  const before=(await bridgeAPI.tabs.query({currentWindow:true})).map(t=>t.id)
  row.origin=queue.origin={...lock,title,ids,before}
  checkStop();await bookUi('open',{title})
 }
 const src=row.origin
 lock=null
 for(let k=0;k<45;k++){
  checkStop();await pause(300)
  const tabs=await bridgeAPI.tabs.query({currentWindow:true})
  const found=tabs.filter(t=>/^https:\/\/(?:[\w-]+\.)*lunatalk\.chat\/lorebook(?:\/|\?)/.test(t.url||'')&&(t.id===src.id||!src.before.includes(t.id)&&(t.openerTabId===src.id||!t.openerTabId&&t.active)))
  if(found.length!==1)continue
  const tab=found[0]
  if(src.child&&src.child!==tab.id)throw Error('처음 열린 로어북 탭을 확인하세요.')
  src.child=tab.id
  if(!tab.active)await bridgeAPI.tabs.update(tab.id,{active:true})
  try{await refreshScreen()}catch{continue}
  if(tid===tab.id&&(detect()===9||row.sent&&detect()===10))return
 }
 throw Error('열린 새 로어북 탭을 확인한 뒤 재개하세요.')
}
async function linkBook(){
 const src=queue.origin
 if(!src)throw Error('원래 작품 탭을 확인하세요.')
 lock=null
 if(src.child===src.id&&(await bridgeAPI.tabs.get(src.id)).url!==src.url)throw Error('작품의 규칙·참고 자료로 돌아가 재개하세요.')
 await bridgeAPI.tabs.update(src.id,{active:true})
 queue.lock=lock={id:src.id,url:src.url,platform:src.platform}
 await refreshScreen()
 await bookUi('link',{title:src.title,ids:src.ids})
}

async function waitCommand(cmd){
 let prev=''
 for(let i=0;i<30;i++){
  checkStop();await pause(160);await refreshScreen()
  const shape=screen.fields.map(f=>f.kind).join(',')
  const ready=detect()===24&&(!cmd||screen.cmd===cmd&&shape==='한 줄,한 줄,'+(cmd==='함수'?'코드':'본문'))
  if(ready&&prev===shape&&shape)return
  prev=ready?shape:''
 }
 throw Error('커맨드 편집기 로딩을 확인한 뒤 재개하세요.')
}
