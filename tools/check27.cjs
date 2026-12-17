const sharp=require('sharp'),fs=require('fs')
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true});p.setDefaultTimeout(3500)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(process.cwd()+'/dist/Crab-Bucket-v'+require('fs').readFileSync('VERSION','utf8').trim()+'.html').href)
const save=(name,buf)=>fs.writeFileSync('Crab-Bucket-'+name+'-v0.27.0.png',buf)
await p.waitForTimeout(350)
save('Title',await p.locator('#home').screenshot())
const bytes=await p.evaluate(()=>{
 const cv=layer(1500,1220),c=cv.getContext('2d'),tile=layer(500,320),pen=tile.getContext('2d'),im=pen.createImageData(500,320)
 c.fillStyle=navy;c.fillRect(0,0,1500,1220);c.textAlign='center';c.fillStyle='#ffdf14';c.font='1000 34px system-ui';c.fillText('SPECIES   /   SAME SCALE',750,55)
 const ids=[10,0,8,14,14,14,3,7,14]
 for(let i=0;i<9;i++){
  const k=ids[i],gear=i<3?[]:i<6?[[ 'hat',null,null,'fork','spoon'],['tin_can',null,null,'fork','spoon'],['bottle_cap',null,null,'fork','spoon']][i-3]:[null,'shell',null,null,null,'sea_glass','cork_float']
  const m=build(0,gear,null,{index:k,key:i===8?19:82,stage:i===8?4:2})
  const x=i%3*500,y=80+380*Math.floor(i/3)
  c.fillStyle='#112b51';c.beginPath();c.roundRect(x+6,y,488,368,18);c.fill()
  render(m,500,320,im.data,new Float32Array(500*320),[.61,.24,.22,.38,1.13,-.59,.28,-.32,-.65][i],.19,.9,0,3,2.38)
  pen.putImageData(im,0,0);c.drawImage(tile,x,y)
  c.fillStyle=cream;c.font='1000 24px system-ui';c.fillText(['SHRIMP    60%','CRAB    100%','KING CRAB    145%','RACING HELMET','TIN CAN','BOTTLE CAP','BLUE CRAB','COCONUT CRAB','ANCIENT TURTLE'][i],x+250,y+345)
 }
 return cv.toDataURL().split(',')[1]
})
save('Species',Buffer.from(bytes,'base64'))
await p.click('#newRun');await p.click('#skipDrop')
await p.evaluate(()=>{
 for(let seed=0;seed<100;seed++){
  journey.lootSeed=seed
  for(let zone=0;zone<5;zone++){
   let count=0
   for(let f=zone*10+1;f<=zone*10+9;f++){
    const a=floorNodes(f),b=floorNodes(f+1)
    if(a.some(n=>!b.some(q=>linked(n,q)))||b.some(q=>!a.some(n=>linked(n,q))))throw Error('Orphan '+f)
    for(const n of a)for(const q of b)if(linked(n,q)&&(n.lane-1)*(q.lane-1)<0)count++
   }
   if(count!==1)throw Error('crosses '+count)
  }
 }
 showRoute()
})
await p.mouse.move(1,1);await p.waitForTimeout(250)
save('Paths',await p.locator('#route').screenshot())
await p.locator('.node.available').first().click()
console.log(await p.evaluate(()=>{
 const stroke=g.strokeText.bind(g),widths=[]
 g.strokeText=(txt,x,y)=>{if(y===50)widths.push([txt,g.measureText(txt).width])}
 for(let i=0;i<16;i++)for(const stage of i===14?[0,1,2,3,4]:[0])panel({...pair[1],look:{index:i,stage},model:[{species:i}]},1)
 g.strokeText=stroke
 if(widths.length!==20||widths.some(a=>a[1]>378))throw Error('name overflow')
 return widths.sort((a,b)=>b[1]-a[1]).slice(0,3)
}))
console.log(errors)
}finally{await b.close()}
})()

