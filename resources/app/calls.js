// Only rewrite invocations with a unique component and asset mapping.
function componentName(d){
 const src=d.body||''
 const root=src.match(/\.render\(\s*(?:React\.createElement\(\s*|<)([A-Z][\w$]*)\b/)?.[1]
 const names=[...src.matchAll(/\b(?:function|const|class)\s+([A-Z][\w$]*)\b/g)].map(m=>m[1])
 const sample=d.example?.match(/<([A-Z][\w$]*)\b/)?.[1]
 return root||src.match(/export\s+default\s+(?:function\s+)?([A-Z][\w$]*)/)?.[1]||(names.includes(sample)?sample:names.length===1?names[0]:!names.length?sample:'')
}
function callMap(from,to){
 const luna=to.platform==='루나톡'?to:from,edenProject=luna===from?to:from
 const entries=[]
 if(from.platform===to.platform)return null
 for(const d of luna.docs.filter(isJSX)){
 const list=edenProject.docs.filter(isJSX),matches=list.filter(e=>e.name===d.name||d.asset&&d.asset===e.asset)
 const e=list.find(x=>x.id===d.id)||(matches.length===1?matches[0]:null)
 const name=e&&componentName(e),asset=String(/^\d+$/.test(d.asset||'')?e?.asset||d.asset:d.asset||e?.asset||'').trim()
 if(name&&/^[a-z0-9_-]{3,50}$/.test(asset))entries.push({name,asset,aliases:[asset,d.siteId,e.siteId,e.asset].filter(Boolean).map(String)})
 }
 return entries
}
function translateCalls(text,to,entries,issues=new Set()){
 if(entries===null||!text?.includes('<'))return text
 const luna=to.platform==='루나톡',stack=[],start=/<(\/?)(lunatalk_asset|[A-Z][\w$]*)(?=[\s/>])/g
 let out='',at=0,m
 while((m=start.exec(text))){
 let i=start.lastIndex,quote='',depth=0
 for(;i<text.length;i++){
 const c=text[i]
 if(quote){if(c==='\\')i++;else if(c===quote)quote='';continue}
 if('"`\''.includes(c))quote=c
 else if(c==='{')depth++
 else if(c==='}')depth--
 else if(!depth&&c==='>')break
 else if(!depth&&c==='<')break
 }
 if(text[i]!=='>'){if(luna!==(m[2]==='lunatalk_asset'))issues.add(m[2]);continue}
 const name=m[2],tail=text.slice(start.lastIndex,i),single=/\/\s*$/.test(tail)
 start.lastIndex=i+1
 if(luna===(name==='lunatalk_asset'))continue
 let value=''
 if(m[1]){
 const last=stack.pop()
 if(last?.name===name&&last.dest)value='</'+last.dest+'>'
 }else{
 const ids=[]
 const attr=/\s+id\s*=\s*(?:"([^"]+)"|'([^']+)'|([\w-]+))(?=[\s/]|$)/y
 let q='',level=0
 for(let j=0;j<tail.length;j++){
 const c=tail[j]
 if(q){if(c==='\\')j++;else if(c===q)q='';continue}
 if('"`\''.includes(c))q=c
 else if(c==='{')level++
 else if(c==='}')level--
 else if(!level&&/\s/.test(c)){
 attr.lastIndex=j;const a=attr.exec(tail)
 if(a){ids.push(a);j=attr.lastIndex-1}
 else if(/^\s+id\s*=/.test(tail.slice(j)))ids.push(null)
 }
 }
 const idAttr=ids[0],key=idAttr&&(idAttr[1]||idAttr[2]||idAttr[3])
 const choices=entries.filter(e=>luna?e.name===name:e.aliases.includes(key))
 const e=choices[0]
 const valid=choices.length===1&&entries.filter(x=>x.asset===e.asset||x.name===e.name).length===1&&(luna?!ids.length:ids.length===1&&key)
 if(valid)value=luna?'<lunatalk_asset id="'+e.asset+'"'+tail+'>':'<'+e.name+tail.slice(0,idAttr.index)+tail.slice(idAttr.index+idAttr[0].length)+'>'
 else issues.add(key||name)
 if(!single)stack.push({name,dest:valid?(luna?'lunatalk_asset':e.name):null})
 }
 if(value){out+=text.slice(at,m.index)+value;at=i+1}
 }
 return out+text.slice(at)
}
const proseFields=['body','desc','description','assist','usage','comment','sceneName','intro','prompt','detail','note','longDescription','shortDescription']
function rewriteProjectCalls(source,target){
 const entries=callMap(source,target),issues=new Set()
 for(const d of [...target.docs,...target.items]){
 for(const field of proseFields){
 if(typeof d[field]!=='string'||field==='body'&&(isJSX(d)||d.name==='HTML'||d.cmdType==='함수'))continue
 d[field]=translateCalls(d[field],target,entries,issues)
 }
 }
 return [...issues]
}
const transfer_genres='시뮬레이션 로맨스 판타지/SF 드라마 무협/사극 GL BL 공포/추리 액션 코믹/일상 스포츠/학원 기타'.split(' ')
const transfer_lunaTags='2026크리스마스 여름위키대회 남성 여성 남성향 여성향 로맨스 순애 구원 후회 집착 피폐 소꿉친구 가족 유명인 츤데레 얀데레 판타지 천사 요정 악마 엘프 빌런 현대판타지 동양판타지 대체역사 무협 TS물 BL GL 페티쉬 BDSM 퍼리 근육 버튜버 애니메이션 뱀파이어 밀리터리 아포칼립스 무인도 SF 로봇 오피스 자캐 신화 영화드라마 괴물 동물 수인 동화 책 메이드＆집사 수녀 외계인 이세계 마법 공포 게임_캐릭터 히어로 히로인 도미넌트 서큐버스 NTR NTL 고어 하렘 백합 조난 재난 일상 청춘 드라마 학생 힐링 개그 새드엔딩 교육 생산성 게임 스포츠 시뮬 추리 던전 감옥 방탈출'.split(' ').map(x=>x.replace('_',' ').replace('＆',' & '))
function transferChoices(platform){
 $('#classify')?.remove()
 if(!p.docs.some(d=>d.name==='공개 설정 메모'))return
 const eden=platform==='에덴',opts=eden?transfer_genres:transfer_lunaTags
 const root=document.createElement('section');root.id='classify'
 root.innerHTML='<details class="choiceSet"><summary>'+(eden?'장르':'지정 태그')+' 선택 · <span>0</span>개</summary><div>'+opts.map(v=>'<label><input type="checkbox" value="'+esc(v)+'">'+esc(v)+'</label>').join('')+'</div></details><input id="freeTags" placeholder="'+(eden?'해시태그 최대 5개':'사용자 지정 태그')+' · 쉼표로 구분"><small>선택하지 않으면 이식본의 분류는 비워 둬요.</small>'
 $('#targetMode').after(root)
 root.onchange=()=>$('summary span',root).textContent=$$('input:checked',root).length
 $('#freeTags').oninput=e=>e.target.setCustomValidity('')
}
function setTransferChoices(q){
 const d=q.docs.find(d=>d.name==='공개 설정 메모')
 if(!d)return
 const chosen=$$('#classify input:checked').map(x=>x.value).join(', ')
 const tags=[...new Set($('#freeTags').value.split(/[,，]/).map(t=>t.trim().replace(/^#/,'')).filter(Boolean))]
 Object.assign(d,{genres:'',tags:'',lunaTags:'',customTags:''},q.platform==='에덴'?{genres:chosen,tags:tags.join(', ')}:{lunaTags:chosen,customTags:tags.join(', ')})
}
