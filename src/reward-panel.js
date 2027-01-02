function panelLoot(title,note,body){
 const modal=$('loot')
 modal.innerHTML='<div class="fitContents">'+(journey.offer||journey.clam||journey.chest?.event?'<button data-run-menu class="rewardMenu">MENU</button>':'')+'<div class="lootTag">'+(journey.clam==='zone'?bucketBiome().name+' · Floor '+(journey.floor-1)+' cleared':bucketBiome().name+' · Floor '+journey.floor)+'</div><h2 id="lootTitle">'+title+'</h2><p>'+note+'</p>'+body+'</div>'
 if(modal.querySelector('.rewardBody .lootCard')){
  const frame=modal.querySelector('.fitContents'),skip=frame.querySelector('[data-claim="skip"],[data-pass-clam],[data-leave-chest]')
  frame.classList.add('choicePage')
  if(journey.offer?.rival||journey.offer?.signature)frame.classList.add('bountyPage')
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
 return '<div class="rewardBag">'+(shop?'':'<nav class="rewardTabs"><button data-side="gear" aria-pressed="true">Sack</button><button data-side="traits" aria-pressed="false">Mutations</button></nav><aside class="rewardTraits" hidden></aside>')+'<h3>Equipped</h3><div>'+grid(0,7)+'</div><h3>SACK · '+journey.bag.slice(7,19).filter(Boolean).length+'/12</h3><div>'+grid(7,19)+'</div><h3>Consumables</h3><div>'+grid(19,22)+'</div><p id="inspectText">Hover or tap a slot to inspect.</p></div>'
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
 if(journey.chest?.event)return showMystery()
 if(journey.chest)return chestOffers(card)
 if(o.huntKeys?.length)return panelLoot(o.signature?'Baron Drop':'Claim Bounty',o.signature?'Bonus equipment · Victory rewards follow':'Pick one piece of equipment · Victory rewards follow',
  '<div class="rewardBody"><div><div class="lootGrid">'+o.huntKeys.map(key=>card(key,'Equipment')).join('')+'</div><button class="skipLoot" data-claim="skip">Skip</button></div>'+inspectInventory()+'</div>')
 panelLoot(o.lucky?'Lucky Tide · 2× Sand Dollars!':'Victory!',journey.hp+' HP'+(journey.healed?' <span class="recovered">(+'+journey.healed+')</span>':'')+(journey.preFight?.barrier?' +'+journey.preFight.barrier+' BARRIER':'')+' · Pick one reward and <span class="rewardPay">earn '+currency(o.pay)+'</span>',
 '<div class="rewardBody"><div><div class="lootGrid">'+card('gear','Equipment')+card('supply','Consumable')+
 '<button class="lootCard" data-claim="stat"><small>Stat</small>'+statIcon(o.stat)+'<b>'+statText(o.stat,o.gain)+'</b>'+(o.extra?'<small>Jack of All Trades · '+statText(o.extra,1)+'</small>':'')+'</button></div>'+
 ''+'<button class="skipLoot" data-claim="skip"><span class="rewardPay">Skip · '+currency(2*o.pay)+' TOTAL</span></button></div>'+inspectInventory()+'</div>')
}
function swapCard(label,id){
 const item=definitions[id]
 return '<small>'+label+'</small><div class="dealPrize">'+icon(id)+'<strong>'+item.Name+'</strong></div>'+
  '<div class="dealDetails" tabindex="0"><div style="color:'+rarityColors[item.Rarity]+'">'+rarityTag(item.Rarity)+'</div>'+itemLines(id)+'</div>'
}
function chooseDiscard(key){
 discardOffer=key
 const cells=journey.bag.slice(7,19).map((id,j)=>'<button data-replace="'+(7+j)+'" aria-pressed="false" aria-label="'+definitions[id].Name.toUpperCase()+'">'+icon(id)+'</button>').join('')
 panelLoot(crabFont('Replace Item','gold'),'Sack full · Choose an item to discard for no Sand Dollars',
  '<div class="swapDeal dealInfo"><div class="swapSlots">'+cells+'</div>'+
  '<div class="dealCard swapOut" aria-live="polite"><small>Discard</small><b>Select an item</b></div>'+
  '<div class="dealCard">'+swapCard('Take',journey.offer[key])+'</div>'+
  '<div class="dealActions"><button data-cancel-replace>Back</button><button data-confirm-replace class="dealAccept" disabled>Replace</button></div></div>')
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
  if(journey.chest?.kind==='pearl'){
   journey.stats.PearlCost=(journey.stats.PearlCost||0)+journey.chest.cost
   journey.hp=Math.min(journey.hp,stats(journey.k,journey.bag).maxHP)
   journey.chest.received=[o[key]]
  }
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
  if(!o.signature&&key!=='skip')playerProfile.reportBounty(journey,true,true)
  for(const id of o.huntKeys)delete o[id]
  delete o.huntKeys
  checkpoint();showOffers();return
 }
 if(journey.chest?.kind==='wreck'&&key!=='skip'){
  discardOffer=null
  return finishSalvage(journey.chest,o[key])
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
 journey.cash+=cash;bankChainBarrier(cash);delete journey.offer;discardOffer=null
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
