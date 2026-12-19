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
await p.click('#newRun');await p.click('#skipDrop')
await p.evaluate(()=>{
 journey.floor=6;journey.cash=38;journey.bag.splice(3,2,'fork','spoon')
 const shop=floorNodes(6).find(n=>n.room==='shop')
 journey.path=[floorNodes(5).find(n=>linked(n,shop))]
 showRoute()
})
await p.locator('.node.available[data-info*="Clamazon"]').click()
assert.equal(await p.locator('[data-stock]').count(),10)
const before=await p.evaluate(()=>JSON.stringify(journey))
const comparison=await p.evaluate(()=>compareReward('dock_mallet'))
assert.match(comparison,/ONE TIMER/);assert.match(comparison,/-40%/);assert.match(comparison,/DPS/)
assert.equal(await p.evaluate(()=>JSON.stringify(journey)),before)
assert.match(await p.evaluate(()=>details('dock_mallet')),/-33.3% attack speed/)
assert.equal(await p.locator('#wingClam').count(),0)
for(const [width,height] of [[1280,720],[844,390],[390,844],[720,720],[700,720],[1440,900]]){
 await p.setViewportSize({width,height})
 const fits=await p.evaluate(()=>Array.from(document.querySelectorAll('.clamazon,#loot,.shelves,.shopActions,.shopWallet,[data-stock]')).every(el=>{
 const r=el.getBoundingClientRect();return r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1
 }))
 assert.ok(fits,width+'x'+height)
}
const pupils=async()=>{await p.waitForTimeout(100);return p.locator('#merchant').evaluate(c=>c.toDataURL())}
await p.mouse.move(30,100)
const first=await pupils()
await p.mouse.move(470,500)
assert.ok(await pupils()!==first)
const stock=await p.evaluate(()=>shopStock().flat())
await p.locator('[data-stock="0"]').click()
assert.ok(await p.isVisible('#trade'))
await p.locator('[data-stock="1"]').hover()
assert.match(await p.innerText('#shopDetail'),/dinner fork/i)
const price=await p.evaluate(()=>shopPrice(shopStock()[0][0]))
await p.click('#trade')
await p.waitForSelector('#wingClam[data-open="1"]')
assert.ok(await p.isVisible('#delivery svg'))
assert.equal(await p.evaluate(()=>journey.cash),38-price)
assert.equal(await p.evaluate(()=>journey.bag[7]),stock[0])
await p.reload();await p.click('#continueRun')
await p.waitForSelector('#selling')
assert.deepEqual(await p.evaluate(()=>shopStock().flat()),stock)
assert.equal(await p.locator('[data-stock="0"]').count(),0)
await p.click('#selling');await p.click('[data-stock="7"]');await p.click('#trade')
assert.equal(await p.evaluate(()=>journey.bag[7]),null)
assert.equal(await p.evaluate(()=>journey.cash),38-price+Math.floor(price*.45))
await p.click('#selling');await p.click('#reroll')
assert.equal(await p.evaluate(()=>journey.shop.roll),1)
assert.equal(await p.locator('[data-stock]').count(),10)
await p.setViewportSize({width:390,height:844})
await p.locator('[data-stock="7"]').tap()
await p.locator('#trade').tap()
assert.ok(await p.evaluate(()=>!!journey.bag[19]))
await p.click('#exitShop');await p.waitForSelector('#route[open]')
assert.ok(await p.evaluate(()=>journey.floor===7&&!journey.shop))
assert.ok(await p.evaluate(()=>{
 journey.visual=15;journey.bag=Array(28).fill(null);journey.shop={roll:0,sold:[]}
 const ids=shopStock().flat()
 for(const j of tentacles)journey.bag[j]='fork'
 return ids.length===10&&ids.slice(0,7).every(id=>definitions[id].Slot==='Claw')&&previewFits('dock_mallet').length===4
}))
assert.deepEqual(errors,[])
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
