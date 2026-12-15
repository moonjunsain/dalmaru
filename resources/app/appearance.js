const palettes={
 '달빛':'11121a 191a25 e3e4ee a3a7bd b2a3ff 8bc6bb c7a8e5 c4b5ec 93c5d6 9acbb6 dabb94 d5a8bc aeb5dc',
 '라이트':'fafbfe f0f2f8 292c40 62677d 5942ac 137469 81469c 6944af 24698a 307959 985923 993962 4b5294',
 '숲':'101c1a 182925 dcebe4 9fb8b1 94d9b9 efbd86 a0c9ee a9dbad 8ccdc0 dec490 e7aaaa a6bde6 b9b2cf',
 '심야':'0e1728 162339 dee7fa 9fb1cf 98baff 80d4ce e1aff6 b4bafa 90d4ed 96d6c5 e2bf95 e6abcd a3baed',
 '종이':'faf4e8 f1e8d8 41362f 776652 8d4a28 226c61 915372 864a34 36607d 516c37 865326 973959 67457c'
}
const colors=['bg','panel','ink','mut','vio','key','variable','h1','h2','h3','h4','h5','h6']
function paintDesk(){
 const a=opt.appearance??={theme:'달빛',font:'Malgun Gothic',spacing:1.9,custom:{}}
 const s=document.body.style
 palettes[a.theme].split(' ').forEach((v,i)=>s.setProperty('--'+colors[i],a.custom[a.theme]?.[colors[i]]||'#'+v))
 s.setProperty('--font',JSON.stringify(a.font||'Malgun Gothic')+',sans-serif')
 s.setProperty('--spacing',a.spacing)
 s.colorScheme=['라이트','종이'].includes(a.theme)?'light':'dark'
 document.body.classList.toggle('day',s.colorScheme==='light')
 for(const view of mounted.values())(view.view||view).requestMeasure?.()
}
function appearancePanel(page){
 const a=opt.appearance,box=document.createElement('section')
 page.children[0].after(box)
 box.innerHTML='<h3>글꼴과 테마</h3><div class="ixCols"><label>테마<select id="themeName">'+Object.keys(palettes).map(x=>'<option>'+x+'</option>').join('')+'</select></label><label>설치한 글꼴<input id="deskFont" list="fontList"></label><datalist id="fontList">'+['Malgun Gothic','Batang','Gulim','D2Coding','Pretendard','Noto Sans KR','NanumGothic','맑은 고딕','바탕'].map(x=>'<option>'+x+'</option>').join('')+'</datalist><label>줄 간격<select id="deskSpacing">'+[1.4,1.6,1.8,1.9,2,2.2].map(x=>'<option>'+x+'</option>').join('')+'</select></label></div><details><summary>테마 색상 조정</summary><div id="colorList"></div><button id="resetColors">이 테마 색상 초기화</button></details>'
 const fields=()=>{const list=$('#colorList');list.replaceChildren()
 colors.forEach((k,i)=>{
 const label=document.createElement('label'),el=document.createElement('input')
 label.textContent=['배경','패널','본문','보조 글자','강조','키워드','{{user}}','제목 1','제목 2','제목 3','제목 4','제목 5','제목 6'][i]
 el.type='color';el.value=document.body.style.getPropertyValue('--'+k)
 el.oninput=()=>{(a.custom[a.theme]??={})[k]=el.value;paintDesk()};el.onchange=()=>save()
 label.append(el);list.append(label)
 })}
 for(const [k,key] of [['themeName','theme'],['deskFont','font'],['deskSpacing','spacing']]){
 const el=$('#'+k);el.value=a[key];el.onchange=()=>{a[key]=el.value.trim();paintDesk();fields();save()}
 }
 $('#resetColors').onclick=()=>{delete a.custom[a.theme];paintDesk();fields();save()}
 fields()
}
paintDesk()
