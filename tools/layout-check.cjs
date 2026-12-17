const sharp=require('sharp'),fs=require('fs')
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true});p.setDefaultTimeout(3500)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(process.cwd()+'/dist/Crab-Bucket-v'+require('fs').readFileSync('VERSION','utf8').trim()+'.html').href)
await p.click('#newRun');await p.click('#skipDrop')
for(const [width,height] of [[1440,900],[1366,768],[844,390],[390,844]]){
 await p.setViewportSize({width,height})
 console.log(width,await p.evaluate(()=>{
  const size=sel=>document.querySelector(sel).getBoundingClientRect()
  const check=[]
  for(const amount of [9,99,999]){
   journey.cash=amount;showRoute()
   const token=document.querySelector('.mapVitals .dollars')
   check.push(token.scrollWidth-token.clientWidth)
  }
  const bar=document.querySelector('[role=meter]')
  const diff=[bar.clientWidth-size('[role=meter] i').width,bar.clientHeight-size('[role=meter] i').height]
  return {check,diff,overflow:$('route').scrollHeight-$('route').clientHeight,center:size('#route').top+size('#route').height/2-innerHeight/2}
 }))
}
await p.setViewportSize({width:1440,height:900})
await p.locator('.node.available').first().click()
const pos=sel=>p.evaluate(sel=>{const el=document.querySelector(sel),r=el.getBoundingClientRect();return [r.top+r.height/2-innerHeight/2,el.scrollHeight-el.clientHeight,window.scrollY]},sel)
console.log('sack',await pos('#pack'))
await p.click('#enter')
console.log('arena',await pos('main'))
const img=await p.evaluate(()=>{
 g.drawImage(bg,0,0)
 const rows=[['HIT','white','-24'],['CRITICAL','gold','-89!'],['HEAL','green','+15'],['BURN','orange','-5'],['POISON','purple','-12'],['BLEED','red','-39'],['VICTORY','green','VICTORY!'],['DEFEAT','red','DEFEAT']]
 rows.forEach(([name,tone,s],i)=>{
  const x=i<6?240+480*(i%3):360+720*(i%2),y=i<6?165+250*Math.floor(i/3):657
  if(i<6){box(x-129,y-131,258,53,12,navy,cream,3);label(name,x,y-104,29)}
  g.save();g.translate(x,y);punchText(s,i<6?138:108,tone);g.restore()
 })
 return g.canvas.toDataURL()
})
fs.writeFileSync('Crab-Bucket-Colors-v0.27.0.png',Buffer.from(img.split(',')[1],'base64'))
console.log(errors)
}finally{await b.close()}
})()
