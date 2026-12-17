const sharp=require('sharp'),fs=require('fs')
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true});p.setDefaultTimeout(3500)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(process.cwd()+'/dist/Crab-Bucket-v'+require('fs').readFileSync('VERSION','utf8').trim()+'.html').href)
p.on('pageerror',e=>console.log(e.message))
const pics=[],click=s=>p.click('#'+s),esc=()=>p.keyboard.press('Escape')
async function snap(label){
 console.log(label)
 await p.waitForTimeout(200)
 const n=pics.length/2,left=n%2*740+10,top=Math.floor(n/2)*498
 pics.push({input:await sharp(await p.screenshot()).resize(720).png().toBuffer(),left,top:top+42},{input:Buffer.from('<svg width="718" height="40"><text font-family="Arial" x="6" y="29" font-size="21" fill="#ffdc4c" font-weight="bold">'+(n+1)+'   '+label+'</text></svg>'),left,top})
}
assert.equal(await p.evaluate(()=>new Set(Array.from({length:50000},(_,i)=>rollSpecies(i))).size),16)
await snap('TITLE')
await click('rosterOpen');await p.click('[data-form="15"]');await snap('SPECIES');await click('useForm')
await click('newRun');await click('skipDrop')
await p.locator('.node.available').first().hover();await snap('MAP')
await p.click('#route [data-run-menu]');await click('runSave');await click('continueRun')
await p.locator('.node.available').first().click()
assert(await p.evaluate(()=>journey.visual===15&&pair[1].look.index===journey.path.at(-1).visual))
await p.evaluate(()=>{journey.bag[3]='glove';journey.bag[19]='heal';repaint()})
await snap('SACK');await click('mutTab');await snap('MUTATIONS');await click('gearTab')
await click('homeButton');await click('runResume');await click('enter');await click('go')
await snap('BATTLE');await click('arenaMenu');await esc();await esc();await snap('RUN MENU')
const t0=await p.evaluate(()=>t)
await click('forfeit');await p.waitForTimeout(300);assert.equal(t0,await p.evaluate(()=>t))
await click('runResume')
await p.evaluate(()=>{journey.path.at(-1).recover=true;pair[1].h=0;pair[0].h=80})
await p.waitForSelector('#loot[open]',{timeout:14000});await p.waitForSelector('#loot .recovered');await snap('REWARDS')
for(const row of await p.locator('#loot .rewardPay').all()){
 const delta=await row.evaluate(el=>{const y=e=>e.getBoundingClientRect().y+e.getBoundingClientRect().height/2;return Math.abs(y(el)-y(el.querySelector('svg')))})
 assert(delta<1)
}
await p.locator('#loot').screenshot({path:'reward-check.png'})
await esc();await click('forfeit');await click('forfeit')
assert(await p.evaluate(()=>!journey&&!parkedRun&&$('home').open&&!localStorage.getItem(runKey)))
assert.deepEqual(errors,[])
await sharp({create:{width:1480,height:Math.ceil(pics.length/4)*498,channels:3,background:'#061735'}}).composite(pics).png().toFile('Crab-Bucket-UI-v0.27.1.png')
console.log('ok')
}finally{await b.close()}
})()

