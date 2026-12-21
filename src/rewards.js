// Standard PvE floors use a copy of the sandbox loadout.
// Persistent, independently seeded run identity. Combat and loot RNG stay untouched.
const bucketBiomes=[{id:'shore',name:'Sand Bucket',sand:1}]
function bucketBiome(){return bucketBiomes.find(b=>b.id===journey?.biome)||bucketBiomes[0]}
const punNames=['Clawdia','Sir Pinch-a-Lot','Clawrence','Shellvis','Clawdius','Sandy Claws','Crabigail','Shellby','Crabraham','Snip Diesel','Crabriella','Pinch Charming','Shellton','Clawford','Shelldon','Crabatha','Clawdia Jean','Shellma','Pinchard','Snapoleon','Clawbert','Crabriel','Clawrence Jr','Shellvester','Clawdelia','Pinch Perkins','Clawdia Mae','Snap Jack','Crabulous Maximus','Shellshock Holmes','Clawdette','Clawson']
function cleanName(s){
 return Array.from(String(s||'').normalize('NFC').replace(/[<>&"\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/\s+/g,' ')).slice(0,22).join('')
}
function identifyRun(run){
 const seed=run.lootSeed>>>0
 run.crabName=cleanName(run.crabName)||punNames[(appearanceMix(seed^0xc1a0)>>>0)%punNames.length]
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
const runStats={Attack:'Attack',Defense:'Defense',HP:'HP',Speed:'Attack Speed',Dodge:'Dodge',Crit:'Critical Chance'}
const rarityOrder=['Common','Rare','Epic','Legendary','Mythic']
const zoneIndex=()=>Math.min(master.Zones.length-1,Math.floor((journey.floor-1)/10))
const currentZone=()=>master.Zones[zoneIndex()]
const statText=(key,n)=>'+'+n+(['Speed','Dodge','Crit'].includes(key)?'% ':' ')+runStats[key]
let discardOffer=null,runSaved=true
function displayRun(){
 $('fresh').textContent=journey?'Map':'Fresh Run'
 $('roomRival').hidden=!inRoom
 $('fresh').hidden=inRoom
 $('runButton').hidden=inRoom||!!journey
 $('homeButton').hidden=!journey&&!inRoom
 $('openCatalog').textContent=inRoom?'Unlocked items':'Catalog'
 $('balance').textContent=journey?.cash??0
 $('runButton').textContent=journey?'End Run':'Start Run'
 $('openCatalog').hidden=!!journey
 $('enter').textContent=journey?(journey.routePicked?'Fight':'Choose route →'):inRoom?'Fight':'Arena →'
 $('runInfo').textContent=journey?bucketBiome().name+' · Floor '+journey.floor+(journey.routePicked?' · vs '+encounterName(journey.path.at(-1)):' · Pick a path')+' • '+pair[0].h+'/'+pair[0].maxHP+' HP'+
  (runSaved?'':' · Session only')+'\n'+Object.entries(journey.stats).map(([k,n])=>statText(k,n)).join(' · '):
  inRoom?'Battle Room · '+Object.keys(catalog).filter(canTest).length+' items unlocked · '+master.Mutations.filter(m=>knownMutation(m.ID)).length+' mutations':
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
 if(!saved||!names[saved.k]||!names[saved.rival]||!Array.isArray(saved.bag)||saved.bag.length!==(isOcto(saved)?28:22)||
  saved.bag.some((id,j)=>id!==null&&(!Object.hasOwn(catalog,id)||!accepts(id,j,saved)))||!Number.isInteger(saved.floor)||saved.floor<1||saved.floor>master.Zones.length*10)return
 if(!Array.isArray(saved.mutations)||!Number.isSafeInteger(saved.hp)||saved.hp<1||!Number.isSafeInteger(saved.cash)||!saved.stats||!Number.isInteger(saved.k)||!Number.isInteger(saved.rival))return
 if(!gripPlan(saved.bag,runLook(saved)))return
 journey=saved;identifyRun(journey);journey.guest=validateGuest(journey.guest)
 grantStarter(journey)
 inRoom=false
 if(journey.offer&&!journey.chest)journey.offer=floorOffer()
 if(journey.chest&&journey.offer&&isOcto()&&definitions[journey.offer.gear]?.Slot!=='Claw')journey.offer.gear=floorOffer().gear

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
 if(journey){
  if(confirm(('End your run? Discoveries will unlock in Battle Room and the run cannot be resumed.').toUpperCase()))leaveJourney()
  return
 }
 inRoom=false
 const originalPlayer=pair[0].k,k=fresh?0:originalPlayer,rival=$('s1').selectedIndex
 // Begin with a fresh copy, including supplies spent in practice.
 restoreSpent()
 if(fresh&&appearanceSeed==null&&typeof document.documentElement!=='undefined'){
  appearanceSeed=rimTicket()
  chosenBody=rollSpecies(appearanceSeed)
 }
 journey={speciesRun:fresh&&Number.isInteger(appearanceSeed),appearanceSeed,visual:fresh?chosenBody:0,escapeId:Date.now()+'-'+Math.random(),k,rival,originalPlayer,fresh,path:[],routePicked:false,originalRival:rival,seed,lootSeed:Math.floor(Math.random()*4294967296),bag:fresh?Array(22).fill(null):bagFor(k).slice(),mutations:fresh?[]:[...chosenMutations[k]],stats:{},floor:1,cash:0,hp:fresh?master.Fighters[0].HP:stats(k,bagFor(k)).maxHP}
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
function floorOffer(){
 let n=(journey.lootSeed^Math.imul(journey.floor,2654435761))>>>0
 const random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
 const pick=arr=>arr[Math.floor(random()*arr.length)]
 const zone=currentZone()
 function item(gear){
  const pool=Object.values(definitions).filter(r=>!!r.Slot===gear&&(!gear||r.Grip!=="Colossal"||equipTargets(r.ID).length)&&(!gear||!isOcto()||r.Slot==="Claw"))
  const tiers=rarityOrder.filter(k=>pool.some(r=>r.Rarity===k))
  let roll=random()*tiers.reduce((sum,k)=>sum+zone[k],0)
  const tier=tiers.find(k=>(roll-=zone[k])<0)||tiers[0]
  return pick(pool.filter(r=>r.Rarity===tier)).ID
 }
 const base=[5,8,12,18,25][zoneIndex()]??25,spread=Math.max(1,Math.round(base*.2))
 const gear=item(true),supply=item(false)
 const valid=Object.keys(runStats).filter(key=>{
  const [before,after]=rewardValues(key,zone[key])
  return before!==after
 })
 const stat=pick(valid.length?valid:['HP'])
 const extra=journey.mutations.includes('starter_jack_of_all_trades')?pick(valid.length?valid:['HP']):null
 return {gear,supply,stat,extra,gain:zone[stat],pay:base+Math.floor(random()*(2*spread+1))-spread}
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
function rewardPreview(o){
 const label={Speed:'Attack speed bonus',Attack:'Attack (L / R)',HP:'Current / Max HP',Defense:'Defense',Crit:'Crit chance',Dodge:'Dodge chance'}[o.stat]
 let [before,after]=rewardValues(o.stat,o.gain)
  const title=isOcto()?({Speed:'Attack speed bonus',Attack:'Total attack'}[o.stat]||label):label
 if(o.stat==='HP'){before=journey.hp+' / '+before;after=(journey.hp+o.gain)+' / '+after}
 return '<span class="statLabel">'+title+'</span><span class="statPair"><span>Before<b>'+before+'</b></span><span>After<b>'+after+'</b></span></span>'
}
function restockSlots(bag){
 for(let slot=19;slot<22;slot++){
  if(bag[slot])continue
  const from=supplies.map(id=>bag.indexOf(id,7)).find(i=>i>=7&&i<19)??-1
  if(from<0)break
  bag[slot]=bag[from];bag[from]=null
 }
}
function finishFloor(){
 qualifyNextRun()
 if(pair[0].h<=0)return summary(false)
 if(!journey.offer){
  for(let j=0;j<3;j++)if(used[j])journey.bag[19+j]=null
  restockSlots(journey.bag)
  spentBag.length=0
  journey.healed=journey.path.at(-1)?.recover?Math.min(healingPower(pair[0],25),pair[0].maxHP-pair[0].h):0
  journey.hp=pair[0].h+journey.healed
  delete journey.preFight
  journey.offer=floorOffer()
  checkpoint()
 }
 showOffers()
}
function panelLoot(title,note,body){
 const modal=$('loot')
 modal.innerHTML='<div class="fitContents">'+(journey.offer||journey.clam?'<button data-run-menu style="float:right">MENU</button>':'')+'<div class="lootTag">'+(journey.clam==='zone'?bucketBiome().name+' · Floor '+(journey.floor-1)+' cleared':bucketBiome().name+' · Floor '+journey.floor)+'</div><h2 id="lootTitle">'+title+'</h2><p>'+note+'</p>'+body+'</div>'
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
 const pool=allMutations()
 return [...new Set(journey.mutations)].map(id=>{
  const m=pool.find(x=>x.ID===id),i=startingIds.indexOf(id.slice(8))
  if(!m&&i<0)return ''
  return '<article tabindex="0">'+mutationLogo(id)+'<b>'+(m?displayName(m.Name):master.Combat[i].Passive)+'</b> '+rarityTag(m?.Rarity)+(i===9&&journey.revived?' · USED':'')+'<p>'+(m?mutationDetails(m):passiveDescription(i))+'</p></article>'
 }).join('')||'No mutations yet'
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
function ownedMark(owned){return owned?' <span class="ownedTick" aria-label="ALREADY OWNED" title="ALREADY OWNED">✓</span>':''}
function showOffers(){
 discardOffer=null
 const o=journey.offer
 const card=(key,title)=>{
  const id=o[key],r=definitions[id]
  return '<button class="lootCard" data-claim="'+key+'"><small>'+title+'</small>'+icon(id)+'<b>'+r.Name+(ownedMark(journey.bag.includes(id)))+'</b><strong style="color:'+rarityColors[r.Rarity]+'">'+(r.Slot?r.Slot+' · ':'')+rarityTag(r.Rarity)+'</strong><span>'+itemLines(id)+'</span></button>'
 }
 if(journey.chest)return chestOffers(card)
 panelLoot('Victory!',journey.hp+' HP'+(journey.healed?' <span class="recovered">(+'+journey.healed+' recovered)</span>':'')+' · Pick one reward and <span class="rewardPay">earn '+currency(o.pay)+'</span>',
 '<div class="rewardBody"><div><div class="lootGrid">'+card('gear','Equipment')+card('supply','Consumable')+
 '<button class="lootCard" data-claim="stat"><small>Base Stat</small>'+statIcon(o.stat)+'<b>'+statText(o.stat,o.gain)+'</b>'+rewardPreview(o)+(o.extra?'<small>Jack of All Trades · '+statText(o.extra,1)+'</small>':'')+'</button></div>'+
 compareReward(o.gear)+'<button class="skipLoot" data-claim="skip"><span class="rewardPay">Skip · '+currency(2*o.pay)+' TOTAL</span></button></div>'+inspectInventory()+'</div>')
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
 if(!o||!['gear','supply','stat','skip'].includes(key))return
 if(journey.chest&&key!=='skip'&&!journey.chest.keys.includes(key))return
 let name=''
 if(key==='gear'||key==='supply'){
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
 bankDiscoveries(journey)
 parkedRun=null
 try{localStorage.removeItem(runKey)}catch{}
 panelLoot(win?'Bucket Cleared!':'Game Over',(win?journey.floor:journey.floor-1)+' floors cleared · '+journey.cash+' Sand Dollars earned',
 '<button class="skipLoot" data-return>Main menu</button>')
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
