import {EditorView,Decoration,ViewPlugin,keymap,placeholder} from '@codemirror/view'
import {foldGutter,foldService,codeFolding,foldedRanges} from '@codemirror/language'
import {defaultKeymap} from '@codemirror/commands'
const level=l=>l.text.match(/^ {0,3}(#{1,6})(?=\s|$)/)?.[1].length||0
const cache=new WeakMap()
function outline(d){
 if(cache.has(d))return cache.get(d)
 const stack=[],map=new Map()
 for(let i=1;i<=d.lines;i++){
  const line=d.line(i),n=level(line)
  if(!n)continue
  while(stack.length&&stack.at(-1).n>=n)map.set(stack.pop().from,line.from-1)
  stack.push({n,from:line.from})
 }
 for(const h of stack)map.set(h.from,d.length)
 cache.set(d,map);return map
}
const folding=foldService.of(({doc},from,end)=>{
 const to=outline(doc).get(from)
 return to>end?{from:end,to}:null
})
window.mountOutline=(el,terms)=>{
 let syncing=false
 function decorate(v){
  const a=[]
  for(const {from,to} of v.visibleRanges){
   const d=v.state.doc
   for(let i=d.lineAt(from).number;i<=d.lineAt(to).number;i++){
    const l=d.line(i),n=level(l)
    if(n)a.push(Decoration.line({class:'sd-h'+n}).range(l.from))
    if(terms&&!n)for(const m of l.text.matchAll(terms))a.push(Decoration.mark({class:m[0].startsWith('{{')?'sd-link sd-variable':'sd-link'}).range(l.from+m.index,l.from+m.index+m[0].length))
   }
  }
  return Decoration.set(a,true)
 }
 const paint=ViewPlugin.fromClass(class{constructor(v){this.decorations=decorate(v)}update(u){if(u.docChanged||u.viewportChanged)this.decorations=decorate(u.view)}},{decorations:x=>x.decorations})
 const v=new EditorView({doc:el.value,extensions:[search({top:true,literal:true,createPanel:findPanel}),EditorView.lineWrapping,paint,folding,codeFolding(),foldGutter(),placeholder(el.placeholder),keymap.of(defaultKeymap.filter(k=>k.key!=='Mod-Enter')),EditorView.contentAttributes.of({spellcheck:'false'}),EditorView.updateListener.of(u=>{
 if(syncing)return
 const {from,to}=u.state.selection.main
 if(u.docChanged)el.value=u.state.doc.toString()
 if(u.selectionSet||u.docChanged)el.setSelectionRange(from,to)
 if(u.docChanged)el.dispatchEvent(new Event('input',{bubbles:true}))
 })]})
 el.after(v.dom);el.hidden=true;el.cm=v
 if(terms)el.previousElementSibling.hidden=true
 el.sync=()=>{
 const a=el.selectionStart,b=el.selectionEnd,old=v.state.doc.toString()
 if(old===el.value&&a===v.state.selection.main.from&&b===v.state.selection.main.to)return
 syncing=true
 try{v.dispatch({changes:old===el.value?undefined:{from:0,to:old.length,insert:el.value},selection:{anchor:a,head:b},scrollIntoView:true})}finally{syncing=false}
 }
 el.addEventListener('input',el.sync)
 el.focus=()=>{el.sync();v.focus()}
 v.dom.addEventListener('click',e=>{if(e.ctrlKey&&terms)el.onclick?.(e)})
 return v
}

import {search,openSearchPanel,closeSearchPanel,setSearchQuery,SearchQuery,getSearchQuery,findNext,findPrevious,replaceNext,replaceAll} from '@codemirror/search'
function findPanel(v){
 const dom=document.createElement('div')
 dom.className='localFind'
 dom.innerHTML='<div><button title="바꾸기 펼치기">›</button><input main-field="true" placeholder="현재 문서 찾기"><small></small><button title="이전">↑</button><button title="다음">↓</button><button title="닫기">×</button></div><div hidden><input placeholder="바꿀 내용"><button>바꾸기</button><button>모두</button><button>범위…</button></div>'
 const [toggle,up,down,close,one,all,more]=dom.querySelectorAll('button'),[q,r]=dom.querySelectorAll('input')
 const init=getSearchQuery(v.state)
 q.value=init.search;r.value=init.replace
 const count=()=>{const ranges=getSearchQuery(v.state).search?getSearchQuery(v.state).getCursor(v.state.doc):[]
 let n=0;for(const x of ranges){if(++n>9999)break}
 dom.querySelector('small').textContent=n>9999?'9999+':n+'건'}
 function apply(){v.dispatch({effects:setSearchQuery.of(new SearchQuery({search:q.value,replace:r.value,literal:true}))});count()}
 q.oninput=r.oninput=apply
 toggle.onclick=()=>{const d=dom.lastChild;d.hidden=!d.hidden;toggle.textContent=d.hidden?'›':'⌄'}
 const run=fn=>{fn(v);count()}
 up.onclick=()=>run(findPrevious);down.onclick=()=>run(findNext);close.onclick=()=>closeSearchPanel(v)
 one.onclick=()=>{const doc=v.state.doc;run(replaceNext);if(doc===v.state.doc&&!v.state.selection.main.empty)run(replaceNext)}
 all.onclick=()=>{if(q.value&&confirm('현재 본문의 일치 항목을 모두 바꿀까요?'))run(replaceAll)}
 more.onclick=()=>window.globalSearch(true,true,q.value,r.value)
 dom.onkeydown=e=>{if(e.isComposing)return;if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();e.stopPropagation();if(e.key==='Escape')close.click();else if(e.target===r)one.click();else (e.shiftKey?up:down).click()}}
 return {dom,top:true,mount:count,update:u=>{if(u.docChanged)count()}}
}
window.showFind=v=>openSearchPanel(v)
