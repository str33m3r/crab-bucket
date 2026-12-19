
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true});p.setDefaultTimeout(3500)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(process.cwd()+'/dist/Crab-Bucket-v'+require('fs').readFileSync('VERSION','utf8').trim()+'.html').href)
await p.evaluate(()=>{let i=0;while(rollSpecies(i)!==0)i++;localStorage.setItem(ticketKey,String(i))})
await p.reload()
await p.click('#newRun');await p.keyboard.press('Space');await p.waitForSelector('#route[open]')
assert.equal(await p.isVisible('#plunge'),false)
await p.click('#mapName')
await p.fill('#crabName','Sir Clicks')
await p.keyboard.press('Enter')
assert.match(await p.innerText('#mapName'),/sir clicks/i)
await p.reload();await p.click('#continueRun')
assert.equal(await p.evaluate(()=>journey.crabName),'Sir Clicks')


await p.setViewportSize({width:844,height:390})

await p.setViewportSize({width:1440,height:900})
await p.evaluate(()=>{journey.bag.splice(0,7,'hat','shell','boot','fork','glove','pearl','sea_glass');journey.path=[{floor:1,k:0,lane:1,visual:9}];journey.rival=0;journey.routePicked=true;$('route').close();prepareFloor();closePack()})
await p.click('#sound');await p.click('#go')
assert.ok(await p.evaluate(()=>{cue('Stun');cue('Poison');return cueTimes.has('Stun')&&cueTimes.has('Poison')}))
await p.evaluate(()=>{pair.forEach(a=>a.next=[900,900]);pair[1].h=-10;journey.revived=true;tick();state='paused';sim=t;draw()})
assert.ok(await p.evaluate(()=>pair[1].h===Math.ceil(pair[1].maxHP/2)&&pair[1].revived))

await p.evaluate(()=>{state='live';pair[1].h=-10;tick();if(state!=='done')throw Error('extra revival');state='live';pair[0].h=0;pair[1].h=5;tick();endAge=1.8;sim=t+16;draw()})


await p.evaluate(()=>{summary(false)})
await p.click('[data-return]');await p.click('[data-panel="The Graveyard"]')
assert.match(await p.innerText('#graves'),/sir clicks/i)
const [d]=await Promise.all([p.waitForEvent('download'),p.click('#graves button')])
await p.setInputFiles('#ghostFile',await d.path())
await p.waitForSelector('#guestNote button')
await p.click('#backHome');await p.click('#newRun');await p.keyboard.press('Space')
assert.equal(await p.evaluate(()=>encounterName(floorNodes(9)[0])),'Sir Clicks')
await p.evaluate(()=>{journey.floor=9;journey.path=[floorNodes(9)[0]];journey.rival=0;prepareFloor();if(pair[1].gear[0]!=='hat')throw Error('missing gear');journey.clam='room';offerMutation()})
await p.keyboard.press('Space')
assert.ok(await p.evaluate(()=>!$('loot').open))
assert.deepEqual(errors,[])
}finally{await b.close()}})()