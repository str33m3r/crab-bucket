const sharp=require('sharp'),fs=require('fs')
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true});p.setDefaultTimeout(3500)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(process.cwd()+'/dist/Crab-Bucket-v'+require('fs').readFileSync('VERSION','utf8').trim()+'.html').href)
await p.evaluate(()=>{let i=0;while(rollSpecies(i)!==1)i++;localStorage.setItem(ticketKey,String(i))})
await p.reload()
await p.click('#newRun');await p.click('#skipDrop')
await p.locator('.node.available').first().click()
await p.waitForSelector('#hands .cell')
for(const [width,height] of [[1440,900],[844,390],[390,844]]){
 await p.setViewportSize({width,height})
 for(const loaded of [false,true]){
  const result=await p.evaluate(loaded=>{
   journey.bag.fill(null)
   if(loaded){
    if(!journey.mutations.includes('gigantism'))journey.mutations.push('gigantism')
    journey.bag.splice(0,7,'tin_can','sardine_tin',null,'glove','spoon','pull_tab','pearl')
   }
   repaint()
   const nodes=[...document.querySelectorAll('#hands .cell')]
   return {tops:nodes.map(n=>n.getBoundingClientRect().top),labels:nodes.map(n=>n.previousElementSibling.scrollWidth-n.parentElement.clientWidth),block:stats(journey.k,journey.bag).blocks}
  },loaded)
  assert.ok(Math.max(...result.labels)<=1,JSON.stringify(result.labels))
  assert.equal(result.tops.length,4)
  assert.ok(Math.max(...result.tops)-Math.min(...result.tops)<1)
  if(loaded)assert.ok(result.block.some(v=>v.chance===10&&v.amount===7))
 }
}
assert.deepEqual(errors,[])
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
