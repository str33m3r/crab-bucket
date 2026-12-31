// Standard PvE floors use a copy of the sandbox loadout.
// Persistent, independently seeded run identity. Combat and loot RNG stay untouched.
const bucketBiomes=[{id:'shore',name:'Sand Bucket',sand:1}]
function bucketBiome(){return bucketBiomes.find(b=>b.id===journey?.biome)||bucketBiomes[0]}
const punNames=['Clawdia','Sir Pinch-a-Lot','Clawrence','Shellvis','Clawdius','Sandy Claws','Crabigail','Shellby','Crabraham','Snip Diesel','Crabriella','Pinch Charming','Shellton','Clawford','Shelldon','Crabatha','Clawdia Jean','Shellma','Pinchard','Snapoleon','Clawbert','Crabriel','Clawrence Jr','Shellvester','Clawdelia','Pinch Perkins','Clawdia Mae','Snap Jack','Crabulous Maximus','Shellshock Holmes','Clawdette','Clawson']
function cleanName(s){
 return Array.from(String(s||'').normalize('NFC').replace(/[<>&"\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/\s+/g,' ')).slice(0,22).join('')
}
const oceanNames=['Fin Diesel','Gill Murray','Sandy Cheekshell','Reel Slim Shady','Salmon Ella','Ray Charles','Marlin Brando','Tide Turner','Coral Singer','Bait Midler','Buoy George','Kelp Me','Shelly Shore','Captain Current','Mussel Hustle','Tuna Turner','Squid Vicious','Sea Minor','Codfather','Wade Pool','Sea Biscuit','Hali Butters','Billow Smith','Gillbert','Wave Dave','Reef Witherspoon']
function identifyRun(run){
 const seed=run.lootSeed>>>0
 const family=run.visual<10?punNames:run.visual<=11?
 ['Shrimply Red','Prawn Solo','Prawn Star','Shrimp Bizkit','Prawn Connery','Shrimpossible','Prawn Jovi','Krill Bill','Scampi Davis Jr','Shrimp Shady']:
 run.visual<=13?['Lob Ross','Lob Marley','Clawster','Lobert De Niro','Lob Dylan','Bisque Taker']:
 run.visual===14?['Shell Speed','Turt Reynolds','Turt Cobain','Slow Moe','Turtle Recall','Shelly Long','Turt Russell','Snap Van Winkle','Shell Yeah']:
 ['Octavia','Ink Floyd','Octo Pocus','Tentacool','Arms McGee','Inky Minaj','Octo Mom','Eight Ball','Ink Sinatra','Suction Cup Sid']
 const pool=appearanceMix(seed^0xa735)%4!==0?family:oceanNames
 run.crabName=cleanName(run.crabName)||pool[appearanceMix(seed^0xc1a0)%pool.length]
 run.biome??=bucketBiomes[(appearanceMix(seed^0x53ea)>>>0)%bucketBiomes.length].id
}
function fallenRecord(run){
 return {format:'Crab Bucket 1',name:cleanName(run.crabName),visual:run.visual,floor:run.floor,key:runLook(run).key,giant:run.mutations.includes('gigantism'),gear:wornItems(run.bag)}
}
function validateGuest(r){
 if(r?.format!=='Crab Bucket 1'||!Number.isInteger(r.visual)||!bodies[r.visual]||!Number.isInteger(r.key)||!Number.isInteger(r.floor)||r.floor<1||r.floor>50||typeof r.name!=='string'||!cleanName(r.name))return null
 const oct=r.visual===15
 if(!Array.isArray(r.gear)||r.gear.length!==(oct?28:7))return null
 const gear=r.gear.slice()
 for(let j=0;j<gear.length;j++){
  const id=gear[j]
  if(id===null)continue
  if(typeof id!=='string'||!Object.hasOwn(definitions,id)||!definitions[id].Slot||!(oct?tentacles.includes(j)&&definitions[id].Slot==='Claw':catalog[id][1].includes(j)))return null
 }
 const look={index:r.visual,key:r.key>>>0,giant:r.giant===true}
 if(!gripPlan(gear,look))return null
 return {format:r.format,name:cleanName(r.name),visual:r.visual,floor:r.floor,key:look.key,giant:look.giant,gear}
}
// Faceted granite with inset front, chamfered shoulders and a wider foot.
function graveStone(ctx,x,y,width,yaw){
 const {node,face,strip,box}=shopMesh()
 const outline=[[-1,-.74],[-1,.35],[-.86,.6],[-.54,.78],[-.19,.85],[.28,.84],[.63,.74],[.9,.52],[1,.29],[1,-.74]]
 const ring=(k,z)=>outline.map(([a,b])=>[a*k,b*k,z])
 const rear=ring(.99,-.34),rim=ring(1,.19),front=ring(.9,.32)
 for(let i=0;i<outline.length;i++){
  const j=(i+1)%outline.length
  strip(rear[i],rear[j],rim[j],rim[i],'424969')
  strip(rim[i],rim[j],front[j],front[i],['7383aa','a8bad1','bbc9df','dae3f6','c3d7ed','b0c6df','8191b3','69779b','566481','556482'][i])
  face(front[i],front[j],[0,.01,.345],i%3===0?'92a3bb':'9aaac4')
 }
 box(0,-.71,0,1.07,.093,.4,'647498')
 box(0,-.84,0,1.14,.06,.45,'4c5979')
 face([-.63,.66,.357],[-.43,.48,.357],[-.48,.47,.357],'56678c')
 face([-.48,.49,.36],[-.43,.48,.36],[-.54,.37,.36],'56678c')
 face([.88,-.31,.357],[.88,-.22,.357],[.64,-.42,.357],'657698')
 const tile=layer(540,424)
 shopCanvas(tile)([node],3.5,yaw,.12,0)
 ellipse(ctx,x,y+width*.27,width*.45,width*.05,'#08163288')
 ctx.drawImage(tile,x-width/2,y-width*.393,width,width*.786)
 if(width<200){
  ctx.save();ctx.translate(x+Math.sin(yaw)*width*.1,y)
  ctx.scale(Math.cos(yaw),1);ctx.font='1000 '+width*.153+'px system-ui';ctx.textAlign='center'
  ctx.fillStyle='#c4d2e6';ctx.fillText('RIP',0,width*.065)
  ctx.fillStyle='#364363';ctx.fillText('RIP',0,width*.051);ctx.restore()
 }
 for(const d of [-1,1]){
  const point=(u,v)=>[x+d*u*width,y+(v+.055)*width]
  poly(ctx,'#71657a',point(.22,.28),point(.41,.236),point(.51,.28))
  poly(ctx,'#968591',point(.22,.28),point(.41,.236),point(.34,.28))
 }
}
// Build a celestial layer large enough to turn around the center of the horizon.
function graveSky(){
 const sky=layer(1480,1480),ctx=sky.getContext('2d')
 ctx.translate(740,740)
 let seed=752
 const random=()=>{seed=appearanceMix(seed+1);return (seed>>>0)/4294967296}
 for(let i=0;i<810;i++){
  const x=random()*1480-740,y=random()*740-740,r=.65+random()*1.5
  poly(ctx,i%3?'#d6ebffaf':'#fffde9',[x-r,y],[x,y-r],[x+r,y],[x,y+r])
  if(i%18===0)poly(ctx,'#e6faff',[x-5,y],[x-1,y-1],[x,y-6],[x+1,y-1],[x+5,y],[x+1,y+1],[x,y+6],[x-1,y+1])
 }
 ctx.translate(210,-144)
 const halo=ctx.createRadialGradient(0,0,43,0,0,142)
 halo.addColorStop(0,'#9cdcff75');halo.addColorStop(1,'#7badff00')
 ctx.fillStyle=halo;ctx.fillRect(-142,-142,284,284)
 // Triangulated lunar surface with a cool shaded limb.
 const ring=(r,n,phase)=>Array.from({length:n},(_,j)=>{
  const a=j*2*PI/n+phase
  return [cos(a)*r,sin(a)*r]
 })
 const edge=ring(49,14,.11),mid=ring(33,14,.26),core=ring(15,14,.04)
 const facet=(a,b,c)=>{
  const shade=(a[0]+b[0]+c[0]+a[1]+b[1]+c[1])/180
  const tone=['#fffde5','#fff6cf','#ffefbc','#f6dfad','#ded6bb','#c1c6c9'][Math.min(5,Math.max(0,Math.floor(1.45+shade*2.7+random()*1.6)))]
  poly(ctx,tone,a,b,c);ctx.closePath();ctx.strokeStyle=tone;ctx.lineWidth=.8;ctx.stroke()
 }
 for(let j=0;j<14;j++){
  const k=(j+1)%14
  for(const [outer,inner] of [[edge,mid],[mid,core]]){
   facet(outer[j],outer[k],inner[j]);facet(inner[j],inner[k],outer[k])
  }
  facet(core[j],core[k],[0,0])
 }
 for(const [x,y,r] of [[-20,-10,9],[-9,2,4],[18,16,7],[14,-25,5]]){
  poly(ctx,'#b5a88366',...ring(r,6,.3).map(([u,v])=>[x+u,y+.84*v]))
  poly(ctx,'#fffce788',[x-r,y],[x,y+r],[x+r,y],[x,y+r*.45])
 }
 return sky
}
function moonlitShore(ctx,sky){
 shoreCamera(ctx,6,0,0,true)
 ctx.fillStyle=grad(ctx,0,322,'#030928','#182254','#655a9c')
 ctx.fillRect(0,0,1280,322)
 ctx.drawImage(sky,-100,-418)
 // Recolor the actual tidal mesh, including the foam and sand boundary.
 const surface=ctx.getImageData(0,322,1280,398),p=surface.data
 for(let i=0;i<p.length;i+=4){
  const water=p[i+2]>p[i]
  p[i]=water?8+p[i]*.48:p[i]*.35
  p[i+1]*=water?.46:.4
  p[i+2]=water?p[i+2]*.6:66+p[i+2]*.51
 }
 ctx.putImageData(surface,0,322)
}
// The reflection follows the rotating moon rather than the scrolling sand.
function lunarPath(ctx,turn){
 const angle=(1-turn)*PI
 const height=144*cos(angle)-210*sin(angle)
 if(height<=0)return
 ctx.save()
 ctx.globalAlpha=ease(height/85)
 ctx.translate(210*cos(angle)+144*sin(angle)-210,0)
 for(let i=0;i<32;i++){
  const y=325+i*4.7,x=850+sin(i*7.6)*(12+i*1.55),w=12+13*cos(i*3.5)+i*.76
  poly(ctx,i%3?'#87d9ff80':'#fff8ccbc',[x-w,y],[x+w,y-1],[x+w*.38,y+2+i*.05])
 }
 ctx.restore()
}
// Move one beach-width along the shoreline. Scrubbing the same timeline
// backwards keeps the shore, sunset and stones aligned on the return trip.
function beachPan(page,sky){
 const scene=page.querySelector('.scene'),stones=page.querySelector('.stones')
 const slide=layer(1280,720),c=slide.getContext('2d')
 const shore=layer(1280,720);shore.getContext('2d').drawImage(scene,0,0)
 slide.className='shorePan';slide.setAttribute('aria-hidden','true')
 page.prepend(slide)
 const extension=layer(1280,720),day=extension.getContext('2d')
 const clouds=layer(1280,322),bucket=layer(1280,720)
 let position=0,frame=0,back=false,last
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function prepare(){
  // Separate the bucket and clouds once per trip using the same camera and time.
  shoreCamera(day,lastOcean,0,0,true)
  const clear=clouds.getContext('2d'),front=bucket.getContext('2d')
  clear.fillStyle=grad(clear,0,410,'#298de9','#5ed6ff','#defaff')
  clear.fillRect(0,0,1280,322)
  const base=clear.getImageData(0,0,1280,322).data
  const air=day.getImageData(0,0,1280,720),fg=$('tideScene').getContext('2d').getImageData(0,0,1280,720)
  for(let i=0;i<fg.data.length;i+=4){
   if(fg.data[i]===air.data[i]&&fg.data[i+1]===air.data[i+1]&&fg.data[i+2]===air.data[i+2])fg.data[i+3]=0
   if(i<base.length&&Math.abs(air.data[i]-base[i])<4)air.data[i+3]=0
  }
  clear.putImageData(air,0,0);front.putImageData(fg,0,0)
 }
 function paint(t){
  const u=ease((t-.1)/.76),x=Math.round(1280*u)
  if(!sky){
   c.drawImage($('tideScene'),x,0)
   c.drawImage($('walkers'),x,0,1280,720)
   c.drawImage(scene,x-1280,0)
   c.drawImage(stones,x-1280,0)
   slide.style.opacity=String(ease(t/.1))
   page.style.setProperty('--arrival',ease((t-.86)/.14))
   return
  }
  const turn=ease((t-.15)/.72),night=ease((u-.47)/.52),dusk=Math.sin(PI*turn)
  c.drawImage($('tideScene'),-x,0)
  c.save();c.translate(2560-x,0);c.scale(-1,1);c.drawImage(extension,0,0);c.restore()
  c.globalAlpha=.38*dusk;c.fillStyle='#f89965';c.fillRect(0,322,1280,398)
  c.globalAlpha=night
  c.drawImage(shore,0,322,1280,398,1280-x,322,1280,398)
  if(x<1280){
   c.save();c.scale(-1,1)
   c.drawImage(shore,0,322,1280-x,398,x-1280,322,1280-x,398);c.restore()
  }
  c.save();c.beginPath();c.rect(0,0,1280,322);c.clip()
  c.globalAlpha=1
  c.fillStyle=grad(c,0,410,'#298de9','#5ed6ff','#defaff');c.fillRect(0,0,1280,322)
  c.globalAlpha=dusk;c.fillStyle=grad(c,0,322,'#47266e','#dc6889','#ffbc65');c.fillRect(0,0,1280,322)
  c.globalAlpha=ease((turn-.37)/.63);c.fillStyle=grad(c,0,322,'#030928','#182254','#655a9c');c.fillRect(0,0,1280,322)
  c.translate(640,322);c.rotate(-PI*turn)
  c.globalAlpha=1-ease(turn/.62);c.drawImage(clouds,-640,-322)
  c.globalAlpha=ease(turn/.42);c.rotate(PI);c.drawImage(sky,-740,-740)
  c.restore()
  c.globalAlpha=1;lunarPath(c,turn);c.drawImage(bucket,-x,0)
  c.drawImage($('walkers'),-x,0,1280,720)
  c.drawImage(stones,1280-x,0)
  slide.style.opacity=String(ease(t/.1))
  page.style.setProperty('--arrival',ease((t-.86)/.14))
 }
 function finish(){
  if(back){page.close();return}
  if(sky)lunarPath(scene.getContext('2d'),1)
  slide.hidden=true;page.classList.remove('panning')
  page.style.removeProperty('--arrival')
 }
 function tick(now){
  if(!page.open)return
  const dt=last==null?0:Math.min(80,now-last)
  last=now
  position=Math.min(1,Math.max(0,position+(back?-1:1)*dt/1550))
  if(reduced.matches||position===(back?0:1))return finish()
  paint(position)
  frame=requestAnimationFrame(tick)
 }
 function start(){
  if(reduced.matches)return finish()
  if(sky)prepare()
  page.classList.add('panning');slide.hidden=false
  last=null;paint(position);frame=requestAnimationFrame(tick)
 }
 function leave(){
  if(back)return
  back=true;cancelAnimationFrame(frame);start()
 }
 page.oncancel=e=>{e.preventDefault();leave()}
 page.querySelector('.graveBack').onclick=leave
 page.addEventListener('close',()=>cancelAnimationFrame(frame),{once:true})
 if(reduced.matches)position=1
 start()
}
function showGraves(escaped=false){
 const page=document.createElement('dialog')
 page.id='memorial';page.classList.toggle('escaped',escaped);page.setAttribute('aria-label',escaped?'Beach':'Graveyard')
 document.body.append(page)
 page.onclose=()=>page.remove()
 page.innerHTML='<canvas class="scene" width="1280" height="720"></canvas><canvas class="stones" width="1280" height="720"></canvas><div class="heading">'+crabFont(escaped?'Beach':'Graveyard')+'</div><button class="graveBack">Back</button><div class="panel records"><div class="cap">'+(escaped?'Escaped':'Fallen')+' crabs</div><div class="names"></div></div><button class="spirit" aria-label="Drag or use arrow keys to rotate. Click to inspect equipment." hidden></button><div class="nameplate"></div><div class="panel info"></div><div class="summary" hidden></div>'
 const q=s=>page.querySelector(s)
 page.showModal()
 const ctx=q('.scene').getContext('2d')
 if(!escaped){
  const sky=graveSky()
  moonlitShore(ctx,sky)
  graveStone(q('.stones').getContext('2d'),640,542,314,-.095)
  beachPan(page,sky)
 }
 let updateBeach=()=>{}
 let selected,tab='Stats',rows=[],cursor,sequence=0
 const info=q('.info'),namesList=q('.names'),spirit=q('.spirit'),plate=q('.nameplate')
 const button=(parent,label,action)=>{
  const b=document.createElement('button');b.textContent=label;b.onclick=action;parent.append(b);return b
 }
 function message(text){
  info.replaceChildren();const p=document.createElement('p');p.textContent=text;info.append(p)
 }
 function graveModel(a){
  return build(0,a.gear,null,{index:a.visual,key:a.key,giant:a.giant,stage:Math.min(4,Math.floor((a.floor-1)/10))})
 }
 const tile=layer(540,390),pen=tile.getContext('2d'),img=pen.createImageData(540,390),depth=new Float32Array(540*390)
 let mesh,angle=0,drag,turned=false,frame=0
 function paint(){
  frame=0
  render(mesh,540,390,img.data,depth,angle,.14,1.24/mesh[0].modelScale,0,3,mesh[1].p[1])
  pen.putImageData(img,0,0)
 }
 function turn(dx){
  angle=(angle+dx)%(2*Math.PI)
  if(!frame)frame=requestAnimationFrame(paint)
 }
 spirit.onpointerdown=e=>{
  if(e.button!==0||drag)return
  turned=false;drag={id:e.pointerId,x:e.clientX,start:e.clientX}
  spirit.setPointerCapture(e.pointerId)
 }
 spirit.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  if(!turned&&Math.abs(e.clientX-drag.start)<4)return
  turned=true;turn((e.clientX-drag.x)*.018);drag.x=e.clientX
 }
 spirit.onpointerup=spirit.onpointercancel=spirit.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null}
 spirit.onkeydown=e=>{
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
   e.preventDefault();turn(e.key==='ArrowRight'?.25:-.25)
  }
 }
 spirit.onclick=e=>{
  if(e.detail&&turned){turned=false;return}
  tab=tab==='Equipment'?'Stats':'Equipment';details()
 }
 const tip=document.createElement('aside')
 tip.className='panel graveTip';tip.hidden=true;tip.role='tooltip';tip.id='graveTip';page.append(tip)
 function hideTip(){tip.hidden=true}
 page.addEventListener('pointerdown',e=>{if(!e.target.closest('.graveItem'))hideTip()})
 page.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape'&&!tip.hidden){e.preventDefault();hideTip()}
 }
 function bindTip(line,id,item,gear){
  line.className='graveItem';line.setAttribute('aria-describedby',tip.id)
  const show=()=>{
   tip.replaceChildren()
   const title=document.createElement('strong'),body=document.createElement('div')
   title.textContent=item.Name
   if(gear)body.innerHTML=itemLines(id,selected.gear)
   else body.textContent=mutationDetails(item)
   tip.append(title,body);tip.hidden=false
  }
  line.onpointerenter=e=>{if(e.pointerType!=='touch')show()}
  line.onpointerleave=e=>{if(e.pointerType!=='touch')hideTip()}
  line.onfocus=line.onclick=show;line.onblur=hideTip
 }
 function details(){
  hideTip()
  const a=selected
  info.replaceChildren()
  const h=document.createElement('h3');h.textContent=bodies[a.visual][0];info.append(h)
  const tabs=document.createElement('div');tabs.className='graveTabs';info.append(tabs)
  for(const label of ['Stats','Equipment','Mutations'])button(tabs,label,()=>{tab=label;details()}).classList.toggle('active',label===tab)
  const content=document.createElement('div');content.className='graveDetails';info.append(content)
  if(tab==='Stats'){
   function heading(text){
    const title=document.createElement('h4')
    title.textContent=text;content.append(title)
   }
   function rowsOfStats(entries,parent=content){
    for(const [label,value] of entries){
     const line=document.createElement('div'),b=document.createElement('b')
     line.textContent=label;b.textContent=value;line.append(b);parent.append(line)
    }
   }
   const facts=[['Floor',a.floor],['Zone',Math.ceil(a.floor/10)],['Fights won',a.wins],['Mini-Barons',a.miniBarons??'—'],['Barons',a.barons]]
   if(!escaped)facts.push(['Killed by',a.killer],['Cause',a.cause])
   facts.push([escaped?'Escaped':'Died',new Date(a.date).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})])
   if(!escaped)heading('Run stats')
   rowsOfStats(facts)
   if(!escaped){
    const {encounters=0,victories=0,rewards=0}=a.defense||{}
    heading('Bounty stats')
    if(victories>=5){
     const badge=document.createElement('strong')
     badge.className='mostWanted';badge.innerHTML='<span>MOST WANTED</span>'
     content.append(badge)
    }
    const grid=document.createElement('section');grid.className='graveBounties';content.append(grid)
    rowsOfStats([['Encounters',encounters],['Players defeated',victories],['Win rate',encounters?Math.round(100*victories/encounters)+'%':'—'],['Items claimed',rewards]],grid)
    if(victories<5){
     const note=document.createElement('p')
     note.textContent=!a.bounty||!a.gear.some(Boolean)?'This crab is outside the bounty pool.':'Defeat 5 hunters to earn Most Wanted.'
     content.append(note)
    }
   }
  }else{
   const gear=tab==='Equipment'
   const mutations=allMutations()
   for(const id of (gear?a.gear:a.mutations).filter(Boolean)){
    const item=gear?definitions[id]:mutations.find(m=>m.ID===id)
    const line=document.createElement('button')
    if(item){line.innerHTML=gear?icon(id):miniature(id);bindTip(line,id,item,gear)}
    const label=document.createElement('span')
    label.textContent=item?.Name||id.replaceAll('_',' ');line.append(label);content.append(line)
   }
   if(!content.childElementCount)content.textContent=gear?'Nothing equipped':'No mutations'
  }
  content.onscroll=hideTip
 }
 function select(a,b){
  selected=a;updateBeach()
  for(const el of namesList.children)el.classList.toggle('active',el===b)
  plate.replaceChildren()
  const title=document.createElement('strong')
  title.textContent=a.name
  if(escaped)title.style.fontSize=Math.min(1.87,18/a.name.length)+'cqw'
  const floor=document.createElement('small');floor.textContent='Floor '+a.floor
  plate.append(title);if(!escaped)plate.append(floor)
  mesh=graveModel(a);angle=-.13
  cancelAnimationFrame(frame);paint()
  spirit.hidden=false;spirit.replaceChildren(tile)
  details()
 }
 function addRow(a){
  const b=button(namesList,'',()=>select(a,b))
  const name=document.createElement('span')
  name.textContent=a.name;b.title=a.name.toUpperCase()
  b.innerHTML=miniature(null,graveModel(a));b.append(name)
  if(!escaped&&a.defense?.victories>=5){
   const badge=document.createElement('i')
   badge.innerHTML=miniature('mapWanted'+a.visual);badge.title='MOST WANTED';b.append(badge)
  }
  if(!selected)select(a,b)
 }
 async function load(more=false){
  const token=++sequence
  if(!more){
   rows=[];selected=null;cursor=undefined;tab='Stats'
   namesList.replaceChildren();plate.replaceChildren();spirit.hidden=true;q('.summary').hidden=true
   message('Loading crabs…')
  }
  namesList.querySelector('.older')?.remove()
  try{
   const result=await playerProfile.history(escaped,cursor)
   if(token!==sequence||!page.open)return
   if(!result){
    q('.records').hidden=true
    message(escaped?'Log in before starting a run to save your escaped crabs on the Beach.':'Log in before starting a run to save your crabs in the Graveyard.')
    button(info,'Log in',()=>{page.close();$('profileOpen').click();$('loginPlayer').click()})
    return
   }
   const {totals,next}=result
   cursor=next
   for(const r of result.rows){
    const a=validateGuest(r)
    if(!a)continue
    const entry={...r,...a}
    rows.push(entry);addRow(entry)
   }
   updateBeach()
   if(cursor)button(namesList,'Older crabs',()=>load(true)).className='older'
   if(!rows.length)message(escaped?'Escape the bucket to bring your first crab to the Beach.':'Your next fallen crab will appear here.')
   if(totals.total){
    const summary=q('.summary');summary.hidden=false
    summary.innerHTML=escaped?'<span>Escaped <b>'+Number(totals.total)+'</b></span>':'<span>Fallen <b>'+Number(totals.total)+'</b></span><span>Avg. floor <b>'+Math.round(totals.average)+'</b></span>'
   }
  }catch{
   if(token!==sequence||!page.open)return
   if(!more)message('Could not load your crabs.')
   button(namesList,'Retry',()=>load(more)).className='older'
  }
 }
 if(escaped){
  const sand=q('.stones').getContext('2d'),slots=[]
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let lastDraw=-Infinity,elapsed=0,dirty=true,roaming=[],nextSwap=14,slot=0,previous=-1
  function hit(e){
   const r=sand.canvas.getBoundingClientRect()
   const x=(e.clientX-r.left)*1280/r.width,y=(e.clientY-r.top)*720/r.height
   return slots.findLast(w=>w.bounds&&Math.abs(x-w.bounds.x)<w.bounds.size*.45&&Math.abs(y-w.bounds.y)<w.bounds.size*.32)
  }
  sand.canvas.onpointermove=e=>sand.canvas.style.cursor=hit(e)?'pointer':''
  sand.canvas.onclick=e=>{
   const w=hit(e)
   if(!w)return
   const b=namesList.children[rows.indexOf(w.crab)]
   if(b){b.click();b.scrollIntoView({block:'nearest'})}
  }
  function refreshWalkers(){
   roaming=rows.filter(a=>a!==selected)
   nextSwap=elapsed+14;slot=0;previous=-1;slots.length=Math.min(slots.length,roaming.length)
   dirty=true
  }
  function stroll(now){
   if(!page.open)return
   const still=reduced.matches
   if(dirty||(!still&&now-lastDraw>=50)){
    if(Number.isFinite(lastDraw)&&!still)elapsed+=Math.max(0,Math.min(100,now-lastDraw))/1000
    lastDraw=now;dirty=false
    ctx.save();ctx.translate(1280,0);ctx.scale(-1,1)
    shoreCamera(ctx,lastOcean,0,0,true);ctx.restore()
    sand.clearRect(0,0,1280,720)
    const count=Math.min(6,roaming.length)
    if(roaming.length>6&&elapsed>=nextSwap){
     roaming.push(roaming[slot]);roaming[slot]=roaming.splice(6,1)[0]
     previous=slot;slot=(slot+1)%6;nextSwap=elapsed+3
    }
    for(let i=0;i<count;i++){
     const lane=i%2,rank=i>>1
     const phase=elapsed/(2.1+.17*i)+i*1.7
     const x=640+(lane?1:-1)*(202+88*sin(phase)),y=519+rank*72+10*cos(2*phase)
     const a=roaming[i]
     let w=slots[i]
     if(!w){
      const tile=layer(160,120),pen=tile.getContext('2d')
      w=slots[i]={tile,pen,img:pen.createImageData(160,120),depth:new Float32Array(19200)}
     }
     if(w.crab!==a){w.crab=a;w.model=graveModel(a)}
     const size=105+rank*22
     w.bounds={x,y:y-size*.24,size}
     sand.globalAlpha=roaming.length>6?Math.min(1,i===slot?(nextSwap-elapsed)*2:i===previous?(elapsed-nextSwap+3)*2:1):1
     ellipse(sand,x,y,size*.33,size*.06,'#97521560')
     render(w.model,160,120,w.img.data,w.depth,(lane?1:-1)*.62*cos(phase),.16,1.18/w.model[0].modelScale,elapsed+i,5,w.model[1].p[1])
     w.pen.putImageData(w.img,0,0)
     sand.drawImage(w.tile,x-size/2,y-size*.62-3*abs(sin(elapsed*8+i)),size,size*.75)
    }
    sand.globalAlpha=1
    if(selected)ellipse(sand,640,566,134,18,'#97521560')
   }
   requestAnimationFrame(stroll)
  }
  updateBeach=refreshWalkers
  stroll(performance.now())
  beachPan(page,null)
 }
 load()
}

const runKey='crab-bucket-path-'+(document.documentElement?.hasAttribute?.('data-fresh')?'fresh-':'')+master.revision
const runStats={Attack:'Attack',Defense:'Defense',HP:'HP',Speed:'Speed',Dodge:'Dodge',Crit:'Critical Chance'}
const rarityOrder=['Common','Rare','Epic','Legendary','Mythic']
const zoneIndex=()=>Math.min(master.Zones.length-1,Math.floor((journey.floor-1)/10))
const currentZone=()=>master.Zones[zoneIndex()]
function chestBonusPercent(floor){
 return [33,40,50,60,75][Math.floor((floor-1)/10)]??33
}
const statText=(key,n)=>'+'+n+(['Speed','Dodge','Crit'].includes(key)?'% ':' ')+runStats[key]
let discardOffer=null,runSaved=true
function displayRun(){
 $('fresh').textContent=journey?'Map':'Fresh Run'

 $('fresh').hidden=false
 $('runButton').hidden=!!journey
 $('homeButton').hidden=!journey
 $('openCatalog').textContent='Catalog'
 $('balance').textContent=journey?.cash??0
 $('runButton').textContent=journey?'End Run':'Start Run'
 $('openCatalog').hidden=!!journey
 $('enter').textContent=journey?(journey.routePicked?'Fight':'Choose route'):'Arena'
 $('runInfo').textContent=journey?bucketBiome().name+' · Floor '+journey.floor+(journey.routePicked?' · vs '+encounterName(journey.path.at(-1)):' · Pick a path')+' • '+pair[0].h+'/'+pair[0].maxHP+' HP'+
  (runSaved?'':' · Session only')+'\n'+Object.entries(journey.stats).map(([k,n])=>statText(k,n)).join(' · '):

  'Fresh Run starts empty · Start Run copies this equipment'
}
function checkpoint(){
 try{
  parkedRun=journey?JSON.stringify(journey):null
  if(journey?.profileOwner)localStorage.setItem(runKey+'-'+journey.profileOwner,parkedRun)
  else if(journey)guestCheckpoint=parkedRun
  else clearCheckpoint()
  runSaved=true
 }catch{runSaved=false}
}
function resumeJourney(){
 let saved
 try{saved=JSON.parse(parkedRun||'null')}catch{return}
 // Map retired test slots in older saves without touching gear or species.
 if(saved){
  for(const field of ['k','rival','originalPlayer','originalRival']){
   if([4,5].includes(saved[field]))saved[field]=0
  }
  if(Array.isArray(saved.path))for(const node of saved.path){
   if([4,5].includes(node?.k))node.k=names[node.visual]?node.visual:0
  }
 }
 if(!saved||!names[saved.k]||!names[saved.rival]||!Array.isArray(saved.bag)||saved.bag.length!==(isOcto(saved)?28:22)||
  saved.bag.some((id,j)=>id!==null&&(!Object.hasOwn(catalog,id)||!accepts(id,j,saved)))||!Number.isInteger(saved.floor)||saved.floor<1||saved.floor>master.Zones.length*10)return
 if(!Array.isArray(saved.mutations)||!Number.isSafeInteger(saved.hp)||saved.hp<1||!Number.isSafeInteger(saved.cash)||!saved.stats||!Number.isInteger(saved.k)||!Number.isInteger(saved.rival))return
 if(!gripPlan(saved.bag,runLook(saved)))return
 journey=saved;identifyRun(journey);journey.guest=validateGuest(journey.guest)
 grantStarter(journey)

 if(journey.offer&&!journey.chest&&!journey.offer.rival)journey.offer=floorOffer()
 if(journey.chest&&journey.offer?.gear&&isOcto()&&definitions[journey.offer.gear]?.Slot!=='Claw')journey.offer.gear=floorOffer().gear

 seed=saved.seed;$('seed').textContent='Seed '+seed
 prepareFloor()
 if(journey.shop)return showShop()
 if(journey.chest&&!journey.offer)lockedRoom();else if(journey.offer)showOffers();else if(journey.clam)offerMutation();else if(!journey.routePicked)showRoute()
}
function prepareFloor(){
 beach(0,bucketBiome().sand)
 spentBag.length=0
 $('s0').selectedIndex=journey.k;$('s1').selectedIndex=journey.rival
 reset()
 if(journey.preFight){const {caffeine,barrier,timed}=journey.preFight;Object.assign(pair[0],{caffeine,barrier,timed})}
}
function leaveJourney(){
 bankDiscoveries(journey)
 const rival=journey.originalRival
 $('s0').selectedIndex=journey.originalPlayer
 journey=null;beach(0);checkpoint();spentBag.length=0
 $('loot').close();$('s1').selectedIndex=rival;reset();openPack();switchTab(false);showHome()
}
$('fresh').onclick=()=>journey?showRoute():startJourney(true)
$('runButton').onclick=()=>startJourney(false)
function startJourney(fresh,appearanceSeed){
 turn=0
 if(journey){
  if(confirm(('End your run? Discoveries will unlock in Corallection and the run cannot be resumed.').toUpperCase()))leaveJourney()
  return
 }

 const originalPlayer=pair[0].k,k=fresh?0:originalPlayer,rival=$('s1').selectedIndex
 // Begin with a fresh copy, including supplies spent in practice.
 restoreSpent()
 if(fresh&&appearanceSeed==null&&typeof document.documentElement!=='undefined'){
  appearanceSeed=rimTicket()
  chosenBody=rollSpecies(appearanceSeed)
 }
 journey={profileOwner:playerProfile.owner(),speciesRun:fresh&&Number.isInteger(appearanceSeed),appearanceSeed,visual:fresh?chosenBody:0,escapeId:Date.now()+'-'+Math.random(),k,rival,originalPlayer,fresh,path:[],routePicked:false,originalRival:rival,seed,lootSeed:Math.floor(Math.random()*4294967296),bag:fresh?Array(22).fill(null):bagFor(k).slice(),mutations:fresh?[]:[...chosenMutations[k]],stats:{},floor:1,cash:0,hp:fresh?master.Fighters[0].HP:stats(k,bagFor(k)).maxHP}
 if(journey.speciesRun){
  grantStarter(journey)
  journey.lootSeed=appearanceMix(appearanceSeed^0x5be19021)
  if(isOcto())journey.bag.push(...Array(6).fill(null))
  if(journey.mutations.includes('starter_royal_inheritance'))journey.bag.splice(0,7,...royalGear(appearanceSeed))
  journey.hp=stats(k,journey.bag).maxHP
 }
 identifyRun(journey)
 prepareFloor();checkpoint();switchTab(false);showRoute()
 $('hint').textContent='Run started · HP and consumables carry forward · Win to earn rewards'
}
function victoryPay(base,bag,random){
 const slots=bag.slice(5,7)
 const coins=slots.filter(id=>id==='gold_doubloon').length
 const kelp=slots.filter(id=>id==='four_leaf_kelp').length
 const lucky=kelp>0&&random()<kelp*.1
 const total=base+Math.ceil(base*(coins*10+piratePayBonus(bag))/100)
 return {pay:total*(lucky?2:1),lucky}
}
function floorOffer(locked=false){
 let n=(journey.lootSeed^Math.imul(journey.floor,2654435761))>>>0
 const random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
 const pick=arr=>arr[Math.floor(random()*arr.length)]
 const zone=currentZone()
 const node=journey.path?.at(-1)
 const rival=!locked&&!journey.chest&&node?.playerCrab?node.guest:null
 const weight=k=>rival&&k==='Common'?zone[k]/2:zone[k]
 function item(gear,exclude){
  const pool=Object.values(definitions).filter(r=>r.ID!==exclude&&!!r.Slot===gear&&(!gear||r.Grip!=="Colossal"||equipTargets(r.ID).length)&&(!gear||!isOcto()||r.Slot==="Claw"))
  const elite=gear&&!locked&&journey.path?.at(-1)?.elite
  const tiers=rarityOrder.filter(k=>(!elite||k!=='Common')&&pool.some(r=>r.Rarity===k))
  let roll=random()*tiers.reduce((sum,k)=>sum+weight(k),0)
  const tier=tiers.find(k=>(roll-=weight(k))<0)||tiers[0]
  return pick(pool.filter(r=>r.Rarity===tier)).ID
 }
 const base=[5,8,12,18,25][zoneIndex()]??25,spread=Math.max(1,Math.round(base*.2))
 const gear=item(true),supply=item(false)
 if(locked){
  const extraGear=random()<.5
  const bonus=random()<chestBonusPercent(journey.floor)/100?item(extraGear,extraGear?gear:supply):null
  return {gear,supply,bonus}
 }
 const valid=Object.keys(runStats).filter(key=>{
  const [before,after]=rewardValues(key,zone[key])
  return before!==after
 })
 const stat=pick(valid.length?valid:['HP'])
 const extra=journey.mutations.includes('starter_jack_of_all_trades')?pick(valid.length?valid:['HP']):null
 const payout=victoryPay(base+Math.floor(random()*(2*spread+1))-spread,journey.bag,random)
 const offer={gear,supply,stat,extra,gain:zone[stat],...payout}
 if(rival){
  offer.rival=true
  offer.pay=Math.ceil(offer.pay*1.5)
  const pool=[...new Set(rival.gear.filter(id=>definitions[id]?.Slot))]
  offer.huntKeys=[]
  while(pool.length&&offer.huntKeys.length<3){
   const key='hunt'+offer.huntKeys.length
   offer[key]=pool.splice(Math.floor(random()*pool.length),1)[0]
   offer.huntKeys.push(key)
  }
 }
 return offer
}
function rewardValues(key,gain){
 const {k,bag,stats:bonus}=journey
 const next={...bonus,[key]:(bonus[key]||0)+gain}
 return [bonus,next].map(values=>{
  const s=stats(k,bag,true,values)
  if(key==='Attack')return s.atk.length===8?s.atk.reduce((sum,n)=>sum+n,0):s.atk.join(' / ')
  if(key==='Speed')return Math.round(s.speedBonus)+'%'
  if(key==='HP')return s.maxHP
  if(key==='Defense')return s.def
  return Math.round(s[key.toLowerCase()]*100)+'%'
 })
}
function restockSlots(bag){
 for(let slot=19;slot<22;slot++){
  if(bag[slot])continue
  const from=supplies.map(id=>bag.indexOf(id,7)).find(i=>i>=7&&i<19)??-1
  if(from<0)break
  bag[slot]=bag[from];bag[from]=null
 }
}
function awardHeart(){
 const player=pair[0]
 if(!journey||journey.offer||player.h<=0||pair[1].h>0||player.heartHeal!=null)return
 const node=journey.path.at(-1)
 const amount=(node?.baron?50:node?.recover?25:0)+(player.victoryHeal||0)
 if(!amount)return
 player.heartHeal=healingAmount(player,amount)
 player.h+=player.heartHeal
 // Victory rewards resolve outside combat, even if the last hit left us stunned.
 const shell=player.abilities?.find(p=>p['Mutation ID']==='over_shell'&&p.Trigger==='Overheal')
 player.heartBarrier=shell?overhealBarrier(shell,healingPower(player,amount)-player.heartHeal):0
 if(player.heartBarrier)player.barrier+=player.heartBarrier
}
function saveVictoryHealth(){
 const player=pair[0]
 journey.healed=player.heartHeal||0
 journey.hp=player.h
 // Only the new overheal survives. Never carry unused combat shields or buffs.
 if(player.heartBarrier)journey.preFight={barrier:player.heartBarrier,caffeine:0,timed:{}}
 else delete journey.preFight
}
function finishFloor(){
 qualifyNextRun()
 if(!journey.offer)playerProfile.reportBounty(journey,pair[0].h>0)
 if(pair[0].h<=0)return summary(false)
 if(!journey.offer){
  for(let j=0;j<3;j++)if(used[j])journey.bag[19+j]=null
  restockSlots(journey.bag)
  spentBag.length=0
  awardHeart()
  saveVictoryHealth()
  journey.offer=floorOffer()
  checkpoint()
 }
 showOffers()
}
function panelLoot(title,note,body){
 const modal=$('loot')
 modal.innerHTML='<div class="fitContents">'+(journey.offer||journey.clam?'<button data-run-menu class="rewardMenu">MENU</button>':'')+'<div class="lootTag">'+(journey.clam==='zone'?bucketBiome().name+' · Floor '+(journey.floor-1)+' cleared':bucketBiome().name+' · Floor '+journey.floor)+'</div><h2 id="lootTitle">'+title+'</h2><p>'+note+'</p>'+body+'</div>'
 if(modal.querySelector('.rewardBody .lootCard')){
  const frame=modal.querySelector('.fitContents'),skip=frame.querySelector('[data-claim="skip"],[data-pass-clam],[data-leave-chest]')
  frame.classList.add('choicePage')
  if(journey.offer?.rival)frame.classList.add('bountyPage')
  if(skip){skip.classList.add('cornerSkip');frame.appendChild(skip)}
  attachStats(modal)
 }
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
// Virtual fitting ignores storage capacity. Only the proposed pair is cleared.
function previewFits(id,cash=journey.cash){
 const {bag,k}=journey,before=stats(k,bag),look=runLook(journey),seen=new Set(),fits=[]
 for(const j of equipTargets(id)){
  const copy=bag.slice(),hand=tentacles.indexOf(j),slots=[j]
  if(hand>=0){
   const other=tentacles[hand^1]
   if(before.support[hand]||definitions[id].Grip==='Two'&&!gripSize(look,hand)){
    slots.push(other);copy[other]=null
   }
  }
  copy[j]=id
  if(!gripPlan(copy,look))continue
  const after=stats(k,copy,true,journey.stats,journey.speciesRun?look:null,cash)
  const key=slots.slice().sort().join(',')+':'+damageRate(after).toFixed(3)
  if(seen.has(key))continue
  seen.add(key)
  fits.push({slots,after,changes:compareStats(before,after)})
 }
 return fits
}
function compareReward(id,cash=journey.cash){
 const fits=previewFits(id,cash)
 if(!fits.length)return '<div class="vsGear">Needs a compatible grip</div>'
 return '<div class="vsGear">'+fits.map(({slots,changes,after})=>{
  const old=slots.map(j=>definitions[journey.bag[j]]?.Name||'Empty').join(' + ')
  const rows=changes.map(r=>'<span class="'+(r.better?'up':'down')+'">'+r.name+' '+(r.old?r.old+' → ':'')+r.next+'</span>').join('')
  const shared=after.shared[tentacles.indexOf(slots[0])]
  const title=shared?slots.map(j=>slotLabel(j)).join(' + ')+' · ONE TIMER':slotLabel(slots[0])
  return '<div><strong>'+title+' · '+old+'</strong> '+(rows||'No direct stat change')+'</div>'
 }).join('')+'</div>'
}
function rewardTraits(){
 return [...new Set(journey.mutations)].map(id=>mutationRow(id,true)).join('')||'No mutations yet'
}
function inspectInventory(shop=false){
 const heldBy=gripPlan(journey.bag,runLook(journey))?.support||[]
 const grid=(a,z)=>(a===0?(isOcto()?tentacles:[3,4,5,6,0,1,2]):journey.bag.slice(a,z).map((_,i)=>i)).map(i=>{
  const id=journey.bag[a+i]
  let place=slotLabel(a+i)||(a===19?'Combat '+(i+1):'Bag '+(i+1))
  if(a===0&&heldBy[tentacles.indexOf(i)])return '<button class="occupied2h" disabled aria-label="Supporting two-handed weapon">2H</button>'
  return '<button data-inspect="'+(a+i)+'" aria-label="'+place+' · '+(id?definitions[id].Name:'Empty')+'">'+(id?icon(id):'·')+'</button>'
 }).join('')
 return '<div class="rewardBag">'+(shop?'':'<nav class="rewardTabs"><button data-side="gear" aria-pressed="true">Sack</button><button data-side="traits" aria-pressed="false">Mutations</button></nav><aside class="rewardTraits" hidden></aside>')+'<h3>Equipped</h3><div>'+grid(0,7)+'</div><h3>SACK · '+journey.bag.slice(7,19).filter(Boolean).length+'/12</h3><div>'+grid(7,19)+'</div><h3>Combat items</h3><div>'+grid(19,22)+'</div><p id="inspectText">Hover or tap a slot to inspect.</p></div>'
}
function ownedMark(owned,label='Already owned'){
 if(!owned)return ''
 return '<span class="ownedTick" aria-label="'+label+'" title="'+label.toUpperCase()+'"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M2 23L11 14 19 22 36 3 46 11V17L20 46 2 30Z" fill="#087052" stroke="#03172e" stroke-linejoin="round" stroke-width="3"/><path d="M2 23L11 14 19 22 36 3 46 11 20 39Z" fill="#42e659"/><path d="M2 23L11 14 19 22 36 3 40 6 19 29 10 20Z" fill="#ceff84"/><path d="M20 39L19 29 40 6 46 11Z" fill="#1dc860"/><path d="M2 23L20 39 20 46 2 30Z" fill="#119a51"/></svg></span>'
}
function showOffers(){
 discardOffer=null
 const o=journey.offer
 const card=(key,title)=>{
  const id=o[key],r=definitions[id]
  remember('seen',[id])
  return '<button class="lootCard" data-claim="'+key+'"><small>'+title+'</small>'+icon(id)+'<b>'+r.Name+(ownedMark(journey.bag.includes(id)))+'</b><strong style="color:'+rarityColors[r.Rarity]+'">'+(r.Slot?r.Slot+' · ':'')+rarityTag(r.Rarity)+'</strong><span>'+itemLines(id)+'</span></button>'
 }
 if(journey.chest)return chestOffers(card)
 if(o.huntKeys?.length)return panelLoot('Claim Bounty','Pick one piece of equipment · Victory rewards follow',
  '<div class="rewardBody"><div><div class="lootGrid">'+o.huntKeys.map(key=>card(key,'Equipment')).join('')+'</div><button class="skipLoot" data-claim="skip">Skip</button></div>'+inspectInventory()+'</div>')
 panelLoot(o.lucky?'Lucky Tide · 2× Sand Dollars!':'Victory!',journey.hp+' HP'+(journey.healed?' <span class="recovered">(+'+journey.healed+')</span>':'')+(journey.preFight?.barrier?' +'+journey.preFight.barrier+' BARRIER':'')+' · Pick one reward and <span class="rewardPay">earn '+currency(o.pay)+'</span>',
 '<div class="rewardBody"><div><div class="lootGrid">'+card('gear','Equipment')+card('supply','Consumable')+
 '<button class="lootCard" data-claim="stat"><small>Stat</small>'+statIcon(o.stat)+'<b>'+statText(o.stat,o.gain)+'</b>'+(o.extra?'<small>Jack of All Trades · '+statText(o.extra,1)+'</small>':'')+'</button></div>'+
 ''+'<button class="skipLoot" data-claim="skip"><span class="rewardPay">Skip · '+currency(2*o.pay)+' TOTAL</span></button></div>'+inspectInventory()+'</div>')
}
function chooseDiscard(key){
 discardOffer=key
 panelLoot('SACK Full','Choose an item to replace with '+definitions[journey.offer[key]].Name+'. Discards pay nothing.',
 '<div class="discardGrid">'+journey.bag.slice(7,19).map((id,j)=>'<button data-replace="'+(7+j)+'">'+icon(id)+'<b>'+definitions[id].Name+'</b><span>'+itemLines(id)+'</span></button>').join('')+'</div><button data-back aria-label="Close replacement options">×</button>')
}
function pickupSlot(bag,id){
 return equipTargets(id).find(j=>!bag[j]&&canPlace(bag,id,j))??bag.findIndex((v,j)=>!v&&j>=7&&j<19)
}
function claim(key,position){
 const o=journey?.offer
 if(!o)return
 const hunting=!!o.huntKeys?.length
 if(hunting){
  if(key!=='skip'&&!o.huntKeys.includes(key))return
 }else if(!['gear','supply','stat','skip'].includes(key)&&!(key==='bonus'&&journey.chest?.kind==='locked'))return
 if(journey.chest&&key!=='skip'&&!journey.chest.keys.includes(key))return
 let name=''
 if((hunting&&key!=='skip')||key==='gear'||key==='supply'||key==='bonus'){
  const j=position??pickupSlot(journey.bag,o[key])
  if(j===-1)return chooseDiscard(key)
  if(!Number.isInteger(j)||!canPlace(journey.bag,o[key],j)||(position!==undefined&&(j<7||j>=19)))return
  const oldMax=stats(journey.k,journey.bag).maxHP
  journey.bag[j]=o[key];name=definitions[o[key]].Name
  if(j<7||j>=19){
   const newMax=stats(journey.k,journey.bag).maxHP
   journey.hp=max(1,min(newMax,journey.hp+newMax-oldMax))
   name+=' equipped'
  }
 }else if(key==='stat'){
  journey.stats[o.stat]=(journey.stats[o.stat]||0)+o.gain
  if(o.stat==='HP')journey.hp+=o.gain
  name=statText(o.stat,o.gain)
  if(o.extra){
   journey.stats[o.extra]=(journey.stats[o.extra]||0)+1
   if(o.extra==='HP')journey.hp++
   name+=' + '+statText(o.extra,1)
  }
 }
 if(hunting){
  if(key!=='skip')playerProfile.reportBounty(journey,true,true)
  for(const id of o.huntKeys)delete o[id]
  delete o.huntKeys
  checkpoint();showOffers();return
 }
 if(journey.chest?.kind==='locked'&&key!=='skip'){
  const received=journey.chest.received??=[]
  received.push(o[key])
  remember('seen',[o[key]])
  journey.chest.keys=journey.chest.keys.filter(k=>k!==key)
  delete o[key]
  if(journey.chest.keys.length){checkpoint();showOffers();return}
 }
 if(journey.chest)return finishTreasure()
 const cash=key==='skip'?o.pay*2:o.pay
 journey.cash+=cash;delete journey.offer;discardOffer=null
 if(journey.floor>=10*master.Zones.length){
  if(!rewardMutations().length)return summary(true)
  journey.clam='final';checkpoint();return offerMutation()
 }
 const previousHP=stats(journey.k,journey.bag).maxHP
 journey.floor++
 if(journey.mutations.includes('starter_adaptive_evolution'))journey.hp+=stats(journey.k,journey.bag).maxHP-previousHP
 journey.routePicked=false
 journey.clam=journey.floor%10===1?'zone':false
 checkpoint();$('loot').close();prepareFloor();openPack();switchTab(false)
 $('hint').textContent=(name?name+' · ':'')+'+'+cash+' Sand Dollars'
 if(journey.clam)offerMutation();else showRoute()
}
function summary(win){
 qualifyNextRun()
 if(win){
  recordEscape()
  const equipped=wornItems(journey.bag).filter(Boolean)
  remember('item',equipped)
  remember('mutation',journey.mutations||[])
  remember('mastery',[...equipped,...(journey.mutations||[])])
 }
 try{
  const cause=pair[0]?.deathCause||'Attack'
  const foe=pair[1]?.snail===9?'Sea Urchin':encounterName(journey.path.at(-1))
  const crab=journey.profileOwner&&journey.speciesRun?{...fallenRecord(journey),bounty:!win,gearSeed:journey.seed>>>0,date:Date.now(),mutations:journey.mutations.slice(),killer:win?'':cause==='Time limit'?'Time limit':cleanName(foe),cause:win?'':cause}:null
  playerProfile.record(journey,win,crab)
 }catch{progressSaved=false}
 bankDiscoveries(journey)
 parkedRun=null
 clearCheckpoint()
 return showEscape(journey,win)
}
function inspectSlot(e){
 const btn=e.target.closest('[data-inspect]')
 if(!btn||!journey)return
 const id=journey.bag[Number(btn.dataset.inspect)]
 const label=$('inspectText')
 label.textContent=btn.getAttribute('aria-label')
 if(id){label.append(' · '+(definitions[id].Slot?definitions[id].Slot+' · ':''));label.insertAdjacentHTML('beforeend',rarityTag(definitions[id].Rarity));label.append(' · '+details(id))}
}
$('loot').onpointerover=$('loot').onfocusin=inspectSlot
$('loot').oncancel=e=>e.preventDefault()
$('loot').onclick=e=>{
 const btn=e.target.closest('button')
 if(!btn||!journey)return
 const data=btn.dataset
 if(data.side){
  const box=btn.closest('.rewardBag'),pane=box.querySelector('.rewardTraits'),traits=data.side==='traits'
  for(const b of box.querySelectorAll('[data-side]'))b.setAttribute('aria-pressed',String(b===btn))
  box.classList.toggle('traitsOpen',traits);pane.hidden=!traits
  if(traits){pane.innerHTML=rewardTraits();pane.scrollTop=0}
  return
 }
 if(data.inspect!==undefined){inspectSlot(e);return}
 if('return' in data)return leaveJourney()
 if(journey.chest&&'payChest' in data)return payChest()
 if(journey.chest&&'leaveChest' in data)return finishTreasure()
 if('passClam' in data&&journey.clam==='room')return finishTreasure()
 if(data.evolve&&journey.clam){
  const final=journey.clam==='final',room=journey.clam==='room'
  if(!rewardMutations().some(m=>m.ID===data.evolve)||journey.mutations.includes(data.evolve))return
  journey.mutations.push(data.evolve);remember("mutation",[data.evolve]);journey.clam=false
  if(final)return summary(true)
  const was=pair[0].maxHP
  journey.hp+=stats(journey.k,journey.bag).maxHP-was
  if(room)return finishTreasure()
  $('loot').close();prepareFloor();checkpoint();repaint();showRoute();return
 }
 if(!journey.offer)return
 if(data.claim)return claim(data.claim)
 if('back' in data)return showOffers()
 if(data.replace&&discardOffer){
  const j=Number(data.replace)
  if(confirm(('Discard '+definitions[journey.bag[j]].Name+' for no money and take '+definitions[journey.offer[discardOffer]].Name+'?').toUpperCase()))claim(discardOffer,j)
 }
}

function showEscape(run,win=true){
 const modal=$('loot'),look=runLook(run),gear=wornItems(run.bag)
 const cleared=win?run.path:run.path.slice(0,-1),wins=cleared.filter(n=>!n.room).length,barons=cleared.filter(n=>n.baron||n.floor%10===0).length
 const achievements=[win?(barons>=5?'BARON SWEEPER':'RIM RUNNER'):'FELL ON FLOOR '+run.floor]
 if(win&&run.hp<=10)achievements.push('BY A WHISKER')
 if(cleared.some(n=>n.playerCrab))achievements.push('BOUNTY HUNTER')
 if(cleared.some(n=>n.snail===5))achievements.push('DOUBLE TROUBLE')
 const miniBarons=cleared.filter(n=>n.elite&&!n.baron&&!n.room&&n.floor%10!==0).length
 const statsList=[['FLOORS',win?run.floor:run.floor-1],['MUTATIONS',run.mutations.filter(id=>!id.startsWith('starter_')).length],['SAND DOLLARS',run.cash],['FIGHTS WON',wins],['MINI-BARONS',miniBarons],['BARONS',barons]]
 const card=document.createElement('div')
 card.className=win?'escapeScene':'escapeScene lost'
 card.innerHTML='<div class="sunburst"></div><div class="congrats">'+(win?'CONGRATULATIONS':'DEATH IS PERMANENT')+'</div><h2 id="lootTitle">'+(win?crabFont('Escaped!','green'):crabFont('Game Over','red'))+'</h2><div class="trophy"><section><canvas width="704" height="400"></canvas><strong></strong></section><div class="runNumbers">'+statsList.map(([name,value])=>'<div><b>'+Number(value)+'</b>'+name+'</div>').join('')+'</div></div><div class="honors">'+achievements.map(x=>'<span>★ '+x+'</span>').join('')+'</div><button data-return class="skipLoot">TIDAL SCREEN</button>'
 card.querySelector('strong').innerHTML=crabFont(cleanName(run.crabName)||'ESCAPEE')
 modal.replaceChildren(card)
 if(!modal.open)modal.showModal()
 const canvas=card.querySelector('canvas'),pen=canvas.getContext('2d'),img=pen.createImageData(540,390),depth=new Float32Array(540*390)
 const model=build(run.k,gear,null,look),still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const start=performance.now()
 const burst=card.querySelector('.sunburst'),label=card.querySelector('.trophy strong')
 let crop
 function aim(){
  const a=canvas.getBoundingClientRect(),b=card.getBoundingClientRect()
  if(!b.width||!b.height)return
  if(!win&&crop){
   const visibleHalf=crop[3]*min(a.width/704,a.height/400)
   label.style.transform='translateY(-'+max(0,label.offsetTop-canvas.offsetTop-canvas.offsetHeight/2-visibleHalf-10)+'px)'
  }
  burst.style.left=100*(a.left+a.width/2-b.left)/b.width+'%'
  burst.style.top=100*(a.top+a.height/2-b.top)/b.height+'%'
 }
 aim()
 const watch=new ResizeObserver(aim);watch.observe(card);watch.observe(canvas);modal.addEventListener('close',()=>watch.disconnect(),{once:true})
 const tile=layer(540,390),tc=tile.getContext('2d')
 function celebrate(now){
  if(!card.isConnected||!modal.open)return
  const t=(now-start)/1000
  render(model,540,390,img.data,depth,.43*sin(t*1.35),.19,.94/(model[0].modelScale||1),t,win?5:0,1.87*(model[0].modelScale||1))
  if(!crop){
   let left=540,top=390,right=0,bottom=0
   for(let i=0;i<540*390;i++)if(img.data[4*i+3]){
    const x=i%540,y=Math.floor(i/540)
    left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y)
   }
   // Keep the body on axis even when one claw holds a long weapon.
   const cx=270,cy=(top+bottom)/2
   const zoom=min(333/max(1,cx-left,right-cx),370/max(1,bottom-top),5)
   crop=[cx,cy,zoom,(bottom-cy)*zoom]
   aim()
  }
  const [cx,cy,z]=crop
  tc.putImageData(img,0,0);pen.clearRect(0,0,704,400)
  pen.drawImage(tile,352-cx*z,200-cy*z,540*z,390*z)
  if(!still)requestAnimationFrame(celebrate)
 }
 celebrate(start)
}

function attachStats(modal){
 const frame=modal.querySelector('.fitContents')||modal,bar=document.createElement('div')
 bar.className='previewNumbers'
 frame.appendChild(bar)
 const {k,bag,mutations,offer:o}=journey,base=stats(k,bag)
 function cells(st){
  const hand=j=>st.support[j]?['2H',0]:[statDisplay(st.atk[j])+' / '+statDisplay(st.d[j]/10)+'s',st.atk[j]/st.d[j]]
  return [['HP',Math.max(1,journey.hp+st.maxHP-base.maxHP)+' / '+st.maxHP,st.maxHP],['DPS',damageRate(st).toFixed(1),damageRate(st)],['Defense',st.def,st.def],['L · ATK / SPD',...hand(0)],['R · ATK / SPD',...hand(1)],['Crit',Math.round(100*st.crit)+'%',st.crit],['Dodge',Math.round(100*st.dodge)+'%',st.dodge],['Block',blockPercent(st)+'%',blockPercent(st)]]
 }
 const initial=cells(base)
 const starter=frame.querySelector('[data-claim="gear"]')
 const canCompare=starter&&definitions[o?.gear]?.Slot&&previewFits(o.gear).length>1
 function draw(btn,trade,offset=0){
  let options=trade?.options||[]
  function fitFor(id,cash){
   options=previewFits(id,cash).sort((a,b)=>damageRate(b.after)-damageRate(a.after))
   return options[(offset+Number(alternateFit))%options.length]
  }
  const {claim,evolve}=btn?.dataset||{}
  let after=base,note='Current stats'
  if(trade?.after){after=trade.after;note=trade.note}else if(trade){
   const {id,index,selling,price}=trade
   const cash=journey.cash+(selling?price:-price),items=bag.slice()
   if(selling)items[index]=null
   after=stats(k,items,true,journey.stats,undefined,Math.max(0,cash))
   if(!selling&&definitions[id].Slot){
    const fit=fitFor(id,Math.max(0,cash))
    if(fit)after=fit.after
   }
  }else if(evolve){
   const traits=mutations.concat(evolve)
   after=stats(k,bag,true,journey.stats,journey.speciesRun?runLook({...journey,mutations:traits}):null,journey.cash,traits)
   note='With mutation'
  }else if(o&&claim){
   const cash=journey.cash+(o.huntKeys?.length?0:o.pay||0)*(claim==='skip'?2:1)
   const bonus={...journey.stats}
   if(claim==='stat'){
    bonus[o.stat]=(bonus[o.stat]||0)+o.gain
    if(o.extra)bonus[o.extra]=(bonus[o.extra]||0)+1
   }
   after=stats(k,bag,true,bonus,undefined,cash)
   note='After reward'
   if(definitions[o[claim]]?.Slot){
    const fit=fitFor(o[claim],cash)
    if(fit){after=fit.after;note='Preview · '+fit.slots.map(slotLabel).join(' + ')}
    else note='No compatible slot'
   }
  }
  bar.innerHTML='<strong></strong>'+cells(after).map(([name,value,n],j)=>{
   const diff=n-initial[j][2]
   return '<div><small>'+name+'</small><b class="'+(diff>0?'better':diff<0?'worse':'')+'">'+(diff>0?'▲ ':diff<0?'▼ ':'')+value+'</b></div>'
  }).join('')
  const header=bar.querySelector('strong')
  header.textContent=note
  if(options.length>1){
   header.textContent=''
   fitControl(bar,header,options,offset,n=>{
    const next=trade?.options?{...options[(n+Number(alternateFit))%options.length],options}:trade
    draw(btn,next,n)
   })
   if(starter&&btn===starter){
    const reset=document.createElement('button')
    reset.type='button';reset.className='cycleFit resetFit';reset.textContent='Current stats'
    reset.onclick=e=>{e.stopPropagation();draw(null)}
    reset.onkeydown=e=>{if(e.key===' ')e.stopPropagation()}
    header.append(reset)
   }
  }else{
   bar.switchFit=null
   if(!btn&&!trade&&canCompare){
    const compare=document.createElement('button')
    compare.type='button';compare.className='cycleFit';compare.textContent='Compare '+definitions[o.gear].Name
    compare.onkeydown=e=>{if(e.key===' ')e.stopPropagation()}
    compare.onclick=e=>{e.stopPropagation();draw(starter)}
    header.append('  ',compare)
   }
  }
 }
 frame.querySelectorAll('[data-inspect]').forEach(btn=>{
  const hover=()=>{
   const index=Number(btn.dataset.inspect),next=gearForecast(k,bag,index)
   draw(null,next)
  }
  btn.addEventListener('pointerenter',hover);btn.addEventListener('focus',hover)
  btn.addEventListener('pointerleave',()=>draw(null));btn.addEventListener('blur',()=>draw(null))
 })
 frame.querySelectorAll('[data-evolve],[data-claim]').forEach(btn=>{
  btn.addEventListener('pointerenter',()=>draw(btn))
  btn.addEventListener('focus',()=>draw(btn))
  btn.addEventListener('pointerleave',()=>draw(null))
  btn.addEventListener('blur',()=>draw(null))
 })
 draw(null)
 return trade=>draw(null,trade)
}
