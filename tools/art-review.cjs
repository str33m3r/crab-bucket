const sharp=require('sharp'),fs=require('fs')
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true});p.setDefaultTimeout(3500)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(process.cwd()+'/dist/Crab-Bucket-v'+require('fs').readFileSync('VERSION','utf8').trim()+'.html').href)
const save=async (name,url)=>sharp(Buffer.from(url.split(',')[1],'base64')).png().toFile('Crab-Bucket-'+name+'-v0.27.0.png')
await save('Nodes',await p.evaluate(()=>{
 const sheet=layer(1440,820),c=sheet.getContext('2d')
 c.fillStyle='#071737';c.fillRect(0,0,1440,820)
 c.textAlign='center';c.font='1000 39px system-ui';c.fillStyle='#fff5dc';c.fillText('CRAB BUCKET    /    MAP NODES',720,64)
 const ids=['Blade','Heart','Mystery','Clam','Chest','Lock','Skull','Baron']
 for(const [i,id] of ids.entries()){
 const x=15+(i%4)*355,y=100+Math.floor(i/4)*352
 c.save();c.translate(x,y)
 c.beginPath();c.roundRect(0,0,342,275,22);c.clip()
 c.drawImage(bg,400,245,342,275,0,0,342,275)
 ellipse(c,172,244,91,16,'#7f3d1777')
 const tile=layer(288,288),pen=tile.getContext('2d'),im=pen.createImageData(288,288)
 render(build(0,[],'map'+id),288,288,im.data,new Float32Array(288**2),id==='Heart'?0:-.105,id==='Heart'?.045:.23,.89,0,3,1.98)
 pen.putImageData(im,0,0);c.drawImage(tile,27,-10);c.restore()
 c.font='1000 26px system-ui';c.fillStyle='#fff5dc';c.fillText(['FIGHT','FIGHT + HEAL','MYSTERY','DARWIN’S CLAM','TREASURE','LOCKED CHEST','SKULL','BARON'][i],x+171,y+316)
 }
 return sheet.toDataURL()
}))
await save('Floors',await p.evaluate(()=>{
 const sheet=layer(1200,2250),c=sheet.getContext('2d')
 c.fillStyle='#071737';c.fillRect(0,0,1200,2250)
 for(let i=0;i<3;i++){
  beach(0,i);c.drawImage(bg,12,i*750+66,1176,661)
  c.font='1000 33px system-ui';c.fillStyle='#fff2cf';c.fillText(['A    GOLDEN DUNES','B    SHELL SAND','C    SUNSET BASIN'][i],28,i*750+46)
 }
 return sheet.toDataURL()
}))
await save('Type',await p.evaluate(()=>{
 beach(0);g.drawImage(bg,0,0)
 function sample(str,x,y,size,tone){g.save();g.translate(x,y);punchText(str,size,tone);g.restore()}
 for(let i=0;i<3;i++){
 label(['HIT','CRITICAL','HEAL'][i],250+470*i,66,36)
 sample(['-24','-89','+15'][i],250+470*i,163,134,['gold','red','green'][i])
 }
 sample('VICTORY!',720,369,150,'gold');sample('DEFEAT',720,569,146,'red')
 sample('0123456789',720,731,92,'gold')
 return g.canvas.toDataURL()
}))
await p.click('#rosterOpen')
await p.click('[data-form="4"]')
const surface=p.locator('#rosterCanvas')
await surface.hover()
await p.waitForTimeout(200)
await p.mouse.wheel(0,-250)
await p.waitForTimeout(300)
await surface.dispatchEvent('pointermove',{clientX:300,clientY:250,pointerId:3})
console.log(errors)
}finally{await b.close()}
})()
