const fs=require('node:fs'),assert=require('node:assert/strict')
const game=fs.readFileSync('dist/Crab-Bucket-v'+fs.readFileSync('VERSION','utf8').trim()+'.html','utf8').split('<script>')[1].split('</script>')[0]
const mocks=fs.readFileSync('tests/simulation.txt','utf8').split('// GAME CODE')[0]
new Function('check',mocks+game+`
$('loot').close=()=>{};$('loot').showModal=()=>{}
$('gearTab').setAttribute=$('mutTab').setAttribute=()=>{}
const empty=Array(22).fill(null)
check.equal(pickupSlot(empty,'heal'),19)
empty[19]='heal';check.equal(pickupSlot(empty,'heal'),20)
empty[3]='spoon';check.equal(pickupSlot(empty,'fork'),4)
empty[4]='fork';check.equal(pickupSlot(empty,'fork'),7)
empty[5]='pearl';check.equal(pickupSlot(empty,'pearl'),6)
empty.fill('fork',7,19);check.equal(pickupSlot(empty,'hat'),0)
check.equal(pickupSlot(empty,'fork'),-1)
const original=currentBag().slice()
showRoute=()=>{}
$('fresh').onclick()
check.equal(journey.k,0)
check.ok(journey.bag.every(x=>x===null))
check.equal(journey.cash,0)
check.deepEqual(journey.mutations,[])
journey.lootSeed=7007
const amounts=new Set()
check.notEqual(journey.bag,bags[0])
for(let j=1;j<=50;j++){
 check.equal(journey.floor,j)
 const nodes=floorNodes(j)
 const choices=nodes.filter(availableNode)
 check.ok(choices.length>0)
 if(j%10===1)check.equal(choices.length,2)
 for(let n of nodes)if(j%10)check.ok(floorNodes(j+1).some(x=>linked(n,x)))
 const node=choices.find(n=>n.clam)||choices[0]
 journey.path.push(node);journey.routePicked=true;journey.rival=node.k
 check.ok(!nodes.some(availableNode))
 const o=floorOffer()
 check.deepEqual(o,floorOffer())
 const base=[5,8,12,18,25][Math.floor((j-1)/10)]
 check.ok(Math.abs(o.pay-base)<=Math.round(base*.2))
 if(j<=10)amounts.add(o.pay)
 if(journey.clam)journey.clam=false
 check.equal(o.gain,currentZone()[o.stat])
 if(['Crit','Dodge'].includes(o.stat))check.equal(o.gain,Math.ceil(j/10));else check.ok(o.gain>Math.ceil(j/10))
 const [oldValue,newValue]=rewardValues(o.stat,o.gain)
 check.notEqual(oldValue,newValue)
 check.ok(definitions[o.gear].Slot&&definitions[o.supply].Effect)
 journey.offer=o
 let cash=journey.cash
 if(j===1){pair[0].h=66;journey.hp=66;claim('gear');check.ok(journey.bag.includes(o.gear));check.equal(pair[0].h,66+pair[0].maxHP-100)}
 else if(j===2){journey.bag.fill('fork',7,19);journey.bag.fill('heal',19,22);claim('supply');check.equal(journey.cash,cash);claim('supply',8);check.equal(journey.bag[8],o.supply)}
 else if(j%2){
 const hp=journey.hp
 claim('stat')
 check.equal(rewardValues(o.stat,0)[0],newValue)
 check.equal(journey.hp,hp+(o.stat==='HP'?o.gain:0))
 }
 else claim('skip')
 if(j===1)remember('item',['fork'])
 if(journey.clam===true){
  $('loot').onclick({target:{closest:()=>({dataset:{passClam:''}})}})
  check.equal(journey.clam,false)
 }
 if(j%10===0){
  check.equal(journey.clam,j===50?'final':'zone')
  const id=master.Mutations[j/10-1].ID
  $('loot').onclick({target:{closest:()=>({dataset:{evolve:id}})}})
  check.ok(journey.mutations.includes(id))
  check.equal(knownMutation(id),j===50)
 }
 check.equal(canTest('fork'),j===50)
 check.equal(journey.cash,cash+o.pay*(j>2&&j%2===0?2:1))
 claim('skip');check.equal(journey.offer,undefined)
}
check.ok(amounts.size>1)
leaveJourney();check.deepEqual(currentBag(),original)
`)(assert)
console.log('Fresh start, route links, 50 floors, reward choices, cash, bag replacement and practice isolation passed')





