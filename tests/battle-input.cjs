const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true});p.setDefaultTimeout(3500)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(process.cwd()+'/dist/Crab-Bucket-v'+require('fs').readFileSync('VERSION','utf8').trim()+'.html').href)
await p.evaluate(()=>{let i=0;while(rollSpecies(i)!==0)i++;localStorage.setItem(ticketKey,String(i))})
await p.reload()
await p.click('#newRun');await p.click('#skipDrop');await p.locator('.node.available').first().click()
await p.evaluate(()=>{journey.bag.splice(19,3,'heal','ice','ink');repaint()})
await p.click('#enter');await p.click('#go')
await p.waitForTimeout(500)
await p.evaluate(()=>{pair[0].h=37;pair.forEach(a=>a.next=[900,900]);rate=3})
for(const id of ['heal','ice','ink']){
 const box=await p.locator('#'+id).boundingBox()
 const x=box.x+box.width/2,y=box.y+box.height/2
 console.log(id,await p.evaluate(([x,y])=>[document.elementFromPoint(x,y)?.tagName,document.elementFromPoint(x,y)?.closest('button')?.id,t,state,buttons], [x,y]))
 if(id==='heal')await p.mouse.click(x,y,{delay:180})
 else if(id==='ice')await p.touchscreen.tap(x,y)
 else await p.keyboard.press('3')
 console.log(await p.evaluate(()=>[used,pair[0].h,pair[1].cold,pair[0].caffeine]))
}
const result=await p.evaluate(()=>[used,pair[0].h,pair[1].cold,pair[0].caffeine])
assert.deepEqual(result[0],[true,true,true])
assert.equal(result[1],82)
assert.ok(result[2]>0&&result[3]>0)
await p.keyboard.press('1')
assert.equal(await p.evaluate(()=>pair[0].h),82)
assert.deepEqual(errors,[])
console.log('3x click, tap, keyboard and single use passed')
}finally{await b.close()}
})()