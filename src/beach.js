// Fit the whole equipped silhouette once per selection, across all camera angles.
function beachFit(nodes,walking=false){
 const origins=[],pitch=walking?.16:.14,vertical=cos(pitch),depth=sin(pitch)
 let low=Infinity,high=-Infinity,radius=0
 for(const node of nodes){
  const origin=add(origins[node.parent]||[0,0,0],node.p)
  origins.push(origin)
  const rotate=node.pitch?rotation([node.pitch,0,0]):null
  for(const point of new Set(node.faces.flatMap(f=>f.slice(0,3)))){
   const [x,y,z]=add(origin,rotate?rotate(point):point)
   const r=Math.hypot(x,z)
   radius=Math.max(radius,r)
   high=Math.max(high,y*vertical+r*depth)
   low=Math.min(low,y*vertical-r*depth)
  }
 }
 const scale=540/8.65
 return {center:(low+high)/(2*vertical),zoom:Math.min((walking?1.18:1.24)/nodes[0].modelScale,(walking?4.8:284/scale)/(high-low),4.1/radius)}
}
// Keep a separate victory record so later loadout changes never dress an old winner.
const escapeKey='crab-bucket-escapees-v1'
let guest=null
let escapees=[],walkers=[],beachTime=-1
let beachOwner=null,visitors=[]
// Sample without replacement once per visit, independently of run and loot seeds.
function sampleVisitors(pool,random=Math.random){
 const limit=Math.min(5,pool.length)
 if(!limit)return []
 const count=1+Math.floor(random()*limit),chosen=new Set()
 for(let i=pool.length-count;i<pool.length;i++){
  const pick=Math.floor(random()*(i+1))
  chosen.add(chosen.has(pick)?i:pick)
 }
 return Array.from(chosen,i=>pool[i])
}
function drawVisitors(ctx,t){
 const count=visitors.length
 for(let i=0;i<count;i++){
  const lane=i>>1,side=i%2,period=10+lane*.84,phase=t/period+i*.37
  const saved=visitors[i]
  let w=walkers[i]
  if(w?.saved!==saved){
   const tile=layer(284,216),pen=tile.getContext('2d')
   w=walkers[i]={saved,model:build(saved.k,saved.gear,null,saved.look),tile,pen,img:pen.createImageData(284,216),depth:new Float32Array(284*216)}
   w.fit=beachFit(w.model,true)
  }
  const wave=cos(phase*2*PI),stride=sin(phase*2*PI)
  const x=(side?1219:221)+(side?-1:1)*wave*68,y=(side?(count<3?718:628+lane*47):615+lane*24)+9*sin(phase*4*PI)
  const scale=side?(count<3?1.02:.69+lane*.053):.65
  const heading=(side?1:-1)*(.12+.57*stride)
  render(w.model,284,216,w.img.data,w.depth,heading,.16,w.fit.zoom,t+i,5,w.fit.center)
  groundPreview(w.pen,w.img,w.model,heading,.9)
  ctx.drawImage(w.tile,x-142*scale,y-194*scale,284*scale,216*scale)
 }
}
function loadEscapees(owner){
 if(beachOwner===owner)return
 beachOwner=owner;escapees=[];walkers=[];visitors=[];staticBeach=false
 if(!owner)return
 try{
  const saved=JSON.parse(localStorage.getItem(escapeKey+'-'+owner)||'[]')
  if(Array.isArray(saved))escapees=saved.filter(x=>x&&names[x.k]&&Array.isArray(x.gear))
 }catch{}
 visitors=sampleVisitors(escapees)
}
function recordEscape(){
 if(!journey.fresh||!journey.profileOwner)return
 const id=journey.escapeId||String(journey.lootSeed)
 if(escapees.some(crab=>crab.id===id))return
 escapees.push({id,crabName:journey.crabName,k:journey.k,gear:wornItems(journey.bag),look:runLook(journey)})
 try{localStorage.setItem(escapeKey+'-'+journey.profileOwner,JSON.stringify(escapees))}catch{progressSaved=false}
}
let gazePoint=null
$('home').onpointermove=e=>{gazePoint=[e.clientX,e.clientY]}
$('home').onpointerleave=()=>gazePoint=null
let climber,rimSeed=0,shoreTime=0,staticBeach=false
function climb(t){
 const c=$('walkers'),ctx=c.getContext('2d')
 if(!climber){
  const model=build(0,[],null,runLook({lootSeed:rimSeed,visual:chosenBody,floor:1})),canvas=layer(420,280),pen=canvas.getContext('2d')
  const eyes=[]
  for(const node of model){
   if(node.name.startsWith('Eye_')){
    const points=new Set(node.faces.filter(f=>f[3]==='09090d').flatMap(f=>f.slice(0,3)))
    for(const p of points)eyes.push([p,...p])
   }
  }
  const arms=model.map(n=>n.name.startsWith('Claw_')?n:{...n,faces:[]})
  climber={model,arms,eyes,canvas,pen,img:pen.createImageData(420,280),depth:new Float32Array(420*280)}
 }
 const {model,arms,eyes,canvas,pen,img,depth}=climber
 const dy=18,dx=sin(t*2)*4
 const rect=c.getBoundingClientRect(),x=gazePoint?(gazePoint[0]-rect.left)*1440/rect.width-710:0,y=gazePoint?(gazePoint[1]-rect.top)*810/rect.height-45:150
 const amount=.108/max(60,Math.hypot(x,y))
 for(const [p,u,v] of eyes){p[0]=u+x*amount*model[0].modelScale;p[1]=v-y*amount*model[0].modelScale}
 function paint(nodes){
  render(nodes,420,280,img.data,depth,0,0,(chosenBody===14?1.34:chosenBody===5?1.01:1.10)/model[0].modelScale,t,6,model[1].p[1])
  pen.putImageData(img,0,0)
  ctx.drawImage(canvas,510+dx,(chosenBody===14?-47:-34)+dy)
 }
 // Project the inner front rim into the 1440 x 810 character layer.
 ctx.save();ctx.beginPath();ctx.moveTo(339.75,0);ctx.lineTo(1100.25,0)
 ctx.lineTo(720+380.25,101)
 for(let i=0;i<=16;i++){
  const q=i*PI/16
  ctx.lineTo(720+380.25*cos(q),101+380.25*sin(.065)*sin(q))
 }
 ctx.closePath();ctx.clip();paint(model);ctx.restore()
 // Only claws cross the lip. Legs stay in the rim-clipped body pass.
 ctx.save();ctx.beginPath();ctx.rect(0,0,1440,154);ctx.clip();paint(arms);ctx.restore()
 climber.frame={dx,dy,t,base:chosenBody===14?-47:-34,zoom:chosenBody===14?1.34:chosenBody===5?1.01:1.10}

}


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
// Cosmetic only. Skip the previous visitor without rerolling the player's rim ticket.
function tidalSpecies(previous,count,random=Math.random){
 const skip=Number.isInteger(previous)&&previous>=0&&previous<count&&count>1
 const index=Math.floor(random()*(count-Number(skip)))
 return skip&&index>=previous?index+1:index
}
function openBeach(){
 const index=tidalSpecies(guest?.index,bodies.length)
 const model=build(0,[],null,{index,key:Math.floor(Math.random()*4294967296)})
 const tile=layer(300,226),pen=tile.getContext('2d')
 guest={index,model,fit:beachFit(model,true),tile,pen,img:pen.createImageData(300,226),depth:new Float32Array(300*226)}
 $('rosterOpen').textContent='Species'
 rimSeed=rimTicket();chosenBody=rollSpecies(rimSeed);climber=null
 visitors=sampleVisitors(escapees)
 walkers=[];beachTime=-1;staticBeach=false;gazePoint=null
 const label=$('clearedCount')
 label.textContent=escapees.length?escapees.length+(escapees.length===1?' escapee':' escapees'):''
 walkBeach(performance.now())
}
function walkBeach(ms){
 if($('memorial')?.classList?.contains('submerged'))return
 const still=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 if(still&&staticBeach)return
 if(!still&&beachTime>=0&&ms-beachTime<15)return
 const c=$('walkers')
 if(!c.clientWidth||!c.clientHeight)return
 if(!still&&beachTime>=0)shoreTime+=Math.min(50,Math.max(0,ms-beachTime))/1000
 const t=shoreTime,ctx=c.getContext('2d')
 if(beachTime<0||still!==staticBeach)lastOcean=-1
 staticBeach=still;beachTime=ms
 titleWater(t)
 ctx.clearRect(0,0,1440,810)
 climb(t)
 drawVisitors(ctx,t)
 const phase=t*.63,x=214+85*sin(phase),y=758+9*cos(2*phase)
 const heading=.56*cos(phase)
 render(guest.model,300,226,guest.img.data,guest.depth,heading,.14,guest.fit.zoom,t,5,guest.fit.center)
 groundPreview(guest.pen,guest.img,guest.model,heading,.86)
 ctx.drawImage(guest.tile,x-150,y-194)
 if(!visitors.length){
  if(!guest.friend){
   const tile=layer(300,226),pen=tile.getContext('2d')
   guest.friend={model:build(guest.index===1?3:1,[],null,82),tile,pen,img:pen.createImageData(300,226),depth:new Float32Array(300*226)}
  }
  const friend=guest.friend
  const fx=1226-68*sin(phase),fy=732+9*sin(phase*2)
  ellipse(ctx,fx,fy,90,11,'#93541899')
  render(friend.model,300,226,friend.img.data,friend.depth,-.4*cos(phase),.14,1.17,t+.5,5)
  friend.pen.putImageData(friend.img,0,0)
  ctx.drawImage(friend.tile,fx-150,fy-193-2*(1-cos(t*16+8)))
  return
 }

}

const crabLetters={"3":"M0 1L25 0L30 5V15L25 20L30 24V35L25 40H0V31H20V24H8V16H20V9H0Z","C":"M0 21L10 1L30 -8L51 0L45 11L42 9L39 13L34 10L31 16L25 14L22 20L14 21L22 23L25 28L30 25L34 29L39 25L46 34L29 41L14 36L7 41Z","R":"M0 40V1L21 0L29 6V19L23 24L32 37L20 41L11 26V40ZM11 10V18L18 17V10Z","A":"M0 40L8 1L24 0L33 39L21 40L20 33H12L11 40ZM13 24H19L16 10Z","B":"M0 40V1L21 0L29 6V16L25 20L31 24V34L24 40ZM11 9V16H18V9ZM11 24V31H19V24Z","U":"M0 0L11 1V28L15 31L19 28V0L30 1V32L22 40H8L0 33Z","K":"M0 40V0H11V15L21 0L32 3L20 20L32 37L20 41L11 26V40Z","E":"M0 39V1H26V10H11V16H23V24H11V30H27V40Z","T":"M0 0H32V11H22V40H10V11H0Z","S":"M31 1L30 11H12V15L26 17L31 22V34L25 40H0V30H20V26L6 24L0 18V7L7 0Z","L":"M0 0H11V30H29V40H0Z","M":"M0 40V0H10L16 15L22 0H32V40H22V21L16 33L10 21V40Z","Z":"M0 0H30V9L13 30H31V40H0V31L17 10H0Z","O":"M0 7L7 0H25L32 7V33L25 40H7L0 33ZM11 10V30H21V10Z","N":"M0 40V0H10L22 21V0H32V40H22L10 20V40Z","D":"M0 40V0H22L31 9V31L22 40ZM11 10V30H20V10Z","G":"M30 0L29 10H11V30H21V25H16V17H31V34L25 40H7L0 33V7L7 0Z","V":"M0 0H11L16 27L21 0H32L23 40H9Z","Y":"M0 0H12L16 13L21 0H33L22 24V40H11V24Z","P":"M0 40V0H24L31 7V21L24 27H11V40ZM11 9V18H20V9Z","!":"M0 0H12L10 26H2ZM1 30H11V40H1Z"}
function crabFont(name,theme='crab'){
 const glyph=crabLetters
 const more={'?':'0220608285575838365453333404 39595c3c',J:'50808c0c0606363959',Q:'20828a8c6c5a2c0c0200 33535838',X:'0030455080658c5c473c0c25',W:'002026445660808c6c483c0c',Z:'0080833859898c0c0933',"-":'05858707',"'":'20604323',".":'39595c3c'}
 const colors=({buried:['#fff7ce','#ffbd76','#ff735e','#aa294e'],idol:['#eeffc5','#baff33','#62cc19','#157042'],pearl:['#e2ffff','#65d6ff','#b2f5ff','#284eb3'],wreck:['#b5fff0','#11e3c3','#049b9d','#005066'],smith:['#FFD078','#FF8A24','#D83B15','#84260f'],witch:['#ffc6fd','#c074ff','#fcaaff','#682398'],gold:['#ffed58','#ffad08','#fff9bc','#b05408'],green:['#baff54','#55ed6b','#12c294','#065558'],red:['#ff9c66','#ff412d','#e51447','#700d33'],sand:['#fffce7','#ffe6a0','#fffae3','#e19439'],crab:['#ff912f','#ff5920','#fff0b9','#97202b']})[theme]||['#ff912f','#ff5920','#fff0b9','#97202b']
 const id='crab-font-'+(++crabFont.count)+'-fill',letters=name.toUpperCase().replace(/[<>&"]/g,'')
 let x=6,edge='',face=''
 for(const ch of letters){
  if(ch===' '){x+=15;continue}
  const code=more[ch]||(typeof arcadeGlyphs!=='undefined'&&arcadeGlyphs[ch])
  const d=glyph[ch]||(code&&code.split(' ').map(p=>p.match(/../g).map(([a,b],i)=>(i?'L':'M')+parseInt(a,16)*3.75+' '+parseInt(b,16)*3.33).join('')+'Z').join('')),tr='translate('+x+' '+(ch==='C'?11:9)+')'
  if(!d){
   const label='<text transform="'+tr+'" x="15" y="39" font-family="system-ui" text-anchor="middle" font-weight="1000" font-size="44">'+ch+'</text>'
   edge+=label;face+='<g fill="url(#'+id+')">'+label+'</g>';x+=38;continue
  }
  edge+='<path transform="'+tr+'" d="'+d+'"/>'
  face+='<g transform="'+tr+'"><path d="'+d+'" fill="url(#'+id+')"/><clipPath id="'+id+'-clip-'+x+'"><path clip-rule="evenodd" d="'+d+'"/></clipPath><g clip-path="url(#'+id+'-clip-'+x+')"><path fill="#fff7af" opacity=".44" d="M0 -9H52V2L9 6L0 14Z M0 0L6 6L3 36L0 41Z"/><path fill="#95221d" opacity=".19" d="M32 0L25 9L29 24L18 42H34Z M0 40L12 33L27 40Z"/><path fill="#fff" opacity=".2" d="M0 25L35 12L14 25Z"/></g></g>'
  x+=ch==='C'?52:ch==='!'?16:ch==='E'?31:36
 }
 return '<svg class="crabFont" aria-label="'+letters+'" role="img" viewBox="0 0 '+(x+3)+' 62" fill-rule="evenodd" stroke-linejoin="round"><defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+colors[0]+'"/><stop offset=".4" stop-color="'+colors[1]+'"/><stop offset="1" stop-color="'+colors[2]+'"/></linearGradient></defs>'+[[5,6,'#080913'],[0,6,'#080913'],[4,1,colors[3]]].map(([y,w,c])=>'<g transform="translate(0 '+y+')" fill="'+c+'" stroke="'+c+'" stroke-width="'+w+'">'+edge+'</g>').join('')+face+'</svg>'
}
crabFont.count=0

$('flap').querySelector('strong').innerHTML=crabFont('Sack')
$('home').insertAdjacentHTML?.('beforeend','<span class="buildLabel">v'+$('gameVersion').textContent+'</span><div class="creatorCredit"><span>Created by</span>'+crabFont('str33m3r')+'</div>')

// Tide pool and shoreline. Eight bars of plucked chords, bass and surf.
;(()=>{
 const scores={home:{tempo:78,roots:[50,45,47,43,50,42,43,45],lead:[9,14,16,21,16,14,9,7,4,7,9,14,16,9,7,4]},shore:{tempo:104,roots:[55,50,52,48,55,52,48,50],lead:[7,12,16,14,12,9,7,4,7,9,11,14,16,12,7,9]}}
 let bus,track,step=0,next=0
 function sync(){
  if(!ctx||ctx.state!=='running')return
  const id=muted||document.hidden?'':$('home').open?'home':journey?bucketBiome().id:''
  const now=ctx.currentTime
  if(track!==id){
   if(bus){const old=bus;old.gain.setTargetAtTime(0,now,.065);setTimeout(()=>old.disconnect(),600)}
   track=id;step=0;next=now+.05;bus=null
   if(!id)return
   bus=ctx.createGain();bus.gain.value=.42;bus.connect(mixOutput())
  }
  if(!bus)return
  const score=scores[id]||scores.shore,dt=30/score.tempo
  if(next<now)next=now+.02
  while(next<now+.28){
   const bar=step>>3,i=step%8,root=score.roots[bar],home=id==='home'
   function note(key,amp,len,wave='sine',attack=.013){
    const osc=ctx.createOscillator(),vol=ctx.createGain()
    osc.type=wave;osc.frequency.value=440*2**((key-69)/12)
    osc.connect(vol);vol.connect(bus)
    vol.gain.setValueAtTime(0,next);vol.gain.linearRampToValueAtTime(amp,next+attack)
    vol.gain.exponentialRampToValueAtTime(.0001,next+len)
    osc.start(next);osc.stop(next+len+.01)
   }
   if(!i){
    note(root-12,.13,dt*9,'sine',.085)
    const length=Math.floor(ctx.sampleRate*dt*8),buf=ctx.createBuffer(1,length,ctx.sampleRate),data=buf.getChannelData(0)
    let v=0
    for(let k=0;k<length;k++){v=.95*v+.05*(Math.random()*2-1);data[k]=v*.36*Math.sin(Math.PI*k/length)**2}
    const surf=ctx.createBufferSource();surf.buffer=buf;surf.connect(bus);surf.start(next)
   }
   if(i%2===(home?0:1))note(root+[0,7,12,7][i>>1],.056,dt*5,'triangle')
   if(i===0||i===(home?5:3)||!home&&i===6){
    const pitch=(home?50:55)+score.lead[(bar*2+(i?1:0))%16]
    note(pitch,.078,dt*5);note(pitch+12,.02,dt*1.3)
   }
   step=(step+1)%64;next+=dt
  }
 }
 setInterval(sync,100)
 document.addEventListener('visibilitychange',sync)
 $('sound').addEventListener('click',sync)
})()
