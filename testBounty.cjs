'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('cloud43/pages/index.html','utf8')
const section=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert(i>0&&j>i,a);return html.slice(i,j)}
const master=JSON.parse(section('const master=',';\n').slice(13))
const {min,max,abs}=Math,names=master.Fighters.map(f=>f.Name),rewardMutations=()=>Array(15),rollSpecies=()=>1
let journey={path:[],floor:1,speciesRun:true,mutations:[],bag:[]}
const {floorNodes,linked,bountySlots,requestBounty}=eval([
 section('function appearanceMix','function crabAppearance'),section('function encounterName','\n}\n')+'\n}',section('function floorNodes','function availableNode'),
 section('function bountySlots','function bountyPreview'),'({floorNodes,linked,bountySlots,requestBounty})'].join('\n'))

let empty=0
for(let z=0;z<5;z++)for(let seed=0;seed<200;seed++){
 journey={lootSeed:seed,floor:z*10+1,speciesRun:true,path:[],mutations:[]}
 const slots=bountySlots(z)
 if(!slots.length)empty++
 for(const n of slots){
  assert(!n.mystery&&!n.elite&&!n.recover&&!n.room)
  const row=floorNodes(n.floor)
  const from=floorNodes(n.floor-1).filter(p=>linked(p,n))
  assert(from.length&&from.every(p=>row.some(v=>v.lane!==n.lane&&linked(p,v))))
 }
}
console.log('Zones without optional slots:',empty)
assert.equal(empty,0)
function zoneIndex(){return Math.floor((journey.floor-1)/10)}
const starterId=()=> 'starter_frenzy',allMutations=()=>[],validateGuest=m=>({...m}),checkpoint=()=>{},$=()=>({open:false})
let calls=0,fail=false
const playerProfile={async bounty(owner,floors,skip){
 calls++
 if(fail)throw Error('offline')
 const rivalKey=String(zoneIndex()).repeat(64)
 return {match:{ticket:'test-'+zoneIndex(),username:'Rival',name:'Sandy',statBonuses:{HP:10},sandDollars:4,visual:3,floor:floors[0],gear:['fork'],gearSeed:12,mutations:[starterId()],rivalKey}}
}}
async function test(){
 const rates=[0,0,0,0,0]
 for(let seed=0;seed<200;seed++){
  journey={lootSeed:seed,profileOwner:'a',floor:1,speciesRun:true,path:[],mutations:[]}
  for(let z=0;z<5;z++){
   journey.floor=z*10+1
   await requestBounty()
   const initial=calls
   await requestBounty()
   assert.equal(calls,initial)
   const matches=Array.from({length:10},(_,i)=>floorNodes(journey.floor+i)).flat().filter(n=>n.playerCrab)
   assert(matches.length<=1)
   if(matches.length){
    rates[z]++
    assert(abs(matches[0].floor-matches[0].guest.floor)<=2)
    journey=JSON.parse(JSON.stringify(journey))
    assert.deepEqual(floorNodes(matches[0].floor).find(n=>n.playerCrab),matches[0])
   }
  }
 }
 rates.forEach((n,i)=>assert(Math.abs(n/200-(i+1)*.2)<.1))
 assert.equal(rates[4],200)
 const before=calls
 journey={lootSeed:0,floor:41,speciesRun:true,path:[],mutations:[]}
 await requestBounty()
 assert.equal(calls,before)
 journey.profileOwner='a';fail=true
 await requestBounty()
 assert.equal(journey.bounties[4],null)
 console.log('1,000 zones passed, including optional routes, reload, guest exclusion and offline fallback.',rates)
}
test().catch(e=>{console.error(e);process.exitCode=1})
