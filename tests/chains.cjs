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
for(const hand of [0,1]){
 const actor=setup(...(hand?['fork','glove']:['glove','fork']))
 const proc=actor.abilities.find(p=>p.Item==='glove')
 check.equal(proc.Chance,15)
 trigger(0,'Hit',new Set(),1-hand);check.equal(pair[1].stun,0)
 roll=()=>.15;trigger(0,'Hit',new Set(),hand);check.equal(pair[1].stun,0)
 roll=()=>.149;trigger(0,'Hit',new Set(),hand);check.equal(pair[1].stun,10)
 check.equal(proc.ready,t+50)
 trigger(0,'Hit',new Set(),hand);check.equal(pair[1].stun,10)
}
let a=setup('rusty_fork',null,'sea_glass','pearl')
a.h=90
trigger(0,'Hit',new Set(),1)
check.equal(pair[1].poison.length,0)
trigger(0,'Hit',new Set(),0)
check.deepEqual([pair[1].poison.length,a.h,a.barrier],[3,93,4])
trigger(0,'Hit',new Set(),0)
check.equal(pair[1].poison.length,3)
t=40;trigger(0,'Hit',new Set(),0)
check.deepEqual([pair[1].poison.length,a.h,a.barrier],[6,96,8])
a=setup('rusty_fork',null,'sea_glass','pearl')
trigger(0,'Hit',new Set(),0)
check.equal(a.barrier,0)
a=setup(null,null,'pearl','pearl')
a.h=80;applyPower(0,definitions.heal)
check.equal(a.barrier,8)
a=setup('lunch_tray','lunch_tray')
trigger(0,'Block',new Set(),4)
check.equal(pair[1].stun,10)
check.deepEqual(a.abilities.map(x=>x.ready),[0,60])
a=setup(null,null,'pull_tab','pull_tab')
a.stun=1;trigger(0,'Block');check.equal(pair[1].h,pair[1].maxHP)
a.stun=0;a.cold=1;a.silence=1;trigger(0,'Block')
check.equal(pair[1].h,pair[1].maxHP-6)
a=setup('dock_mallet')
trigger(0,'Hit',new Set(),0);check.equal(pair[1].stun,10)
a=setup();const counter=()=>({Trigger:'Hurt',Effect:'Damage',Power:1,Chance:100,Cooldown:0,ready:0,slot:5})
for(const c of pair){c.h=100;c.abilities=[counter()]}
const chain=new Set();trigger(0,'Hurt',chain)
check.equal(chain.size,2);check.deepEqual(pair.map(x=>x.h),[99,99])
for(const c of pair)c.abilities=Array.from({length:40},counter)
const cap=new Set();trigger(0,'Hurt',cap)
check.equal(cap.size,32);check.deepEqual(pair.map(x=>x.h),[83,83])
console.log('Equipment chains, stacking, cooldowns, weapon ownership, full HP, control and recursion passed')
`)(assert)
