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
  // Trades and wagers belong on optional forks. Keep the usual encounter
  // when this is the only path from the previous node.
  if(mystery&&journey.mysteryVersion&&floor===journey.floor&&!journey.routePicked){
   const last=journey.path.at(-1)
   if(!last||lanes.some(other=>other!==lane&&linked(last,{floor,lane:other})))kind=specialMystery(floor)||kind
  }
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
// Three tickets spaced by a third of the wheel. No event spans two tickets.
function specialMystery(floor){
 const zone=Math.floor((floor-1)/10),slot=((floor-1)%10)/3
 const ticket=(appearanceMix(journey.lootSeed^Math.imul(zone+1,0x57ba71))+33*slot)%100
 if(journey.mysteryVersion>=5&&ticket>=84&&ticket<94)return 'buried'
 if(journey.mysteryVersion>=4&&ticket>=70&&ticket<80)return 'idol'
 if(journey.mysteryVersion>=3&&ticket>=56&&ticket<66)return 'wreck'
 if(journey.mysteryVersion>=2&&ticket>=40&&ticket<52&&forgeOptions().some(o=>o.item.forgeCost<=journey.cash))return 'smith'
 if(ticket<5&&pearlEquipment().length)return 'pearl'
 if(ticket>=12&&ticket<22&&journey.mutations.length>1&&rewardMutations().length>=2&&witchOptions().length)return 'witch'
 if(ticket>=25&&ticket<35&&journey.cash>=5)return 'casino'
 return null
}
function forgeOptions(){
 return tentacles.flatMap(slot=>{
  const item=definitions['forged-'+journey.bag[slot]]
  return item?[{slot,item}]:[]
 })
}
function pearlEquipment(){
 return Object.values(definitions).filter(r=>r.Slot&&r.Rarity==='Legendary'&&r.baron==null&&equipTargets(r.ID).length)
}
function witchOptions(){
 const native=starterId(journey.visual)
 return allMutations().filter(m=>m.ID!==native&&journey.mutations.includes(m.ID)&&
  (m.ID!=='gigantism'||gripPlan(journey.bag,{...runLook(journey),giant:false})))
}
function linked(a,b){
 if(b.floor!==a.floor+1)return false
 if(b.floor%10===1||b.floor%10===0)return true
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
const baronsMight={hp:40,attack:15}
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
 if(node?.baron){
  applyBaronsMight(foe)
  if(floor>20)foe.enrageAt=Math.min(75,25*(Math.ceil(floor/10)-2))
 }
 else if(!node?.elite&&!node?.playerCrab){
  const factor=regularEnemyFactor(floor)
  if(factor<1){
   foe.maxHP=Math.max(1,Math.round(foe.maxHP*factor))
   foe.atk=foe.atk.map(n=>n?Math.max(1,Math.round(n*factor)):0)
  }
 }
 // PvE scaling is applied once after zone and Baron bonuses. Bounties retain their saved stats.
 if(!node?.playerCrab){
  const factor=1.06
  foe.maxHP=Math.round(foe.maxHP*factor)
  foe.atk=foe.atk.map(n=>Math.round(n*factor))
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

