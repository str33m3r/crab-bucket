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
function setup(...gear){
 const bag=run(0)
 bag.splice(3,gear.length,...gear)
 prepareFloor();state='live';roll=()=>0
 return pair[0]
}
const base=setup(),atk=base.atk[0],crit=base.crit
journey.mutations.push(...master.Mutations.slice(-9).map(m=>m.ID))
journey.cash=41
prepareFloor();state='live';roll=()=>0
const [a,b]=pair
check.equal(a.atk[0],atk+2)
check.equal(a.crit,crit+.03)
trigger(0,'Hit',new Set(),0)
check.equal(b.venom,4);check.equal(b.poison.length,3)
trigger(0,'Crit',new Set(),0)
check.equal(b.bleed,3)
const hp=b.h
trigger(0,'Block');trigger(0,'Block')
check.equal(b.h,hp-4)
trigger(0,'Start');check.equal(strength(a,'Regen'),2)
a.caffeine=100;a.speedBonus=50
trigger(0,'Item');trigger(0,'Item')
check.equal(speedFactor(a),200/150)
check.equal(a.timed.Haste.length,2)
a.stun=5;trigger(0,'Item')
check.equal(a.timed.Haste.length,2)
console.log('Nine mutation interactions passed')
`)(assert)
