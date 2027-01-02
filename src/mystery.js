// Hidden nodes use the treasure checkpoint so a reload never redraws a deal.
const mysteryModels={buried:'mapDigPalm',idol:'mapIdol',wreck:'mapWreck',smith:'mapSmith',pearl:'mapBlackPearl',witch:'mapSeaWitch',casino:'mapCasino'}
// Resolve risk only when the item actually fits or replacement is confirmed.
function salvageOffer(c){
 const i=c.received.length
 if(i===3){delete journey.offer;return}
 const key=i?'gear':'supply',item=c.finds[i]
 c.keys=[key]
 journey.offer={[key]:item}
 const maxHP=stats(journey.k,journey.bag).maxHP
 c.chance=[0,35,65][i]
 c.loss=Math.min(journey.hp-1,Math.ceil(maxHP*[0,.15,.25][i]))
}
function finishSalvage(c,id){
 const i=c.received.length
 c.damage=c.rolls[i]<c.chance?c.loss:0
 journey.hp=Math.max(1,journey.hp-c.damage)
 c.received.push(id)
 remember('seen',[id])
 salvageOffer(c)
 pair[0].maxHP=stats(journey.k,journey.bag).maxHP
 pair[0].h=journey.hp
 savePrep()
 showMystery('salvaged')
}
function enterMystery(kind){
 const seed=appearanceMix(journey.lootSeed^Math.imul(journey.floor,0x34c3a1))
 const c=journey.chest={kind,event:true}
 if(kind==='buried'){
  c.hauls=[5,10,20]
  for(let i=2;i>0;i--){
   const j=appearanceMix(seed+i)%(i+1)
   ;[c.hauls[i],c.hauls[j]]=[c.hauls[j],c.hauls[i]]
  }
 }else if(kind==='idol'){
  c.before=stats(journey.k,journey.bag).maxHP
  c.cost=10
  c.attack=2
  c.after=c.before-c.cost
 }else if(kind==='wreck'){
  c.received=[]
  c.finds=[0,1,2].map(i=>floorOffer(true,appearanceMix(seed+i))[i?'gear':'supply'])
  c.rolls=[3,4,5].map(i=>appearanceMix(seed+i)%100)
  salvageOffer(c)
 }else if(kind==='smith'){
  c.selected=forgeOptions().find(o=>o.item.forgeCost<=journey.cash)?.slot
 }else if(kind==='pearl'){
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
 showMystery(null,true)
}
function showMystery(effect=null,enter=false){
 const c=journey.chest
 const button=(action,label,value='',active=false)=>'<button data-mystery="'+action+'" data-value="'+value+'" class="'+(active?'dealAccept':'')+'">'+label+'</button>'
 const leave=button('leave','Leave')
 const card=(heading,content)=>'<div class="dealCard"><small>'+heading+'</small>'+content+'</div>'
 const prize=(art,name,details)=>'<div class="dealPrize">'+art+'<strong>'+name+'</strong></div><div class="dealDetails" tabindex="0">'+details+'</div>'
 let quote,info='',actions=leave
 if(c.kind==='buried'){
  const dug=c.dug!==undefined
  const digging=effect==='dig'&&!shoeMotion?.matches
  quote=dug?'You found '+c.hauls[c.dug]+' Sand Dollars! · Balance '+journey.cash:'Pick one spot to dig · Find 5, 10 or 20 Sand Dollars'
  const spots=['Palm','Coral','Anchor'].map((name,i)=>{
   const picked=c.dug===i
   const label=dug?currency(c.hauls[i]):'Dig here'
   const content='<small>'+name+'</small><canvas width="260" height="200" aria-hidden="true"></canvas><strong>'+label+'</strong>'
   return dug?'<div class="dealCard '+(picked?'found':'missed')+'">'+content+'</div>':
    '<button class="dealCard" data-mystery="dig" data-value="'+i+'">'+content+'</button>'
  }).join('')
  actions=dug?button('leave','Continue','',true):leave
  panelLoot(crabFont(roomNames[c.kind],c.kind),digging?'Digging…':quote,'<div class="mysteryDeal buried'+(digging?' digging':'')+'"><div class="dealInfo">'+spots+'</div><div class="dealActions">'+actions+'</div></div>')
  animateDig(c,digging,quote)
  return
 }else if(c.kind==='idol'){
  quote=c.traded?'The idol has taken its share.':'A little less shell. A little more claw.'
  if(c.after>0&&c.after<c.before){
   info=card(c.traded?'Sacrificed':'You give',prize(statIcon('HP'),(c.before-c.after)+' max HP','Max HP　'+c.before+' → '+c.after))+
    card(c.traded?'Gained':'You get',prize(statIcon('Attack'),'+'+c.attack+' Attack','For the rest of this run'))
   actions=c.traded?button('leave','Continue','',true):button('curse','Accept','',true)+leave
  }else info='Not enough max HP.'
 }else if(c.kind==='wreck'){
  const count=c.received.length,done=count===3
  const id=c.finds[done?2:count],item=definitions[id]
  quote=count?definitions[c.received[count-1]].Name+' salvaged · '+(c.damage?'Lost '+c.damage+' HP':'No damage'):'One crab’s wreck is another crab’s treasure.'
  const risk=done?'All three items collected':c.loss?c.chance+'% chance to lose '+c.loss+' HP':'No damage risk'
  info=card(done?'Final find':'Salvage '+(count+1)+' of 3',prize(icon(id),item.Name,'<div>'+rarityTag(item.Rarity)+'</div>'+itemLines(id)))+
   card(done?'Wreck cleared':'Risk',prize(statIcon('HP'),journey.hp+' HP','<b>'+risk+'</b>'+(done?'':count?'Leave with your finds anytime':'First find is safe')))
  actions=done?button('leave','Continue','',true):button('salvage','Salvage',count,true)+leave
 }else if(c.kind==='smith'){
  quote='Strike while the iron is hot.'
  const options=forgeOptions(),pick=options.find(o=>o.slot===c.selected)
  if(c.forged){
   const r=definitions[c.forged]
   info=card('Forged',prize(icon(r.ID),r.Name,'<div>'+rarityTag(r.Rarity)+'</div>'+itemLines(r.ID)))+
    card('Balance',prize(currency(journey.cash),'Sand Dollars','One upgrade per weapon'))
   actions=button('leave','Continue','',true)
  }else if(pick){
   const rows=options.map(({slot,item})=>'<button data-mystery="select" data-value="'+slot+'" aria-pressed="'+(slot===c.selected)+'">'+icon(item.ID)+'<span>'+slotLabel(slot)+' · '+item.Name+'</span></button>').join('')
   const r=pick.item,base=definitions[r.baseID]
   info=card('Equipped','<div class="dealList">'+rows+'</div>')+
    card('Upgrade once',prize(icon(r.ID),r.Name,'<b>+'+(r.Attack-base.Attack)+' Attack</b>Attack '+rolled(r.baseID).Attack+' → '+rolled(r.ID).Attack+'<div class="forgeBill">Cost '+currency(r.forgeCost)+' Balance '+currency(journey.cash)+'</div>'))
   actions=(journey.cash>=r.forgeCost?button('forge','Upgrade',r.ID,true):'<button disabled>Too costly</button>')+leave
  }else info='No weapon available.'
 }else if(c.kind==='pearl'){
  quote='The sea always takes its cut.'
  const id=journey.offer?.gear
  if(id){
   const r=definitions[id]
   info=card('You give',prize(statIcon('HP'),'20% max HP','Max HP　'+pair[0].maxHP+' → '+c.after))+
    card('You get',prize(icon(id),r.Name,'<b>'+r.Rarity+' · '+r.Slot+'</b>'+itemLines(id)))
   actions=button('take','Trade HP','',true)+leave
  }else info='No compatible equipment available.'
 }else if(c.kind==='witch'){
  quote='One little change. Twice the trouble.'
  if(c.traded){
   info=c.gifts.map(id=>{
    const m=allMutations().find(row=>row.ID===id)
    return card('New mutation',prize(mutationLogo(id),displayName(m.Name),m.Description))
   }).join('')
   actions=button('leave','Continue','',true)
  }else{
   const options=witchOptions()
   if(options.length&&c.gifts.length===2){
    const rows=options.map(m=>'<button data-mystery="select" data-value="'+m.ID+'" aria-pressed="'+(c.selected===m.ID)+'">'+mutationLogo(m.ID)+'<span>'+displayName(m.Name)+'</span></button>').join('')
    info=card('Give one','<div class="dealList">'+rows+'</div>')+
     card('Receive two',prize(miniature('starter_adaptive_evolution'),'Random mutations','Both are new'))
    actions=(c.selected?button('trade','Trade','',true):'<button disabled>Trade</button>')+leave
   }else info='No trade available.'
  }
 }else{
  quote='Feeling lucky, little pincher?'
  const lost=c.round&&!c.pot
  const steps=[10,20,40].map((amount,i)=>{
   const state=lost&&i===c.round-1?'lost':i<c.round?'won':!lost&&i===c.round?'next':''
   return '<div class="'+state+'"><small>'+(state==='lost'?'Lost':state==='won'?'Won':'Win')+' '+(i+1)+'</small>'+currency(amount)+'</div>'
  }).join('')
  const note=lost?'The house wins<br>You lost your 5 Sand Dollar stake.':c.round===3?'Three wins!<br>Collect your prize.':'50% to double or lose the pot<br>Cash out after any win'
  info='<div class="dealBalance">Balance '+currency(journey.cash)+'<div class="dealRule"></div>'+(c.round?'Pot '+currency(c.pot):'Stake '+currency(5))+'</div>'+
   '<div class="dealSteps">'+steps+'</div><div class="dealNote">'+note+'</div>'
  if(!lost){
   actions=c.round?button('cash','Cash out','',true):leave
   if(c.round<3&&(c.round||journey.cash>=5))actions=button('bet',c.round?'Double':'Play for 5',c.round,!c.round)+actions
  }
 }
 const title=crabFont(roomNames[c.kind],c.kind==='casino'?'gold':c.kind)
 panelLoot(title,quote,'<div class="mysteryDeal '+c.kind+'"><div class="dealArt"><canvas width="352" height="352" aria-hidden="true"></canvas></div><div class="dealInfo '+(c.kind==='casino'?'casinoInfo':'tradeInfo')+'">'+info+'</div><div class="dealActions">'+actions+'</div></div>')
 // Ignore an accidental double tap before the next risk can be read.
 if(effect==='salvaged'){
  const next=$('loot').querySelector('[data-mystery="salvage"]')
  if(next){
   next.disabled=true
   setTimeout(()=>{next.disabled=false},450)
  }
 }
 animateDeal(c,effect,enter)
}
function chooseMystery(action,value){
 const c=journey.chest
 let effect=null
 if(action==='leave'&&!c.pot){
  const panel=c.kind==='idol'&&!c.traded&&$('loot').querySelector('.mysteryDeal.idol')
  if(panel?.dismissIdol)return panel.dismissIdol()
  return finishTreasure()
 }
 if(c.kind==='wreck'){
  if(action==='salvage'&&journey.offer&&Number(value)===c.received.length)return claim(c.keys[0])
  return
 }
 if(c.kind==='pearl'&&action==='take'&&journey.offer)return claim('gear')
 if(c.kind==='buried'){
  if(action!=='dig'||c.dug!==undefined||!['0','1','2'].includes(value))return
  c.dug=Number(value)
  journey.cash+=c.hauls[c.dug]
  effect='dig'
 }else if(c.kind==='idol'){
  if(action!=='curse'||c.traded||!(c.after>0&&c.after<c.before))return
  journey.stats.IdolCost=(journey.stats.IdolCost||0)+c.cost
  journey.stats.Attack=(journey.stats.Attack||0)+c.attack
  pair[0].maxHP=c.after
  pair[0].h=journey.hp=Math.min(journey.hp,c.after)
  c.traded=true
  effect='curse'
 }else if(c.kind==='smith'&&!c.forged){
  const options=forgeOptions()
  if(action==='select'&&options.some(o=>o.slot===Number(value)))c.selected=Number(value)
  if(action==='forge'){
   const item=options.find(o=>o.slot===c.selected)?.item
   if(!item||item.ID!==value||item.forgeCost>journey.cash)return
   effect='forge'
   journey.cash-=item.forgeCost
   journey.bag[c.selected]=c.forged=item.ID
  }
 }else if(c.kind==='witch'&&!c.traded){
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
 showMystery(action==='bet'?'spin':effect)
 if(action==='select')$('loot').querySelector('[aria-pressed=true]')?.focus()
}
