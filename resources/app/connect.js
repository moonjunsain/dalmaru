;(()=>{
const select=$('sources'),btn=$('connectProject')
async function refresh(){
 const keep=select.value
 const list=await desktop.call('list')
 select.replaceChildren(new Option(list.rows.length?'현재 작품 · '+list.current:'편집기 프로젝트 없음',''))
 btn.disabled=select.disabled=!list.rows.length
 for(const x of list.rows)select.add(new Option(x.platform+' · '+x.name,x.id))
 if([...select.options].some(o=>o.value===keep))select.value=keep
}
desktop.listen(s=>{if(!s.navigation)refresh();if(s.extract)$('capture').click()})
btn.onclick=async()=>{
 if(busy||queue||document.body.classList.contains('running'))return alert('진행 중인 작업을 먼저 종료하세요.')
 btn.disabled=true
 try{
 const q=await desktop.call('project',select.value)
 if(!q)throw Error('프로젝트를 다시 선택하세요.')
 if(busy||queue)return
 await load(q)
 }catch(e){message(e.message,true,'status')}finally{btn.disabled=false}
}
})()
