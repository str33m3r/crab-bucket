// Keep a separate victory record so later loadout changes never dress an old winner.
const escapeKey='crab-bucket-escapees-v1'
let guest=null
let escapees=[],walkers=[],beachTime=-1
try{
 const saved=JSON.parse(localStorage.getItem(escapeKey)||'[]')
 if(Array.isArray(saved))escapees=saved.filter(x=>x&&names[x.k]&&Array.isArray(x.gear))
}catch{}
function recordEscape(){
 if(!journey.fresh||inRoom)return
 const id=journey.escapeId||String(journey.lootSeed)
 if(escapees.some(crab=>crab.id===id))return
 escapees.push({id,crabName:journey.crabName,k:journey.k,gear:wornItems(journey.bag),look:runLook(journey)})
 try{localStorage.setItem(escapeKey,JSON.stringify(escapees))}catch{progressSaved=false}
}
let gazePoint=null
$('home').onpointermove=e=>{gazePoint=[e.clientX,e.clientY]}
$('home').onpointerleave=()=>gazePoint=null
let climber,rimSeed=0
function climb(t){
 const c=$('walkers'),ctx=c.getContext('2d')
 if(!climber){
  const model=build(0,[],null,runLook({lootSeed:rimSeed,visual:chosenBody,floor:1})),canvas=layer(420,280),pen=canvas.getContext('2d')
  const eyes=[]
  for(const node of model){
   if(node.name.startsWith('Leg_'))node.faces=[]
   if(node.name.startsWith('Eye_')){
    const points=new Set(node.faces.filter(f=>f[3]==='09090d').flatMap(f=>f.slice(0,3)))
    for(const p of points)eyes.push([p,...p])
   }
  }
  const arms=[]
  climber={model,arms,eyes,canvas,pen,img:pen.createImageData(420,280),depth:new Float32Array(420*280)}
 }
 const {model,arms,eyes,canvas,pen,img,depth}=climber
 const phase=t%4.4,slip=ease((phase-1.8)/.26)*(1-ease((phase-2.5)/1.82))
 const effort=sin(t*4.2),dy=slip*9+effort*3,dx=sin(t*2)*4+slip*9
 const rect=c.getBoundingClientRect(),x=gazePoint?(gazePoint[0]-rect.left)*1440/rect.width-710:0,y=gazePoint?(gazePoint[1]-rect.top)*810/rect.height-45:150
 const amount=.108/max(60,Math.hypot(x,y))
 for(const [p,u,v] of eyes){p[0]=u+x*amount*model[0].modelScale;p[1]=v-y*amount*model[0].modelScale}
 function paint(nodes){
  render(nodes,420,280,img.data,depth,0,0,(chosenBody===14?1.34:chosenBody===5?1.01:1.10)/model[0].modelScale,t,6,model[1].p[1])
  pen.putImageData(img,0,0)
  ctx.drawImage(canvas,510+dx,(chosenBody===14?-47:-34)+dy)
 }
 ctx.save();ctx.beginPath();ctx.moveTo(350,0);ctx.lineTo(1100,0);ctx.lineTo(1100,120);ctx.quadraticCurveTo(720,100,350,120);ctx.closePath();ctx.clip();paint(model);ctx.restore()

}

let titleSand
// The rim ticket belongs to the profile, independent of a particular save or balance revision.
const ticketKey='crab-bucket-rim-v1'
let cachedTicket
function rimTicket(){
 try{
  const saved=JSON.parse(localStorage.getItem(ticketKey)||'null')
  if(Number.isInteger(saved)&&saved>=0&&saved<=4294967295)return cachedTicket=saved
 }catch{}
 return cachedTicket??storeTicket()
}
function storeTicket(){
 cachedTicket=Math.floor(Math.random()*4294967296)
 try{localStorage.setItem(ticketKey,JSON.stringify(cachedTicket))}catch{}
 return cachedTicket
}
function qualifyNextRun(){
 if(!journey?.speciesRun||journey.rolledNext)return
 if(rimTicket()===journey.appearanceSeed)storeTicket()
 journey.rolledNext=true
}
function openBeach(){
 if(!titleSand&&bg.toDataURL){
  titleSand=layer(1440,810)
  const c=titleSand.getContext('2d')
  c.save();c.beginPath()
  for(const [x,y] of [[0,583],[170,577],[414,596],[446,764],[530,793],[916,793],[969,764],[998,592],[1198,598],[1440,613],[1440,810],[0,810]])c.lineTo(x,y)
  c.closePath();c.clip()
  c.drawImage(plainShore,0,337,1440,473,0,570,1440,240)
  ellipse(c,715,748,369,39,'#79451d70')
  c.restore()
 }
 $('rosterOpen').textContent='Species'
 rimSeed=rimTicket();chosenBody=rollSpecies(rimSeed);climber=null
 walkers=[];beachTime=-1
 const label=$('clearedCount')
 label.textContent=escapees.length?escapees.length+(escapees.length===1?' escapee':' escapees'):''
 walkBeach(performance.now())
}
function walkBeach(ms){
 if(ms-beachTime<14&&beachTime>=0)return
 const still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 if(still&&beachTime>=0){climb(0);return}
 beachTime=ms
 const ctx=$('walkers').getContext('2d'),t=still?0:ms/1000
 ctx.clearRect(0,0,1440,810)
 if(titleSand)ctx.drawImage(titleSand,0,0)
 climb(t)
 if(!guest){
  const layerCrab=layer(300,226),pen=layerCrab.getContext('2d')
  guest={model:build(3,[],null,27),tile:layerCrab,pen,img:pen.createImageData(300,226),depth:new Float32Array(300*226)}
 }
 const phase=t*.63,x=214+85*sin(phase),y=758+9*cos(2*phase)
 ellipse(ctx,x,y,103,12,'#93541899')
 render(guest.model,300,226,guest.img.data,guest.depth,.56*cos(phase),.14,1.17,t,5)
 guest.pen.putImageData(guest.img,0,0)
 ctx.drawImage(guest.tile,x-150,y-193-2*(1-cos(t*16)))
 if(!escapees.length){
  if(!guest.friend)guest.friend=build(1,[],null,82)
  const fx=1226-68*sin(phase),fy=732+9*sin(phase*2)
  ellipse(ctx,fx,fy,90,11,'#93541899')
  render(guest.friend,300,226,guest.img.data,guest.depth,-.4*cos(phase),.14,1.17,t+.5,5)
  guest.pen.putImageData(guest.img,0,0)
  ctx.drawImage(guest.tile,fx-150,fy-193-2*(1-cos(t*16+8)))
  return
 }
 const count=min(escapees.length,8)
 for(let i=0;i<count;i++){
  const lane=i>>1,side=i%2,period=10+lane*.84,phase=t/period+i*.37
  const idx=(escapees.length-1-i-(escapees.length>8?Math.floor(t/12)*8%escapees.length:0)+escapees.length*2)%escapees.length
  const saved=escapees[idx]
  let w=walkers[i]
  if(w?.id!==saved.id){
   const tile=layer(284,216),pen=tile.getContext('2d')
   w=walkers[i]={id:saved.id,model:build(saved.k,saved.gear,null,saved.look),tile,pen,img:pen.createImageData(284,216),depth:new Float32Array(284*216)}
  }
  const wave=cos(phase*2*PI),stride=sin(phase*2*PI)
  const x=(side?1219:221)+(side?-1:1)*wave*68,y=(side?(count<3?718:628+lane*47):615+lane*24)+9*sin(phase*4*PI)
  const scale=side?(count<3?1.02:.69+lane*.053):.65
  ellipse(ctx,x,y,75*scale,11*scale,'#7b47196b')
  render(w.model,284,216,w.img.data,w.depth,(side?1:-1)*(.12+.57*stride),.16,1,t+i,5)
  w.pen.putImageData(w.img,0,0)
  ctx.drawImage(w.tile,x-142*scale,y-(174+4*abs(sin(t*8+i)))*scale,284*scale,216*scale)
 }
}
