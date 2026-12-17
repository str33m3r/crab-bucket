const sharp=require('sharp'),fs=require('fs')
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true});p.setDefaultTimeout(3500)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(process.cwd()+'/dist/Crab-Bucket-v'+require('fs').readFileSync('VERSION','utf8').trim()+'.html').href)
const data=await p.evaluate(()=>{
const w=430,h=278,cv=layer(1750,1830),c=cv.getContext('2d'),tile=layer(w,h),ctx=tile.getContext('2d'),im=ctx.createImageData(w,h)
c.fillStyle='#071735';c.fillRect(0,0,1750,1830)
function label(t,x,y,size,col='#fff5d6'){c.fillStyle=col;c.font='1000 '+size+'px system-ui';c.fillText(t,x,y)}
label('CRAB BUCKET   /   GEAR FIT',24,48,36);label('CONCEPT ONLY',1490,46,26,'#ffda22')
;['01    HAT','02    SHELL','03    FRONT CHARMS','04    FULL KIT'].forEach((v,j)=>label(v,32+j*w,99,24,'#ffdb32'))
;[0,10,12,15,14,14].forEach((index,i)=>{
for(let j=0;j<4;j++){
let x=15+j*w,y=120+i*284,look={index,key:82,stage:2},T=index===14,O=index===15,B=i===5,H=j===0||j===3,A=j>=2
let m=build(0,[H&&T?'hat':null,j===1||j===3?'shell':null,null,null,null,A?'sea_glass':null,A?'cork_float':null],null,look),s=m[0].modelScale
function fit(n,pos,k=1,angles=[0,0,0]){
n.p=mul(pos,s);const R=rotation(angles)
n.faces=n.faces.map(([a,b,d,col])=>[a,b,d].map(v=>R(mul(v,k))).concat(col))
}
if(H&&!T){
const n=build(0,['hat'],null,look).find(a=>a.name==='Racing helmet')
if(O)fit(n,[0,.69,-.13],.73)
else{
const e=m.find(a=>a.name==='Eye_L'),pupil=mul(add(e.p,meshCenter(e.faces.filter(f=>f[3]==='09090d'))),1/s)
fit(n,sub(pupil,mul([0,.88,1.12],.43)),.43)
}
m.push(n)
}
for(const n of m){
if(n.name==='Scallop')fit(n,B?[0,-.57,1.03]:T?[0,1.01,-.28]:O?[0,.42,-1.05]:[0,.52,-.32],B?1:T?1.6:1.43,B?[.4,0,0]:O?[-.4,Math.PI,0]:[T?-1.57:-1.15,0,0])
if(n.slot===5||n.slot===6)fit(n,[(n.slot===5?-1:1)*(T?.74:.42),T?-.32:O?-.16:0,T?1.14:O?.87:.81],.93)
}
render(m,w,h,im.data,new Float32Array(w*h),[-.21,B?-.36:-2.64,0,-.84][j],j===1&&!B?.57:.16,1.08/s,0,3,1.73*s)
ctx.putImageData(im,0,0)
c.fillStyle=j===3?'#8fe4de':'#f8d58d';c.beginPath();c.roundRect(x,y,w-8,h-2,20);c.fill()
c.drawImage(tile,x,y)
if(!j)label((T?'TURTLE  /  '+(B?'BELLY':'BACK'):bodies[index][0].toUpperCase()),x+15,y+29,19,'#081d40')
}
})
return cv.toDataURL().split(',')[1]
})
fs.writeFileSync('Crab-Bucket-Concepts-v0.27.0.png',Buffer.from(data,'base64'))
console.log(errors)
}finally{await b.close()}
})()
