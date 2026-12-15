const el=id=>document.getElementById(id)
const call=(...a)=>desktop.call(...a).catch(e=>alert(e.message))
let last,signature
desktop.listen(s=>{
 const t=s.tabs.find(x=>x.active)
 if(document.activeElement!==el('address')||last!==t?.id)el('address').value=s.url
 last=t?.id
 el('zoom').textContent=s.zoom+'%'
 el('toggle').textContent=s.panel?'Bridge 접기':'Bridge 열기'
 const next=JSON.stringify(s.tabs.map(x=>[x.id,x.title,x.active]))
 if(signature===next)return
 signature=next
 el('tabs').replaceChildren(...s.tabs.map(x=>{
 const d=document.createElement('div'),b=document.createElement('button'),z=document.createElement('button')
 b.textContent=x.title;b.title=x.title;b.className=x.active?'on':'';b.onclick=()=>call('focus',x.id)
 z.textContent='×';z.onclick=()=>call('close',x.id);d.append(b,z);return d
 }))
 el('tabs').querySelector('.on')?.scrollIntoView({inline:'nearest'})
})
for(const b of document.querySelectorAll('section>button'))b.onclick=()=>call(b.id,el('address').value)
el('address').onkeydown=e=>{if(e.key==='Enter'){e.target.blur();el('go').click()}}
