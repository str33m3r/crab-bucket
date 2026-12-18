const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync('dist/Crab-Bucket-v'+fs.readFileSync('VERSION','utf8').trim()+'.html','utf8').split('<script>')[1].split('</script>')[0]
const mock=fs.readFileSync('tests/simulation.txt','utf8').split('// GAME CODE')[0]
new Function('check',mock+code+`
$('gearTab').setAttribute=$('mutTab').setAttribute=()=>{}
showRoute=()=>{}
function run(index,seed=71){
 journey=null;chosenBody=index
 startJourney(true,seed)
 journey.path=[{floor:1,lane:.62,k:0,visual:0}]
 journey.bag.fill(null);journey.routePicked=true
 prepareFloor()
 return journey.bag
}
for(const slot of [3,4]){
 const b=run(0),other=7-slot
 b[7]='dock_mallet';b[8]='fork'
 check.ok(swap(b,7,slot));check.ok(!swap(b,8,other))
 check.equal(pickupSlot(b,'fork'),7)
 check.equal(b[8],'fork')
 syncPlayer()
 const a=pair[0]
 check.equal(a.atk[other-3],0)
 check.equal(a.next[slot-3],0)
 check.equal(a.support[other-3],true)
 state='live';tick();draw()
 check.equal(a.hit[slot-3],0);check.equal(a.hit[other-3],-20)
 const prior=a.atk[slot-3]
 journey.mutations.push('gigantism');prepareFloor()
 check.equal(pair[0].atk[slot-3],prior)
 check.ok(swap(b,8,other))
 check.ok(!equipTargets('ship_anchor').length)
}
const sides=new Set()
for(let seed=0;seed<12;seed++){
 const b=run(1,seed)
 const slot=pickupSlot(b,'dock_mallet'),other=7-slot
 sides.add(slot)
 check.equal(gripSize(runLook(journey),slot-3),1)
 b[slot]='dock_mallet';b[other]='lunch_tray'
 check.ok(gripPlan(b,runLook(journey)))
 check.equal(equipTargets('ship_anchor').length,0)
 journey.mutations.push('gigantism')
 b[7]='ship_anchor'
 check.ok(!swap(b,7,other));check.ok(swap(b,7,slot))
 check.ok(swap(b,7,other))
 prepareFloor()
 check.ok(!pair[0].support.some(Boolean))
 check.equal(b[7],'lunch_tray')
 check.ok(gripPlan(b,runLook(JSON.parse(JSON.stringify(journey)))))
}
check.equal(sides.size,2)
for(let j=0;j<200;j++)check.ok(!royalGear(j).includes('ship_anchor'))
const arms=run(15)
for(const i of [3,22,24,26]){
 check.equal(pickupSlot(arms,'dock_mallet'),i)
 arms[i]='dock_mallet'
}
prepareFloor()
check.equal(pair[0].support.filter(Boolean).length,4)
check.equal(pickupSlot(arms,'fork'),7)
state='live';tick();draw()
console.log('Two-handed attacks, support locks, Gigantism, mirrored Colossal grips, Octopus and King passed')
`)(assert)
