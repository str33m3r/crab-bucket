// Standard PvE floors use a copy of the sandbox loadout.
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
 $('runInfo').textContent=journey?currentZone().Name+' · Floor '+journey.floor+(journey.routePicked?' · vs '+encounterName(journey.path.at(-1)):' · Pick a path')+' • '+pair[0].h+'/'+pair[0].maxHP+' HP'+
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
 journey=saved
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
 beach(zoneIndex())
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
  if(key==='Speed'&&s.d.length===8)return (s.d.reduce((sum,n)=>sum+n,0)/80).toFixed(2)+'s'
  if(key==='Speed')return s.d.map(n=>(n/10).toFixed(1)+'s').join(' / ')
  if(key==='HP')return s.maxHP
  if(key==='Defense')return s.def
  return Math.round(s[key.toLowerCase()]*100)+'%'
 })
}
function rewardPreview(o){
 const label={Speed:'Swing time (L / R)',Attack:'Attack (L / R)',HP:'Current / Max HP',Defense:'Defense',Crit:'Crit chance',Dodge:'Dodge chance'}[o.stat]
 let [before,after]=rewardValues(o.stat,o.gain)
  const title=isOcto()?({Speed:'Avg. swing time',Attack:'Total attack'}[o.stat]||label):label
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
 modal.innerHTML=(journey.offer||journey.clam?'<button data-run-menu style="float:right">MENU</button>':'')+'<div class="lootTag">'+(journey.clam==='zone'?'Zone '+zoneIndex()+' cleared':currentZone().Name+' · Floor '+journey.floor)+'</div><h2 id="lootTitle">'+title+'</h2><p>'+note+'</p>'+body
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
function inspectInventory(){
 const grid=(a,z)=>(a===0?(isOcto()?tentacles:[3,4,5,6,0,1,2]):journey.bag.slice(a,z).map((_,i)=>i)).map(i=>{
  const id=journey.bag[a+i]
  let place=slotLabel(a+i)||(a===19?'Combat '+(i+1):'Bag '+(i+1))
  return '<button data-inspect="'+(a+i)+'" aria-label="'+place+' · '+(id?definitions[id].Name:'Empty')+'">'+(id?icon(id):'·')+'</button>'
 }).join('')
 return '<div class="rewardBag"><h3>Equipped</h3><div>'+grid(0,7)+'</div><h3>SACK · '+journey.bag.slice(7,19).filter(Boolean).length+'/12</h3><div>'+grid(7,19)+'</div><h3>Combat items</h3><div>'+grid(19,22)+'</div><p id="inspectText">Hover or tap a slot to inspect.</p></div>'
}
function showOffers(){
 discardOffer=null
 const o=journey.offer
 const card=(key,title)=>{
  const id=o[key],r=definitions[id]
  return '<button class="lootCard" data-claim="'+key+'"><small>'+title+'</small>'+icon(id)+'<b>'+r.Name+(journey.bag.includes(id)?' <span class="ownedTick" aria-label="ALREADY OWNED" title="ALREADY OWNED">✓</span>':'')+'</b><strong style="color:'+rarityColors[r.Rarity]+'">'+(r.Slot?r.Slot+' · ':'')+r.Rarity+'</strong><span>'+itemLines(id)+'</span></button>'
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
 '<div class="discardGrid">'+journey.bag.slice(7,19).map((id,j)=>'<button data-replace="'+(7+j)+'">'+icon(id)+'<b>'+definitions[id].Name+'</b><span>'+itemLines(id)+'</span></button>').join('')+'</div><button data-back>Back to rewards</button>')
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
  if(!master.Mutations.some(m=>m.Status==='Approved'&&!journey.mutations.includes(m.ID)))return summary(true)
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
 if(win)recordEscape()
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
 $('inspectText').textContent=btn.getAttribute('aria-label')+(id?' · '+(definitions[id].Slot?definitions[id].Slot+' · ':'')+definitions[id].Rarity+' · '+details(id):'')
}
$('loot').onpointerover=$('loot').onfocusin=inspectSlot
$('loot').oncancel=e=>e.preventDefault()
$('loot').onclick=e=>{
 const btn=e.target.closest('button')
 if(!btn||!journey)return
 const data=btn.dataset
 if(data.inspect!==undefined){inspectSlot(e);return}
 if('return' in data)return leaveJourney()
 if(journey.chest&&'payChest' in data)return payChest()
 if(journey.chest&&'leaveChest' in data)return finishTreasure()
 if('passClam' in data&&journey.clam==='room')return finishTreasure()
 if(data.evolve&&journey.clam){
  const final=journey.clam==='final',room=journey.clam==='room'
  if(!master.Mutations.some(m=>m.ID===data.evolve&&m.Status==='Approved')||journey.mutations.includes(data.evolve))return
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
