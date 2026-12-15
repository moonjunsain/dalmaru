const appendPanel=$('appendPick')
$('appendLore').onclick=()=>{
 if(busy||queue)return
 appendPanel.hidden=!appendPanel.hidden
 if(appendPanel.hidden)return
 appendPanel.replaceChildren()
 const rows=project.items.map((item,index)=>({item,index})).filter(({item})=>item.body.trim())
 const selectAll=node('label','',appendPanel),all=node('input','',selectAll)
 all.type='checkbox'
 all.checked=true
 selectAll.append(' 모든 항목 선택')
 const list=node('div','',appendPanel)
 list.className='appendList'
 const checks=rows.map(({item,index})=>{
  const label=node('label','',list),check=node('input','',label)
  check.type='checkbox'
  check.checked=true
  label.append(' '+(item.folder?item.folder+' › ':'')+(item.title||'제목 없음'))
  return {check,item,index}
 })
 const start=node('button','',appendPanel)
 start.className='primary'
 start.textContent='선택한 항목 추가'
 const sync=()=>{
  const count=checks.filter(({check})=>check.checked).length
  all.checked=count===checks.length
  all.indeterminate=count>0&&count<checks.length
  start.disabled=!count
  start.textContent='선택한 항목 '+count+'개 추가'
 }
 list.onchange=sync
 all.onchange=()=>{checks.forEach(({check})=>{check.checked=all.checked});sync()}
 sync()
 start.onclick=guard(async()=>appendLore92(checks.filter(({check})=>check.checked)))
}

async function appendLore92(selection){
 await scan(true)
 const m=luna()?10:22
 if(detect()!==m||!screen.add||screen.dialog||screen.lang||m===10&&!screen.fresh)
  throw Error(luna()?'추가할 기존 로어북의 편집 화면을 열어주세요.':'추가할 작품의 로어북 탭을 열어주세요.')
 const titles=selection.map(({item})=>String(item.title||'').trim().normalize('NFC'))
 if(titles.some(title=>!title||/[\r\n]/.test(title))||new Set(titles).size!==titles.length)
  throw Error('제목이 비어 있거나 중복된 항목을 선택에서 빼주세요.')
 let existing,nextOrder=0
 if(luna()){
  existing=[]
  nextOrder=await execute9(()=>{
   const orders=[...document.body.innerText.matchAll(/순서\s*:\s*(\d+)/g)].map(match=>Number(match[1]))
   const count=Number(document.body.innerText.match(/로어북 항목\s*\((\d+)개\)/)?.[1]||0)
   return Math.max(0,count,...orders)+1
  })
  for(const [index,title] of titles.entries())if(await execute9(find9,title,10,screen.url,'','검사'))existing.push(index)
 }else{
  const inventory=await run('inventory',{titles})
  existing=inventory.seen
  await refreshScreen()
 }
 const tasks=selection.flatMap(({item,index},i)=>{
  if(existing.includes(i))return []
  const row={m,a:m===10?{...item,order:nextOrder++}:item,i:index,label:'로어북 추가 · '+titles[i],part:'book'}
  row.fn=async()=>{
   await fillStep(row,(kind,value,extra={})=>run('action',{kind,value,...extra}))
   await refreshScreen()
  }
  return [row]
 })
 if(!tasks.length){
  showFlow('선택한 항목과 같은 제목이 모두 대상 로어북에 있어요.')
  return
 }
 const book=luna()?(await run('read',{entries:[{i:0}]}))[0]:'현재 작품'
 if(!confirm(book+'에 '+tasks.length+'개 항목을 추가할까요?'+(existing.length?' 같은 제목 '+existing.length+'개는 건너뜁니다.':'')))return
 lock={id:tid,url:screen.url,platform:screen.platform}
 queue={edit:false,scope:'book',append:true,auto:false,tasks,at:0,skipped:[...new Set(existing)].map(i=>titles[i]+' (같은 제목)'),lock,pub:{}}
 appendPanel.hidden=true
 await drive()
}
