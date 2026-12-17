const sharp=require('sharp'),fs=require('fs')
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true});p.setDefaultTimeout(3500)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(process.cwd()+'/dist/Crab-Bucket-v'+require('fs').readFileSync('VERSION','utf8').trim()+'.html').href)
await p.click('#newRun');await p.click('#skipDrop');await p.locator('.node.available').first().click()
await p.click('#enter')
console.log(await p.evaluate(()=>{
 pair[0].model=build(0,[],null,{index:0,key:18});const a=pair[1]
 a.model=build(0,['hat','shell','boot','fork','spoon','pearl','hot_pepper'],null,{index:0,key:12})
 a.corpse=deadModel(0,{index:0,key:12});a.finish=[0,0];a.floating=false
 function timeDraw(start){
  let samples=[]
  for(let i=0;i<16;i++){
   endAge=start+i*.03;clock+=.03;const begin=performance.now();draw();samples.push(performance.now()-begin)
  }
  samples.sort((a,b)=>a-b);return [samples[8],samples[14]].map(x=>x.toFixed(1))
 }
 timeDraw(0)
 const live=timeDraw(0)
 state='done';a.h=0
 return {live,drop:timeDraw(.23),settled:timeDraw(1.62),drops:a.drops.length}
}))
console.log(errors)
}finally{await b.close()}
})()

