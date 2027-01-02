const runKey='crab-bucket-path-'+(document.documentElement?.hasAttribute?.('data-fresh')?'fresh-':'')+master.revision
const runStats={Attack:'Attack',Defense:'Defense',HP:'HP',Speed:'Speed',Dodge:'Dodge',Crit:'Critical Chance'}
const rarityOrder=['Common','Rare','Epic','Legendary','Mythic']
const zoneIndex=()=>Math.min(master.Zones.length-1,Math.floor((journey.floor-1)/10))
const currentZone=()=>master.Zones[zoneIndex()]
function chestBonusPercent(floor){
 return [33,40,50,60,75][Math.floor((floor-1)/10)]??33
}
const statText=(key,n)=>key==='IdolCost'?'-'+n+' HP (Cursed Idol)':key==='PearlCost'?'-'+n+' HP (Black Pearl)':'+'+n+(['Speed','Dodge','Crit'].includes(key)?'% ':' ')+runStats[key]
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

 if(journey.offer&&!journey.chest&&!journey.offer.rival&&!journey.offer.signature){
  const refreshed=floorOffer()
  // Keep existing saves from rolling a new bonus on resume.
  if(!refreshed.signature)journey.offer=refreshed
 }
 if(journey.chest&&journey.offer?.gear&&isOcto()&&definitions[journey.offer.gear]?.Slot!=='Claw')journey.offer.gear=floorOffer().gear

 seed=saved.seed;$('seed').textContent='Seed '+seed
 prepareFloor()
 if(journey.shop)return showShop()
 if(journey.chest?.event)return showMystery()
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
  journey.mysteryVersion=5
  journey.lootSeed=appearanceMix(appearanceSeed^0x5be19021)
  if(isOcto())journey.bag.push(...Array(6).fill(null))
  if(journey.mutations.includes('starter_royal_inheritance'))journey.bag.splice(0,7,...royalGear(appearanceSeed))
  journey.hp=stats(k,journey.bag).maxHP
 }
 identifyRun(journey)
 prepareFloor();checkpoint();switchTab(false);showRoute()
 $('hint').textContent='Run started · HP and consumables carry forward · Win to earn rewards'
}
