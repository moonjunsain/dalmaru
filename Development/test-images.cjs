const assert=require('node:assert/strict')
const fs=require('fs'),path=require('path')
const I=Function(fs.readFileSync(path.join(__dirname,'../resources/app/image-data.js'),'utf8')+';return Images')()
const d=I.analyze(`[이미지 출력 규칙]
- 모든 응답 시 상황에 맞는 이미지를 출력.
[출력 형식]
![](https://example.com/FS/캐릭터코드/상황코드.png)
[상황코드]
- fs=첫등장
- el=무표정,ag=분노
- (여성전용):pk=볼살당겨짐,hg=포옹
[출력 예시]
- 상황: 캐릭터코드(AB)가 분노(ag)하는 장면
- 결과: ![](https://example.com/FS/AB/ag.png)
[이벤트 이미지 출력]
- 해당 지역 진입시 첫 1회만 출력
[이벤트코드]
1=초원, 11=유적
[이벤트 출력예시]
- 결과: ![](https://example.com/FS/11.png)`)
assert.equal(d.chars[0].code,'AB')
assert.equal(d.states.length,5)
assert.equal(d.events.length,2)
assert.ok(d.rule.includes('모든 응답'))
assert.equal(I.output(d,{type:'one',e:'11'}),'![](https://example.com/FS/11.png)')
const c=d.chars[0]
c.special='el=침묵,hi=인사'
assert.equal(I.states(d,c).length,4)
c.group='여성,주연'
assert.equal(I.states(d,c).length,6)
assert.equal(I.states(d,c).find(x=>x.code==='el').name,'침묵')
assert.equal(I.parse('01..03, 5:화남, 미소(sm), 7 → 놀람').length,6)
assert.equal(I.parse('01..03')[0].code,'01')
assert.equal(I.valid('file:///tmp/image.png'),false)
assert.equal(I.valid('https://example.com/{미정}.png'),false)
assert.deepEqual(I.read(JSON.parse(JSON.stringify(d))),d)
const alt=I.analyze('https://example.com/gg/a-2-03.webp')
assert.equal(I.url(alt,'a','03','2'),'https://example.com/gg/a-2-03.webp')
console.log('image data OK')
c.name='루나';const old={...d,rule:'{이름} {캐릭터} {설명} {상황} {의상} {이벤트} {작품} {예시} {이벤트예시}',pattern:'{도메인}/{작품}/{캐릭터}-{의상}-{상황}.{확장자}'}
const now={...old}
for(const key of ['rule','pattern','event'])now[key]=I.rename(old[key])
const opts={type:'rule',c:'AB',s:'ag',l:'2',e:'11'}
assert.equal(I.output(old,opts),I.output(now,opts))
assert.equal(I.output(now,opts), '루나 AB 분노 ag 2 11 FS ![](https://example.com/FS/AB-2-ag.png) ![](https://example.com/FS/11.png)')
