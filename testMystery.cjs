// Exercise actual map and decision code without DOM, audio or account traffic.
require('./tools/zone-one.cjs')(function(){
 const assert=require('node:assert/strict')
 const source=require('node:fs').readFileSync('src/mystery.js','utf8')
 const savePrep=()=>{},finishTreasure=()=>{delete journey.chest},remember=()=>{}
 const showMystery=()=>{},$=()=>({querySelector:()=>null})
 const {enter,choose,salvage}=eval(source.slice(0,source.indexOf('function showMystery'))+
  source.slice(source.indexOf('function chooseMystery'))+'\n;({enter:enterMystery,choose:chooseMystery,salvage:finishSalvage})')
 const special=new Set(['witch','casino','pearl'])
 const start=(visual=0)=>({mysteryVersion:1,fresh:true,speciesRun:true,visual,k:0,lootSeed:160,stats:{},hp:60,cash:20,bag:Array(visual===15?28:22).fill(null),mutations:[starterId(visual),'heavyweight'],floor:1,path:[]})
 const seen=new Set()
 for(let seed=0;seed<500;seed++){
  journey=start()
  journey.lootSeed=appearanceMix(seed)
  const zone=new Set()
  for(const floor of [1,4,7]){
   journey.floor=floor
   const prev=floor===1?[null]:floorNodes(floor-1)
   const rooms=new Set()
   for(const last of prev){
    journey.path=last?[last]:[]
    const row=floorNodes(floor).filter(availableNode)
    for(const n of row.filter(n=>special.has(n.room))){
     assert(n.mystery&&row.length>=2)
     rooms.add(n.room)
     delete journey.mysteryVersion
     assert(!floorNodes(floor).some(node=>special.has(node.room)))
     journey.mysteryVersion=1
    }
   }
   for(const room of rooms){assert(!zone.has(room));zone.add(room);seen.add(room)}
  }
 }
 assert.deepEqual(seen,special)
 for(let visual=0;visual<16;visual++){
  journey=start(visual)
  if(!pearlEquipment().length){
   assert.equal(visual,15)
   for(let i=0;i<200;i++){journey.lootSeed=i;assert.notEqual(specialMystery(1),'pearl')}
   continue
  }
  enter('pearl')
  const item=definitions[journey.offer.gear]
  assert.equal(item.Rarity,'Legendary')
  assert(item.baron==null&&equipTargets(item.ID).length)
  const before=stats(0,journey.bag).maxHP
  assert(Math.abs(journey.chest.after-before*.8)<=1)
  choose('leave')
  assert.deepEqual(journey.stats,{})
 }
 journey=start()
 pair=[{h:60}]
 enter('witch')
 const gifts=journey.chest.gifts.slice()
 assert.equal(new Set(gifts).size,2)
 assert(gifts.every(id=>!journey.mutations.includes(id)))
 const native=starterId(0)
 choose('select',native)
 assert(!journey.chest.selected)
 journey.chest.selected='heavyweight'
 choose('trade')
 journey=JSON.parse(JSON.stringify(journey))
 choose('trade')
 assert.deepEqual(journey.mutations,[native,...gifts])
 for(const wins of [0,1,2,3]){
  journey=start()
  enter('casino')
  journey.chest.wins=[0,1,2].map(i=>i<wins)
  choose('bet','0');choose('bet','0')
  assert.equal(journey.cash,15)
  journey=JSON.parse(JSON.stringify(journey))
  for(let i=1;i<wins;i++)choose('bet',String(i))
  if(wins)choose('cash')
  else{choose('bet','1');choose('leave')}
  assert.equal(journey.cash,15+(wins?5*2**wins:0))
 }
 journey=start()
 journey.mysteryVersion=2
 journey.bag[3]=journey.bag[4]='fork'
 const route=()=>Array.from({length:300},(_,i)=>{journey.lootSeed=i;return specialMystery(1)}).includes('smith')
 assert.ok(route())
 journey.cash=4
 assert.ok(!route())
 journey.cash=5
 enter('smith')
 choose('select','4')
 journey=JSON.parse(JSON.stringify(journey))
 choose('forge','forged-glove')
 assert.equal(journey.cash,5)
 choose('forge','forged-fork')
 assert.equal(journey.cash,0)
 assert.equal(journey.bag[3],'fork')
 assert.equal(journey.bag[4],'forged-fork')
 assert.equal(rolled('forged-fork').Attack,rolled('fork').Attack+2)
 for(const [id,bonus,cost] of [['fork',2,5],['spoon',3,10],['glove',4,15]]){
  const key='forged-'+id
  assert.equal(definitions[key].Rarity,definitions[id].Rarity)
  assert.equal(catalog[key][2],definitions[id].Rarity)
  assert.equal(rolled(key).Attack,rolled(id).Attack+bonus)
  assert.equal(definitions[key].forgeCost,cost)
 }
 assert.ok(!Object.keys(definitions).includes('forged-fork'))
 assert.ok(!pearlEquipment().some(r=>r.baseID))
 assert.deepEqual(forgeOptions().map(o=>o.slot),[3])
 journey.cash=15
 choose('select','3')
 choose('forge','forged-fork')
 assert.equal(journey.cash,15)
 journey=start(15)
 journey.bag[27]='glove'
 journey.bag[3]='poseidon_trident'
 enter('smith')
 choose('forge','forged-glove')
 assert.equal(journey.cash,5)
 assert.equal(definitions[journey.bag[27]].Rarity,'Epic')
 assert.equal(forgeOptions().length,0)
 journey=start()
 journey.mutations.pop()
 journey.stats={PearlCost:stats(0,journey.bag).maxHP-10}
 enter('idol')
 choose('curse')
 assert.equal(journey.stats.Attack,undefined)
 assert.equal(stats(0,journey.bag).maxHP,10)
 const orders=new Set()
 let digFound=false
 for(let seed=0;seed<200;seed++){
  journey={...start(),lootSeed:seed,mysteryVersion:4}
  assert(!floorNodes(1).some(n=>n.room==='buried'))
  journey.mysteryVersion=5
  const row=floorNodes(1)
  if(row.some(n=>n.room==='buried')){
   digFound=true
   assert(row.some(n=>!n.mystery))
  }
  enter('buried')
  const {hauls}=journey.chest
  orders.add(hauls.join(','))
  assert.deepEqual([...hauls].sort((a,b)=>a-b),[5,10,20])
  choose('dig','3')
  assert.equal(journey.cash,20)
  if(seed%4!==3){
   const i=seed%4
   choose('dig',String(i))
   journey=JSON.parse(JSON.stringify(journey))
   choose('dig',String((i+1)%3))
   assert.equal(journey.chest.dug,i)
   assert.equal(journey.cash,20+hauls[i])
  }
  const balance=journey.cash
  choose('leave')
  assert.equal(journey.cash,balance)
 }
 assert(digFound)
 assert.equal(orders.size,6)
 console.log('Buried Treasure routes, all six orders and single payout passed')
 let idolFound=false
 for(let seed=0;seed<200;seed++){
  journey={...start(),lootSeed:seed,mysteryVersion:3}
  assert(!floorNodes(1).some(n=>n.room==='idol'))
  journey.mysteryVersion=4
  const row=floorNodes(1)
  if(row.some(n=>n.room==='idol')){
   idolFound=true
   assert(row.some(n=>!n.mystery))
  }
 }
 assert(idolFound)
 for(const visual of [0,15]){
  journey=start(visual)
  journey.stats={Attack:3,PearlCost:5}
  if(!visual)journey.mutations.pop()
  const before=stats(0,journey.bag)
  journey.hp=visual?1:before.maxHP
  enter('idol')
  choose('leave')
  assert.deepEqual(journey.stats,{Attack:3,PearlCost:5})
  enter('idol')
  const {after,cost}=journey.chest
  assert.equal(cost,10)
  assert.equal(after,before.maxHP-10)
  choose('curse')
  journey=JSON.parse(JSON.stringify(journey))
  choose('curse')
  assert.deepEqual(journey.stats,{Attack:5,PearlCost:5,IdolCost:cost})
  const result=stats(0,journey.bag)
  assert.equal(result.maxHP,after)
  assert.equal(journey.hp,visual?1:after)
  assert(result.atk.every((a,i)=>a>before.atk[i]))
 }
 console.log('Cursed Idol routes, decline, HP cap, Attack and single trade passed')
 // Only new routes get Shipwreck. A player must always have an alternative.
 let found=false
 for(let seed=0;seed<200;seed++){
  journey=start()
  journey.lootSeed=seed
  journey.mysteryVersion=2
  assert(!floorNodes(1).some(n=>n.room==='wreck'))
  journey.mysteryVersion=3
  const row=floorNodes(1)
  if(row.some(n=>n.room==='wreck')){
   found=true
   assert.ok(row.some(n=>!n.mystery))
  }
 }
 assert.ok(found)
 for(const visual of [0,15]){
  journey=start(visual)
  journey.hp=2
  enter('wreck')
  const {finds}=journey.chest
  assert.equal(journey.offer.supply,finds[0])
  assert.ok(finds.slice(1).every(id=>definitions[id].Slot&&equipTargets(id).length))
  journey.chest.rolls=[0,34,64]
  for(const [i,chance] of [0,35,65].entries()){
   journey=JSON.parse(JSON.stringify(journey))
   const c=journey.chest
   assert.equal(c.chance,chance)
   assert.equal(c.received.length,i)
   salvage(c,finds[i])
   assert.equal(journey.hp,i===0?2:1)
   assert.equal(pair[0].h,journey.hp)
  }
  assert.deepEqual(journey.chest.received,finds)
  assert.ok(!journey.offer)
 }
 console.log('Shipwreck compatibility, loot, risk and HP floor passed')
 console.log('Blacksmith routes, matching weapons, saved selection, single spend and Octopus upgrades passed')
 console.log('Mystery routes, compatibility, HP costs, native mutations, single trades and casino checkpoints passed')
})
