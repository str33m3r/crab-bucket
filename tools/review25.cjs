const sharp=require('sharp'),fs=require('fs')
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true});p.setDefaultTimeout(3500)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(process.cwd()+'/dist/Crab-Bucket-v'+require('fs').readFileSync('VERSION','utf8').trim()+'.html').href)
const save=(name,buf)=>fs.writeFileSync('Crab-Bucket-'+name+'-v0.25.0.png',buf)
for(const name of ['Mutations','Roster','Details']){
 const str=await p.evaluate(name=>{
 const m=name==='Mutations',r=name==='Roster',cols=m?5:r?4:3,rows=m?2:4,w=m?300:r?374:460,h=m?298:r?270:328
 const sheet=layer(w*cols,h*rows+85),c=sheet.getContext('2d')
 c.fillStyle='#061637';c.fillRect(0,0,sheet.width,sheet.height);c.fillStyle='#ffda29';c.font='1000 33px system-ui';c.textAlign='center'
 c.fillText(m?'MUTATIONS':r?'ENEMY NAMES    /    PLAYER & ENEMY ROLLS':'MODEL REVIEW',sheet.width/2,52)
 const tile=layer(w,h-60),pen=tile.getContext('2d'),im=pen.createImageData(w,h-60)
 const weights=[100,100,100,100,100,65,100,80,24,10,100,65,90,2,18,50]
 for(let i=0;i<cols*rows;i++){
  const j=i%cols,k=Math.floor(i/cols),index=r?i:[0,14,15,0][k],stage=index===14?4:0
  const gear=k===0?[null,null,null,'lunch_tray']:k===3?[null,'shell',null,null,null,'sea_glass','cork_float']:[]
  const model=m?build(0,[],master.Mutations[i].ID):build(0,r?[]:gear,null,{index,key:r?74:k===1?[82,19,37][j]:k===2?[37,7,24][j]:82,stage:r?2:stage})
  const scale=model[0].modelScale||1
  render(model,w,h-60,im.data,new Float32Array(im.data.length/4),m?-.21:r?-.32:k===0?[1.31,.1,-1.26][j]:[0,-.84,1.34][j],m?.18:k===1?.33:.2,(m?.88:r?1.12:k===1?.98:1.19)/scale,0,3,(m?1.98:k===1?1.76:1.49)*scale)
  pen.putImageData(im,0,0)
  c.save();c.translate(j*w,k*h+85);c.beginPath();c.roundRect(7,0,w-14,h-12,18);c.clip();c.fillStyle='#10264a';c.fillRect(0,0,w,h)
  c.drawImage(tile,0,0);c.font='1000 24px system-ui';c.fillStyle=r?rivalTint(i):'#fff6da'
  c.fillText((m?master.Mutations[i].Name:r?bodies[i][0]:['TRAY   /   '+['INSIDE','FRONT','OUTSIDE'][j],'ANCIENT TURTLE','OCTOPUS','SIDE ACCESSORIES'][k]).toUpperCase(),w/2,h-(r?51:29),w-25)
  if(r){c.fillStyle='#fff9e2';c.font='800 19px system-ui';c.fillText((100*weights[i]/1104).toFixed(2)+'%    '+rivalTint(i).toUpperCase(),w/2,h-24)}
  c.restore()
 }
 return sheet.toDataURL().split(',')[1]
 },name)
 save(name,Buffer.from(str,'base64'))
}
await p.click('#newRun');await p.click('#skipDrop')
await p.evaluate(()=>{
 for(let seed=0;seed<100;seed++){
  journey.lootSeed=seed
  for(let f=1;f<50;f++){
   const a=floorNodes(f),b=floorNodes(f+1)
   if(a.some(n=>!b.some(q=>linked(n,q)))||b.some(q=>!a.some(n=>linked(n,q))))throw Error('Orphan '+f)
  }
 }
 for(let seed=0;seed<200;seed++){journey.lootSeed=seed;if(Array.from({length:10},(_,i)=>floorNodes(i+1)).flat().some(n=>n.price&&!n.mystery))break}
 showRoute()
})
await p.mouse.move(0,0)
await p.waitForTimeout(180)
save('Paths',await p.locator('#route').screenshot())
for(const [width,height] of [[390,844],[844,390],[1440,900]]){
 await p.setViewportSize({width,height})
 console.log(width,await p.evaluate(()=>{
  const b=document.querySelector('.nodePrice .dollars');b.lastChild.textContent='20'
  const x=b.getBoundingClientRect(),y=b.querySelector('svg').getBoundingClientRect()
  return [b.scrollWidth-b.clientWidth,y.top>=x.top&&y.bottom<=x.bottom&&y.left>=x.left&&y.right<=x.right]
 }))
}
await p.locator('.node.available').first().click()
const layers=[]
for(let i=0;i<3;i++){
 const colors=[['ce8841','df9b51','ecb55f','d99548','f1b86b'],['096b70','0f8785','23a8a2','107979','50beb0'],['863632','a94637','c95d41','a13e35','dc7455']][i]
 await p.evaluate(colors=>{
  const f=paintSatchel.toString().replace(/\['ce8841'.*?\]/,JSON.stringify(colors))
  satchelReady=false;eval('('+f+')()')
 },colors)
 const top=i*509
 layers.push({input:await sharp(await p.locator('#pack').screenshot()).resize(688,455,{fit:'contain',background:'#061637'}).png().toBuffer(),top:top+45,left:10},{input:Buffer.from('<svg width="680" height="43"><text x="18" y="31" fill="#ffdd31" font-family="Arial" font-weight="bold" font-size="24">'+['A   CANVAS','B   SEA GLASS TEAL','C   TERRACOTTA'][i]+'</text></svg>'),top,left:10})
}
save('Sacks',await sharp({create:{width:708,height:1527,channels:3,background:'#061637'}}).composite(layers).png().toBuffer())
console.log(errors)
}finally{await b.close()}
})()
