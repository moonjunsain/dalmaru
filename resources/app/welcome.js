function welcome(){
 $('#head').innerHTML='<span class="logo"><span class="moon"></span>달마루</span>'
 main.innerHTML='<section id="welcome"><img width="64" height="64" src="moon.png" alt=""><h1>어떻게 시작할까요?</h1><p>새 작품을 쓰거나 기존 작품을 가져오세요.</p><div>'+B('new',I('plus')+'새 프로젝트','primary')+'<button id="labLaunch">웹에서 작품 추출</button>'+B('fileOpen',I('folder')+'프로젝트 파일 열기','outline')+'</div><small>웹에서 에덴 또는 루나톡에 로그인한 뒤 제작 화면을 열어 주세요.</small></section>'
 $('footer').innerHTML='<span id="status"></span>'
 baseline=null;undoStack.length=redoStack.length=0
 save()
}
function renameProject(q){
 if(!q)return
 modal('프로젝트 이름 변경','<form id="renameForm"><label for="newName">새 이름</label><input id="newName" required><p class="small">이 PC의 프로젝트 이름만 변경해요. 저장한 파일명은 그대로 유지돼요.</p><div class="row"><small class="grow" role="status"></small><button type="button">취소</button><button class="primary">변경</button></div></form>')
 const form=$('#renameForm'),input=$('#newName')
 input.value=q.name;input.focus();input.select()
 $('button',form).onclick=projects
 form.onsubmit=e=>{
 e.preventDefault()
 const name=input.value.trim(),old=q.name
 if(!name){$('small',form).textContent='이름을 입력해 주세요.';input.focus();return}
 q.name=name
 if(!save()){q.name=old;return}
 if(q===p)render()
 projects();toast('프로젝트 이름을 변경했어요.')
 }
}
document.addEventListener('keydown',e=>{
 if(!document.getElementById('welcome')||dlg.open)return
 if(e.ctrlKey||e.metaKey){e.stopImmediatePropagation();if(e.code==='KeyO'){e.preventDefault();fileOpen()}else if(e.code==='KeyS')e.preventDefault()}
},true)
