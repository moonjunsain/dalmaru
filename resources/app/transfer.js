// Platform-specific defaults are kept separate from editor widgets.
const platformRules={
 '루나톡':{loreLimit:1000,folders:false},
 '에덴':{loreLimit:Infinity,folders:true}
}
const destinations=Object.keys(platformRules)
function assetDefaults(q){
 for(const d of q.docs.filter(isJSX)){
 if(String(d.asset||'').trim()&&!/^\d+$/.test(d.asset))continue
 if(/^\d+$/.test(d.asset))d.siteId||=d.asset
 const name=componentName(d)||d.name
 d.asset=name.toLowerCase().replace(/\s+/g,'')
 }
}
function mergeGroups(items){
 const parse=x=>String(x.title).trim().match(/^(.+?)\s*(?:\((\d+)\)|(\d+))$/)
 const norm=s=>s.normalize('NFC').toLowerCase().replace(/\s+/g,'')
 const tags=s=>JSON.stringify([...new Set((s||'').split(/[,，\n]/).map(v=>v.trim()).filter(Boolean))].sort())
 function similar(a,b){
 if(a===b)return true
 const m=Math.max(a.length,b.length)
 if(Math.abs(a.length-b.length)>m*.2)return false
 let prev=Array.from({length:b.length+1},(_,i)=>i)
 for(let i=1;i<=a.length;i++){
 const row=[i]
 for(let j=1;j<=b.length;j++)row.push(Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]!==b[j-1])))
 prev=row
 }
 return prev[b.length]<=m*.2
 }
 const groups=[],plain=[]
 for(const x of items){
 const m=parse(x);if(!m){plain.push(x);continue}
 const num=Number(m[2]||m[3]),base=m[1].trim(),name=norm(base),key=JSON.stringify([tags(x.keys),tags(x.ban)])
 let g=groups.find(g=>g.key===key&&similar(g.name,name)&&!g.parts.some(y=>y.num===num))
 if(!g)groups.push(g={base,name,key,parts:[]})
 g.parts.push({num,x})
 }
 for(const g of groups){
 if(g.parts.some(y=>y.num===1)||!g.parts.some(y=>y.num===2))continue
 const originals=plain.filter(x=>norm(x.title)===g.name&&JSON.stringify([tags(x.keys),tags(x.ban)])===g.key)
 if(originals.length===1)g.parts.push({num:1,x:originals[0]})
 }
 // Also offer strongly matching unnumbered titles. Only review disjoint groups.
 const used=new Set(groups.flatMap(g=>g.parts.map(part=>part.x)))
 const candidates=[]
 for(const x of plain){
  if(used.has(x)||!x.title.trim())continue
  const key=JSON.stringify([tags(x.keys),tags(x.ban)]),name=norm(x.title)
  let g=candidates.find(c=>c.key===key&&c.parts.every(part=>similar(norm(part.x.title),name)))
  if(!g)candidates.push(g={title:x.title,parts:[],key})
  g.parts.push({num:g.parts.length,x})
 }
 for(const g of candidates)if(g.parts.length>1)groups.push({...g,base:g.title})
 return groups.filter(g=>g.parts.length>1).map(g=>({title:g.base,rows:g.parts.sort((a,b)=>a.num-b.num).map(y=>y.x)}))
}
function applyGroup(q,rows,name,body){
 const first=rows[0],ids=new Set(rows.map(x=>x.id)),at=q.items.findIndex(x=>ids.has(x.id))
 first.mergedParts=[...ids];first.title=name;first.body=body
 first.refs=rows.flatMap(x=>x.refs||[]);first.muted=rows.flatMap(x=>x.muted||[])
 q.items=q.items.filter(x=>!ids.has(x.id));q.items.splice(at,0,first)
 for(const x of q.items)for(const ref of [...x.refs||[],...x.muted||[]])if(ids.has(ref.to))ref.to=first.id
 q.tabs=[...new Set(q.tabs.map(k=>ids.has(k)?first.id:k))]
 if(ids.has(q.active))q.active=first.id
 for(const x of rows.slice(1))delete q.positions[x.id]
}
function reviewMerge(q,next){
 const groups=mergeGroups(q.items)
 function step(i){
 if(i>=groups.length){dlg.close();next();return}
 const {rows,title}=groups[i]
 modal('분할 로어북 합치기 · '+(i+1)+' / '+groups.length,
 '<p>'+rows.map(x=>esc((x.folder?x.folder+' / ':'')+x.title)).join('　+　')+'</p><small>켜기　'+esc(rows[0].keys||'없음')+'　 끄기　'+esc(rows[0].ban||'없음')+'</small><p>번호순(번호가 없으면 목록순)으로 합치고 첫 항목의 폴더와 고급 설정을 사용해요. 아래에서 제목과 본문을 수정할 수 있어요.</p><input id="mergeName"><textarea id="mergeBody" rows="12"></textarea><div class="row"><button id="separate">따로 유지</button><span class="grow"></span><button class="primary" id="combine">합치기</button></div>')
 $('#mergeName').value=title;$('#mergeBody').value=rows.map(x=>x.body).join('\n\n')
 $('#separate').onclick=()=>step(i+1)
 $('#combine').onclick=()=>{const name=$('#mergeName').value.trim(),body=$('#mergeBody').value;if(!name||!body.trim())return alert('제목과 본문을 입력하세요.');applyGroup(q,rows,name,body);step(i+1)}
 }
 step(0)
}
