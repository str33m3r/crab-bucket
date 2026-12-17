const fs=require('node:fs'),assert=require('node:assert/strict')
const game=fs.readFileSync('dist/Crab-Bucket-v'+fs.readFileSync('VERSION','utf8').trim()+'.html','utf8').split('<script>')[1].split('</script>')[0]
const mocks=fs.readFileSync('tests/simulation.txt','utf8').split('// GAME CODE')[0]
new Function('check',mocks+game+`
$('loot').close=()=>{};$('loot').showModal=()=>{}
$('gearTab').setAttribute=$('mutTab').setAttribute=()=>{}
const original=currentBag().slice()
showRoute=()=>{}
$('fresh').onclick()
check.equal(journey.k,0)
check.ok(journey.bag.every(x=>x===null))
check.equal(journey.cash,0)
check.deepEqual(journey.mutations,[])
journey.lootSeed=7007

const events=new Set()
for(let seed=0;seed<200;seed++){
 journey.lootSeed=seed
 const node=floorNodes(4).find(n=>n.mystery)
 check.deepEqual(node,floorNodes(4).find(n=>n.mystery))
 events.add(node.room||(node.recover?'recovery':'fight'))
 check.notEqual(floorNodes(1)[1].room,'locked')
}
check.deepEqual(events,new Set(['clam','choice','locked','find','recovery','fight']))
for(let f=1;f<50;f++){
 const a=floorNodes(f),b=floorNodes(f+1)
 for(const n of b)check.ok(a.some(prev=>linked(prev,n)))
 for(const n of a)check.ok(b.some(next=>linked(n,next)))
}
const kinds=new Set()
for(let i=0;i<200;i++){
 journey.lootSeed=i
 const nodes=floorNodes(2)
 check.deepEqual(nodes,floorNodes(2))
 for(const node of nodes)if(node.room)kinds.add(node.room)
 check.ok(!floorNodes(10).some(n=>n.room))
}
check.equal(kinds.size,4)
for(const kind of kinds){
 journey.floor=2;journey.cash=8;journey.routePicked=true
 const room={room:kind,clam:kind==='clam',price:kind==='locked'?4:0}
 journey.path=[room]
 enterTreasure(room)
 if(room.clam){
  check.equal(journey.clam,'room')
  $('loot').onclick({target:{closest:()=>({dataset:{evolve:'big_pincers'}})}})
  check.ok(journey.mutations.includes('big_pincers'))
 }else{
  if(room.price){
   journey.cash=0;payChest();check.ok(!journey.offer)
   journey.cash=8;payChest();payChest()
  }
  check.equal(journey.chest.keys.length,kind==='find'?1:2)
  claim(journey.chest.keys[0])
 }
 check.equal(journey.floor,3)
 check.equal(journey.cash,8-room.price)
 check.ok(!journey.offer&&!journey.chest&&!journey.clam&&!journey.routePicked)
}
journey.bag[0]='tin_can'
recordEscape();recordEscape()
journey.bag[0]='hat'
check.equal(escapees.length,1)
check.equal(escapees[0].gear[0],'tin_can')
`)(assert)
console.log('Seeded treasure, chest charges, peaceful advancement and winning gear snapshots passed')

