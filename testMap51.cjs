'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('dist/site/index.html','utf8')
const section=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert(i>0&&j>i,a);return html.slice(i,j)}
const master=JSON.parse(section('const master=',';\n').slice(13))
const {min,max,abs}=Math,names=master.Fighters.map(f=>f.Name),rewardMutations=()=>Array(15),rollSpecies=()=>1
let journey={path:[],floor:1,speciesRun:true,mutations:[],bag:[]},pair
const definitions={}
for(const [keys,rows] of [master.items.Equipment,master.items.Consumables])for(const row of rows)definitions[row[0]]=Object.fromEntries(keys.map((k,i)=>[k,row[i]]))
const equipTargets=()=>[3],isOcto=()=>false,hasTrait=(a,id)=>a.starter===id
const {floorNodes,linked,floorOffer,chestBonusPercent,roomDescription,awardHeart,saveVictoryHealth,prepareFloor}=eval([
 section('function roomDescription','function roomInfo'),section('function prepareFloor','function leaveJourney'),section('function appearanceMix','function crabAppearance'),section('function encounterName','\n}\n')+'\n}',section('function floorNodes','function availableNode'),section('const rarityOrder=', 'const statText='),section('function floorOffer(', 'function rewardValues'),section('function healingPower','function healCrab'),section('function awardHeart','function finishFloor'),
 '({floorNodes,linked,floorOffer,chestBonusPercent,roomDescription,awardHeart,saveVictoryHealth,prepareFloor})'].join('\n'))
const drops=[0,0,0,0,0]
for(let seed=0;seed<200;seed++){
 journey.lootSeed=seed
 const sequence=[],barons=new Set(),minis=new Set()
 for(let z=0;z<5;z++){
  journey.floor=z*10+1
  const rows=Array.from({length:10},(_,i)=>floorNodes(journey.floor+i))
  const elites=rows.flat().filter(n=>n.elite&&!n.baron)
  assert.deepEqual(elites.map(n=>n.floor),[journey.floor+4,journey.floor+8])
  assert.equal(new Set(elites.map(n=>n.elite)).size,2)
  assert(rows[9][0].baron)
  journey.guest={floor:journey.floor+8,visual:1}
  const guestRow=floorNodes(journey.guest.floor)
  assert(guestRow[0].playerCrab&&guestRow[1].elite)
  journey.guest=null
  const zoneNames=[...elites,rows[9][0]].map(n=>n.elite)
  assert.equal(new Set(zoneNames).size,3)
  sequence.push(...zoneNames)
  barons.add(zoneNames[2])
  for(const e of elites)minis.add(e.elite)
  if(z===4){
   assert.equal(new Set(sequence.slice(0,11)).size,11)
   assert.equal(barons.size,5)
   assert.equal(minis.size,10)
  }
  const shops=rows.flat().filter(n=>n.room==='shop')
  assert.equal(shops.length,1)
  let reachable=rows[0]
  for(const row of rows.slice(1,5))reachable=row.filter(n=>reachable.some(prev=>linked(prev,n)))
  assert.equal(reachable.length,2)
  assert.equal(reachable.filter(n=>linked(n,shops[0])).length,1)
  assert(reachable.every(n=>rows[5].some(next=>next.room!=='shop'&&linked(n,next))))
  assert(rows[6].some(n=>linked(shops[0],n)))
  for(const n of rows.flat().filter(n=>n.room==='locked'))assert.equal(n.price,[8,12,16,20,25][z])
  const o=floorOffer(true)
  assert.deepEqual(o,floorOffer(true))
  assert(definitions[o.gear].Slot&&!definitions[o.supply].Slot)
  if(o.bonus){drops[z]++;assert(o.bonus!==o.gear&&o.bonus!==o.supply)}
 }
}
for(let z=0;z<5;z++){
 const percent=[33,40,50,60,75][z]
 for(let floor=z*10+1;floor<=z*10+10;floor++){
  assert.equal(chestBonusPercent(floor),percent)
  assert(roomDescription({floor,price:8,room:'locked'}).includes(percent+'%'))
 }
 assert(Math.abs(drops[z]/2-percent)<12)
}
const bonus=drops.reduce((a,b)=>a+b,0)
console.log('Bonus drops in 200 rolls per zone:',drops)
for(const [hp,expected,hat,starter] of [[40,65],[95,100],[100,100],[0,0],[40,73,'chef_hat'],[40,71,null,'starter_resilience']]){
 journey.path=[{recover:true}]
 pair=[{h:hp,maxHP:100,gear:[hat],starter},{h:0}]
 awardHeart();awardHeart();assert.equal(pair[0].h,expected)
}
console.log('1000 zones passed,',bonus,'bonus drops. Heart healing and caps passed.')

const shell=master.MutationEffects.find(p=>p['Mutation ID']==='over_shell')
const beach=()=>{},bucketBiome=()=>({}),spentBag=[],$=()=>({}),reset=()=>{pair=[{barrier:0},{}]}
for(const [node,hp,gear,starter,expected,shield] of [
 [{recover:true},90,[],null,100,15],
 [{recover:true},100,['chef_hat'],'starter_resilience',100,41],
 [{baron:true},10,[],null,60,0],
 [{baron:true},80,[],null,100,30],
 [{baron:true},100,[],null,100,50],
 [{baron:true},80,['chef_hat'],'starter_resilience',100,61],
 [{baron:true,recover:true},100,[],null,100,50],
 [{elite:'Ham'},70,[],null,70,0],
 [{baron:true},0,[],null,0,0]
]){
 journey={path:[node],preFight:{barrier:15}}
 pair=[{h:hp,maxHP:100,gear,starter,abilities:[shell],barrier:7,stun:1},{h:0}]
 awardHeart();awardHeart()
 assert.equal(pair[0].h,expected)
 assert.equal(pair[0].barrier,7+shield)
 saveVictoryHealth()
 journey=JSON.parse(JSON.stringify(journey))
 prepareFloor();assert.equal(pair[0].barrier,shield)
 prepareFloor();assert.equal(pair[0].barrier,shield)
 saveVictoryHealth();prepareFloor();assert.equal(pair[0].barrier,0)
}
console.log('Heart and Baron overheal, bonuses, carryover and reset passed.')

// Exercise the bundled post-scaling calculation independently of random loadouts.
const baseFoeStats=()=>({maxHP:100,atk:[20,1,0],mutations:[]})
const foeStats=eval(section('const baronsMight=', 'function baseFoeStats')+'\nfoeStats')
for(let floor=1;floor<=50;floor++){
 const zone=Math.floor((floor-1)/10)
 const regular=foeStats(0,floor,{floor})
 assert.equal(regular.maxHP,[95,91,86,82,76][zone])
 assert.deepEqual(regular.atk,[[21,20,19,18,17][zone],1,0])
 for(const node of [{elite:'Ham'},{playerCrab:true}]){
  const exempt=foeStats(0,floor,{floor,...node})
  assert.equal(exempt.maxHP,node.playerCrab?90:95)
  assert.deepEqual(exempt.mutations,[])
  assert.deepEqual(exempt.atk,[node.playerCrab?20:21,1,0])
 }
 const baron=foeStats(0,floor,{floor,elite:'Ham',baron:true})
 assert.equal(baron.maxHP,134)
 assert.deepEqual(baron.atk,[24,1,0])
 assert.deepEqual(baron.mutations,['elite'])
 assert.deepEqual(regular.mutations,[])
}
assert.equal(master.Combat.find(r=>r.Species==='Turtle').HP,85)
assert.deepEqual(master.Turtle.map(r=>r.HP),[85,95,125,165,220])
console.log('All 50 floors, PvE scaling and player exclusions, Turtle evolution passed.')
