const sharp=require('sharp'),fs=require('fs')
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true});p.setDefaultTimeout(3500)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(process.cwd()+'/dist/Crab-Bucket-v'+require('fs').readFileSync('VERSION','utf8').trim()+'.html').href)
await p.evaluate(()=>{let i=0;while(rollSpecies(i)!==0)i++;localStorage.setItem(ticketKey,String(i))})
await p.reload()
p.on('pageerror',e=>console.log(e.message))
await p.click('#newRun');await p.click('#skipDrop');await p.click('#mapBack')

const slot=j=>'[data-idx="'+j+'"]'
await p.evaluate(()=>{journey.bag[7]='fork';pair[0].h=90;repaint()})
await p.click(slot(7),{button:'right'})
assert.equal(await p.evaluate(()=>journey.bag[3]),'fork')
for(const id of ['heal','bubble_wrap','ink','kelp_juice','sea_urchin','ice']){
 await p.evaluate(id=>{journey.bag[19]=id;repaint()},id)
 if(id==='ink')await p.tap(slot(19))
 else await p.click(slot(19),{button:id==='bubble_wrap'?'left':'right'})
 await p.waitForSelector('#quickUse')
 if(id==='ice'){assert(await p.isDisabled('#quickUse'));await p.click('#quickClose');break}
 await p.click('#quickUse')
 assert.equal(await p.evaluate(()=>journey.bag[19]),null)
}
await p.click('#enter')
await p.locator('.node.available').first().click()
await p.click('#enter')
assert(await p.evaluate(()=>{const a=pair[0];return a.h===a.maxHP&&a.barrier>0&&a.caffeine>0&&a.timed.Regen&&!!a.timed.Thorns}))
console.log(await p.evaluate(()=>{
 const a=pair[0]
 journey.visual=15
 for(let j=0;j<500;j++){
  journey.floor=j%50+1;journey.lootSeed=j
  if(definitions[floorOffer().gear].Slot!=='Claw')throw Error('Unusable drop')
 }
 journey.visual=0;journey.floor=1
 actor=pair[1];fall=1;spooky=false
 if(pose(names[0],0,0)[1][2]!==0)throw Error('Viewer inherited defeat')
 fall=0
 state='live';applyPower(1,definitions.jawbreaker)
 for(let k=0;k<18;k++){sim=k;tick();draw()}
 reset()
 journey.stats.Speed=1
 const d=stats(journey.k,journey.bag).d[0]
 if(Number.isInteger(d))throw Error('Speed rounded away')
 state='live'
 const f=pair[0];f.d[0]=d;f.next=[0,9999];pair[1].next=[9999,9999];pair[1].h=1e6
 let hits=[]
 for(let i=0;i<600;i++){tick();if(f.hit[0]===i)hits.push(i)}
 if(hits.some((x,j)=>Math.abs(x-j*d)>=1.00001))throw Error('Timer drift '+hits)
 return [d,hits.length,hits.at(-1)]
}))
assert.deepEqual(errors,[])
}finally{await b.close()}
})()