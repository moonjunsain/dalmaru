app.on('web-contents-created',(_,c)=>c.on('console-message',(_,d)=>{if(d.level==='error')console.log('ERR',d.message,d.lineNumber)}))
setTimeout(async()=>{try{
let ed=x=>editor.webContents.executeJavaScript(x),pan=x=>side.webContents.executeJavaScript(x)
console.log('app',await ed('[typeof deskRead,typeof deskProjects,!!document.querySelector("#labLaunch")]'),await pan('[typeof load,typeof bridgeAPI,typeof desktop]'))
console.log('ui',await ed(`(async()=>{
const pause=()=>new Promise(r=>setTimeout(r,120))
const check=(x,t)=>{if(!x)throw Error(t)}
opt.appearance.theme='달빛';paintDesk()
const q=setup(project('trial'),'루나톡');q.docs[0].body='# heading\\nbody\\n## child\\nbody2\\n# next'
q.items=[1,2].map(n=>({...make(),title:'로어북 ('+n+')',body:'# 제목\\n소재'+n,keys:'강, 산',ban:'집'}));db.list.push(q);switchTo(q);await pause()
console.log('sizes',mounted.size)
check($('#page').cm,'mount')
check($$('.cm-foldGutter span').length,'gutter')
$('.cm-foldGutter span').dispatchEvent(new MouseEvent('click',{bubbles:true}));await pause()
check($('.cm-foldPlaceholder'),'fold')
$('#page').cm.dispatch({changes:{from:0,insert:'문단\\n'}});check(p.docs[0].body.startsWith('문단'),'sync')
$("[data-a=preferences]").click();check($("#prefs"),"settings");$$("#prefs nav button")[2].click();check($("#prefs kbd"),"shortcuts");$$("#prefs nav button")[3].click();await pause();check($("#appVersion").textContent.includes("0.5.2"),"version");$$("#prefs nav button")[0].click()
$('[data-a=globalFind]').click();check($('#sq'),'search')
$('#scope').selectedIndex=3;$('#sq').value='집';$('#sq').oninput()
check($('#found').children.length===2,'keys')
$('#found button').click();await pause();check($('.code textarea').cm,'lore')
const v=$('.code textarea').cm
v.dispatch({changes:{from:0,to:v.state.doc.length,insert:'강 {{user}}'}})
await pause()
const link=$('.cm-content .sd-link:not(.sd-variable)'),variable=$('.cm-content .sd-variable')
check(link&&variable,'keyword and variable marks')
check(getComputedStyle(link).cursor==="pointer","pointer")
check(getComputedStyle(link).textDecorationLine==='none'&&getComputedStyle(variable).textDecorationLine==='none','no underlines')
check(getComputedStyle(link).color==='rgb(139, 198, 187)'&&getComputedStyle(variable).color==='rgb(199, 168, 229)','new colors')
link.dispatchEvent(new MouseEvent('click',{bubbles:true}));check(!usage.hidden,'linked keyword still opens usage');hideUsage()
const el=$('.code textarea');el.cm.focus();db.prompts=[{name:'test',body:'clip'}];promptShelf(el);$('#clips button').click();check(cur().body.includes('clip'),'prompt')
await checkpoint('before');const orig=clone(p);cur().body='new';p.docs[0].body='changed'
await restoreVersion(orig,new Set([cur().id]));check(cur().body.includes('clip')&&p.docs[0].body==='changed','partial')
await restoreVersion(orig);check(p.docs[0].body!=='changed','full')
await versions();check($('#versionList').children.length>=3,'versions');dlg.close()
const t=clone(p);reviewMerge(t,()=>{});$('#combine').click();check(t.items.length===1&&p.items.length===2,'merge')
const d={g:7,body:'function WayfarerStatus(){}',name:'예제'};assetDefaults({docs:[d]});check(d.asset==='wayfarerstatus','id')
openItem(p.items[0].id);await pause();activeBody().cm.focus();imageStudio('states');$('#ixAll').click();$('#ixSave').click();dlg.close();await pause()
imageStudio();$('#ixType').value='states';$('#ixType').onchange({target:$('#ixType')});$('#ixInsert').click();await pause()
check(cur().body.includes('fs=첫등장'),'lore insertion')
const source=p
p.docs.push({...doc('예제',7,'function WayfarerStatus(){}'),asset:''})
p.docs[1].body='# 산타\\n배경 설정'
convertDialog();check($('#platform').options.length===1,'destinations')
$('#preview').click();$('#settingNext').click();check($('#combine'),'merge ui')
$('#mergeBody').value='리뷰 완료';$('#combine').click();$('#acceptWho')?.click()
await pause();check(p!==source&&p.platform==='에덴'&&family(source)===family(p)&&p.items[0].body==='리뷰 완료'&&p.items.length===1,'transfer')
check(p.imageStudio.states.length===20,'transfer codes');check(p.docs.find(isJSX).asset==='wayfarerstatus','slug')
deskAction('read',p.docs.find(isJSX).id);await pause();check(!$('#page').cm,'jsx excluded')
deskAction('read',p.docs.find(x=>x.name==='HTML').id);await pause();check(!$('#page').cm,'html excluded')
deskAction('read',p.docs[0].id);await pause()
const cm=$('#page').cm;cm.focus();cm.contentDOM.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',ctrlKey:true,bubbles:true}));check($('#clips'),'hotkey');dlg.close()
config(true);check(!$('#platform').textContent.includes('공통'),'no shared');dlg.close()
await versions('editions');check($('#siblings .outline'),'editions');$('#siblings .outline').click();check($('#compareRows'),'compare');dlg.close()
const tags=[{title:'항목1',keys:'a,b',ban:'b'},{title:'항목2',keys:'b,a',ban:'b'},{title:'항목3',keys:'a,b',ban:'c'}]
check(mergeGroups(tags)[0].rows.length===2,'keywords')
cm.dispatch({changes:{from:0,to:cm.state.doc.length,insert:'test test'}})
cm.focus();cm.contentDOM.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF',ctrlKey:true,bubbles:true}));await pause()
const [a,b]=$$('.localFind input')
a.value='test';a.oninput();await pause()
check($$('.cm-searchMatch').length===2,'local highlights')
window.confirm=()=>true
$('.localFind button').click();b.value='done';b.oninput()
$$('.localFind button')[5].click();await pause()
check(p.docs[0].body==='done done','local replace')
globalSearch();const y=$('#sq').getBoundingClientRect().top
$('#sq').value='done';$('#sq').oninput();await pause()
check($('#found mark')&&$('#sq').getBoundingClientRect().top===y,'fixed highlight')
p.items[0].body='done'
$('#scope').selectedIndex=1;$('#swap').open=true;$('#repl').value='$$';await pause()
$('#bulk').click();await pause()
check(p.docs[0].body==='$$ $$'&&p.items[0].body==='done','bulk scope')
dlg.close()
//INSERT
const A=setup(project('편지 원본'),'에덴')
A.docs[0].body='낡은 편지'
A.docs.push({...doc('소원 편지',7,'function WishLetter(){}'),asset:'wishletterchristmas'})
A.items=[make('편지','<WishLetter name="홍길동" />','소원','',false,1)]
A.docs[3].assist='첫 장면 <WishLetter name="홍길동" />'
db.list.push(A);switchTo(A);await pause()
convertDialog()
$('#classify input').click();$('#freeTags').value='성탄, 겨울'
$('#preview').click();$('#settingNext').click();$('#commit').click();await pause()
const B=p,ct='<lunatalk_asset id="wishletterchristmas" name="홍길동" />'
check(B!==A&&B.items[0].body===ct&&B.docs[3].assist.endsWith(ct),'real transfer calls '+B.items[0].body)
check(B.docs[6].customTags==='성탄, 겨울'&&B.docs[6].lunaTags&&B.docs[6].visibility==='비공개','classify')
check(translateCalls(ct,A,callMap(B,A))===A.items[0].body,'reverse')
const pair='<WishLetter text="a > b" count={x > 1 ? 2 : 0}>abc</WishLetter>'
check(translateCalls(translateCalls(pair,B,callMap(A,B)),A,callMap(B,A))===pair,'pair')
await versions('editions');$('#siblings .toggleSync').click();await pause()
check(autoLinked(A,B),'pair on');dlg.close()
B.items[0].body=ct+'!!';save();check(A.items[0].body.endsWith('/>!!')&&A.items[0].body.startsWith('<WishLetter'),'sync to Eden')
switchTo(A);A.items[0].body='<WishLetter name="홍길동" />'+'가'.repeat(1001);save();await pause()
check(B.items[0].body.startsWith(ct)&&$('.editionWarning')?.textContent.includes('초과'),'sync to Luna + warning')
B.docs[3].body='서로 다른 내용';A.docs[3].body='A';save();check(B.docs[3].body==='서로 다른 내용','no overwrite')
await versions('editions');$('#siblings .toggleSync').click();await pause();check(!autoLinked(A,B),'off');dlg.close()
A.items[0].body='해제';save();check(B.items[0].body.startsWith(ct),'disconnected')
A.docs[3].body=['A','중간','C'].join(String.fromCharCode(10));B.docs[3].body=['B','중간','D'].join(String.fromCharCode(10))
compareEdition(B);check($$('.diffPart input').length>=2,'diff chunks')
$('.diffPart input').click();$('#copyChanges').click();await pause()
check(A.docs[3].body===['B','중간','C'].join(String.fromCharCode(10)),'partial accept '+A.docs[3].body)
const W=clone(B);W.variant='위키 모드'
const nl=String.fromCharCode(10)
wikiDoc(W).body=['설정','','# [인물] 등장인물','','## 산타','소개'].join(nl)
A.docs[0].body='설정';A.docs.push(actor('산타','소개'));rememberPair(A,W)
A.docs[0].body='새 설정';cast(A)[0].body='새 소개';rememberPair(A,W,true)
check(wikiDoc(W).body===['새 설정','','# [인물] 등장인물','','## 산타','새 소개'].join(nl),'wiki '+wikiDoc(W).body)
rememberPair(W,A);wikiDoc(W).body=wikiDoc(W).body.replace('새 소개','반대로');rememberPair(W,A,true)
check(cast(A)[0].body==='반대로','wiki reverse')
await autoRecord(A);await versions();check($('#versionList').innerText.includes('자동 저장'),'automatic history')
$('#captureVersion').click();await pause();check($('#versionList').innerText.includes('현재 버전'),'manual history');dlg.close()
//EXTRA
const map040=callMap(B,A)
const miss=new Set(),unknown='<lunatalk_asset id="missing" />'
check(translateCalls(unknown,A,map040,miss)===unknown&&miss.has('missing'),'unknown asset')
check(translateCalls(ct,A,map040.concat(map040))===ct,'ambiguous asset')
check(translateCalls('<WishLetter id="special" />',B,map040)==='<WishLetter id="special" />','preserve id prop')
const P=clone(B);P.docs[0].body='배경';ruleDoc(P).body='규칙'
const E=clone(A);E.docs[0].body=['배경','','규칙'].join(nl)
rememberPair(E,P);E.docs[0].body=['배경 수정','','규칙'].join(nl);rememberPair(E,P,true)
check(P.docs[0].body==='배경 수정'&&ruleDoc(P).body==='규칙','rules protected')
E.docs[0].body='양쪽을 모두 바꿈';rememberPair(E,P,true)
check(P.docs[0].body==='배경 수정'&&ruleDoc(P).body==='규칙','ambiguous boundaries')
switchTo(B);convertDialog();$('#classify input').click();$('#freeTags').value='새 태그'
$('#preview').click();$('#settingNext').click();$('#acceptWho')?.click();await pause()
check(p.platform==='에덴'&&p.docs[6].tags==='새 태그'&&p.docs[6].genres&&p.docs[6].customTags===''&&p.items[0].body.startsWith('<WishLetter '),'reverse transfer')
p.docs[0].body='바뀐 원고';save();await versions()
$('#vfilter').selectedIndex=2;$('#vfilter').onchange()
check($('#versionList button'),'auto list');$('#versionList button').click()
check($('#restoreAll')&&$('#restoreSome'),'restore controls');dlg.close()
for(let z=0;z<22;z++){p.docs[0].body='자동 '+z;await autoRecord(p)}
check((await versionOp('list',p.id)).filter(v=>v.auto).length===20,'auto retention')
//IMAGECHECK
{
const ixp=setup(project('외부'),'에덴');db.list.push(ixp);switchTo(ixp);await pause()
$('[data-a="imageStudio:chars"]').click();check($('#ixAdd'),'folder');dlg.close();await pause()
deskSettings();$$('#prefs nav button')[1].click()
for(const opt of $('#themeName').options){$('#themeName').value=opt.value;$('#themeName').onchange();check($$('#colorList input').length===13,'colors')}
dlg.close();await pause()
document.dispatchEvent(new KeyboardEvent('keydown',{ctrlKey:true,code:'KeyQ',bubbles:true}))
check($('#ixResult'),'shortcut')
const navix=k=>$('#ix [data-ix='+k+']').click(),setix=(k,v)=>{$('#'+k).value=v;$('#'+k).oninput()}
navix('config');setix('base','https://example.com');setix('folder','FS');$('#linked').click()
const tokens=$$('.ixToken')
check($$("#ruleVars .ixTokenGroup").length===6&&tokens.some(b=>b.textContent==="{상황코드 설명}")&&$("#pattern").value.includes("{작품폴더}"),"group labels")
check(tokens.length===31&&tokens.every(b=>b.onpointerenter),'bound')
const btnHint=tokens.find(b=>b.textContent==='{이벤트영역}'),hint=$('#ixHint')
btnHint.scrollIntoView({block:'center'});await pause()
btnHint.onpointerenter();await pause();check(!hint.matches(':popover-open'),'early')
await new Promise(resolve=>setTimeout(resolve,1500))
check(hint.matches(':popover-open')&&hint.textContent.includes('11.png')&&hint.getBoundingClientRect().bottom<=innerHeight,'hint content')
btnHint.onpointerleave();check(!hint.matches(':popover-open'),'dismiss')
const beforeRule=$('#rule').value;btnHint.click();check($('#rule').value.length>beforeRule.length,'token insert');setix('rule',beforeRule)
for(const [k,t] of [['chars','AB=산타'],['states','el:무표정,ag=분노'],['events','11=고대 유적']]){navix(k);$('#ixText').value=t;$('#ixImport').click()}
navix('states');$('#ixPick input').click();$('#ixSelectedPreset').click();$('.presetName input').value=id();$('.presetName button').click();check(db.imageShelf.states.at(-1).rows.length===1,'preset subset')
navix('share');$('#ixRun').click();check(new URL($('#ixInfo textarea').value).searchParams.get('s')==='el~ag','share')
const NativeImage=window.Image
window.Image=function(){const i=document.createElement('img');Object.defineProperty(i,'src',{set(v){queueMicrotask(()=>v.includes('el.png')?i.onload():i.onerror())}});return i}
navix('gallery');$('#ixRun').click();await pause();check($$('#ixGallery .failed').length===1,'gallery');window.Image=NativeImage
navix('write');check($('#ixResult').value.includes('https://example.com/FS/AB/el.png'),'example')
check(!$('#ixInsert').disabled,'insert enabled')
$('#ixInsert').click();await pause()
check(p.docs[0].body.includes('무표정'),'insert')
check(!deskRead().imageStudio,'bridge')
imageStudio('states');$('#ixText').value='hi=인사';$('#ixImport').click();$('#ixSave').click();dlg.close();await pause()
check(p.docs[0].body.includes('hi=인사'),'update')
importData(JSON.parse(packData(p)));check(p.imageStudio.states.length===3,'import');await pause()
deskAction('read',p.docs[3].id);await pause();imageStudio();$('#ixType').value='one';$('#ixType').dispatchEvent(new Event('change'));$('#ixInsert').click();await pause()
check(p.docs[3].body==='![](https://example.com/FS/AB/el.png)','scene markdown')
imageStudio('analyze');$('#ixSrc').value=['[캐릭터코드]','BB=달','[상황코드]','(여성전용):sm=미소','https://example.com/FS/캐릭터-의상-상황.webp'].join(String.fromCharCode(10));$('#ixParse').click();$('#ixReview button').click();check($('#pattern').value.includes('{의상코드}'),'parse review');$('#ixSave').click();dlg.close();await pause()
check(p.imageStudio.states.at(-1).group==='여성','group')
opt.appearance.theme='달빛';paintDesk();save()
}
return [p.name,mounted.size,$('#head').scrollWidth,innerWidth,$('#page').cm.dom.offsetHeight]
})()`))
}catch(e){console.log('FAIL',e)}finally{app.exit()}},2200)
