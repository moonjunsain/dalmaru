function deskSettings(){
 const shortcuts=[['외부이미지','Ctrl + Q'],
 ['프로젝트 저장','Ctrl + S'],['다른 이름으로 저장','Ctrl + Shift + S'],['프로젝트 불러오기','Ctrl + O'],
 ['현재 문서 찾기','Ctrl + F'],['프로젝트 검색','Ctrl + Shift + F'],['찾기 및 바꾸기','Ctrl + H'],['자주 쓰는 프롬프트','Ctrl + E'],
 ['실행 취소','Ctrl + Z'],['다시 실행','Ctrl + Y'],['로어북 연결 제안','Ctrl + Space'],['이전 로어북 항목','Alt + ←'],['창 닫기','Esc']]
 const action=(k,t,h='')=>B(k,'<span>'+t+'</span><small>'+h+'</small>','prefRow')
 const group=(t,html)=>'<section><h3>'+t+'</h3>'+html+'</section>'
 modal('설정','<div id="prefs"><nav>'+['작업 도구','편집 환경','단축키','업데이트'].map((v,i)=>'<button type="button" data-pane-index="'+i+'">'+v+'</button>').join('')+'</nav><div id="prefPage"></div></div>')
 const page=$('#prefPage'),tabs=$$('#prefs nav button')
 function show(i){
 tabs.forEach((t,n)=>t.setAttribute('aria-pressed',String(i===n)))
 page.scrollTop=0
 if(i===0)page.innerHTML=group('작품',action('globalFind','프로젝트 검색','Ctrl + Shift + F')+action('versions','버전 관리','저장 기록 · 이식본 비교 · 연동')+action('snippets','자주 쓰는 프롬프트','Ctrl + E')+(p.external?action('imageStudio','외부이미지','Ctrl + Q'):''))+group('프로젝트',action('config','프로젝트 설정','작품 유형 · 이미지')+action('storage','파일 및 백업','다른 이름으로 저장 · 폴더 연결')+action('projects','프로젝트 관리','열기 · 이름 변경'))+(mode==='desk'?'':group('로어북',action('more','로어북 작업','추가 · 휴지통 · 키워드 테스트')))
 if(i===1){
 page.innerHTML=group('본문','<div class="prefRow"><span>글자 크기</span><button id="prefLess" aria-label="글자 작게">−</button><b id="prefSize"></b><button id="prefMore" aria-label="글자 크게">＋</button></div><p id="prefDemo">달빛 아래, 한 통의 편지가 도착했다.</p>')+group('화면',action('left','왼쪽 탐색기',left?'숨기기':'표시')+action('right','오른쪽 작업 도우미',right?'숨기기':'표시'))
 const resize=delta=>{
 if(delta){opt.size=Math.max(12,Math.min(26,opt.size+delta));document.documentElement.style.setProperty('--size',opt.size+'px');save()}
 $('#prefSize').textContent=opt.size+' px';$('#prefDemo').style.fontSize=opt.size+'px'
 $('#prefLess').disabled=opt.size<=12;$('#prefMore').disabled=opt.size>=26
 }
 $('#prefLess').onclick=()=>resize(-1);$('#prefMore').onclick=()=>resize(1);resize(0);appearancePanel(page)
 }
 if(i===2)page.innerHTML=group('편집기 단축키',shortcuts.map(([a,k])=>'<div class="prefRow"><span>'+a+'</span><kbd>'+k+'</kbd></div>').join(''))
 if(i===3){
 page.innerHTML=group('달마루','<b id="appVersion"></b><p class="small">다운로드 폴더에서 새 Windows용 ZIP을 찾거나 직접 선택하세요. 새 버전은 별도 폴더에 설치해요. 기존 앱과 프로젝트는 그대로 남아요.</p><div class="row"><button id="checkZip" class="primary">업데이트 확인</button><button id="chooseZip">ZIP 선택</button></div><p id="updateMsg" role="status"></p><button id="installZip" class="primary" hidden>업데이트 설치</button>')
 const check=$('#checkZip'),pick=$('#chooseZip'),apply=$('#installZip'),msg=$('#updateMsg')
 const run=async op=>{
 check.disabled=pick.disabled=apply.disabled=true
 msg.textContent=op==='install'?'새 버전을 설치하고 있어요…':'업데이트 파일 확인 중…'
 try{
 const res=await desktop.call('release',op)
 msg.textContent=res.message;apply.hidden=!res.ready
 }catch{msg.textContent='업데이트를 확인하지 못했어요. ZIP 파일과 저장 위치를 확인하세요.';apply.hidden=true}
 finally{check.disabled=pick.disabled=apply.disabled=false}
 }
 check.onclick=()=>run('check');pick.onclick=()=>run('choose');apply.onclick=()=>{if(save())run('install')}
 desktop.call('release','version').then(v=>{if($('#appVersion'))$('#appVersion').textContent='현재 버전 '+v})
 }
 }
 tabs.forEach((t,i)=>t.onclick=()=>show(i));show(0)
}
