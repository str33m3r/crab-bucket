'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('cloud43/pages/index.html','utf8')
const section=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert(i>0&&j>i,a);return html.slice(i,j)}
const master=JSON.parse(section('const master=',';\n').slice(13))
const {min,max,abs}=Math,names=master.Fighters.map(f=>f.Name),rewardMutations=()=>Array(15),rollSpecies=()=>1
let journey={path:[],floor:1,speciesRun:true,mutations:[],bag:[]},pair
const definitions={}
for(const [keys,rows] of [master.items.Equipment,master.items.Consumables])for(const row of rows)definitions[row[0]]=Object.fromEntries(keys.map((k,i)=>[k,row[i]]))
const equipTargets=()=>[3],isOcto=()=>false,hasTrait=(a,id)=>a.starter===id
const {floorNodes,linked,floorOffer,awardHeart}=eval([
 section('function appearanceMix','function crabAppearance'),section('function encounterName','\n}\n')+'\n}',section('function floorNodes','function availableNode'),section('const rarityOrder=', 'const statText='),section('function floorOffer(', 'function rewardValues'),section('function healingPower','function healCrab'),section('function awardHeart','function finishFloor'),
 '({floorNodes,linked,floorOffer,awardHeart})'].join('\n'))
let bonus=0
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
  if(o.bonus){bonus++;assert(o.bonus!==o.gear&&o.bonus!==o.supply)}
 }
}
assert(bonus>280&&bonus<390)
for(const [hp,expected,hat,starter] of [[40,65],[95,100],[100,100],[0,0],[40,73,'chef_hat'],[40,71,null,'starter_resilience']]){
 journey.path=[{recover:true}]
 pair=[{h:hp,maxHP:100,gear:[hat],starter},{h:0}]
 awardHeart();awardHeart();assert.equal(pair[0].h,expected)
}
console.log('1000 zones passed,',bonus,'bonus drops. Heart healing and caps passed.')
