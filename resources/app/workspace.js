const mounted=new Map()
let lastBody
function attachEditors(){
 for(const [el,v] of mounted)if(!el.isConnected){v.destroy();mounted.delete(el)}
 for(const el of $$('#page,#second,.code textarea[data-k=body]')){
 if(mounted.has(el))continue
 const x=item(el.dataset.id),d=p.docs.find(x=>x.id===el.dataset.id)
 if(!x&&(!d||isJSX(d)||d.name==='HTML'||p.kind==='HTML'||p.kind==='JSX'||d.cmdType==='함수'))continue
 const words=x?[...index().keys(),...x.refs.map(r=>r.k)].filter(Boolean).sort((a,b)=>b.length-a.length):[]
 const term=x?new RegExp(['\\{\\{[^\\n}]+\\}\\}',...words.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))].join('|'),'g'):null
 const v=mountOutline(el,term);mounted.set(el,v)
 v.contentDOM.onfocus=()=>lastBody=el
 if(x){
 v.dom.addEventListener('pointerover',e=>{
 const mark=e.target.closest('.sd-link')
 if(!mark||pinned||!index().has(mark.textContent))return
 hideUsage();markedWord=mark;hoverTimer=setTimeout(()=>{if(mark.isConnected)showUsage(mark,mark.getBoundingClientRect(),false)},300)
 })
 v.dom.addEventListener('pointerout',e=>{if(!pinned&&e.target.closest('.sd-link')){clearTimeout(hoverTimer);hoverTimer=setTimeout(hideUsage,200)}})
 v.dom.addEventListener('click',e=>{const mark=e.target.closest('.sd-link');if(!e.ctrlKey&&mark&&index().has(mark.textContent)){hideUsage();showUsage(mark,mark.getBoundingClientRect(),true)}})
 }
 }
}
new MutationObserver(records=>{
 if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches('#work,#page,#second,.sheet,.pane')||n.querySelector('#work,#page,#second,.pane')))))attachEditors()
}).observe(main,{childList:true,subtree:true})
attachEditors()
function moveTo(el,a,b){
 el.setSelectionRange(a,b);el.sync?.();el.focus()
}
function activeBody(){
 return lastBody?.isConnected?lastBody:$('#page')||$('.code textarea[data-k=body]')
}
function globalSearch(local=false,expand=false,initial='',replacement=''){
 const el=activeBody(),current=el?.dataset.id
 modal('찾기','<div class="row"><input type="search" id="sq" placeholder="검색어 입력"><select id="scope"><option>프로젝트 전체</option><option>일반 문서 전체</option><option>로어북 전체</option><option>로어북 키워드</option><option>현재 문서</option></select></div><details id="swap"><summary>바꾸기</summary><div class="row"><input id="repl" placeholder="바꿀 내용"><button id="single">첫 항목 바꾸기</button><button id="bulk" class="primary">모두 바꾸기</button></div><small>본문만 변경합니다. 키워드 범위에서는 켜는·끄는 키워드만 변경합니다. 변경 전 버전이 저장됩니다.</small></details><small id="hits"></small><div class="sdlist" id="found"></div>')
 const input=$('#sq'),scope=$('#scope'),box=$('#found'),swap=$('#swap'),r=$('#repl')
 input.value=initial;r.value=replacement;swap.open=expand
 scope.options[4].disabled=!current
 if(local&&current)scope.selectedIndex=4
 function find(){
 const q=input.value,s=scope.selectedIndex,rx=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi')
 const paint=t=>q?escParts(t):esc(t)
 function escParts(t){
 let out='',at=0
 for(const m of t.matchAll(rx)){out+=esc(t.slice(at,m.index))+'<mark>'+esc(m[0])+'</mark>';at=m.index+m[0].length}
 return out+esc(t.slice(at))
 }
 const edits=[],frag=document.createDocumentFragment()
 let n=0,total=0
 if(q)for(const lore of [false,true])for(const x of lore?p.items:p.docs){
 if(s===1&&lore||[2,3].includes(s)&&!lore||s===4&&x.id!==current)continue
 const name=(lore?title(x):label(x))||'제목 없음',body=x.body||''
 const fields=s===3?['keys','ban']:['body']
 let hit,pos
 for(const k of fields){
 if(typeof x[k]!=='string')continue
 const j=x[k].search(rx)
 if(j<0)continue
 if(hit===undefined){hit=x[k];pos=j}
 edits.push({x,k});total+=x[k].match(rx).length
 }
 if(hit===undefined&&!swap.open&&s!==3&&s!==4){
 hit=[name,x.name,x.sceneName,x.title,x.desc,x.assist,x.usage,x.shared,...(s===0?[x.keys,x.ban]:[])].find(v=>typeof v==='string'&&v.search(rx)>=0)
 if(hit!==undefined)pos=hit.search(rx)
 }
 if(hit===undefined||++n>200)continue
 const b=document.createElement('button'),start=Math.max(0,pos-38)
 b.innerHTML='<small>'+esc(lore?'로어북 · '+(x.folder||'폴더 밖'):groups[x.g])+'</small>'+paint(name)+'<small>'+(start?'…':'')+paint(hit.slice(start,pos+q.length+75))+'</small>'
 b.onclick=()=>{
 if(!lore&&!visible(x)){modal(name,'<p>이 플랫폼에서 숨겨진 원고</p><textarea readonly rows="14">'+esc(body)+'</textarea><button id="backFind">검색으로</button>');$('#backFind').onclick=()=>{globalSearch(false,swap.open,q,r.value);$('#scope').selectedIndex=s;$('#scope').onchange()};return}
 dlg.close()
 if(s!==4){if(lore){mode='edit';query='';split='';openItem(x.id)}else deskAction('read',x.id)}
 const j=body.search(rx)
 if(j>=0)queueMicrotask(()=>{const target=s===4?el:lore?$('.code textarea'):$('#page');if(target)moveTo(target,j,j+q.length)})
 }
 frag.append(b)
 }
 box.replaceChildren(frag);box.scrollTop=0
 $('#hits').textContent=q?n+'개 항목'+(swap.open?' · '+total+'건 변경 가능':'')+(n>200?' · 처음 200개 표시':''):'검색할 단어를 입력하세요.'
 const one=$('#single'),all=$('#bulk')
 one.disabled=all.disabled=!total
 async function change(many){
 const value=r.value
 if(!total||many&&!confirm(scope.selectedOptions[0].text+'에서 '+total+'건을 '+(value?'바꿀까요?':'삭제할까요?')))return
 dlg.inert=true
 try{await checkpoint('바꾸기 전 · '+q.slice(0,28))}
 catch{alert('버전을 저장하지 못해 변경을 취소했습니다.');return}
 finally{dlg.inert=false}
 for(const {x,k} of edits){
 x[k]=x[k].replace(many?rx:new RegExp(rx.source,'i'),()=>value)
 if(!many)break
 }
 save();render();find()
 }
 one.onclick=()=>change(false);all.onclick=()=>change(true)
 }
 input.oninput=scope.onchange=swap.ontoggle=find
 input.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')box.firstChild?.click()}
 find();input.focus();input.select()
}
function promptShelf(el){
 if(!el?.isConnected)el=$('#page')||$('.code textarea')
 const a=el?.selectionStart,b=el?.selectionEnd
 const list=db.prompts??=[]
 modal('자주 쓰는 프롬프트','<small>Ctrl + E　·　본문에서 선택한 위치에 삽입합니다.</small><div id="clips" class="sdlist"></div><button class="wide primary" id="addClip">＋ 프롬프트 등록</button>')
 function edit(x){
 modal('프롬프트 설정','<input id="cn" placeholder="이름"><textarea rows="10" id="cv" placeholder="삽입할 내용"></textarea><div class="row"><button id="removeClip">삭제</button><span class="grow"></span><button id="commitClip" class="primary">저장</button></div>')
 $('#cn').value=x?.name||'';$('#cv').value=x?.body||'';$('#removeClip').hidden=!x
 $('#removeClip').onclick=()=>{if(confirm('이 프롬프트를 삭제할까요?')){list.splice(list.indexOf(x),1);save();promptShelf(el)}}
 $('#commitClip').onclick=()=>{const name=$('#cn').value.trim(),body=$('#cv').value;if(!name||!body)return alert('이름과 내용을 입력하세요.');if(x)Object.assign(x,{name,body});else list.push({name,body});save();promptShelf(el)}
 }
 for(const x of list){
 const r=document.createElement('div');r.className='row';r.innerHTML='<button class="grow">'+esc(x.name)+'<small>'+esc(x.body.slice(0,55))+'</small></button><button style="width:auto">수정</button>'
 r.firstChild.onclick=()=>{if(!el)return alert('먼저 본문을 열어 주세요.');dlg.close();el.setRangeText(x.body,a,b,'end');el.dispatchEvent(new Event('input',{bubbles:true}));el.focus()}
 r.lastChild.onclick=()=>edit(x);$('#clips').append(r)
 }
 $('#addClip').onclick=()=>edit()
}
document.addEventListener('focusin',e=>{if(e.target.matches('#page,#second,.code textarea[data-k=body]'))lastBody=e.target})
document.addEventListener('keydown',e=>{
 if(dlg.open||!e.ctrlKey||e.altKey||e.isComposing||!(e.code==='KeyF'||!e.shiftKey&&['KeyE','KeyH'].includes(e.code)))return
 e.preventDefault();e.stopImmediatePropagation()
 const el=activeBody()
 if(e.code==='KeyE')return promptShelf(el)
 if(e.shiftKey)return globalSearch()
 if(e.code==='KeyF'&&el?.cm)return window.showFind(el.cm)
 globalSearch(true,e.code==='KeyH',el?.value.slice(el.selectionStart,el.selectionEnd).split('\n')[0])
},true)
