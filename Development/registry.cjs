const fs=require('fs'),acorn={}
new Function('exports','module',process.binding('natives')['internal/deps/acorn/acorn/dist/acorn'])(acorn,{exports:acorn})
const registry=[]
for(const f of ['panel','update','flow','append','extract','page']){
 const s=fs.readFileSync(f+'.js','utf8')
 JSON.stringify(acorn.parse(s,{ecmaVersion:'latest'}),(k,x)=>{
 if(x?.type==='FunctionDeclaration'&&'pageTask bookPage lunaDialogs find9 editForm9 edenRemoval codeEditor notice8 readScreen'.split(' ').includes(x.id.name))registry.push(s.slice(x.start,x.end))
 if(x?.type==='CallExpression'&&x.callee.name==='execute9'&&x.arguments[0].type==='ArrowFunctionExpression')registry.push(s.slice(x.arguments[0].start,x.arguments[0].end))
 return x})
}
console.log(registry.map(s=>s.slice(0,28)))
fs.writeFileSync('registry.json',JSON.stringify(registry))
