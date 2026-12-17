const sharp=require('sharp'),fs=require('fs')
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true});p.setDefaultTimeout(3500)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(process.cwd()+'/dist/Crab-Bucket-v'+require('fs').readFileSync('VERSION','utf8').trim()+'.html').href)
await p.click('#rosterOpen');await p.click('[data-form="0"]')
const bounds=await p.locator('#rosterCanvas').boundingBox(),x=bounds.x+bounds.width*.5,y=bounds.y+bounds.height*.5
async function area(){
 await p.waitForTimeout(350)
 return p.evaluate(()=>{const c=$('rosterCanvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data
 let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++
 return n})
}
await p.mouse.move(x,y)
const a=await area()
await p.mouse.wheel(0,-210)
const b1=await area()
const cdp=await p.context().newCDPSession(p)
const send=(type,r)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:r?[{x:x-r,y,id:0},{x:x+r,y,id:1}]:[]})
await send('touchStart',100);await send('touchMove',69);await send('touchEnd',0)
const c=await area()
console.log('pixel areas',a,b1,c);assert(b1>a*1.3&&c<b1*.8)
await p.click('#closeModels');await p.click('#newRun');await p.click('#skipDrop');await p.locator('.node.available').first().click();await p.click('#enter');await p.click('#go')
await p.evaluate(()=>{pair[0].h=14;pair.forEach(a=>a.next=[900,900])})
await p.waitForTimeout(1200);await p.evaluate(()=>{pair[1].h=0})
await p.waitForFunction(()=>!!replay)
assert(await p.evaluate(()=>!$('loot').open))
await p.waitForFunction(()=>!replay,null,{timeout:16000})
await p.waitForFunction(()=>endAge>1.36,null,{timeout:8000});assert(await p.evaluate(()=>!$('loot').open&&state==='done'&&endAge>1.35))
await p.waitForSelector('#loot[open]',{timeout:6000})
assert.deepEqual(await p.evaluate(()=>Array.from(document.querySelectorAll('[data-inspect]')).slice(0,7).map(b=>+b.dataset.inspect)),[3,4,5,6,0,1,2])
assert.deepEqual(errors,[])
console.log('replay and slots passed')
}finally{await b.close()}
})()

