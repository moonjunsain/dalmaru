// Portable ZIP releases are staged beside each other. Never run downloaded code here.
const fs=require('node:fs/promises'),path=require('node:path'),z=require('node:zlib'),crypto=require('node:crypto')
const validVersion=v=>typeof v==='string'&&/^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(v)
function compare(a,b){
 const x=a.split('.'),y=b.split('.')
 return +x[0]-y[0]||+x[1]-y[1]||+x[2]-y[2]
}
async function inspect(file){
 const stat=await fs.stat(file)
 if(!stat.isFile()||stat.size<22||stat.size>512*1024*1024)throw Error('size')
 const buf=await fs.readFile(file),u=i=>buf.readUInt32LE(i),s=i=>buf.readUInt16LE(i)
 const end=buf.lastIndexOf(Buffer.from([80,75,5,6]))
 if(end<0||end+22+s(end+20)!==buf.length||s(end+4)||s(end+6)||s(end+10)>5000)throw Error('zip')
 const files=new Map(),names=new Set()
 let pos=u(end+16),size=0
 for(let i=0;i<s(end+10);i++){
 if(u(pos)!==0x02014b50)throw Error('directory')
 const name=buf.toString('utf8',pos+46,pos+46+s(pos+28)),parts=name.replace(/\/$/,'').split('/')
 const type=s(pos+10),crc=u(pos+16),packed=u(pos+20),length=u(pos+24),at=u(pos+42)
 if((s(pos+8)&1)||![0,8].includes(type)||(s(pos+40)&0xf000)===0xa000||parts.some(p=>!/^[-A-Za-z0-9_ .]+$/.test(p)||/[. ]$/.test(p)||/^(con|nul|prn|aux|com\d|lpt\d)(\.|$)/i.test(p))||names.has(name.toLowerCase()))throw Error('path')
 names.add(name.toLowerCase())
 if(u(at)!==0x04034b50||s(at+8)!==type)throw Error('entry')
 const start=at+30+s(at+26)+s(at+28)
 size+=length
 if(size>1024**3||length>512*1024**2||start+packed>u(end+16))throw Error('size')
 if(!name.endsWith('/'))files.set(name,()=>{
 const data=buf.subarray(start,start+packed)
 const content=type?z.inflateRawSync(data,{maxOutputLength:Math.max(length,1)}):data
 if(content.length!==length||z.crc32(content)!==crc)throw Error('crc')
 return content
 })
 pos+=46+s(pos+28)+s(pos+30)+s(pos+32)
 }
 if(pos!==end||!['Dalmaru.exe','resources/app/main.js','resources/app/editor.html','resources/app/package.json'].every(n=>files.has(n)))throw Error('layout')
 const meta=JSON.parse(files.get('resources/app/package.json')().toString())
 if(meta.name!=='storydesktop'||meta.main!=='main.js'||!validVersion(meta.version))throw Error('package')
 return {file,version:meta.version,digest:crypto.createHash('sha256').update(buf).digest('hex'),files}
}
async function stage(zip,parent){
 const output=path.join(parent,'Dalmaru-'+zip.version+'-win-x64')
 await fs.mkdir(output)
 try{
 for(const [name,read] of zip.files){
 const dest=path.join(output,name)
 await fs.mkdir(path.dirname(dest),{recursive:true})
 await fs.writeFile(dest,read(),{flag:'wx'})
 }
 return output
 }catch(err){await fs.rm(output,{recursive:true,force:true});throw err}
}
let candidate,working=false
async function release(win,op){
 const {dialog,app,shell}=require('electron'),current=app.getVersion()
 if(op==='version')return current
 if(working)return {message:'이미 확인 중이에요.'}
 working=true
 try{
 if(op==='install'&&candidate){
 const choice=candidate
 const res=await dialog.showMessageBox(win,{type:'question',buttons:['취소','설치 폴더 선택'],defaultId:0,cancelId:0,message:'달마루 '+choice.version+'을 별도 폴더에 설치할까요?',detail:choice.file+'\n공급자 서명은 검증하지 않습니다. 신뢰하는 곳에서 받은 파일만 설치하세요.'})
 if(!res.response)return {message:'설치를 취소했어요.',ready:true}
 const dir=await dialog.showOpenDialog(win,{properties:['openDirectory','createDirectory']})
 if(dir.canceled)return {message:'설치를 취소했어요.',ready:true}
 const zip=await inspect(choice.file)
 if(zip.digest!==choice.digest)throw Error('changed')
 const dest=await stage(zip,dir.filePaths[0])
 candidate=null
 shell.showItemInFolder(path.join(dest,'Dalmaru.exe'))
 return {message:'설치 완료 · 현재 앱을 종료한 다음 새 폴더의 Dalmaru.exe를 실행하세요. '+dest}
 }
 candidate=null
 let file
 if(op==='choose'){
 const pick=await dialog.showOpenDialog(win,{properties:['openFile'],filters:[{name:'달마루 Windows ZIP',extensions:['zip']}]})
 if(pick.canceled)return {message:'선택을 취소했어요.'}
 file=pick.filePaths[0]
 }else if(op==='check'){
 const dir=app.getPath('downloads')
 const versions=(await fs.readdir(dir)).map(n=>n.match(/^Dalmaru-(\d{1,6}\.\d{1,6}\.\d{1,6})-win-x64(?: \(\d+\))?\.zip$/i)).filter(m=>m&&compare(m[1],current)>0).sort((a,b)=>compare(b[1],a[1]))
 if(!versions.length)return {message:'다운로드 폴더에 더 새 버전이 없어요. 다른 위치의 파일은 ZIP 선택으로 확인하세요.'}
 file=path.join(dir,versions[0][0])
 }else return {message:'먼저 ZIP 파일을 확인하세요.'}
 const {version,digest}=await inspect(file)
 if(compare(version,current)<=0)return {message:version+'은 현재 버전보다 새롭지 않아요.'}
 candidate={file,version,digest}
 return {message:'새 버전 '+version+' · '+path.basename(file),ready:true}
 }catch(e){return {message:e.code==='EEXIST'?'같은 버전의 폴더가 이미 있어요. 다른 위치를 선택하세요.':'ZIP 형식, 파일 손상 또는 저장 위치를 확인하세요.',ready:!!candidate}}
 finally{working=false}
}
module.exports={release,inspect,stage,compare}
