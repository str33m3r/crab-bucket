const {chromium}=require('playwright'),sharp=require('sharp'),{pathToFileURL}=require('url')
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:900}})
await p.goto(pathToFileURL(process.cwd()+'/dist/Crab-Bucket-v0.27.0.html').href)
for(const variant of ['Models','Equipment','Profile','Armour']){
 const bytes=await p.evaluate(variant=>{
 const w=500,h=364,c=layer(w*4,h*5),ctx=c.getContext('2d'),a=layer(w,h),ink=a.getContext('2d'),im=ink.createImageData(w,h)
 for(let i=0;i<20;i++){
  let index=i<14?i:i===14?15:14,stage=max(0,i-15)
  let gear=variant==='Armour'?[null,null,null,'glove','lunch_tray']:variant==='Profile'?(i===1?[null,null,null,'glove']:[]):variant==='Models'?[]:[[null,null,null,'fork','spoon'],[null,null,null,'lunch_tray','glove'],['hat','shell',null,'soup_ladle','rusty_fork']][i%3]
  const model=build(0,gear,null,{index,key:index===15?7:82,stage})
  let scale=model[0].modelScale
  const x=i%4*w,y=Math.floor(i/4)*h
  ctx.save();ctx.translate(x,y)
  const sky=ctx.createLinearGradient(0,0,0,h)
  sky.addColorStop(0,'#0ccad1');sky.addColorStop(.702,'#7af0e9');sky.addColorStop(.703,'#ffe2a2');sky.addColorStop(1,'#f4b356')
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#89471445';ctx.beginPath();ctx.ellipse(w/2,278,135,13,0,0,7);ctx.fill()
  let angle=-1*[.17,.22,.18,.16,.76,.20,.16,.48,.15,.92,.68,.5,.65,.65,0,.69][min(15,i)]
  if(variant==="Profile")angle=i===14?-1.15:-1.52
  const zoom=.84
  render(model,w,h,im.data,new Float32Array(w*h),angle,.19,.88,0,3,2.12)
  ink.putImageData(im,0,0);ctx.drawImage(a,0,0)
  ctx.fillStyle='#071b3c';ctx.textAlign='center';ctx.font='1000 27px system-ui';ctx.fillText((index===14?turtleStages[stage]+' Turtle':bodies[index][0]).toUpperCase(),w/2,h-20)
  ctx.restore()
 }
 return c.toDataURL().split(',')[1]
 },variant)
 const img=sharp(Buffer.from(bytes,'base64'))
 await img.clone().png().toFile('Crab-Bucket-'+variant+'-v0.27.0.png');await img.resize(830).jpeg().toFile(variant+'.jpg')
}
}finally{await b.close()}
})()
