const bridgeAPI={
 tabs:Object.fromEntries(['create','remove','update','query','get'].map(k=>[k,(...args)=>desktop.call(k,...args)])),
 scripting:{executeScript:({target,func,args,world})=>desktop.call('script',target.tabId,func.toString(),args,world)}
}
