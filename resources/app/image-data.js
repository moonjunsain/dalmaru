// Pure project data and formatting. No requests are made here.
const Images=(()=>{
 const labels=new Map(Object.entries({이벤트:'이벤트코드',예시:'출력예시',이름:'캐릭터이름',캐릭터:'캐릭터코드',설명:'상황코드 설명',상황:'상황코드',의상:'의상코드',작품:'작품폴더'}))
 const aliases=new Map([...labels].map(([old,now])=>[now,old]))
 const rename=s=>s.replace(/\{([^{}\n]+)\}/g,(m,k)=>labels.has(k)?'{'+labels.get(k)+'}':m)
 const names={config:'이미지 출력 설정',chars:'캐릭터',states:'상황코드',looks:'의상코드',events:'이벤트코드'}
 const moon=`[이미지 출력 규칙]
- 모든 응답 시 서술하는 상황에 맞는 이미지를 3~4개 출력.
- 현재 대화하거나 행동하는 캐릭터의 감정과 행동을 우선.
- 첫 등장 인물은 fs부터 출력.
- 존재하지 않는 캐릭터코드와 상황코드 창작 금지.

[출력 형식]
{출력형식}
- 해당 캐릭터의 대사나 행동 위 문단에 출력.

[캐릭터코드]
{캐릭터목록}

[상황코드]
{상황목록}

{의상영역}[출력 예시]
- 상황: {이름}({캐릭터}), {설명}({상황})
- 결과: {예시}

{이벤트영역}`
 const basic='{도메인}/{작품}/{캐릭터}/{상황}.{확장자}'
 const defaults=()=>({base:'',folder:'',ext:'png',pattern:basic,event:'{도메인}/{작품}/{이벤트}.{확장자}',rule:moon,sep:'=',rows:'comma',linked:false,chars:[],states:[],looks:[],events:[],links:[]})
 const groups=s=>s.split(/[,，|/]/).map(x=>x.trim()).filter(Boolean)
 const scopes=(s,c)=>!s.group||groups(s.group).some(x=>groups(c.group||'').includes(x))
 function parse(src,kind='states',group=''){
 const out=[]
 for(let line of src.split(/\r?\n/)){
 line=line.trim().replace(/^[-*•]\s+/,'')
 const g=line.match(/^[\[(（]([^\])）]+)[\])）]\s*[:：]?\s*/)
 let scope=group
 if(g&&kind==='states'&&/전용|공통|여성|남성/.test(g[1])){scope=g[1].replace(/전용|공통/g,'').trim();line=line.slice(g[0].length)}
 for(let entry of line.split(/[,，;；|]/)){
 entry=entry.trim().replace(/^[-*•]\s+/,'')
 if(!entry)continue
 const range=entry.match(/^(\d+)\.\.(\d+)$/)
 if(range&&Number.isSafeInteger(+range[2])&&+range[2]>=+range[1]&&+range[2]-range[1]<=999){
 for(let n=+range[1];n<=+range[2];n++)out.push({code:String(n).padStart(/^0/.test(range[1])?range[1].length:1,'0'),name:'',group:scope})
 continue
 }
 let m=entry.match(/^([^\s:=：＝→]+)\s*(?:=>|[:=：＝→]|\s+-\s+|\t)\s*(.+)$/)||entry.match(/^(.+?)\s*[（(]([\w.-]+)[）)]$/)||entry.match(/^([\w.-]+)\s+(.+)$/)
 let code=m?.[1]||entry,name=m?.[2]||''
 if(/[가-힣]/.test(code)&&/^[\w.-]+$/.test(name))[code,name]=[name,code]
 if(!/^[^\s,;|{}<>/\\?#=：:]+$/u.test(code))continue
 out.push({code,name:name.trim(),group:scope})
 }
 }
 return out
 }
 const presets=[{name:'기본 표정',rows:parse('fs=첫등장,bp=능력사용/전투,el=무표정,ag=분노,an=짜증,in=흥미,cr=호기심,wo=걱정,sd=슬픔,sm=미소,la=소리내웃는,su=놀람,pn=당황,et=음식섭취,sk=삐진,ti=지침,ha=한심,sr=무서움,bo=지루함,sl=잠자기')},{name:'숫자 표정',rows:parse('1=무표정,2=화남,3=미소,4=슬픔,5=놀람')}]
 function merge(a,b){
 let n=0
 for(const x of b)if(x.code&&!a.some(y=>x.code===y.code&&(y.group||'')===(x.group||''))){a.push(structuredClone(x));n++}
 return n
 }
 function states(d,c){
 const a=parse(c?.special||'')
 if(c)for(const x of d.states.filter(x=>scopes(x,c)).sort((x,y)=>Number(!!y.group)-Number(!!x.group)))if(!a.some(y=>x.code===y.code))a.push(x)
 return a.filter(x=>x.code)
 }
 const fmt=(s,vars)=>s.replace(/\{([^{}\n]+)\}/g,(m,k)=>Object.hasOwn(vars,aliases.get(k)||k)?vars[aliases.get(k)||k]:m)
 function url(d,c,s,l,e,raw=false){
 const token=v=>raw?v:encodeURIComponent(v||'')
 return fmt(e?d.event:d.pattern,{도메인:d.base.trim().replace(/\/+$/,''),작품:d.folder.trim().replace(/^\/+|\/+$/g,''),캐릭터:token(c),상황:token(s),의상:token(l),이벤트:token(e),확장자:d.ext}).replace(/([^:])\/{2,}/g,'$1/')
 }
 function valid(u){try{const v=new URL(u);return /^https?:$/.test(v.protocol)&&!v.username&&!v.password&&!/[{}]/.test(u)}catch{return false}}
 const md=u=>'![]('+u+')'
 function output(d,o){
 const c=d.chars.find(x=>x.code===o.c),s=states(d,c).find(x=>x.code===o.s),event=d.events.find(x=>x.code===o.e)
 const list=(arr)=>arr.filter(x=>x.code).map(x=>x.code+(x.name?d.sep+x.name:'')).join(d.rows==='lines'?'\n':', ')
 const categories=new Map()
 for(const x of d.states){const g=x.group||'';if(!categories.has(g))categories.set(g,[]);categories.get(g).push(x)}
 const lines=[...categories].map(([g,a])=>(g?'('+g+' 전용) ':'')+list(a))
 for(const x of d.chars)if(x.special?.trim())lines.push('('+(x.name||x.code)+' 전용) '+list(parse(x.special)))
 const all=lines.join('\n')
 const example=md(url(d,o.c,o.s,o.l)),ev=md(url(d,o.c,o.s,o.l,o.e||d.events[0]?.code))
 if(o.type==='states')return all
 if(o.type==='one')return o.e?event?ev:'':c&&s?example:''
 const form=md(url(d,'캐릭터코드','상황코드','의상코드','',true))
 const rule=rename(d.rule)===rename(moon)&&!d.states.some(x=>x.code==='fs')?moon.replace('- 첫 등장 인물은 fs부터 출력.\n',''):d.rule
 return fmt(rule,{출력형식:form,예시:example,이름:c?.name||'',설명:s?.name||'',캐릭터:o.c,상황:o.s,의상:o.l,도메인:d.base,작품:d.folder,확장자:d.ext,캐릭터목록:list(d.chars),상황목록:all,의상목록:list(d.looks),이벤트목록:list(d.events),이벤트:o.e||d.events[0]?.code||'',이벤트예시:d.events.length?ev:'',의상영역:d.looks.length?'[의상코드]\n'+list(d.looks)+'\n\n':'',이벤트영역:d.events.length?'[이벤트 이미지 출력]\n해당 이벤트 첫 진입 시 1회만 출력.\n[이벤트코드]\n'+list(d.events)+'\n[이벤트 출력 예시]\n'+ev:''}).trim()
 }
 function analyze(src){
 const d=defaults();d.rule='';d.pattern='';d.event='';d.ext=''
 let k='',rules=[],group='',matched=0
 for(const raw of src.split(/\r?\n/)){
 const line=raw.trim().replace(/^[-*•#]+\s*/,'')
 if(!line||/^(상황|결과|예시)\s*[:：]/.test(line)&&/캐릭터코드|장면|https?:|진입/.test(line))continue
 const h=line.match(/^(?:\[([^\]]+)\]|([^:=：]{1,24}?)(?:\s*[:：]|$))\s*(.*)$/)
 let t=line
 if(h&&(h[1]||h[2].length<15&&/(?:코드|목록|규칙|형식|예시|전용|캐릭터|의상|상황|이벤트|표정|감정|character|emotion|outfit|event)s?$/i.test(h[2]))&&/캐릭터|등장인물|상황|감정|표정|의상|복장|이벤트|출력|규칙|예시|character|emotion|outfit|event/i.test(h[1]||h[2])){
 const a=h[1]||h[2]
 k=/예시|예제|형식/.test(a)?'example':/이벤트.*출력/.test(a)?'eventRule':/규칙|이미지 출력/.test(a)?'rule':/이벤트|event/i.test(a)?'events':/의상|복장|outfit/i.test(a)?'looks':/캐릭터|등장인물|character/i.test(a)?'chars':'states'
 group=a.includes('전용')?a.split('전용')[0].trim():''
 t=h[3];if(!t)continue
 }
 if(/https?:\/\//i.test(t))continue
 if(k==='rule'){rules.push(raw);continue}
 if(k==='example'||k==='eventRule')continue
 if(!k&&!/[:=：]/.test(t))continue
 const key=k||'states',rows=parse(t,key,group)
 matched+=merge(d[key],rows)
 }
 d.sep=src.match(/[\w-]\s*([:=：])\s*[가-힣]/)?.[1]||'='
 d.rows=/[,，]\s*\w+\s*[:=：]/.test(src)?'comma':'lines'
 const urls=src.match(/https?:\/\/[^\s)]+?\.(?:png|jpe?g|webp|gif|avif)/gi)||[]
 for(const u of urls){
 const hit=u.match(/^(https?:\/\/[^/]+)\/(.+)\.(\w+)$/i)
 if(!hit)continue
 d.base||=hit[1];if(d.base!==hit[1])continue
 const path=hit[2].split('/')
 if(path.length>1&& !d.folder&&!/캐릭터|char|[<{]/i.test(path[0])&&(path.length>2||!d.chars.some(c=>c.code===path[0])))d.folder=path[0]
 const prefix=d.folder&&path[0]===d.folder&&path.length>1?'{도메인}/{작품}/':'{도메인}/'
 if(prefix.includes('작품'))path.shift()
 let body=path.join('/').replace(/[\[{<]?(캐릭터|의상|상황|이벤트|감정|표정|복장|char(?:acter)?|state|emotion|outfit|event)(?:코드|_?code)?[\]}>]?/gi,(_,x)=>'{'+(/char|캐릭터/i.test(x)?'캐릭터':/outfit|복장|의상/i.test(x)?'의상':/이벤트|event/i.test(x)?'이벤트':'상황')+'}')
 if(!body.includes('{')){
 const pieces=body.split(/([/_-])/)
 if(pieces.length===1){if(!d.events.some(x=>x.code===body))continue;body='{이벤트}'}
 else{if(!d.chars.some(x=>x.code===pieces[0]))d.chars.push({code:pieces[0],name:'',group:''})
 const sc=pieces.at(-1)
 if(sc&&!d.states.some(x=>x.code===sc))d.states.push({code:sc,name:'',group:''})
 if(pieces.length===5&&!d.looks.some(x=>x.code===pieces[2]))d.looks.push({code:pieces[2],name:'',group:''})
 pieces[0]='{캐릭터}';pieces[pieces.length-1]='{상황}';if(pieces.length===5)pieces[2]='{의상}';body=pieces.join('')}
 }
 const f=body.includes('{이벤트}')?'event':'pattern'
 if(f==='pattern'&&d.pattern)continue
 d.ext=hit[3].toLowerCase();d[f]=prefix+body+'.{확장자}'
 }
 if(rules.length)d.rule='[이미지 출력 규칙]\n'+rules.join('\n')+'\n\n'+moon.slice(moon.indexOf('[출력 형식]'))
 return d
 }
 function read(data){
 const out=defaults()
 for(const k of Object.keys(out)){
 if(!Object.hasOwn(data,k))continue
 const v=data[k]
 if(typeof v!==typeof out[k]||Array.isArray(out[k])&&(!Array.isArray(v)||v.some(x=>!x||(k==='links'?typeof x.doc!=='string'||typeof x.text!=='string'||!['one','states','rule'].includes(x.options?.type):typeof x.code!=='string'||typeof x.name!=='string'||typeof (x.group??'')!=='string'||typeof (x.special??'')!=='string'))))throw Error('외부이미지 데이터 오류')
 out[k]=v
 }
 return out
 }
 return {rename,read,names,moon,basic,defaults,parse,presets,states,merge,url,valid,output,analyze}
})()
