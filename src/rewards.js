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
const graveKey='crab-bucket-fallen-1',guestKey='crab-bucket-rival-1'
function readLocal(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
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
function saveFallen(){
 if(!journey?.speciesRun)return
 try{localStorage.setItem(graveKey,JSON.stringify([fallenRecord(journey),...readLocal(graveKey,[])].slice(0,30)))}catch{progressSaved=false}
}
function showGraves(){
 const panel=$('panelContent'),guest=validateGuest(readLocal(guestKey,null))
 panel.innerHTML='<p>IMPORT A FRIEND’S FALLEN CRAB TO MEET THEM ON AN OPTIONAL PATH IN YOUR NEXT RUN.</p><button id="loadGhost">IMPORT CRAB</button><input hidden id="ghostFile" type="file" accept=".json"><p id="guestNote"></p><div id="graves"></div>'
 if(guest){
  $('guestNote').textContent=guest.name+' · FLOOR '+(Math.floor((guest.floor-1)/10)*10+9)
  const clear=document.createElement('button');clear.textContent='REMOVE RIVAL'
  clear.onclick=()=>{localStorage.removeItem(guestKey);showGraves()};$('guestNote').append(clear)
 }
 $('loadGhost').onclick=()=>$('ghostFile').click()
 $('ghostFile').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  try{
   if(file.size>8192)throw Error()
   const guest=validateGuest(JSON.parse(await file.text()))
   if(!guest)throw Error()
   localStorage.setItem(guestKey,JSON.stringify(guest));showGraves()
  }catch{$('guestNote').textContent='UNABLE TO LOAD THIS CRAB FILE'}
 }
 for(const row of readLocal(graveKey,[])){
  const r=validateGuest(row);if(!r)continue
  const btn=document.createElement('button')
  btn.textContent=r.name+' · F'+r.floor+' · EXPORT'
  btn.onclick=()=>{
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([JSON.stringify(r)],{type:'application/json'}))
   link.download='Fallen-Crab-F'+r.floor+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
  }
  $('graves').append(btn)
 }
}

const runKey='crab-bucket-path-'+(document.documentElement?.hasAttribute?.('data-fresh')?'fresh-':'')+master.revision
const runStats={Attack:'Attack',Defense:'Defense',HP:'HP',Speed:'Speed',Dodge:'Dodge',Crit:'Critical Chance'}
const rarityOrder=['Common','Rare','Epic','Legendary','Mythic']
const zoneIndex=()=>Math.min(master.Zones.length-1,Math.floor((journey.floor-1)/10))
const currentZone=()=>master.Zones[zoneIndex()]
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
 $('enter').textContent=journey?(journey.routePicked?'Fight':'Choose route →'):'Arena →'
 $('runInfo').textContent=journey?bucketBiome().name+' · Floor '+journey.floor+(journey.routePicked?' · vs '+encounterName(journey.path.at(-1)):' · Pick a path')+' • '+pair[0].h+'/'+pair[0].maxHP+' HP'+
  (runSaved?'':' · Session only')+'\n'+Object.entries(journey.stats).map(([k,n])=>statText(k,n)).join(' · '):

  'Fresh Run starts empty · Start Run copies this gear'
}
function checkpoint(){
 try{
  parkedRun=journey?JSON.stringify(journey):null
  if(journey)localStorage.setItem(runKey,parkedRun)
  else localStorage.removeItem(runKey)
  runSaved=true
 }catch{runSaved=false}
}
function resumeJourney(){
 let saved
 try{saved=JSON.parse(parkedRun||localStorage.getItem(runKey)||'null')}catch{return}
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

 if(journey.offer&&!journey.chest)journey.offer=floorOffer()
 if(journey.chest&&journey.offer?.gear&&isOcto()&&definitions[journey.offer.gear]?.Slot!=='Claw')journey.offer.gear=floorOffer().gear

 seed=saved.seed;$('seed').textContent='Seed '+seed
 prepareFloor()
 if(journey.preFight){const {caffeine,barrier,timed}=journey.preFight;Object.assign(pair[0],{caffeine,barrier,timed})}
 if(journey.shop)return showShop()
 if(journey.chest&&!journey.offer)lockedRoom();else if(journey.offer)showOffers();else if(journey.clam)offerMutation();else if(!journey.routePicked)showRoute()
}
function prepareFloor(){
 beach(0,bucketBiome().sand)
 spentBag.length=0
 $('s0').selectedIndex=journey.k;$('s1').selectedIndex=journey.rival
 reset()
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
  if(confirm(('End your run? Discoveries will unlock in Crabinet and the run cannot be resumed.').toUpperCase()))leaveJourney()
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
 if(journey.speciesRun)journey.guest=validateGuest(readLocal(guestKey,null))
 prepareFloor();checkpoint();switchTab(false);showRoute()
 $('hint').textContent='Run started · HP and supplies carry forward · Win to earn rewards'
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
 function item(gear,exclude){
  const pool=Object.values(definitions).filter(r=>r.ID!==exclude&&!!r.Slot===gear&&(!gear||r.Grip!=="Colossal"||equipTargets(r.ID).length)&&(!gear||!isOcto()||r.Slot==="Claw"))
  const elite=gear&&!locked&&journey.path?.at(-1)?.elite
  const tiers=rarityOrder.filter(k=>(!elite||k!=='Common')&&pool.some(r=>r.Rarity===k))
  let roll=random()*tiers.reduce((sum,k)=>sum+zone[k],0)
  const tier=tiers.find(k=>(roll-=zone[k])<0)||tiers[0]
  return pick(pool.filter(r=>r.Rarity===tier)).ID
 }
 const base=[5,8,12,18,25][zoneIndex()]??25,spread=Math.max(1,Math.round(base*.2))
 const gear=item(true),supply=item(false)
 if(locked){
  const extraGear=random()<.5
  const bonus=random()<1/3?item(extraGear,extraGear?gear:supply):null
  return {gear,supply,bonus}
 }
 const valid=Object.keys(runStats).filter(key=>{
  const [before,after]=rewardValues(key,zone[key])
  return before!==after
 })
 const stat=pick(valid.length?valid:['HP'])
 const extra=journey.mutations.includes('starter_jack_of_all_trades')?pick(valid.length?valid:['HP']):null
 const payout=victoryPay(base+Math.floor(random()*(2*spread+1))-spread,journey.bag,random)
 return {gear,supply,stat,extra,gain:zone[stat],...payout}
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
 if(!journey||journey.offer||player.h<=0||pair[1].h>0||player.heartHeal!=null||!journey.path.at(-1)?.recover)return
 player.heartHeal=healingAmount(player,25)
 player.h+=player.heartHeal
}
function finishFloor(){
 qualifyNextRun()
 if(pair[0].h<=0)return summary(false)
 if(!journey.offer){
  for(let j=0;j<3;j++)if(used[j])journey.bag[19+j]=null
  restockSlots(journey.bag)
  spentBag.length=0
  awardHeart()
  journey.healed=pair[0].heartHeal||0
  journey.hp=pair[0].h
  delete journey.preFight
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
  return '<button class="lootCard" data-claim="'+key+'"><small>'+title+'</small>'+icon(id)+'<b>'+r.Name+(ownedMark(journey.bag.includes(id)))+'</b><strong style="color:'+rarityColors[r.Rarity]+'">'+(r.Slot?r.Slot+' · ':'')+rarityTag(r.Rarity)+'</strong><span>'+itemLines(id)+'</span></button>'
 }
 if(journey.chest)return chestOffers(card)
 panelLoot(o.lucky?'Lucky Tide · 2× Sand Dollars!':'Victory!',journey.hp+' HP'+(journey.healed?' <span class="recovered">(+'+journey.healed+' recovered)</span>':'')+' · Pick one reward and <span class="rewardPay">earn '+currency(o.pay)+'</span>',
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
 if(!o||!['gear','supply','stat','skip'].includes(key)&&!(key==='bonus'&&journey.chest?.kind==='locked'))return
 if(journey.chest&&key!=='skip'&&!journey.chest.keys.includes(key))return
 let name=''
 if(key==='gear'||key==='supply'||key==='bonus'){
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
 if(journey.chest?.kind==='locked'&&key!=='skip'){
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
 if(win)recordEscape();else saveFallen()
 try{playerProfile.record(journey,win)}catch{progressSaved=false}
 bankDiscoveries(journey)
 parkedRun=null
 try{localStorage.removeItem(runKey)}catch{}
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
 if(cleared.some(n=>n.playerCrab))achievements.push('GHOST HUNTER')
 if(cleared.some(n=>n.snail===5))achievements.push('DOUBLE TROUBLE')
 const statsList=[['FLOORS',win?run.floor:run.floor-1],['FIGHTS WON',wins],['BARONS',barons],['MUTATIONS',run.mutations.filter(id=>!id.startsWith('starter_')).length],['SAND DOLLARS',run.cash],['HP LEFT',win?run.hp:0]]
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
  return [['HP',Math.max(1,journey.hp+st.maxHP-base.maxHP)+' / '+st.maxHP,st.maxHP],['DPS',damageRate(st).toFixed(1),damageRate(st)],['Defense',st.def,st.def],['L · Atk / Time',...hand(0)],['R · Atk / Time',...hand(1)],['Crit',Math.round(100*st.crit)+'%',st.crit],['Dodge',Math.round(100*st.dodge)+'%',st.dodge],['Block',blockPercent(st)+'%',blockPercent(st)]]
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
   const cash=journey.cash+(o.pay||0)*(claim==='skip'?2:1)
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
    compare.type='button';compare.className='cycleFit';compare.textContent='↔ Compare '+definitions[o.gear].Name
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
