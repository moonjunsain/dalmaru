function imageFolder(filter){
 if(!p.external)return ''
 const files=Object.entries(Images.names).filter(([k,t])=>!filter||('외부이미지 '+t).includes(filter))
 if(!files.length)return ''
 return '<div class="category">'+B('foldDoc:images',(p.folded.images?'▸':'▾')+I('folder')+'외부이미지','grow fold')+'<small>Ctrl Q</small></div>'+(p.folded.images&&!filter?'':files.map(([k,t])=>'<div class="row fileRow">'+B('imageStudio:'+k,I('doc')+t,'grow')+'</div>').join(''))
}
function imageStudio(tab='write'){
 if(busy)return
 if(!p.external)return alert('프로젝트 설정에서 외부 이미지 방식을 선택하세요.')
 const owner=p,target=activeBody(),docId=target?.dataset.id,a=target?.selectionStart,b=target?.selectionEnd
 const currentRow=[...p.docs,...p.items].find(x=>x.id===docId)
 const d=Object.assign(Images.defaults(),clone(p.imageStudio||{}))
 const modernize=()=>{for(const k of ['pattern','event','rule'])d[k]=Images.rename(d[k])}
 modernize()
 const shelf=db.imageShelf??={states:[],base:[],pattern:[],event:[],rule:[]}
 shelf.bundle??=[]
 const names={write:'본문에 삽입',gallery:'이미지 확인',share:'공유 링크',...Images.names,analyze:'원고 분석'}
 const codes=['chars','states','looks','events'],v={type:'rule',c:'',l:'',s:'',e:''}
 let dirty=false,generation=0,source='',preview,selection={chars:null,states:null,looks:null,events:[]},eventMode=false
 modal('외부이미지','<div id="ix"><nav>'+Object.entries(names).map(([k,t],i)=>(i===3||i===8?'<hr>':'')+'<button data-ix="'+k+'">'+t+'</button>').join('')+'</nav><section><div id="ixPage"></div><footer class="row"><small id="ixStatus" class="grow"></small><button id="ixSave">작품에 저장</button><button id="ixInsert" class="primary">커서에 삽입</button></footer></section></div>')
 const root=$('#ix'),page=$('#ixPage'),status=$('#ixStatus')
 const hints=imageTokenHelp(root,page,dlg)
 const by=k=>root.querySelector('#'+k)
 const options=(arr,val)=>arr.map(([k,t])=>'<option value="'+esc(k)+'" '+(k===val?'selected':'')+'>'+esc(t)+'</option>').join('')
 const opt=(arr,val,empty)=>options([...(empty?[['',empty]]:[]),...arr.filter(x=>x.code).map(x=>[x.code,x.code+'　'+x.name])],val)
 const btn=(k,t)=>'<button id="'+k+'">'+t+'</button>'
 const input=(k,title)=>'<label>'+title+'<input id="'+k+'"></label>'
 const change=()=>{dirty=true;status.textContent='저장 전 변경 사항'}
 function commit(){
 if(owner!==p||stale)return false
 for(const k of codes){
 const keys=new Set()
 for(const x of d[k]){
 x.code=x.code.trim()
 const key=json([x.code,k==='states'?x.group||'':''])
 if(!x.code||/[\s/?#&{}~]/.test(x.code)||keys.has(key)){draw(k);status.textContent='코드가 비어 있거나 중복 또는 잘못된 문자예요.';return false}
 keys.add(key)
 }
 }
 let skipped=0,updated=0
 for(const link of d.links){
 const row=[...p.docs,...p.items].find(x=>x.id===link.doc)
 if(!row||!link.text||!row.body.includes(link.text)||row.body.indexOf(link.text)!==row.body.lastIndexOf(link.text)){skipped++;continue}
 const o=link.options
 if(o.type!=='states'&&(!o.e&&(!d.chars.some(c=>c.code===o.c)||!Images.states(d,d.chars.find(c=>c.code===o.c)).some(s=>s.code===o.s))||o.e&&!d.events.some(e=>e.code===o.e))){skipped++;continue}
 if(o.type!=='states'&&(!Images.valid(Images.url(d,o.c,o.s,o.l,o.e))|| (o.e?d.event:d.pattern).match(/\{의상(?:코드)?\}/)&&!d.looks.some(x=>x.code===o.l))){skipped++;continue}
 const next=Images.output(d,o)
 if(!next){skipped++;continue}
 if(next!==link.text){row.body=row.body.replace(link.text,()=>next);link.text=next;updated++}
 }
 p.imageStudio=clone(d)
 if(!save())return false
 dirty=false
 status.textContent='저장됨'+(updated?' · 연결 갱신 '+updated+'개':'')+(skipped?' · 수동 확인 '+skipped+'개':'')
 if(updated){render();toast(status.textContent)}
 return true
 }
 by('ixSave').onclick=()=>{if(commit()){if(!target?.isConnected)by('ixInsert').disabled=true;const msg=status.textContent;draw(tab);status.textContent=msg}}
 function close(e){if(dirty&&!confirm('저장하지 않은 외부이미지 변경을 버릴까요?')){e.preventDefault();e.stopImmediatePropagation()}}
 const closeButton=dlg.querySelector('[data-a=close]')
 closeButton.addEventListener('click',close,true);dlg.addEventListener('cancel',close)
 function cleanup(){if(root.isConnected&&dlg.open)return;hints.dispose();generation++;dlg.removeEventListener('cancel',close);dlg.removeEventListener('close',cleanup)}
 dlg.addEventListener('close',cleanup)
 function savePreset(key,val,redraw){
 if(!val?.length)return
 const wrap=document.createElement('div');wrap.className='row presetName'
 wrap.innerHTML='<input placeholder="새 프리셋 이름"><button>저장</button><button>취소</button>'
 page.querySelector('.presetName')?.remove();page.prepend(wrap);page.scrollTop=0;wrap.firstChild.focus()
 wrap.lastChild.onclick=()=>wrap.remove()
 wrap.children[1].onclick=()=>{
 const name=wrap.firstChild.value.trim()
 if(!name||shelf[key].some(x=>x.name===name)){status.textContent='새 이름을 입력하세요.';return}
 shelf[key].push({name,rows:clone(val)});save();redraw();status.textContent='공용 프리셋으로 저장했어요.'
 }
 }
 function presets(k){
 const built=k==='pattern'?[{name:'폴더형',rows:Images.basic},{name:'의상 조합형',rows:'{도메인}/{작품}/{캐릭터}-{의상}-{상황}.{확장자}'}]:k==='rule'?[{name:'Moon 기본 규칙',rows:Images.moon}]:k==='event'?[{name:'이벤트 기본',rows:Images.defaults().event}]:[]
 const data=[...built,...shelf[k]],el=by(k),row=document.createElement('div')
 row.className='row ixPreset'
 row.innerHTML='<select><option value="">프리셋 선택</option>'+options(data.map((x,i)=>[String(i),x.name]))+'</select><button>새 프리셋 저장</button><button title="선택한 공용 프리셋 삭제" disabled>삭제</button>'
 el.parentElement.after(row)
 row.firstChild.onchange=e=>{
 const i=e.target.value;row.lastChild.disabled=!i||+i<built.length
 if(i==='')return
 d[k]=el.value=k==='base'?data[i].rows:Images.rename(data[i].rows);change();sample()
 }
 row.children[1].onclick=()=>savePreset(k,d[k],()=>draw(tab))
 row.lastChild.onclick=()=>{if(confirm('공용 프리셋에서 삭제할까요? 작품에 적용한 값은 유지해요.')){shelf[k].splice(+row.firstChild.value-built.length,1);save();draw(tab)}}
 }
 function sample(){
 if(by('ixSample'))by('ixSample').textContent=Images.url(d,d.chars[0]?.code||'AB',d.states[0]?.code||'ag',d.looks[0]?.code||'1')
 }
 function bundleTools(){
 const node=document.createElement('details')
 node.innerHTML='<summary>주소와 규칙을 한 세트로 관리</summary><p class="small">작품 폴더와 코드표, 연결 설정은 그대로 두고 공통 주소·URL·확장자·출력 규칙·구분 방식만 가져와요.</p><div class="row"><select><option value="">저장한 세트</option>'+options(shelf.bundle.map((x,i)=>[String(i),x.name]))+'</select><button disabled>적용</button><button>새 세트 저장</button><button disabled>삭제</button></div>'
 const pick=$('select',node),[load,store,del]=$$('button',node)
 const keys=['base','ext','pattern','event','rule','sep','rows']
 pick.onchange=()=>load.disabled=del.disabled=pick.value===''
 load.onclick=()=>{Object.assign(d,shelf.bundle[+pick.value].rows[0]);change();draw(tab)}
 store.onclick=()=>savePreset('bundle',[Object.fromEntries(keys.map(k=>[k,d[k]]))],()=>draw(tab))
 del.onclick=()=>{if(confirm('저장한 세트를 삭제할까요?')){shelf.bundle.splice(+pick.value,1);save();draw(tab)}}
 page.prepend(node)
 }
 function config(){
 modernize()
 page.innerHTML='<h3>이미지 주소</h3><div class="ixCols">'+input('base','공통 주소')+input('folder','작품 폴더')+'<label>확장자<select id="ext">'+options(['png','jpg','jpeg','webp','gif','avif'].map(t=>[t,t]),d.ext)+'</select></label></div><div id="ixBase"></div>'+input('pattern','캐릭터 URL')+'<div id="patVars"></div><p id="ixSample"></p>'+input('event','이벤트 URL')+'<div id="evtVars"></div><h3>출력 규칙</h3><label><textarea id="rule" rows="9"></textarea></label><div id="ruleVars"></div><div class="row"><label>코드 구분<select id="sep">'+options(['=',':','：',' → ',' - ',' '].map(x=>[x,x.trim()||'공백']),d.sep)+'</select></label><label>목록 구분<select id="rows">'+options([['comma','쉼표'],['lines','줄바꿈']],d.rows)+'</select></label></div><label class="row"><input type="checkbox" id="linked">앞으로 삽입할 내용을 코드표와 연결</label><small>연결된 원문이 한 곳에 그대로 남아 있을 때만 저장 시 갱신해요. 직접 수정한 부분은 유지해요.</small><div id="ixLinks"></div>'
 bundleTools()
 const sep=by('sep')
 sep.insertAdjacentHTML('beforeend','<option value="custom">직접 입력</option>')
 const custom=document.createElement('input')
 custom.placeholder='구분 기호';custom.hidden=true;sep.after(custom)
 custom.oninput=()=>{d.sep=custom.value;change()}
 for(const k of ['base','folder','ext','pattern','event','rule','sep','rows']){
 const el=by(k);el.value=d[k];el.oninput=()=>{d[k]=el.value;change();sample()}
 }
 if(!sep.value){sep.value='custom';custom.hidden=false;custom.value=d.sep}
 sep.oninput=()=>{custom.hidden=sep.value!=='custom';d.sep=custom.hidden?sep.value:custom.value;if(!custom.hidden)custom.focus();change()}
 by('base').placeholder='https://sh-she.com';by('folder').placeholder='FS'
 for(const k of ['base','pattern','event','rule'])presets(k)
 by('ixBase').append(by('base').parentElement.nextElementSibling)
 const groups=[
 ['출력','출력형식 예시'],['캐릭터','이름 캐릭터 캐릭터목록'],
 ['상황','상황 설명 상황목록'],['의상','의상 의상목록 의상영역'],
 ['이벤트','이벤트 이벤트목록 이벤트영역 이벤트예시'],['주소','도메인 작품 확장자']]
 for(const [key,box,rows] of [
 ['pattern','patVars',[['주소','도메인 작품 확장자'],['코드','캐릭터 의상 상황']]],
 ['event','evtVars',[['주소','도메인 작품 확장자'],['코드','이벤트 캐릭터 의상 상황']]],
 ['rule','ruleVars',groups]]){
 for(const [title,vars] of rows){
 const row=document.createElement('div')
 row.className='ixTokenGroup';row.setAttribute('role','group');row.setAttribute('aria-label',title)
 row.innerHTML='<small>'+title+'</small><div></div>'
 for(const token of vars.split(' ')){
 const b=document.createElement('button');b.textContent=Images.rename('{'+token+'}');b.className='ixToken'
 hints.bind(b,token)
 b.onclick=()=>{const t=by(key);t.setRangeText(b.textContent,t.selectionStart,t.selectionEnd,'end');t.focus();t.oninput()}
 row.lastChild.append(b)
 }
 by(box).append(row)
 }
 }
 by('linked').checked=d.linked;by('linked').onchange=e=>{d.linked=e.target.checked;change()}
 d.links.forEach((l,i)=>{
 const x=[...p.docs,...p.items].find(x=>x.id===l.doc),r=document.createElement('div');r.className='row'
 r.innerHTML='<span class="grow">'+esc(x?.title||x?.name||'삭제된 항목')+' · '+(x?.body.includes(l.text)&&x.body.indexOf(l.text)===x.body.lastIndexOf(l.text)?'연결됨':'확인 필요')+'</span><button>연결 해제</button>'
 r.lastChild.onclick=()=>{d.links.splice(i,1);change();draw(tab)};by('ixLinks').append(r)
 });sample()
 }
 function table(k){
 const arr=d[k],char=k==='chars',groups=char||k==='states'
 page.innerHTML='<div class="row"><h3 class="grow">'+names[k]+'　'+arr.length+'</h3>'+btn('ixAdd','＋ 행 추가')+'</div><p class="small">'+(char?'그룹은 선택 사항이에요. 직접 입력하거나 쉼표로 여러 그룹을 지정하세요. 전용 상황은 el=무표정처럼 적어요.':groups?'그룹을 비우면 모든 캐릭터에 적용해요. 같은 코드는 전용 상황을 우선해요.':'필요할 때만 등록하세요.')+'</p><details id="ixBulk"><summary>여러 코드 붙여넣기</summary><textarea id="ixText" rows="4" placeholder="el=무표정, ag:분노 또는 한 줄에 하나씩"></textarea>'+btn('ixImport','목록에 추가')+'</details><div id="ixShelf"></div><datalist id="ixGroups">'+[...new Set(['여성','남성',...d.chars.flatMap(x=>ImagesGroup(x.group))])].map(g=>'<option value="'+esc(g)+'"></option>').join('')+'</datalist><div id="ixGrid"></div>'
 function ImagesGroup(s){return (s||'').split(/[,，|/]/).map(x=>x.trim()).filter(Boolean)}
 const grid=by('ixGrid')
 const fields=char?['name','code','group','special']:groups?['code','name','group']:['code','name']
 grid.className='ixGrid '+k
 grid.innerHTML=fields.map(f=>'<small>'+({name:char?'이름':'설명',code:'코드',group:'그룹 (선택)',special:'전용 상황코드'})[f]+'</small>').join('')+'<small></small>'
 arr.forEach((x,i)=>{
 for(const field of fields){
 const t=document.createElement('input');t.value=x[field]||'';t.setAttribute('aria-label',fields.indexOf(field)+1+'열 '+(i+1)+'행')
 if(field==='group')t.setAttribute('list','ixGroups')
 t.oninput=()=>{x[field]=t.value;change()};grid.append(t)
 }
 const del=document.createElement('button');del.textContent='×';del.title='행 삭제'
 del.onclick=()=>{arr.splice(i,1);change();draw(k)};grid.append(del)
 })
 by('ixAdd').onclick=()=>{arr.push({name:'',code:'',group:''});change();draw(k);by('ixGrid').children[by('ixGrid').children.length-fields.length-1].focus()}
 by('ixImport').onclick=()=>{const rows=Images.parse(by('ixText').value,k);if(!rows.length){status.textContent='코드와 설명을 확인하세요.';return}const n=Images.merge(arr,rows);change();draw(k);status.textContent=n+'개 추가 · 중복은 유지했어요.'}
 if(k==='states'){
 const all=[...Images.presets,...shelf.states]
 by('ixShelf').innerHTML='<details><summary>프리셋에서 불러오기</summary><div class="row"><select id="ixPS">'+options(all.map((x,i)=>[String(i),x.name]))+'</select>'+btn('ixAll','전체 추가')+btn('ixSome','선택 추가')+btn('ixDrop','삭제')+'</div><div id="ixPick"></div>'+btn('ixSelectedPreset','선택한 코드로 새 프리셋 저장')+'</details>'+btn('ixStore','현재 목록을 새 프리셋으로 저장')
 const rows=()=>all[+by('ixPS').value].rows
 const list=()=>{by('ixDrop').disabled=+by('ixPS').value<Images.presets.length;by('ixPick').innerHTML=rows().map((x,i)=>'<label><input type="checkbox" value="'+i+'">'+esc(x.code+' · '+x.name)+'</label>').join('')}
 by('ixPS').onchange=list;list()
 by('ixDrop').onclick=()=>{if(confirm('공용 프리셋을 삭제할까요?')){shelf.states.splice(+by('ixPS').value-Images.presets.length,1);save();draw(k)}}
 by('ixAll').onclick=by('ixSome').onclick=e=>{const n=Images.merge(arr,e.target===by('ixAll')?rows():$$('#ixPick input:checked',root).map(t=>rows()[+t.value]));change();draw(k);status.textContent=n+'개 추가'}
 by('ixSelectedPreset').onclick=()=>{
 const chosen=$$('#ixPick input:checked',root).map(t=>rows()[+t.value])
 if(!chosen.length){status.textContent='저장할 코드를 선택하세요.';return}
 savePreset(k,chosen,()=>draw(k))
 }
 by('ixStore').onclick=()=>savePreset(k,arr,()=>draw(k))
 }
 }
 function write(){
 page.innerHTML='<div class="row"><h3 class="grow">원고 만들기</h3>'+btn('ixQuick','＋ 상황코드')+btn('ixConfigure','출력 설정')+'</div><select id="ixType">'+options([['rule','이미지 출력 규칙 전체'],['states','상황코드 목록'],['one','이미지 한 장 · 마크다운']],v.type)+'</select><div class="ixCols" id="ixFields"></div><label>삽입 미리보기<textarea spellcheck="false" id="ixResult" rows="13" readonly></textarea></label><div class="row"><small class="grow">'+(d.linked?'연결 삽입 · 출력 설정에서 변경':'일반 삽입 · 출력 설정에서 변경')+'</small>'+btn('ixCopy','결과 복사')+'</div>'
 by('ixQuick').onclick=()=>{draw('states');by('ixBulk').open=true;by('ixText').focus()}
 by('ixConfigure').onclick=()=>draw('config')
 by('ixType').onchange=e=>{v.type=e.target.value;v.e='';write()}
 const box=by('ixFields')
 function select(key,t,rows,empty){
 const l=document.createElement('label');l.textContent=t
 const s=document.createElement('select');s.innerHTML=opt(rows,v[key],empty);v[key]=s.value
 s.onchange=()=>{v[key]=s.value;write()};l.append(s);box.append(l)
 }
 if(v.type!=='states'){
 if(v.type==='one'&&d.events.length)select('e','이벤트',d.events,'캐릭터 이미지')
 if(!v.e||/캐릭터|상황/.test(d.event)){select('c','캐릭터',d.chars);if(!v.e||d.event.match(/\{상황(?:코드)?\}/))select('s','상황',Images.states(d,d.chars.find(c=>c.code===v.c)))}
 if((v.e?d.event:d.pattern).match(/\{의상(?:코드)?\}/))select('l','의상',d.looks)
 }
 const result=Images.output(d,v);by('ixResult').value=result
 if(!dirty)status.textContent=''
 const bad=v.type!=='states'&&((!v.e||/캐릭터|상황/.test(d.event))&&(!v.c||(!v.e||d.event.match(/\{상황(?:코드)?\}/))&&!v.s)||(v.e?d.event:d.pattern).match(/\{의상(?:코드)?\}/)&&!v.l||!Images.valid(Images.url(d,v.c,v.s,v.l,v.e)))
 by('ixCopy').onclick=()=>copy(result)
 by('ixInsert').disabled=bad||!result||!target?.isConnected||!currentRow||isJSX(currentRow)||currentRow.name==='HTML'
 if(bad)status.textContent='주소와 캐릭터·상황 또는 이벤트를 확인하세요.'
 else if(!target?.isConnected)status.textContent='삽입할 본문을 먼저 열어 주세요.'
 by('ixInsert').onclick=()=>{
 const old=target.value
 if(!commit())return
 if(!target.isConnected||target.value!==old){status.textContent='연결된 문서가 갱신됐어요. 삽입 위치를 다시 선택하세요.';by('ixInsert').disabled=true;return}
 if(d.linked&&old.includes(result))return status.textContent='같은 내용이 있어요. 일반 삽입을 사용하세요.'
 if(d.linked)p.imageStudio.links.push({doc:docId,text:result,options:clone(v)})
 dlg.close();target.setRangeText(result,a,b,'end');target.dispatchEvent(new Event('input',{bubbles:true}));target.focus()
 }
 }
 async function copy(t){
 try{await navigator.clipboard.writeText(t);status.textContent='복사했어요.'}catch{status.textContent='결과를 선택해 직접 복사하세요.'}
 }
 function browse(share){
 page.innerHTML='<h3>'+(share?'유저용 미리보기 링크':'이미지 확인')+'</h3><div id="ixFilters"></div><div id="ixAction" class="row"></div><div id="ixInfo"></div><div id="ixGallery"></div>'
 const chars=d.chars.filter(x=>x.code)
 const active=k=>d[k].filter(x=>selection[k]?.includes(x.code))
 if(selection.chars===null)selection.chars=chars.slice(0,1).map(x=>x.code)
 function choices(k,arr){
 const box=document.createElement('details')
 box.open=k==='chars'||k==='states'
 const sel=selection[k]??arr.map(x=>x.code);selection[k]=sel
 box.innerHTML='<summary>'+names[k]+' · <span></span></summary><div class="row"><button>전체</button><button>해제</button></div><div class="ixChips">'+arr.map(x=>'<label><input type="checkbox" value="'+esc(x.code)+'" '+(sel.includes(x.code)?'checked':'')+'>'+esc(x.code+' '+x.name)+'</label>').join('')+'</div>'
 const checks=$$('input',box)
 const update=()=>{selection[k]=checks.filter(t=>t.checked).map(t=>t.value);$('summary span',box).textContent=selection[k].length+' / '+arr.length}
 box.onchange=()=>{update();if(k==='chars'){selection.states=null;draw(tab)}else reset()}
 $$('button',box).forEach((b,i)=>b.onclick=()=>{checks.forEach(t=>t.checked=!i);box.onchange()})
 update();by('ixFilters').append(box)
 }
 choices('chars',chars)
 const available=[]
 for(const c of active('chars'))for(const s of Images.states(d,c))if(!available.some(x=>x.code===s.code))available.push(s)
 choices('states',available)
 const looks=d.pattern.match(/\{의상(?:코드)?\}/)||!share&&d.event.match(/\{의상(?:코드)?\}/)
 if(looks)choices('looks',d.looks)
 if(!share&&d.events.length)choices('events',d.events)
 const info=by('ixInfo'),gallery=by('ixGallery')
 function reset(){generation++;info.replaceChildren();gallery.replaceChildren()}
 const act=by('ixAction')
 act.innerHTML=btn('ixRun',share?'링크 생성':'선택한 이미지 보기')+'<small>'+(share?'체크한 코드와 주소만 링크에 포함돼요.':'버튼을 누르면 이미지 서버에 요청해요.')+'</small>'
 by('ixRun').className='primary'
 by('ixRun').onclick=()=>{
 reset()
 const cc=active('chars'),ss=selection.states,ll=d.pattern.match(/\{의상(?:코드)?\}/)?selection.looks:['']
 const pattern=Images.url(d,'캐릭터','상황','의상','',true)
 if(cc.length&&(share||ss.length||!active('events').length)&&(!ss.length||!ll.length||!Images.valid(pattern)))return info.textContent='주소와 코드 선택을 확인하세요.'
 if(share){
 if(!cc.length)return info.textContent='공개할 캐릭터를 선택하세요.'
 if(cc.some(c=>ss.some(code=>!Images.states(d,c).some(x=>x.code===code))))return info.textContent='일부 캐릭터의 전용 코드가 포함됐어요. 공통 코드만 선택하거나 캐릭터별 링크를 만드세요.'
 const compact=arr=>{
 const out=[]
 for(let i=0;i<arr.length;i++){
 let j=i
 if(/^(0|[1-9]\d*)$/.test(arr[i])&&Number.isSafeInteger(+arr[i]))while(j+1<arr.length&&String(+arr[j]+1)===arr[j+1])j++
 if(j-i>=2){out.push(arr[i]+'..'+arr[j]);i=j}else out.push(arr[i])
 }
 return out.join('~')
 }
 const link=new URL('https://si-ran.com/preview')
 for(const [k,v] of Object.entries({t:pattern,c:cc.map(x=>x.code).join('~'),l:ll.join('~'),s:compact(ss)}))link.searchParams.set(k,v)
 info.innerHTML='<textarea readonly rows="4"></textarea>'+btn('copyShare','링크 복사')
 $('textarea',info).value=link.href;by('copyShare').onclick=()=>copy(link.href);return
 }
 const jobs=[]
 for(const c of cc)for(const s of Images.states(d,c).filter(x=>ss.includes(x.code)))for(const l of ll){
 jobs.push({name:[c.name||c.code,l,s.code,s.name].filter(Boolean).join(' · '),url:Images.url(d,c.code,s.code,l)})
 if(jobs.length>5000)return info.textContent='5,000장 이내로 나눠 선택하세요.'
 }
 for(const e of active('events')){
 const who=/캐릭터|상황/.test(d.event)?cc:[{code:''}]
 for(const c of who)for(const s of d.event.match(/\{상황(?:코드)?\}/)?Images.states(d,c).filter(x=>ss.includes(x.code)):[{code:''}])for(const l of d.event.match(/\{의상(?:코드)?\}/)?selection.looks:['']){
 jobs.push({name:['이벤트',e.name,c.code,s.code,l].filter(Boolean).join(' · '),url:Images.url(d,c.code,s.code,l,e.code)})
 if(jobs.length>5000)return info.textContent='5,000장 이내로 나눠 선택하세요.'
 }
 }
 if(!jobs.length||jobs.some(j=>!Images.valid(j.url)))return info.textContent='이미지 주소와 코드를 확인하세요.'
 showJobs(jobs)
 }
 function showJobs(jobs){
 reset()
 const token=generation,failed=[]
 let next=0,done=0,activeCount=0,limit=36
 info.innerHTML='<div class="row"><small id="ixProgress" class="grow"></small>'+btn('ixLoad','다음 36장')+btn('ixCheck','전체 검사')+btn('ixRetry','실패 재시도')+btn('ixFailures','실패 주소 복사')+'</div><details><summary>실패한 이미지</summary><textarea readonly rows="4"></textarea></details>'
 by('ixRetry').onclick=()=>showJobs(failed.slice())
 by('ixFailures').onclick=()=>copy(failed.map(x=>x.url).join('\n'))
 by('ixCheck').onclick=()=>{limit=jobs.length;pump()}
 by('ixLoad').onclick=()=>{limit+=36;pump()}
 function pump(){
 if(token!==generation||!root.isConnected||!dlg.open)return
 by('ixProgress').textContent=done+' / '+jobs.length+'장 · 실패 '+failed.length
 by('ixRetry').disabled=by('ixFailures').disabled=!failed.length
 by('ixCheck').hidden=by('ixLoad').hidden=limit>=jobs.length
 while(activeCount<4&&next<Math.min(limit,jobs.length)){
 const j=jobs[next++],card=document.createElement('article'),img=new Image()
 activeCount++;img.referrerPolicy='no-referrer';img.alt=j.name;img.decoding='async'
 card.innerHTML='<small>'+esc(j.name)+'</small>';card.prepend(img);gallery.append(card)
 const timer=setTimeout(()=>end(false),18000)
 function end(ok){
 clearTimeout(timer);img.onload=img.onerror=null
 if(token!==generation)return
 activeCount--;done++
 if(!ok){failed.push(j);card.className='failed';img.remove();card.append('로드 실패 · '+j.url);$('textarea',info).value+=j.name+' · '+j.url+'\n'}
 else img.onclick=()=>{card.classList.toggle('large')}
 pump()
 }
 img.onload=()=>end(true);img.onerror=()=>end(false);img.src=j.url
 }
 }
 pump()
 }
 }
 function analyze(){
 page.innerHTML='<h3>기존 원고에서 가져오기</h3><textarea id="ixSrc" rows="6" placeholder="이미지 규칙과 주소 예시, 코드 목록을 붙여넣으세요."></textarea>'+btn('ixParse','분석하기')+'<div id="ixReview"></div>'
 by('ixSrc').value=source
 by('ixParse').onclick=()=>{
 source=by('ixSrc').value;preview=Images.analyze(source);for(const k of ['pattern','event','rule'])preview[k]=Images.rename(preview[k])
 const area=by('ixReview')
 area.innerHTML='<p>분석한 초안이에요. 주소와 코드 순서를 확인하세요. 새 코드는 추가하고 같은 코드는 기존 값을 유지해요.</p>'
 for(const k of ['base','folder','pattern','ext','event','rule',...codes]){
 const l=document.createElement('label');l.textContent=names[k]||({base:'공통 주소',folder:'작품 폴더',pattern:'URL 형식',event:'이벤트 URL',rule:'규칙',ext:'확장자'})[k]
 const field=document.createElement(codes.includes(k)||k==='rule'?'textarea':'input')
 if(field.tagName==='TEXTAREA')field.rows=3
 field.value=codes.includes(k)?preview[k].map(x=>(x.group?'('+x.group+' 전용) ':'')+x.code+(x.name?'='+x.name:'')).join('\n'):preview[k]
 field.oninput=()=>preview[k]=codes.includes(k)?Images.parse(field.value,k):field.value
 l.append(field);area.append(l)
 }
 const ok=document.createElement('button');ok.className='primary';ok.textContent='검토한 초안 적용'
 ok.onclick=()=>{for(const k of ['base','folder','pattern','ext','event','rule','sep','rows'])if(preview[k])d[k]=preview[k]
 for(const k of codes)Images.merge(d[k],preview[k]);change();draw('config');status.textContent='적용 전 초안 · 확인하고 작품에 저장하세요.'}
 area.append(ok)
 }
 }
 function draw(k){
 hints.hide()
 tab=k;status.textContent=dirty?'저장 전 변경 사항':'';generation++;page.replaceChildren();page.scrollTop=0
 by('ixInsert').hidden=k!=='write'
 $$('[data-ix]',root).forEach(b=>b.classList.toggle('on',b.dataset.ix===k))
 if(codes.includes(k))table(k)
 else if(k==='config')config()
 else if(k==='write')write()
 else if(k==='analyze')analyze()
 else browse(k==='share')
 }
 $$('[data-ix]',root).forEach(b=>b.onclick=()=>draw(b.dataset.ix))
 draw(tab)
}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey&&dlg.open&&$('#ix')&&e.code==='KeyS'){e.preventDefault();e.stopImmediatePropagation();$('#ixSave').click();return}
 if(e.ctrlKey&&!e.altKey&&!e.shiftKey&&e.code==='KeyQ'&&!dlg.open&&!e.isComposing){e.preventDefault();e.stopImmediatePropagation();imageStudio()}
},true)

// Keep examples independent of unfinished project data and render with the real formatter.
function imageTokenHelp(root,page,dialog){
 const sample={...Images.defaults(),base:'https://sh-she.com',folder:'FS',
 chars:Images.parse('AB=루나,CD=노아','chars'),states:Images.parse('el=무표정,ag=분노'),
 looks:Images.parse('1=교복,2=사복','looks'),events:Images.parse('11=고대 유적,12=던전 입구','events')}
 const descriptions={
 도메인:'공통 주소에 입력한 이미지 서버 주소예요. 여러 작품에서 같은 주소를 쓸 수 있어요.',
 작품:'공통 주소 뒤에 붙이는 작품 폴더예요. 작품 제목과 다르게 정할 수 있어요.',
 캐릭터:'선택한 캐릭터의 코드예요. 루나의 코드가 AB라면 이 자리에 AB가 들어가요.',
 의상:'선택한 의상의 코드예요. 의상을 구분하지 않을 때는 URL에서 이 변수를 빼세요.',
 상황:'선택한 표정이나 행동의 코드예요. 분노를 선택하면 아래 코드가 들어가요.',
 확장자:'이미지 파일 형식이에요. 점은 포함되지 않으니 URL에는 .{확장자}로 적으세요.',
 이벤트:'이벤트 이미지 주소에는 해당 이벤트의 코드가 들어가요. 출력 규칙에서는 첫 번째 이벤트를 사용해요.',
 출력형식:'챗봇이 따라 쓸 이미지 주소 형식이에요. 캐릭터와 상황 자리에 코드 이름을 표시해요.',
 예시:'선택한 캐릭터와 상황으로 만든 실제 이미지 마크다운이에요. 아래는 루나가 분노한 장면이에요.',
 이벤트예시:'첫 번째 이벤트의 이미지 마크다운이에요. 이벤트가 없으면 비워 둬요.',
 이름:'선택한 캐릭터의 이름이에요. AB처럼 짧은 코드를 넣으려면 {캐릭터코드}를 쓰세요.',
 설명:'선택한 상황의 뜻이에요. 예를 들어 ag에 등록한 설명을 가져와요.',
 캐릭터목록:'등록한 캐릭터 코드와 이름을 설정한 구분 방식으로 나열해요.',
 상황목록:'상황코드와 설명을 나열해요. 그룹이나 캐릭터 전용 상황은 따로 표시해요.',
 의상목록:'의상코드와 설명만 나열해요. 제목까지 넣으려면 {의상영역}을 쓰세요.',
 이벤트목록:'이벤트코드와 설명만 나열해요. 출력 규칙과 예시까지 넣으려면 {이벤트영역}을 쓰세요.',
 의상영역:'제목과 의상 목록을 함께 넣어요. 의상이 없으면 제목도 생략해요.',
 이벤트영역:'이벤트 출력 규칙, 코드 목록, 예시를 한 번에 넣어요. 이벤트가 없으면 이 부분을 생략해요.'
 }
 let timer,anchor
 const tip=document.createElement('div')
 tip.id='ixHint';tip.popover='manual';tip.setAttribute('role','tooltip')
 tip.innerHTML='<strong></strong><p></p><small>출력 예시</small><pre></pre>'
 root.append(tip)
 function hide(){
 clearTimeout(timer)
 anchor?.removeAttribute('aria-describedby');anchor=null
 if(tip.matches(':popover-open'))tip.hidePopover()
 }
 function bind(b,token){
 const example=Images.output({...sample,rule:b.textContent},{type:'rule',c:'AB',s:'ag',l:'1'})
 function schedule(){
 hide();anchor=b
 timer=setTimeout(()=>{
 if(!b.isConnected||!dialog.open||anchor!==b)return
 tip.children[0].textContent=b.textContent
 tip.children[1].textContent=descriptions[token]
 tip.lastChild.textContent=example
 tip.showPopover()
 const r=b.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight
 const x=Math.max(10,Math.min(innerWidth-w-10,r.left+(r.width-w)/2))
 const y=r.bottom+h+20<=innerHeight?r.bottom+10:r.top-h-10
 tip.style.left=x+'px';tip.style.top=Math.max(8,y)+'px'
 b.setAttribute('aria-describedby',tip.id)
 },1500)
 }
 b.onpointerenter=schedule
 b.onfocus=()=>{if(b.matches(':focus-visible')&&anchor!==b)schedule()}
 b.onpointerleave=b.onblur=b.onpointerdown=b.onkeydown=()=>{if(anchor===b)hide()}
 }
 const escape=e=>{if(e.key==='Escape'&&tip.matches(':popover-open')){e.preventDefault();e.stopPropagation();hide()}}
 page.addEventListener('scroll',hide)
 root.addEventListener('click',hide,true)
 window.addEventListener('resize',hide)
 window.addEventListener('keydown',escape,true)
 window.addEventListener('blur',hide)
 function dispose(){
 hide();window.removeEventListener('resize',hide);window.removeEventListener('keydown',escape,true);window.removeEventListener('blur',hide)
 }
 return {bind,hide,dispose}
}
