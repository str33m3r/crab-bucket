const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync('dist/Crab-Bucket-v'+fs.readFileSync('VERSION','utf8').trim()+'.html','utf8').split('<script>')[1].split('</script>')[0]
const mock=fs.readFileSync('tests/simulation.txt','utf8').split('// GAME CODE')[0]
new Function('check',mock+code+`
$('gearTab').setAttribute=$('mutTab').setAttribute=()=>{}
showRoute=()=>{}
for(const enemy of [false,true]){
 const counts=Array(16).fill(0)
 for(let j=0;j<200;j++)counts[speciesTicket(j,enemy)]++
 check.deepEqual(counts,master.Spawn.map(r=>r[enemy?'Enemy %':'Player %']*2))
}
const seeds=Array(16)
for(let j=0;j<10000;j++)seeds[rollSpecies(j)]=j
let battles=0
for(let index=0;index<16;index++){
 journey=null;chosenBody=index;cachedTicket=seeds[index]
 startJourney(true,seeds[index])
 check.equal(pair[0].species,index)
 check.equal(pair[0].h,pair[0].maxHP)
 if(index===8)check.ok(journey.bag.some(id=>definitions[id]?.Rarity==='Legendary'))
 if(index===1)check.deepEqual([...pair[0].atk].sort((a,b)=>a-b),[5,24])
 if(index===7)check.deepEqual(pair[0].atk,[16,16])
 if(index===14)for(let stage=0;stage<5;stage++){
  journey.floor=stage*10+1;check.equal(stats(0,journey.bag).maxHP,master.Turtle[stage].HP)
 }
 journey.floor=1
 if(index===15){
  check.equal(pair[0].next.length,8)
  check.deepEqual(equipTargets('hat'),[])
  for(let slot of tentacles){check.equal(pickupSlot(journey.bag,'fork'),slot);journey.bag[slot]='fork'}
  check.equal(build(0,journey.bag,null,runLook(journey)).filter(n=>n.name==='Dinner fork').length,8)
  journey.bag[27]='lunch_tray'
  check.equal(stats(0,journey.bag).atk[7],0)
  journey.bag.fill(null)
 }
 for(let enemy=0;enemy<16;enemy++){
  const n={floor:1,lane:.62,k:0,visual:enemy}
  journey.rival=0;journey.path=[n];journey.revived=false
  prepareFloor()
  check.equal(pair[1].species,enemy)
  const preview=foeStats(0,1,n)
  check.deepEqual(pair[1].atk,preview.atk)
  check.equal(pair[1].h,preview.maxHP)
  state='live'
  while(state==='live'&&t<=1801)tick()
  check.equal(state,'done')
  check.ok(pair.every(a=>Number.isFinite(a.h)&&a.next.every(Number.isFinite)))
  battles++
 }
}
function setup(index,enemy=0){
 journey=null;chosenBody=index;cachedTicket=seeds[index]
 startJourney(true,seeds[index])
 journey.path=[{floor:1,lane:.62,k:0,visual:enemy}]
 journey.rival=0;prepareFloor()
 return pair
}
setup(5)
for(let i=0;i<5;i++)speciesHit(0,false)
check.equal(pair[1].cold,20)
setup(11);speciesHit(0,true);check.equal(pair[1].stun,15)
setup(9);pair[0].h=-20;livingFossil(pair[0],0);check.equal(pair[0].h,55)
pair[0].h=0;livingFossil(pair[0],0);check.equal(pair[0].h,0)
setup(10,3)
for(let i=0;i<101;i++){speciesHit(0,false);speciesHit(1,false)}
check.equal(pair[0].ramp,101);check.equal(pair[1].ramp,50)
hurt(0,1,'red',true);check.equal(pair[0].ramp,101)
applyPower(1,{Effect:'Bleed',Power:6})
check.equal(pair[0].ramp,51);check.equal(pair[0].bleed,1)
setup(6);pair[0].h=1;check.equal(healCrab(pair[0],20),25)
setup(0);check.ok(floorOffer().extra)
setup(2);pair[0].dodge=1;pair[0].next=[100,100];tick();check.equal(pair[0].boo,true)
pair[0].next[0]=t;pair[1].dodge=0;tick();check.equal(pair[0].boo,false)
console.log(battles+' species matchups passed, both spawn pools and eight Octopus grips checked')
`)(assert)