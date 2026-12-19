const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync('dist/Crab-Bucket-v'+fs.readFileSync('VERSION','utf8').trim()+'.html','utf8').split('<script>')[1].split('</script>')[0]
const mock=fs.readFileSync('tests/simulation.txt','utf8').split('// GAME CODE')[0]
new Function('check',mock+code+`
$('gearTab').setAttribute=$('mutTab').setAttribute=()=>{}
showRoute=()=>{}
{
const tiers=Object.keys(mutationWeights)
const sample=tiers.flatMap(Rarity=>['starter_','regular_'].map(prefix=>({ID:prefix+Rarity,Rarity})))
const totals=Object.fromEntries(tiers.map(r=>[r,0])),hits={}
for(let i=0;i<100000;i++){
 const selection=mutationDraw(sample,i)
 check.equal(new Set(selection).size,3)
 const m=selection[0]
 totals[m.Rarity]++
 hits[m.ID]=(hits[m.ID]||0)+1
}
for(const r of tiers){
 check.ok(Math.abs(totals[r]/1000-mutationWeights[r])<.65)
 check.ok(Math.abs(hits['starter_'+r]/totals[r]-.5)<.08)
}
console.log(totals,hits)
check.deepEqual(mutationDraw(sample,42),mutationDraw(sample,42))
check.deepEqual(mutationDraw([sample[9]],52),[sample[9]])
check.deepEqual(mutationDraw([],52),[])
}
function launch(index){
 journey=null;chosenBody=index
 startJourney(true,55)
 journey.path=[{floor:1,lane:.62,k:0,visual:index}]
 journey.bag.fill(null)
 journey.bag[3]='spoon'
 prepareFloor()
 return pair[0]
}
launch(0)
journey.mutations.push(starterId(3),starterId(10),starterId(5),starterId(11))
const saved=JSON.parse(JSON.stringify(journey))
grantStarter(saved)
check.deepEqual(saved.mutations,journey.mutations)
check.ok(!rewardMutations().some(m=>journey.mutations.includes(m.ID)))
prepareFloor()
const [a,b]=pair
for(let n=0;n<4;n++)speciesHit(0,false)
check.equal(a.ramp,4);check.equal(a.frenzyCount,4)
check.ok(Math.abs(speedFactor(a)-1.12)<1e-6)
hurt(0,1,'red')
check.equal(a.ramp,2);check.equal(a.frenzyCount,4)
check.ok(Math.abs(speedFactor(a)-1.08)<1e-6)
speciesHit(0,true)
check.equal(b.stun,15);check.equal(b.cold,20)
check.equal(b.mutations.length,1)
launch(15)
check.ok(!rewardMutations().some(m=>m.ID===starterId(4)))
launch(0)
const seen=new Set()
panelLoot=(title,info,html)=>{
 const ids=Array.from(html.matchAll(/data-evolve="([^"]+)"/g),m=>m[1])
 check.equal(new Set(ids).size,3)
 check.ok(!ids.includes(starterId(0)))
 for(const id of ids)seen.add(id)
}
for(let i=0;i<500;i++){journey.lootSeed=i;offerMutation()}
for(const m of rewardMutations())check.ok(seen.has(m.ID),m.ID)
for(let floor=1;floor<=50;floor++){
 const node={floor,visual:0,k:0,lane:1}
 const enemy=foeStats(0,floor,node)
 const raw=stats(0,enemyBag(0,node),false,null,{index:0,key:1})
 const old=Math.round(raw.maxHP*Math.min(1.35,.39+.024*floor))
 if(floor<=10)check.equal(enemy.maxHP,old)
 if(floor>=12)check.ok(enemy.maxHP>old)
 if(floor%10===0)console.log('Floor',floor,enemy.maxHP,enemy.atk)
}
`)(assert)
