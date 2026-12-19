const fs=require('node:fs'),assert=require('node:assert/strict')
const game=fs.readFileSync('dist/Crab-Bucket-v'+fs.readFileSync('VERSION','utf8').trim()+'.html','utf8').split('<script>')[1].split('</script>')[0]
const mocks=fs.readFileSync('tests/simulation.txt','utf8').split('// GAME CODE')[0]
new Function('check',mocks+game+`
pair[0].starter='starter_chill'
for(let hit=1;hit<=4;hit++){
 speciesHit(0,false)
 check.deepEqual(statusList(pair[1]),[['Chill',hit*5]])
}
giveTimed(pair[1],{Effect:'Slow',Seconds:5,Power:10})
speciesHit(0,false)
check.equal(pair[1].cold,20)
check.equal(pair[1].chill,0)
check.equal(strength(pair[1],'Slow'),10)
reset()
const selected=chosenMutations[4]
selected.add('over_shell');selected.add('steady_shell');selected.add('big_pincers')
reset()
let a=pair[0],b=pair[1]
check.deepEqual(a.atk,[16,12]);check.deepEqual(a.d,[30/.95,30/.95])
check.deepEqual(stats(4,a.gear,false).atk,[14,10])
a.h=80;healCrab(a,25);check.equal(a.h,100);check.equal(a.barrier,5)
applyPower(1,definitions.ice);check.equal(a.resolve,5)
applyPower(1,definitions.jawbreaker);check.equal(a.resolve,10);check.equal(a.stun,20)
selected.clear();reset()
a=pair[0];b=pair[1]
applyPower(0,definitions.sticky_taffy);check.equal(b.period[0],48)
applyPower(0,definitions.sticky_taffy);check.deepEqual(statusList(b),[['Slow',10]])
for(let j=0;j<100;j++)advanceEffects(b,1)
check.equal(b.period[0],36);check.equal(strength(b,'Slow'),0)
a.h=93;applyPower(0,definitions.kelp_juice)
for(let j=0;j<9;j++)advanceEffects(a,0)
check.equal(a.h,93);advanceEffects(a,0);check.equal(a.h,97)
for(let j=0;j<40;j++)advanceEffects(a,0)
check.equal(a.h,100);check.deepEqual(statusList(a),[])
function strike(id){
 reset();let [att,def]=pair
 att.atk=[20,20];att.crit=def.dodge=0;def.def=100;def.next=[100,100]
 if(id==='vinegar')applyPower(0,definitions[id])
 else if(id)applyPower(1,definitions[id])
 if(id==='pocket_sand')att.timed.Blind[0].power=100
 if(id==='sea_urchin')applyPower(0,definitions[id])
 tick();return [att.h,def.h]
}
check.deepEqual(strike(),[100,90])
check.deepEqual(strike('vinegar'),[100,86])
check.deepEqual(strike('sour_lemon'),[100,92])
check.deepEqual(strike('pocket_sand'),[100,100])
check.deepEqual(strike('sea_urchin'),[96,90])
reset();check.deepEqual(statusList(pair[0]),[])
`)(assert)
console.log('Six status effects, stacking, expiry, reflect safety and three mutations passed')
