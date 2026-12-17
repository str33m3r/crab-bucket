const sharp=require('sharp'),fs=require('fs')
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true});p.setDefaultTimeout(3500)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(process.cwd()+'/dist/Crab-Bucket-v'+require('fs').readFileSync('VERSION','utf8').trim()+'.html').href)
await p.evaluate(()=>{let i=0;while(rollSpecies(i)!==6)i++;localStorage.setItem(ticketKey,String(i))})
await p.reload()
p.on('pageerror',e=>console.log(e.message))
for(const hat of [null,'bottle_cap']){
 await p.reload()
 await p.click('#newRun');await p.click('#skipDrop')
 await p.locator('.node.available').first().click()
 await p.evaluate(h=>{journey.path.at(-1).visual=6;journey.bag[0]=h;repaint()},hat)
 await p.click('#mutTab')
 assert.match(await p.innerText('#traits .innateTrait'),/resilience.*25%/is)
 await p.click('#gearTab');await p.click('#enter');await p.click('#go')
 const result=await p.evaluate(()=>{
  const start=t
  while(state==='live'&&t-start<900){
   tick();captureFight();sim=t-1;clock=sim/10
   if(t%4===0)draw()
   if(!pair.every(a=>Number.isFinite(a.h)&&Number.isFinite(swing(a,0))&&Number.isFinite(swing(a,1))))throw Error('Invalid fighter')
  }
  for(endAge=0;endAge<3;endAge+=.15)draw()
  return [state,...pair.map(a=>a.species)]
 })
 console.log(hat,result)
 assert.deepEqual(result,['done',6,6])
 await p.evaluate(()=>{localStorage.removeItem(runKey);let i=0;while(rollSpecies(i)!==6)i++;localStorage.setItem(ticketKey,String(i))})
}
assert.deepEqual(errors,[])
}finally{await b.close()}
})()