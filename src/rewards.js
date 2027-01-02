function victoryPay(base,bag,random){
 const slots=bag.slice(5,7)
 const coins=slots.filter(id=>id==='gold_doubloon').length
 const kelp=slots.filter(id=>id==='four_leaf_kelp').length
 const lucky=kelp>0&&random()<kelp*.1
 const total=base+Math.ceil(base*(coins*10+piratePayBonus(bag)+(bag[0]==='cod_fedora'?30:0))/100)
 return {pay:total*(lucky?2:1),lucky}
}
function baronDropChance(node){return node.baron?.30:.10}
function baronDrops(node,onlyWeapons=false){
 const owner=node.elite==='Haymaker'?0:node.snail
 if(owner==null)return []
 return Object.values(definitions).filter(r=>r.baron===owner&&(!onlyWeapons||r.Slot==='Claw'))
}
function floorOffer(locked=false,lootSeed=journey.lootSeed){
 let n=(lootSeed^Math.imul(journey.floor,2654435761))>>>0
 const random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
 const pick=arr=>arr[Math.floor(random()*arr.length)]
 const zone=currentZone()
 const node=journey.path?.at(-1)
 const rival=!locked&&!journey.chest&&node?.playerCrab?node.guest:null
 const weight=k=>rival&&k==='Common'?zone[k]/2:zone[k]
 function item(gear,exclude){
  const pool=Object.values(definitions).filter(r=>r.baron==null&&r.ID!==exclude&&!!r.Slot===gear&&(!gear||r.Grip!=="Colossal"||equipTargets(r.ID).length)&&(!gear||!isOcto()||r.Slot==="Claw"))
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
 // Roll after the regular offer, so a bonus never changes its contents.
 if(!locked&&!journey.chest&&!rival&&node?.elite&&random()<baronDropChance(node)){
  const options=baronDrops(node,isOcto())
  if(options.length){
   offer.signature=true
   offer.huntKeys=['drop']
   offer.drop=pick(options).ID
  }
 }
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
function bankChainBarrier(amount){
 if(!journey.bag.slice(5,7).includes('cod_chain'))return 0
 const cap=Math.floor(stats(journey.k,journey.bag).maxHP*.2)
 const gain=Math.min(amount,Math.max(0,cap-(journey.chainBank||0)))
 if(gain<=0)return 0
 journey.chainBank=(journey.chainBank||0)+gain
 const buffs=journey.preFight??={caffeine:0,barrier:0,timed:{}}
 buffs.barrier+=gain
 return gain
}
function saveVictoryHealth(){
 delete journey.chainBank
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
