// Local revisions never write to connected sites.
const versionDB=new Promise((resolve,reject)=>{
 const r=indexedDB.open('StoryDesktopVersions',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('versions',{keyPath:'key'}).createIndex('project','project')
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
})
async function versionOp(op,arg){
 const d=await versionDB
 return new Promise((ok,fail)=>{
 const tx=d.transaction('versions',op==='list'?'readonly':'readwrite'),s=tx.objectStore('versions')
 const request=op==='list'?s.index('project').getAll(arg):s[op](arg)
 tx.oncomplete=()=>ok(request.result);tx.onabort=()=>fail(tx.error)
 })
}
async function checkpoint(name,manual=false){
 const data=clone(p)
 await versionOp('put',{project:p.id,key:id(),time:Date.now(),name,manual,data})
}
const family=q=>q.familyId||q.id
function restoreCopy(now,old,picks){
 const q=clone(picks?now:old)
 q.id=now.id;q.familyId=family(now)
 if(picks)for(const k of ['items','docs']){
  for(const x of old[k].filter(x=>picks.has(x.id))){
   const at=q[k].findIndex(y=>y.id===x.id)
   if(at>=0)q[k][at]=clone(x);else q[k].push(clone(x))
   if(k==='items'){
    q.trash=q.trash.filter(t=>t.id!==x.id);q.removedLore=(q.removedLore||[]).filter(t=>t.id!==x.id)
    if(x.folder&&!q.folders.includes(x.folder))q.folders.push(x.folder)
   }
  }
 }
 return q
}
async function restoreVersion(old,picks){
 const original=p
 if(!save())return
 const q=restoreCopy(p,old,picks)
 await checkpoint('복원 직전 · 자동')
 if(p!==original)throw Error('작업 프로젝트가 변경됐어요.')
 const at=db.list.indexOf(p)
 db.list[at]=q
 try{localStorage.setItem('storydesk_01',json(db))}catch(e){db.list[at]=original;throw e}
 refreshPairs();switchTo(q);toast('복원 완료 · 이전 상태도 버전에 남겼어요.')
}
const guarded=fn=>async e=>{try{await fn(e)}catch(err){alert('버전 작업 실패 · '+err.message)}}
function reviewVersion(v){
 const rows=['docs','items'].flatMap(k=>v.data[k].map(x=>({x,k,now:p[k].find(y=>x.id===y.id)})))
 modal('불러오기 · '+v.name.replace(/[<>&]/g,''),'<small>선택 복원은 체크한 항목만 교체합니다. 전체 복원은 이후 추가한 항목도 되돌립니다. 복원 직전 사본을 자동 저장합니다.</small><div class="sdlist" id="changes"></div><div class="row"><button id="backVersions">뒤로</button><button id="restoreAll">전체 불러오기</button><span class="grow"></span><button id="restoreSome" class="primary" disabled>선택한 항목 불러오기</button></div>')
 const picks=new Set()
 rows.sort((a,b)=>Number(json(a.x)===json(a.now))-Number(json(b.x)===json(b.now)))
 for(const {x,k,now} of rows){
  const line=document.createElement('div')
  line.innerHTML='<label><input type="checkbox">'+esc(k==='docs'?groups[x.g]+' · '+x.name:'로어북 · '+title(x))+' <small>'+(!now?'삭제됨':json(x)===json(now)?'동일':'변경됨')+'</small></label><details><summary>본문 비교</summary><small>현재</small><pre>'+esc(now?.body||'')+'</pre><small>저장본</small><pre>'+esc(x.body)+'</pre></details>'
  line.querySelector('input').onchange=e=>{if(e.target.checked)picks.add(x.id);else picks.delete(x.id);$('#restoreSome').disabled=!picks.size;$('#restoreSome').textContent='선택 불러오기 · '+picks.size}
  $('#changes').append(line)
 }
 $('#backVersions').onclick=guarded(()=>versions())
 for(const flag of ['All','Some'])$('#restore'+flag).onclick=guarded(async()=>{
 if(confirm((flag==='All'?'프로젝트 전체':picks.size+'개 항목')+'를 복원할까요? 사이트에는 반영되지 않습니다.'))await restoreVersion(v.data,flag==='All'?null:picks)
 })
}
async function versions(tab='history'){
 const who=p
 if(tab!=='editions'&&timers.has(p.id))await autoRecord(p)
 const list=tab==='editions'?[]:await versionOp('list',p.id)
 if(who!==p)return
 modal('버전','<div class="row vtabs"><button id="historyTab">저장 기록</button><button id="pairTab">이식본 비교 · 연동</button></div><section id="vbody"></section>')
 $('#historyTab').onclick=guarded(()=>versions())
 $('#pairTab').onclick=guarded(()=>versions('editions'))
 $(tab==='editions'?'#pairTab':'#historyTab').classList.add('on')
 const host=$('#vbody')
 if(tab==='editions'){editionPanel(host);return}
 host.innerHTML='<div class="row"><input id="versionName" placeholder="버전 이름 (선택)"><button class="primary" id="captureVersion">현재 버전 저장</button></div><div class="row"><b class="grow">불러오기</b><select id="vfilter"><option>모든 기록</option><option>직접 저장</option><option>자동 저장</option></select></div><div class="sdlist" id="versionList"></div><small>이 PC에 저장해요. 입력을 멈추면 자동 기록이 남고 최근 20개를 보관해요. 직접 저장한 버전은 계속 남아요.</small>'
 $('#captureVersion').onclick=guarded(async e=>{e.target.disabled=true;await checkpoint($('#versionName').value.trim()||'현재 버전',true);await versions();toast('현재 버전을 저장했어요.')})
 $('#versionName').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')$('#captureVersion').click()}
 function draw(){
 const box=$('#versionList');box.replaceChildren()
 for(const v of list.sort((a,b)=>b.time-a.time)){
 const auto=v.manual===true?false:v.auto||v.name.endsWith('· 자동')||v.name.startsWith('바꾸기 전 · ')
 if($('#vfilter').selectedIndex&&$('#vfilter').selectedIndex!==(auto?2:1))continue
 const r=document.createElement('div');r.className='row versionEntry'
 r.innerHTML='<div class="grow"><b>'+esc(v.name.replace('수동 스냅샷','직접 저장'))+'</b><small>'+new Date(v.time).toLocaleString('ko-KR')+' · 문서 '+v.data.docs.length+' · 로어북 '+v.data.items.length+'</small></div><button>불러오기</button><button title="저장 기록 삭제">삭제</button>'
 r.querySelector('button').onclick=()=>reviewVersion(v)
 r.lastChild.onclick=guarded(async()=>{if(confirm('이 저장 기록을 삭제할까요?')){await versionOp('delete',v.key);await versions()}})
 box.append(r)
 }
 if(!box.children.length)box.textContent='여기에 표시할 저장 기록이 없어요.'
 }
 $('#vfilter').onchange=draw;draw()
}
function editionPanel(host){
 host.innerHTML='<small>현재 작업 중 · '+esc(p.name)+' ('+esc(p.platform)+')</small><div id="siblings"></div><small>자동 연동은 두 로컬 작품에서 일치하는 내용을 양쪽으로 반영해요. 기존 차이와 구조가 다른 부분은 비교에서 확인하세요. 사이트에는 전송하지 않아요.</small><details id="managePairs"><summary>다른 프로젝트 연결</summary><div class="row"><select id="otherVersion"></select><button id="linkVersion">연결</button></div></details>'
 const list=$('#siblings')
 for(const q of db.list){
 if(q===p)continue
 const name=q.platform+' · '+q.name
 if(family(q)!==family(p)){$('#otherVersion').add(new Option(name,q.id));continue}
 const row=document.createElement('div'),on=autoLinked(p,q)
 row.innerHTML='<div class="row"><b class="grow">'+esc(name)+'</b><button class="outline">비교</button><button class="toggleSync">'+(on?'자동 연동 끊기':'자동 연동 켜기')+'</button><button>열기</button></div><details><summary>연결 관리</summary><button>작품 분리</button></details>'
 const [compare,toggle,open,unlink]=row.querySelectorAll('button')
 open.onclick=()=>switchTo(q)
 compare.onclick=()=>compareEdition(q)
 toggle.onclick=guarded(async()=>{
 if(on)disconnect(p,q)
 else{
 if(!confirm('일치하는 본문·로어북·시작 장면을 양방향으로 연동할까요? 변경 전 두 작품을 저장해요. 기존 차이, 추가·삭제, 플랫폼 전용 설정과 JSX 코드 자체는 유지해요.'))return
 await Promise.all([p,q].map(x=>versionOp('put',{project:x.id,key:id(),time:Date.now(),name:'연동 시작 전 · 자동',data:clone(x)})))
 editionPairs().push([p.id,q.id])
 }
 refreshPairs();save();await versions('editions')
 })
 unlink.onclick=guarded(async()=>{if(confirm(q.name+'을 연결된 작품 그룹에서 분리할까요?')){disconnect(q);q.familyId=id();refreshPairs();save();await versions('editions')}})
 list.append(row)
 }
 if(!list.children.length){list.textContent='연결된 이식본이 없어요.';$('#managePairs').open=true}
 $('#linkVersion').disabled=!$('#otherVersion').length
 $('#linkVersion').onclick=guarded(async()=>{
 const q=db.list.find(x=>x.id===$('#otherVersion').value)
 if(q&&confirm(q.name+'을 연결할까요? 기존 연결에서 분리하고 자동 연동은 꺼 둬요.')){disconnect(q);q.familyId=family(p);refreshPairs();save();await versions('editions')}
 })
}
// Split around unchanged lines. Bound memory for very large documents.
function lineChoices(a,b){
 const x=a.split('\n'),y=b.split('\n'),parts=[]
 let i=0,j=0,m=x.length,n=y.length
 while(i<m&&j<n&&x[i]===y[j]){i++;j++}
 if(i)parts.push({same:x.slice(0,i)})
 while(m>i&&n>j&&x[m-1]===y[n-1]){m--;n--}
 const w=n-j+1,h=m-i+1
 if(w*h>1200000||w===1||h===1)parts.push({before:x.slice(i,m),after:y.slice(j,n)})
 else{
 const a0=i,b0=j,D=new Uint32Array(w*h),idx=(u,v)=>(u-a0)*w+v-b0
 for(let u=m-1;u>=i;u--)for(let v=n-1;v>=j;v--)D[idx(u,v)]=x[u]===y[v]?1+D[idx(u+1,v+1)]:Math.max(D[idx(u+1,v)],D[idx(u,v+1)])
 while(i<m||j<n){
 if(i<m&&j<n&&x[i]===y[j]){
 const start=i;while(i<m&&j<n&&x[i]===y[j]){i++;j++}
 parts.push({same:x.slice(start,i)})
 }else{
 const before=[],after=[]
 do{
 if(j===n||i<m&&D[idx(i+1,j)]>=D[idx(i,j+1)])before.push(x[i++])
 else after.push(y[j++])
 }while((i<m||j<n)&&!(i<m&&j<n&&x[i]===y[j]))
 parts.push({before,after})
 }
 }
 }
 if(m<x.length)parts.push({same:x.slice(m)})
 return parts
}
function compareEdition(other){
 const {rows,skipped}=editionRows(p,other)
 const changes=rows.filter(r=>r.current!==r.value||r.issues.size)
 modal('이식본 비교','<small>'+esc(other.name)+' → '+esc(p.name)+' · 선택하지 않은 부분은 현재 내용을 유지해요.</small><div id="compareRows" class="sdlist"></div><small id="mergeNote"></small><div class="row"><button id="goVersions">뒤로</button><span class="grow"></span><button id="copyChanges" class="primary" disabled>선택한 변경 가져오기</button></div>')
 const box=$('#compareRows'),apply=$('#copyChanges')
 const result=r=>r.parts.flatMap(x=>x.same||(x.take?x.after:x.before)).join('\n')
 const chosen=()=>changes.filter(r=>r.parts.some(x=>x.take))
 function count(){
 const picked=chosen(),unsafe=picked.find(r=>!r.allowed(result(r)))
 $('#mergeNote').textContent=unsafe?unsafe.name+' · 규칙 경계나 인물 구분을 유지해야 해요.':picked.length+'개 항목 선택 · 적용 전 현재 버전을 저장해요.'
 apply.disabled=!picked.length||!!unsafe
 }
 for(const r of changes){
 const row=document.createElement('details')
 r.parts=lineChoices(r.current,r.value)
 row.innerHTML='<summary>'+esc(r.name)+' · '+r.parts.filter(x=>!x.same).length+'곳</summary>'
 if(r.issues.size)row.append('JSX 연결 확인 필요 · '+[...r.issues].join(', '))
 for(const h of r.parts.filter(x=>!x.same)){
 const area=document.createElement('div');area.className='diffPart'
 area.innerHTML='<div><small>현재</small><pre>'+esc(h.before.join('\n')||'（비어 있음）')+'</pre></div><div><small>이식본</small><pre>'+esc(h.after.join('\n')||'（비어 있음）')+'</pre></div><label><input type="checkbox">이 부분 가져오기</label>'
 const check=area.querySelector('input')
 check.disabled=!!r.issues.size
 check.onchange=()=>{h.take=check.checked;count()}
 const i=r.parts.indexOf(h),context=r.parts[i-1]?.same?.at(-1)||r.parts[i+1]?.same?.[0]
 if(context){const cue=document.createElement('small');cue.textContent='… '+context.slice(0,80);row.append(cue)}
 row.append(area)
 }
 box.append(row)
 }
 if(changes.length===1)box.firstChild.open=true
 if(!changes.length)box.textContent='비교 가능한 내용이 같아요.'
 if(skipped.length){const d=document.createElement('details');d.innerHTML='<summary>개별 확인 · '+skipped.length+'개</summary><small>짝이 없거나 나누고 합친 항목</small>'+esc(skipped.join(' · '));box.append(d)}
 $('#goVersions').onclick=()=>versions('editions')
 apply.onclick=guarded(async()=>{
 apply.disabled=true
 const picked=chosen()
 await checkpoint('이식본 반영 전 · 자동')
 for(const r of picked)r.left.set(result(r))
 refreshPairs();dlg.close();render();toast(picked.length+'개 항목을 반영했어요.')
 })
 count()
}
