const roomNames={buried:'Buried Treasure',idol:'Cursed Idol',wreck:'Shipwreck',smith:'Blacksmith',pearl:'The Black Pearl',witch:'Sea Witch',casino:'Crab Casino',shop:'Clamazon',clam:'Darwin’s Clam',find:'Washed Ashore',choice:'Treasure Chest',locked:'Locked Chest'}
function currency(amount){
 const token=$('coin').querySelector?.('svg')?.outerHTML||''
 return '<span class="dollars" aria-label="'+amount+' sand dollar'+(amount===1?'':'s')+'">'+token+amount+'</span>'
}
function mapStatus(){
 const {h,maxHP}=pair[0]
 return '<div class="mapVitals"><div role="meter" aria-label="Crab HP" aria-valuemin="0" aria-valuemax="'+maxHP+'" aria-valuenow="'+h+'"><i style="width:'+100*h/maxHP+'%"></i><strong>HP　'+h+' / '+maxHP+'</strong></div>'+'<div class="playerRate"><small>DPS</small> '+damageRate(stats(journey.k,journey.bag)).toFixed(1)+'</div>'+currency(journey.cash)+'</div>'
}
function roomDescription(n){
 const desc={buried:'Dig once to uncover 5, 10 or 20 Sand Dollars.',idol:'Trade 10 max HP for +2 Attack for the rest of this run.',wreck:'Salvage a safe consumable, then risk HP for up to two pieces of equipment.',smith:'Spend Sand Dollars to add Attack to an equipped weapon. Once per weapon.',pearl:'Trade 20% max HP for Legendary equipment',witch:'Exchange one mutation for two new ones',casino:'Risk 5 Sand Dollars to win up to 40',shop:'Buy, sell and reroll items',clam:'Choose a free mutation',find:'One random item',choice:'Choose equipment or a consumable',locked:'Pay '+n.price+' sand dollars for 2 items • '+chestBonusPercent(n.floor)+'% chance of a third'}
 return desc[n.room]
}
function roomInfo(n){
 return 'Floor '+n.floor+' · '+roomNames[n.room]+' · '+roomDescription(n)+' · No battle'
}
function enterTreasure(n){
 if(mysteryModels[n.room])return enterMystery(n.room)
 if(n.room==='shop'){journey.shop={roll:0,sold:[]};savePrep();return showShop()}
 if(n.clam)journey.clam='room'
 else journey.chest={kind:n.room,price:n.price}
 savePrep()
 if(n.clam)return offerMutation()
 if(n.price)return lockedRoom()
 openTreasure()
}
function lockedRoom(){
 const {price}=journey.chest
 const canBuy=journey.cash>=price
 panelLoot('Locked Chest','Equipment + consumable · '+chestBonusPercent(journey.floor)+'% chance of a bonus item.'+(canBuy?'':' You need '+(price-journey.cash)+' more sand dollars.'),
 '<div class="chestLock">'+miniature('mapLock')+'<div>You have '+currency(journey.cash)+'</div><button data-pay-chest '+(canBuy?'':'disabled')+'>Open for '+currency(price)+'</button><button data-leave-chest>Skip</button></div>')
}
function payChest(){
 if(journey.chest?.kind!=='locked'||journey.offer||journey.cash<journey.chest.price)return
 journey.cash-=journey.chest.price
 openTreasure()
}
function openTreasure(){
 const chest=journey.chest
 chest.keys=chest.kind==='find'?[((journey.lootSeed>>>5)^journey.floor)&1?'gear':'supply']:['gear','supply']
 const {gear,supply,bonus}=floorOffer(chest.kind==='locked')
 journey.offer={gear,supply}
 if(bonus){journey.offer.bonus=bonus;chest.keys.push('bonus')}
 checkpoint();showOffers()
}
function chestOffers(card){
 const {kind,keys}=journey.chest
 if(kind==='locked'){
  // Collect every reward that fits, including after resuming a partial chest.
  const available=keys.find(key=>pickupSlot(journey.bag,journey.offer[key])!==-1)
  if(available)return claim(available)
  panelLoot('Sack Full','Choose a reward to replace an item · '+keys.length+' remaining',
   '<div class="rewardBody"><div><div class="lootGrid">'+keys.map(k=>card(k,(k==='bonus'?'Bonus ':'')+(definitions[journey.offer[k]].Slot?'Equipment':'Consumable'))).join('')+'</div>'+
   '<button class="skipLoot" data-leave-chest>Leave rest</button></div>'+inspectInventory()+'</div>')
  return
 }
 panelLoot(roomNames[kind],keys.length===1?'A surprise washed up on the sand.':'Take one item for the climb.',
 '<div class="rewardBody"><div><div class="lootGrid treasureGrid">'+keys.map(k=>card(k,k==='gear'?'Equipment':'Consumable')).join('')+'</div>'+
 '<button class="skipLoot" data-leave-chest>Skip</button></div>'+inspectInventory()+'</div>')
}
function finishTreasure(){
 const received=journey.chest?.received||[]
 qualifyNextRun()
 delete journey.chest;delete journey.offer;discardOffer=null
 journey.floor++;journey.routePicked=false;journey.clam=false
 // No fight took place. Keep the prepared player, including temporary supplies.
 pair[0].maxHP=stats(journey.k,journey.bag).maxHP
 pair[0].h=journey.hp
 savePrep();$('loot').close();openPack();switchTab(false);showRoute()
 if(received.length){
  const note=document.createElement('div')
  note.className='chestReceipt';note.setAttribute('role','status')
  note.textContent='Collected'
  for(const id of received){
   const item=document.createElement('span')
   item.innerHTML=icon(id);item.append(definitions[id].Name);note.append(item)
  }
  $('route').append(note)
  setTimeout(()=>note.remove(),3000)
 }
}
