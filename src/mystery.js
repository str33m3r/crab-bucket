// Hidden nodes use the treasure checkpoint so a reload never redraws a deal.
const mysteryModels={pearl:'mapBlackPearl',witch:'mapSeaWitch',casino:'mapCasino'}
function enterMystery(kind){
 const seed=appearanceMix(journey.lootSeed^Math.imul(journey.floor,0x34c3a1))
 const c=journey.chest={kind,event:true}
 if(kind==='pearl'){
  const pool=pearlEquipment()
  if(pool.length){
   const hp=stats(journey.k,journey.bag).maxHP
   c.cost=Math.max(1,Math.round(hp*.2/(journey.mutations.includes('heavyweight')?1.1:1)))
   const bonus={...journey.stats,PearlCost:(journey.stats.PearlCost||0)+c.cost}
   c.after=stats(journey.k,journey.bag,true,bonus).maxHP
   c.keys=['gear']
   journey.offer={gear:pool[seed%pool.length].ID}
  }
 }else if(kind==='witch'){
  c.gifts=mutationDraw(rewardMutations(),seed).slice(0,2).map(m=>m.ID)
 }else{
  c.round=0;c.pot=0
  c.wins=[1,2,3].map(i=>appearanceMix(seed+i)<0x80000000)
 }
 savePrep()
 showMystery()
}
function showMystery(spin=false){
 const c=journey.chest
 const button=(action,label,value='',active=false)=>'<button data-mystery="'+action+'" data-value="'+value+'" class="'+(active?'dealAccept':'')+'">'+label+'</button>'
 const leave=button('leave','Leave')
 let quote,info='',actions=leave
 if(c.kind==='pearl'){
  quote='The sea always takes its cut.'
  const id=journey.offer?.gear
  if(id){
   info='<b>Trade 20% max HP for Legendary equipment</b><strong>Max HP '+pair[0].maxHP+' → '+c.after+'</strong><div class="dealPrize">'+icon(id)+definitions[id].Name+'</div><span>'+itemLines(id)+'</span>'
   actions=button('take','Trade HP','',true)+leave
  }else info='No compatible equipment available.'
 }else if(c.kind==='witch'){
  quote='One little change. Twice the trouble.'
  if(c.traded){
   info='<b>New mutations</b>'+c.gifts.map(id=>{
    const m=allMutations().find(row=>row.ID===id)
    return '<div class="dealPrize">'+mutationLogo(id)+displayName(m.Name)+'</div><span>'+m.Description+'</span>'
   }).join('')
   actions=button('leave','Continue','',true)
  }else{
   const options=witchOptions()
   info='<b>Give up one mutation for two random ones</b><span>Your starting mutation stays with you.</span>'
   if(options.length&&c.gifts.length===2){
    info+='<div class="dealList">'+options.map(m=>'<button data-mystery="select" data-value="'+m.ID+'" aria-pressed="'+(c.selected===m.ID)+'">'+mutationLogo(m.ID)+displayName(m.Name)+'</button>').join('')+'</div>'
    actions=(c.selected?button('trade','Trade','',true):'<button disabled>Trade</button>')+leave
   }else info+='No trade available.'
  }
 }else{
  quote='Feeling lucky, little pincher?'
  info='<b>You have '+currency(journey.cash)+'</b>'
  if(c.round&&!c.pot)info+='<strong>The house wins</strong><span>You lost your 5 Sand Dollar stake.</span>'
  else{
   info+='<strong>'+(c.round?'Pot '+currency(c.pot):'Stake '+currency(5))+'</strong>'
   if(c.round<3)info+='<span>50% chance to double. Lose the pot on a miss.<br>Up to 3 rounds · Maximum payout 40 Sand Dollars</span>'
   else info+='<span>Three wins! Collect your prize.</span>'
   actions=c.round?button('cash','Cash out','',true):leave
   if(c.round<3&&(c.round||journey.cash>=5))actions=button('bet',c.round?'Double':'Play for 5',c.round,!c.round)+actions
  }
 }
 const title=crabFont(roomNames[c.kind],c.kind==='casino'?'gold':c.kind)
 panelLoot(title,quote,'<div class="mysteryDeal"><div class="dealArt"><canvas width="352" height="352" aria-hidden="true"></canvas></div><div class="dealInfo">'+info+'</div><div class="dealActions">'+actions+'</div></div>')
 animateDeal(c,spin)
}
function chooseMystery(action,value){
 const c=journey.chest
 if(action==='leave'&&!c.pot)return finishTreasure()
 if(c.kind==='pearl'&&action==='take'&&journey.offer)return claim('gear')
 if(c.kind==='witch'&&!c.traded){
  const options=witchOptions()
  if(action==='select'&&options.some(m=>m.ID===value))c.selected=value
  else if(action==='trade'&&options.some(m=>m.ID===c.selected)&&c.gifts.length===2){
   const before=stats(journey.k,journey.bag).maxHP
   journey.mutations.splice(journey.mutations.indexOf(c.selected),1,...c.gifts)
   remember('mutation',c.gifts)
   const after=stats(journey.k,journey.bag).maxHP
   journey.hp=Math.max(1,Math.min(after,journey.hp+after-before))
   pair[0].h=journey.hp;pair[0].maxHP=after
   c.traded=true
  }
 }else if(c.kind==='casino'){
  if(action==='cash'&&c.pot){
   journey.cash+=c.pot
   return finishTreasure()
  }
  if(action!=='bet'||Number(value)!==c.round||c.round>=3||(c.round?!c.pot:journey.cash<5))return
  if(!c.round)journey.cash-=5
  c.pot=c.wins[c.round++]?(c.pot||5)*2:0
 }
 checkpoint()
 showMystery(action==='bet')
 if(action==='select')$('loot').querySelector('[aria-pressed=true]')?.focus()
}
