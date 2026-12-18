const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync('dist/Crab-Bucket-v'+fs.readFileSync('VERSION','utf8').trim()+'.html','utf8').split('<script>')[1].split('</script>')[0]
const mock=fs.readFileSync('tests/simulation.txt','utf8').split('// GAME CODE')[0]
new Function('check',mock+code+`
$('gearTab').setAttribute=$('mutTab').setAttribute=()=>{}
showRoute=()=>{}
function launch(index){
 journey=null;chosenBody=index
 startJourney(true,55)
 journey.path=[{floor:1,lane:.62,k:0,visual:index}]
 journey.bag.fill(null)
 journey.bag[3]='spoon'
 prepareFloor()
 return pair[0]
}
const near=(x,y)=>check.ok(Math.abs(x-y)<1e-8,x+' != '+y)
for(let i=0;i<16;i++){
 const a=launch(i)
 check.deepEqual(journey.mutations,[starterId(i)])
 check.equal(a.starter,starterId(i));check.equal(pair[1].starter,a.starter)
 renderTraits(journey.k)
 check.ok($('traits').innerHTML.includes(master.Combat[i].Passive))
 check.equal($('mutHelp').hidden,true)
 journey.mutations.push(...master.Mutations.filter(m=>m.Status==='Approved').map(m=>m.ID))
 renderTraits(journey.k)
 check.equal($('traits').innerHTML.split('class="mutationRow"').length-1,journey.mutations.length)
 journey.mutations=['big_pincers'];grantStarter(journey);grantStarter(journey)
 check.deepEqual(journey.mutations,[starterId(i),'big_pincers'])
}
for(const [i,seconds] of [[0,3.6],[10,1.8],[7,5.04],[3,2.16]]){
 const a=launch(i)
 near(a.d[0]/10,seconds)
 console.log(bodies[i][0],seconds)
}
for(const index of [3,10]){
 const a=launch(index)
 journey.stats.Speed=50
 syncPlayer()
 const base=index===3?21.6:18
 near(a.period[0],base/1.5)
 a.next[0]=a.period[0]/2
 for(let i=0;i<(index===3?50:25);i++)speciesHit(0,false)
 near(a.period[0],base/2)
 drinkCoffee(a,definitions.ink)
 near(a.period[0],base/2.25)
 near(a.next[0],a.period[0]/2)
 a.caffeine=1;pair.forEach(c=>c.next=[500,500]);state='live';tick()
 near(a.period[0],base/2)
 giveTimed(a,{Effect:'Slow',Power:25,Seconds:1})
 near(a.period[0],base/1.5)
}
console.log('Starting mutations, migration, hybrid timing, additive speed, Coffee expiry and Slow passed')
`)(assert)
