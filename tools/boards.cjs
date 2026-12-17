const sharp=require('sharp'),fs=require('fs')
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true});p.setDefaultTimeout(3500)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(process.cwd()+'/dist/Crab-Bucket-v'+require('fs').readFileSync('VERSION','utf8').trim()+'.html').href)
for(const name of ['Items','Accessories','Names']){
 const bytes=await p.evaluate(name=>{
 const items=name==='Items',namesOnly=name==='Names',w=items?260:namesOnly?370:510,h=items?238:namesOnly?244:354,cols=items?6:namesOnly?4:3,rows=items?6:namesOnly?4:2
 const cv=layer(w*cols,h*rows+90),c=cv.getContext('2d')
 c.fillStyle='#061637';c.fillRect(0,0,cv.width,cv.height)
 c.fillStyle='#ffdb31';c.font='1000 38px system-ui';c.textAlign='center'
 c.fillText('CRAB BUCKET    /    '+(items?'ITEM MODELS':namesOnly?'ENEMY NAMES':'ACCESSORY PLACEMENT'),cv.width/2,57)
 const tile=layer(w,h-46),pen=tile.getContext('2d'),im=pen.createImageData(w,h-46)
 for(let i=0;i<cols*rows;i++){
  const col=i%cols,row=Math.floor(i/cols),id=[...namedMeshes][i]
  const model=items?build(0,[],id):namesOnly?build(0,[],null,{index:i,stage:2,key:74}):build(0,[null,'shell',null,null,null,'sea_glass','cork_float'],null,{index:0,key:50})
  if(!items&&!namesOnly&&col)for(const n of model)if(n.slot>=5){
   const sign=n.slot===5?-1:1
   n.p=col===1?[sign*1.01,.18,.34]:[sign*.66,.37,-.54]
  }
  const yaw=items?-.28:namesOnly?-.36:row?1.16:0
  const scale=model[0].modelScale||1
  render(model,w,h-46,im.data,new Float32Array(w*(h-46)),yaw,items?.23:row&&!namesOnly?.41:.17,items?.84:1.22/scale,0,3,items?1.98:1.47*scale)
  pen.putImageData(im,0,0)
  c.save();c.translate(col*w,90+row*h)
  c.beginPath();c.roundRect(6,0,w-12,h-10,18);c.clip()
  c.fillStyle=i%2?'#102953':'#112e59';c.fillRect(0,0,w,h)
  c.drawImage(tile,0,0)
  c.fillStyle=namesOnly?rivalTint(i):'#fff6df';c.font='1000 '+(items?19:25)+'px system-ui'
  c.fillText((items?definitions[id].Name:namesOnly?bodies[i][0]:['A   FRONT','B   SIDES','C   BACK'][col]).toUpperCase(),w/2,h-25,w-24)
  c.restore()
 }
 return cv.toDataURL().split(',')[1]
 },name)
 fs.writeFileSync('Crab-Bucket-'+name+'-v0.26.0.png',Buffer.from(bytes,'base64'))
}
console.log(errors)
}finally{await b.close()}
})()
