// Only fixed categories leave this panel. Never copy raw exception strings or page data.
function bridgeIssue(stage,reason,platform,step){
 const stages=['INPUT','BATCH','FLOW','READ','MAIN','BOOK','JSX','ASSET','PANEL','IMPORT']
 const source=platform==='에덴'?'E':platform==='루나톡'?'L':'X'
 const category=[/코드 전체|코드 입력|클립보드|복사/,/폴더|위치 정리/,/로어북|키워드/,/시간 초과|timeout/i,/화면|탭|frame|context/i,/저장|파일/,/입력|일치|확인/].findIndex(rx=>rx.test(String(reason)))+1
 const version=document.querySelector('header small').textContent.match(/\d+\.\d+\.\d+/)?.[0]||'0'
 const code=['SD',version,source,stages.includes(stage)?stage:'PANEL',Number.isInteger(step)&&step>=0&&step<100?step:0,category].join('-')
 const box=document.getElementById('issue')
 box.hidden=false
 const field=box.querySelector('input'),btn=box.querySelector('button')
 field.value=code;btn.textContent='버그 코드 복사'
 btn.onclick=async()=>{try{await navigator.clipboard.writeText(code);if(field.value===code)btn.textContent='복사했어요'}catch{field.focus();field.select();btn.textContent='Ctrl+C로 복사'}}
 box.lastElementChild.onclick=()=>box.hidden=true
}
window.addEventListener('error',e=>bridgeIssue('PANEL',e.message))
window.addEventListener('unhandledrejection',()=>bridgeIssue('PANEL',''))
