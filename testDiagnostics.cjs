const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const version=fs.readFileSync('VERSION','utf8').trim()
const src=fs.readFileSync('src/diagnostics.js','utf8')
const origin='https://example.org',handlers={},calls=[]
function load(hosted){
  vm.runInNewContext(src,{
    document:{documentElement:{hasAttribute:()=>hosted},getElementById:()=>({textContent:version})},
    location:{protocol:'https:',href:origin+'/'},
    window:{addEventListener:(type,fn)=>handlers[type]=fn},
    fetch:async (...args)=>{calls.push(args);throw Error('offline')}
  })
}
async function test(){
  load(false)
  assert.deepEqual(handlers,{})
  load(true)
  for(const lineno of [4,4,5,6]){
    handlers.error({filename:origin+'/',lineno,colno:3,message:'private'})
    handlers.unhandledrejection({reason:'private'})
  }
  assert.equal(calls.length,3)
  const worker=(await import('./cloud43/server.mjs')).accountServer(()=>{})
  const logs=[],warn=console.warn
  try{
    console.warn=(...args)=>logs.push(args)
    for(const [url,options] of calls){
      assert.equal(options.credentials,'omit')
      assert.equal(options.referrerPolicy,'no-referrer')
      assert(!JSON.stringify(options).includes('private'))
      const send=(headers,body)=>worker.fetch(new Request(origin+url,{...options,headers,body}),{})
      const headers={Origin:origin,...options.headers}
      assert.equal((await send(headers)).status,204)
      assert.equal((await send({...headers,Origin:'https://other.example'})).status,400)
      assert.equal((await send({...headers,'X-Crab-Error':'private'})).status,400)
      assert.equal((await send(headers,'private')).status,400)
    }
  }finally{console.warn=warn}
  assert.equal(logs.length,3)
  assert.equal(logs[0][1],version+':error:4:3')
  assert.equal(logs[1][1],version+':rejection:0:0')
}
test().catch(e=>{console.error(e);process.exitCode=1})
