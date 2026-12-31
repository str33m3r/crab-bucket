// Zone map is reproducible from the run seed, including after a checkpoint reload.
function floorNodes(floor){
 const col=(floor-1)%10
 const lanes=[[.62,1.38],[.43,1.57],[.16,.72,1.28,1.84],[.08,.58,1.42,1.92],[.38,1.62],[.17,.78,1.22,1.83],[.09,.65,1.35,1.91],[.28,.79,1.21,1.72],[.48,1.52],[1]][col]
 let h=(journey.lootSeed^Math.imul(floor,0x9e3779b1))>>>0
 h=Math.imul(h^(h>>>16),0x7feb352d)>>>0
 // Hidden encounters and visible room rolls use different parts of the seed.
 const roll=(h>>>8)%100,slot=h%lanes.length
 const room=col===2?'choice':col===5?'clam':roll<14?'clam':roll<26?'find':roll<39?'choice':roll<48?'locked':null
 return lanes.map((lane,j)=>{
  const mystery=col===0?j===1:[3,6].includes(col)&&j===(slot+1)%lanes.length
  const event=(Math.imul(h^0x531eb,0x9e3779b1)>>>0)%7
  let kind=mystery?['clam','find','choice','locked',null,null,null][event]:col>0&&col<8&&j===slot?room:null
  // One shop per zone, on an optional branch between the Mini-Barons.
  if(col===5&&j===(slot+2)%lanes.length)kind='shop'
  if(floor===1&&kind==='locked')kind='choice'
  if(kind==='clam'&&floor>=journey.floor){
   const left=rewardMutations().length
   if(left<=master.Zones.length-zoneIndex())kind='choice'
  }
  if(floor<journey.floor||journey.routePicked&&floor===journey.floor){
   const past=journey.path.find(p=>p.floor===floor&&p.lane===lane)
   if(past)kind=past.room||null
  }
  const bounty=journey.bounties?.[Math.floor((floor-1)/10)]
  if(bounty?.floor===floor&&bounty.lane===lane){
   const {guest}=bounty
   return {floor,lane,visual:guest.visual,k:0,room:null,playerCrab:true,guest,crabName:guest.name}
  }
  const guest=journey.guest
  if(guest&&col===8&&j===0&&Math.floor((guest.floor-1)/10)===Math.floor((floor-1)/10)){
   return {floor,lane,visual:guest.visual,k:0,room:null,playerCrab:true,guest,crabName:guest.name}
  }
  const draw=(appearanceMix(h^Math.imul(j+1,0x38a4159))>>>0)%100
  const sand=journey.speciesRun&&(!journey.biome||journey.biome==='shore')
  // Preserve already chosen fights when reopening a run from an older version.
  const visited=journey.path.find(p=>p.floor===floor&&p.lane===lane)
  if(visited&&(visited.elite||visited.baron))return {...visited}
  const eliteLane=col===4?1-slot:col===8?(guest&&Math.floor((guest.floor-1)/10)===Math.floor((floor-1)/10)?1:slot):-1
  if(sand&&!kind&&(col===9||j===eliteLane)){
   const deck=[{elite:'Haymaker',visual:11},{elite:'Red Snapper',visual:0,snail:19},
    ...[7,10,11,12,14,15,16,17,18].map(snail=>({snail,visual:0,elite:encounterName({snail})}))]
   for(let m=deck.length-1;m>0;m--){
    const k=appearanceMix(journey.lootSeed^Math.imul(m,0x82756))%(m+1)
    ;[deck[k],deck[m]]=[deck[m],deck[k]]
   }
   // Use everyone once, then return four in the opposite role.
   const pos=Math.floor((floor-1)/10)*3+(col===4?0:col===8?1:2)
   const index=pos<deck.length?pos:[0,2,5,1][pos-deck.length]
   return {floor,lane,k:0,room:null,...deck[index],baron:col===9}
  }
  // Regular fights only. Retain the seeded room, guest and boss schedule.
  const snail=!kind&&col<8&&journey.speciesRun?
   (draw<18?1:draw<30?9:draw<32?2:draw<34?3:draw<36&&sand&&floor>2?4:
   draw<38&&sand&&floor>3?5:draw<39&&sand&&floor>5?6:draw<40&&sand&&floor>2?13:draw<40?1:0):0
  if(snail)return {floor,lane,mystery,snail,visual:0,k:0,room:null,recover:mystery?event===5:col>0&&j===((h>>>4)%lanes.length)}
  const visual=rollSpecies(h^Math.imul(j+1,0x7f4a7c15),true)
  return {floor,lane,mystery,visual,k:visual<names.length?visual:0,room:kind,clam:kind==='clam',price:kind==='locked'?[8,12,16,20,25][Math.floor((floor-1)/10)]:0,recover:mystery?event===5:!kind&&col>0&&col<8&&j===((h>>>4)%lanes.length)}
 })
}
function linked(a,b){
 if(b.floor!==a.floor+1)return false
 if(b.floor%10===1||floorNodes(a.floor).length===1||floorNodes(b.floor).length===1)return true
 if(a.lane===1||b.lane===1)return abs(a.lane-b.lane)<.74
 const step=a.floor%10,pattern=appearanceMix(journey.lootSeed^Math.floor((a.floor-1)/10)^0x71a13)
 if(step===6+(pattern&1)){
  const right=(pattern>>(step+1))&1
  if((a.lane>1)===!!right&&(b.lane>1)!==!!right&&abs(b.lane-a.lane)<.61)return true
 }
 return (a.lane<1)===(b.lane<1)&&Math.abs(b.lane-a.lane)<.49
}
function availableNode(n){
 const last=journey.path.at(-1)
 return !journey.routePicked&&n.floor===journey.floor&&(!last||linked(last,n))
}
const baronsMight={hp:30,attack:10}
function applyBaronsMight(foe){
 if(foe.mutations.includes('elite'))return
 foe.mutations.push('elite')
 foe.maxHP=Math.round(foe.maxHP*(100+baronsMight.hp)/100)
 foe.atk=foe.atk.map(n=>Math.round(n*(100+baronsMight.attack)/100))
}
function regularEnemyFactor(floor){
 return [1,.95,.90,.85,.80][Math.floor((floor-1)/10)]??1
}
function foeStats(k,floor,node=journey.path.at(-1),run=journey){
 if(node?.playerCrab&&node.floor===floor&&node.guest?.gearSeed!==undefined){
  const g=node.guest
  return stats(run.k,g.gear,true,g.statBonuses,runLook({...run,floor,path:[node]},true),g.sandDollars,g.mutations,g.gearSeed)
 }
 const foe=baseFoeStats(k,floor,node,run)
 foe.maxHP=Math.max(1,Math.round(foe.maxHP*.9))
 if(node?.baron)applyBaronsMight(foe)
 else if(!node?.elite&&!node?.playerCrab){
  const factor=regularEnemyFactor(floor)
  if(factor<1){
   foe.maxHP=Math.max(1,Math.round(foe.maxHP*factor))
   foe.atk=foe.atk.map(n=>n?Math.max(1,Math.round(n*factor)):0)
  }
 }
 return foe
}
function baseFoeStats(k,floor,node,run){
 const look=run.speciesRun&&node?.floor===floor?runLook({...run,floor,path:[node]},true):null
 const base=stats(k,enemyBag(k,node,run),false,null,look)
 if(node?.snail){
  if(node.snail>=15&&node.snail<=19){
   const [hp,attack,period,def]=[[53,8,25,6],[51,6,23,4],[55,10,34,80],[46,6,24,3],[65,7,19,10]][node.snail-15]
   const level=floor-1,bonus=node.snail===15?Math.min(30,Math.floor((run.cash||0)/5)*5):0
   return {...base,snail:node.snail,singleAttack:true,starter:null,mutations:[],abilities:[],blocks:[],def,crit:0,dodge:0,bonus,
    maxHP:Math.round((hp+level*1.9+level*level*.05)),atk:[Math.round((attack+level*.44)*(100+bonus)/100),0],
    d:[period,period],shared:[true,false],support:[false,true],shields:[false,false]}
  }
  const [hp,power,period,def]=[null,[44,5,39,4],[32,2,7,1],[36,4,26,0],[44,5,31,3],[40,5,32,7],[41,5,29,3],[67,10,24,9],[67,10,24,9],[29,3,36,2],[73,9,27,8],[63,8,23,6],[70,12,34,10],[30,3,38,2],[62,9,26,7]][node.snail]
  const level=floor-1,fast=node.snail===2,bossFamily=[7,8,10,11,12,14].includes(node.snail)
  if(node.snail===11){
   const times=[32,32,64,32,32]
   return {...base,charge:0,snail:11,singleAttack:false,starter:null,mutations:[],abilities:[],blocks:[],def,crit:0,dodge:0,
    maxHP:Math.round((hp+level*1.9+level*level*.05)),atk:times.map(()=>Math.round(1+level*.117)),d:times,shared:times.map(()=>false),support:times.map(()=>false),shields:times.map(()=>false)}
  }
  return {...base,charge:0,iceHits:0,snail:node.snail,singleAttack:true,starter:null,mutations:[],abilities:[],blocks:[],def,crit:0,dodge:0,
   maxHP:Math.round((hp+level*1.9+level*level*.05)*(node.snail===9||node.snail===13?.8:1)),atk:[Math.round((power+level*(fast?.11:bossFamily?.48:node.snail===9||node.snail===13?.15:.31))),0],
   d:[period,period],shared:[true,false],support:[false,true]}
 }
 if(!run.fresh)return base
 // Preserve the opening ten floors. Let later zones outgrow early gear.
 const late=Math.max(0,floor-10)
 const hp=.39+.024*floor+.013*late+.00044*late*late
 const attack=.37+.023*floor+.009*late+.00018*late*late
 base.maxHP=Math.round(base.maxHP*hp)
 base.atk=base.atk.map((n,j)=>base.support[j]||base.shields[j]?0:Math.max(1,Math.round(n*attack)))
 return base
}

function sandBackdrop(){
 return '<image width="1120" height="710" preserveAspectRatio="none" href="'+sandURI+'"/>'
}
// Cache one strip per shell. Rotate the upper shell about its rear edge
// and tuck the pearl or sand dollar inside as the lid comes down.
const shellStrips=new Map()
function shellStrip(id){
 if(shellStrips.has(id))return shellStrips.get(id)
 const shop=id==='mapShop',base=shop?'51aff5':'52c979',lining='ffc9de'
 const lid=new Set([shop?'52b0f6':'53ca7a','ffc9df'])
 const model=build(0,[],id),faces=model[0].faces
 const basePoints=faces.filter(f=>f[3]===base).flatMap(f=>f.slice(0,3))
 const y=max(...basePoints.map(p=>p[1])),z=min(...basePoints.map(p=>p[2]))-.104
 const size=144,hover=shop?0:8,strip=layer((9+hover)*size,size),pen=strip.getContext('2d')
 const img=pen.createImageData(size,size),depth=new Float32Array(size*size)
 for(let j=0;j<=8+hover;j++){
  const lift=j<hover?.36*sin(PI*j/hover)**2:0
  const t=max(0,j-hover)/8,turn=rotation([t*1.48,0,0])
  const fold=([x,v,w])=>add([0,y,z],turn([x,v-y,w-z]))
  const tuck=([x,v,w])=>[x*(1-.5*t),y+(v-y)*(1-t)-.58*t+lift,w*(1-t)]
  model[0].faces=faces.map(f=>f[3]===base||f[3]===lining?f:f.slice(0,3).map(lid.has(f[3])?fold:tuck).concat(f[3]))
  render(model,size,size,img.data,depth,-.2,.23,.95,0,3)
  pen.putImageData(img,j*size,0)
 }
 const glint=!shop?'':'<g transform="translate('+(shop?'104 96':'103 99')+')"><path class="shellFlash" fill="white" stroke="'+(shop?'#ffed89':'#a8ecff')+'" stroke-width="2" d="M0 -21L4 -4 18 0 4 4 0 21 -4 4 -18 0 -4 -4Z"/></g>'
 const svg='<svg class="meshIcon" viewBox="0 0 192 192" overflow="hidden" aria-hidden="true"><image class="shellStrip'+(shop?'':' dnaStrip')+'" width="'+(9+hover)*192+'" height="192" href="'+strip.toDataURL()+'"/>'+glint+'</svg>'
 shellStrips.set(id,svg)
 return svg
}
function trailArt(n){
 if(n.playerCrab&&!n.mystery)return miniature('mapWanted'+n.visual)
 const id=n.mystery?'mapMystery':n.floor%10===0?'mapBaron':n.room==='shop'?'mapShop':n.clam?'mapClam':n.room==='find'?'mapBarrel':n.room?(n.price?'mapLock':'mapChest'):n.recover?'mapHeart':n.elite?'mapSkull':'mapBlade'
 if(id==='mapShop'||id==='mapClam')return shellStrip(id)
 let art=miniature(id)
 if(id==='mapBaron'||id==='mapBlade')art=art.replace('</svg>','<path class="'+(id==='mapBaron'?'crownFlash':'bladeFlash')+'" fill="#fff" stroke="#ffe88c" stroke-width="3" d="M0 -30L6 -6 26 0 6 6 0 30 -6 6 -26 0 -6 -6Z"/></svg>')
 if(id==='mapBaron'||id==='mapSkull'){
  const eyes=id==='mapBaron'?[[60,119],[109,119]]:[[48,96],[114,97]]
  art=art.replace('</svg>','<g class="bossEyes">'+eyes.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="12" fill="#ff1624"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="#ffdc94"/>').join('')+'</g></svg>')
 }
 return art
}
function sandBoard(nodes,start,visited){
 let lines='',tiles='',rail=''
 const at=n=>[551+(n.lane-1)*299,584-(n.floor-start)*56]
 const line=([x,y],[u,v],col)=>'<path d="M'+x+' '+y+'C'+x+' '+(y-30)+' '+u+' '+(v+30)+' '+u+' '+v+'" stroke="'+col+'" fill="none" stroke-width="5.2" stroke-dasharray="6 5"/>'
 for(const [j,n] of nodes.entries()){
  const [x,y]=at(n)
  if(n.floor===start)lines+=line([551,646],[x,y],'#fff9cf')
  for(const dest of nodes.filter(v=>linked(n,v)))lines+=line([x,y],at(dest),visited(n)&&visited(dest)?'#13525d':'#fffbe4')
  const st=foeStats(n.k,n.floor,n),ready=availableNode(n),done=visited(n)
  if(done)continue
  const info=n.mystery?'Floor '+n.floor+' · Mystery event':n.room?roomInfo(n):'Floor '+n.floor+' · '+encounterName(n)+' · '+st.maxHP+' HP · '+damageRate(st).toFixed(1)+' DPS · You '+damageRate(stats(journey.k,journey.bag)).toFixed(1)+' DPS'+(n.recover?' · +'+(healingPower(pair[0],25))+' HP on victory':'')
  const motion=n.mystery||n.playerCrab?'tilt':n.floor%10===0||n.elite?'boss':n.room==='shop'||n.clam?'shell':n.room?'hop':n.recover?'beat':'blade'
  tiles+='<button data-motion="'+motion+'" class="node '+(n.floor%10===0?'finalNode ':'')+(ready?'available':'')+'" style="left:'+x/11.2+'%;top:'+y/7.1+'%;--phase:-'+(j*1379%4900)+'ms" data-node="'+j+'" data-info="'+info+'" aria-disabled="'+!ready+'" aria-label="'+info+'">'+trailArt(n)+(!n.mystery&&n.price?'<span class="nodePrice">'+currency(n.price)+'</span>':'')+'<b>'+(n.mystery?'Mystery':n.room?roomNames[n.room]:encounterName(n))+'</b>'+(!n.mystery&&n.recover?'<i>+</i>':'')+'</button>'
 }
 for(let i=9;i>=0;i--)rail+='<b class="'+(journey.floor===start+i?'here':'')+'">'+(start+i)+'</b>'
 const pos=journey.path.filter(n=>n.floor>=start).at(-1)
 const [x,y]=pos?at(pos):[551,646]
 return '<div class="sandFrame"><div class="sandBoard"><button data-run-menu id="mapMenu">MENU</button><button id="mapName" aria-label="Rename crab">'+journey.crabName+' ✎</button><svg preserveAspectRatio="none" viewBox="0 0 1120 710">'+sandBackdrop()+lines+'</svg>'+tiles+'<div class="mapPlayer" style="left:'+x/11.2+'%;top:'+y/7.1+'%">'+miniature(null,build(journey.k,journey.bag,null,runLook(journey)))+'</div><div class="sandTitle">'+crabFont(bucketBiome().name,'sand')+'<small>Floor '+journey.floor+' / '+(master.Zones.length*10)+'</small></div><div class="floorRail">'+rail+'</div></div></div>'
}

// Each zone gets one seeded roll. The selected lane and snapshot travel with the save.
function bountySlots(zone){
 const first=zone*10+1,slots=[]
 for(let floor=first+1;floor<first+9;floor++){
  const prev=floorNodes(floor-1),row=floorNodes(floor)
  for(const n of row){
   if(n.room||n.elite||n.playerCrab||n.recover||n.mystery)continue
   const from=prev.filter(p=>linked(p,n))
   if(from.length&&from.every(p=>row.some(other=>other!==n&&linked(p,other))))slots.push(n)
  }
 }
 return slots
}
async function requestBounty(){
 const run=journey,zone=zoneIndex()
 if(!run.speciesRun||!run.profileOwner||run.guest||run.bounties?.[zone]!==undefined)return
 const seed=appearanceMix(run.lootSeed^0x69af10^zone)
 run.bounties??={}
 run.bounties[zone]=null
 if(seed%100>=(zone+1)*20)return
 const slots=bountySlots(zone)
 if(!slots.length)return
 const skip=Object.values(run.bounties).filter(Boolean).map(b=>b.guest.rivalKey)
 try{
  const {match:m}=await playerProfile.bounty(run.profileOwner,[...new Set(slots.map(n=>n.floor))],skip,run.escapeId)
  if(!m||journey!==run||zoneIndex()!==zone||!/^\w{1,20}$/.test(m.username)||!/^[a-f0-9]{64}$/.test(m.rivalKey)||skip.includes(m.rivalKey))return
  const guest=validateGuest(m)
  if(!guest||!guest.gear.some(Boolean)||!Number.isSafeInteger(m.gearSeed))return
  const traits=new Set(allMutations().filter(x=>x.Status==='Approved').map(x=>x.ID))
  traits.add(starterId(m.visual))
  if(!m.mutations.every(id=>traits.has(id))||!m.mutations.includes(starterId(m.visual)))return
  const eligible=slots.filter(n=>abs(n.floor-m.floor)<=2&&n.floor>run.floor)
  if(!eligible.length)return
  const {floor,lane}=eligible[appearanceMix(seed)%eligible.length]
  Object.assign(guest,{ticket:m.ticket,rivalKey:m.rivalKey,username:m.username,mutations:[...new Set([starterId(m.visual),...m.mutations])],statBonuses:m.statBonuses,sandDollars:m.sandDollars,gearSeed:m.gearSeed})
  run.bounties[zone]={floor,lane,guest}
  if(!run.routePicked){checkpoint();if($('route').open)showRoute()}
 }catch{ /* Offline play keeps the original encounter. */ }
}
function playerHandle(username){
 const tag=document.createElement('span')
 tag.className='playerHandle';tag.textContent='@'+username
 return tag
}
function bountyPreview(n,choose){
 const g=n.guest,s=foeStats(n.k,n.floor,n),ready=availableNode(n)
 const d=document.createElement('dialog')
 d.id='bountyPreview';d.setAttribute('aria-label','Bucket Bounty')
 const gear=[...new Set(g.gear.filter(Boolean))]
 const extraChoice=count=>'Choose 1 of '+Math.min(3,count)+(count>3?' randomly selected':'')+' equipped items'
 const itemList=gear.map(id=>'<div>'+icon(id)+'<span style="color:'+rarityColors[definitions[id].Rarity]+'">'+definitions[id].Name+'</span></div>').join('')
 const traits=s.mutations.map(id=>'<div>'+mutationLogo(id)+'<span>'+(allMutations().find(m=>m.ID===id)?.Name||master.Combat[g.visual].Passive)+'</span></div>').join('')
 d.innerHTML='<div class="bpsection"><div class="bpheader">BUCKET BOUNTY · FLOOR '+n.floor+'</div><div class="bpmain"><div class="bpaside"><h2>WANTED</h2><canvas tabindex="0" aria-label="Rotate crab with drag or arrow keys" width="480" height="320"></canvas><strong></strong><div class="bpsmall"></div></div><div class="bparticle"><div class="bpsummary"></div><h3>EQUIPMENT</h3><div class="bountyList">'+itemList+'</div><h3>MUTATIONS</h3><div class="bountyList">'+traits+'</div></div></div><div class="bpfooter"><b>BOUNTY</b> '+(gear.length===1?'Claim the equipped item':extraChoice(gear.length))+', then collect victory rewards.<br>+50% Sand Dollars · Better equipment and consumable rarity odds</div><div class="bpnav"><button autofocus>BACK</button><button '+(ready?'':'disabled')+'>'+(ready?'HUNT':'PATH LOCKED')+'</button></div></div>'
 const q=sel=>d.querySelector(sel)
 q('strong').textContent=g.name
 q('.bpsmall').replaceChildren(bodies[g.visual][0]+' · ',playerHandle(g.username))
 q('.bpsummary').innerHTML=[['HP',s.maxHP],['DPS',damageRate(s).toFixed(1)],['DEF',s.def],['CRIT',Math.round(s.crit*100)+'%'],['DODGE',Math.round(s.dodge*100)+'%'],['BLOCK',blockPercent(s)+'%']].map(([k,v])=>'<div>'+k+' <b>'+v+'</b></div>').join('')
 const canvas=q('canvas'),ctx=canvas.getContext('2d'),img=ctx.createImageData(480,320),depth=new Float32Array(480*320)
 const model=build(n.k,g.gear,null,runLook({...journey,floor:n.floor,path:[n]},true))
 const scale=model[0].modelScale||1
 let yaw=-.22,x
 function draw(){
  render(model,480,320,img.data,depth,yaw,.22,1.14/scale,0,3,1.84*scale)
  ctx.putImageData(img,0,0)
 }
 canvas.onpointerdown=e=>{x=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(x!=null){yaw+=(e.clientX-x)*2*PI/canvas.clientWidth;x=e.clientX;draw()}}
 canvas.onlostpointercapture=()=>x=null
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();yaw+=e.key==='ArrowLeft'?-.24:.24;draw()}}
 d.onclose=()=>d.remove()
 q('button').onclick=()=>d.close()
 q('button:last-child').onclick=()=>{if(ready&&availableNode(n)){d.close();choose()}}
 document.body.append(d);d.showModal();draw()
}
function showRoute(){
 if(!journey)return
 requestBounty()
 beach(0,bucketBiome().sand);const start=10*zoneIndex()+1,route=$('route'),nodes=Array.from({length:10},(_,i)=>floorNodes(start+i)).flat()
 const visited=n=>journey.path.some(p=>p.floor===n.floor&&p.lane===n.lane)
 route.classList.add('sandy')
 route.innerHTML=sandBoard(nodes,start,visited)+'<div class="sandControls">'+mapStatus()+'<button id="mapBack">SACK</button></div><div id="scout" role="tooltip" hidden></div>'
 const stat=(label,value)=>'<div><small>'+label+'</small><b>'+value+'</b></div>'
 function inspectNode(n){
  const scout=$('scout')
  if(!n){scout.textContent='Choose a gold node to see the encounter.';return}
  if(n.playerCrab&&n.guest.username){
   scout.replaceChildren('Bucket Bounty · '+n.guest.name+' · ',playerHandle(n.guest.username),' · Select to inspect')
   return
  }
  const secret=n.mystery&&!visited(n)
  if(secret||n.room){
   const title=secret?'Mystery event':roomNames[n.room]
   const detail=secret?'Choose this path to reveal the encounter':roomDescription(n)
   const art=trailArt(secret?n:{...n,mystery:false})
   scout.innerHTML='<div class="roomSummary"><span class="roomArt">'+art+'</span><div><small>Floor '+n.floor+' · '+(secret?'Unknown':'No battle')+'</small><b>'+title+'</b>'+detail+'</div></div>'
   return
  }
  const s=foeStats(n.k,n.floor,n)
  const hand=i=>s.atk[i]+' / '+(s.d[i]/10).toFixed(1)+'s'
  const entry=fieldEnemies.find(e=>n.snail?e.snail===n.snail:n.elite&&e.elite===n.elite)
  const traits=entry?entry.traits.map(id=>fieldTrait(id)[0]):[master.Combat[n.visual]?.Passive].filter(Boolean)
  if(s.mutations.includes('elite'))traits.push(fieldTrait('elite')[0])
  scout.innerHTML=stat('Floor '+n.floor,'<span style="color:'+rivalTint(n.visual,n.snail,n.elite)+'">'+encounterName(n)+'</span>')+stat('HP',s.maxHP)+stat('DPS',damageRate(s).toFixed(1))+stat('Defense',s.def)+(n.snail?stat('ATK',n.snail===11?'5 × '+s.atk[0]+' / 3.2s · 6.4s':hand(0)):stat('L · ATK / SPD',hand(0))+stat('R · ATK / SPD',hand(1)))+stat('Crit',Math.round(s.crit*100)+'%')+stat('Dodge',Math.round(s.dodge*100)+'%')+stat('Mutations',traits.join('<br>'))+(n.recover?'<span class="healNote">+'+(pair[0].species===6?31:25)+' HP after victory</span>':'')
 }
 if(!route.open)route.showModal()
 const popup=$('scout')
 const hide=()=>{popup.hidden=true}
 const inspect=e=>{
  const node=e.target.closest('[data-node]')
  if(!node)return hide()
  inspectNode(nodes[+node.dataset.node])
  popup.hidden=false
  const box=route.getBoundingClientRect(),r=node.getBoundingClientRect()
  const w=popup.offsetWidth,h=popup.offsetHeight
  const center=r.left-box.left+r.width/2
  const above=r.top-box.top-h-12
  popup.style.left=Math.max(5,Math.min(box.width-w-12,center-w/2))+'px'
  popup.style.top=Math.max(5,Math.min(box.height-h-10,above>6?above:r.bottom-box.top+9))+'px'
 }
 route.onpointerover=route.onfocusin=inspect
 route.onfocusout=hide
 route.onpointerleave=()=>{if(!route.querySelector('.node.keyPick:focus'))hide()}
 route.onpointerdown=e=>{if(e.pointerType==='touch')inspect(e)}
 route.onclick=e=>{
  if(e.target.closest?.('#mapName')){openRunMenu();editName();return}
  if(e.target.id==='mapBack'){route.close();return}
  const node=e.target.closest('[data-node]')
  if(!node)return
  inspect(e)
  const n=nodes[+node.dataset.node]
  if(n.playerCrab&&n.guest.username){hide();return bountyPreview(n,()=>choose(n))}
  choose(n)
 }
 function choose(n){
  if(!availableNode(n))return
  journey.path.push(n);journey.rival=n.k;journey.routePicked=true
  route.close()
  if(n.room)return enterTreasure(n)
  const player=pair[0]
  savePrep();prepareFloor();pair[0]=player;switchTab(false)
  showRivalSummary()
 }
}
// Roll the tier first, then choose uniformly within it. No origin bonuses.
const mutationWeights={Common:54,Rare:32,Epic:11,Legendary:2.5,Mythic:.5}
function mutationDraw(remaining,seed){
 const tiers=Object.entries(mutationWeights).map(([name,w])=>({w,rows:remaining.filter(m=>m.Rarity===name)})).filter(t=>t.rows.length)
 const pool=[]
 function random(){seed=appearanceMix(seed+0x9e3779b9);return (seed>>>0)/4294967296}
 while(tiers.length&&pool.length<3){
  let ticket=random()*tiers.reduce((sum,t)=>sum+t.w,0)
  const tier=tiers.find(t=>(ticket-=t.w)<0)||tiers.at(-1)
  pool.push(...tier.rows.splice(Math.floor(random()*tier.rows.length),1))
  if(!tier.rows.length)tiers.splice(tiers.indexOf(tier),1)
 }
 return pool
}
function offerMutation(){
 const pool=mutationDraw(rewardMutations(),journey.lootSeed^Math.imul(journey.floor,0x726bd1))
 if(!pool.length){if(journey.clam==='room')return finishTreasure();journey.clam=false;checkpoint();showRoute();return}
 panelLoot(journey.clam==='room'?'Darwin’s Clam':'Milestone · Free Mutation','Choose one permanent mutation. It stays active for this run.',
 '<div class="rewardBody"><div><div class="lootGrid">'+pool.map(m=>'<button class="lootCard" data-evolve="'+m.ID+'">'+mutationLogo(m.ID)+'<b>'+displayName(m.Name)+'</b><strong>'+rarityTag(m.Rarity)+'</strong><span>'+m.Description+'</span></button>').join('')+'</div>'+(journey.clam==='room'?'<button class="skipLoot" data-pass-clam>Skip</button>':'')+'</div>'+inspectInventory()+'</div>')
}
