const fs=require('node:fs'),assert=require('node:assert/strict')
const v=fs.readFileSync('VERSION','utf8').trim()
const code=fs.readFileSync('dist/Crab-Bucket-v'+v+'.html','utf8').split('<script>')[1].split('</script>')[0]
const mock=fs.readFileSync('tests/simulation.txt','utf8').split('// GAME CODE')[0]
new Function('check',mock+code+`
$('gearTab').setAttribute=$('mutTab').setAttribute=()=>{}
showRoute=()=>{}
$('fresh').onclick()
const savedRun=JSON.parse(parkedRun),look=runLook(journey)
check.equal(pair[0].look,look)
check.deepEqual(pair[0].model,sample.model)
const oldModel=JSON.stringify(pair[0].model),oldStats=stats(journey.k,journey.bag)
journey.floor=7
journey.path=[{lane:1.15}]
prepareFloor()
check.equal(pair[0].look,look)
check.equal(JSON.stringify(pair[0].model),oldModel)
check.deepEqual(stats(journey.k,journey.bag),oldStats)
parkedRun=JSON.stringify({...savedRun,routePicked:true})
journey=null;resumeJourney()
check.equal(pair[0].look,look)
check.equal(JSON.stringify(pair[0].model),oldModel)
recordEscape();check.equal(escapees.at(-1).look,look)
check.equal(JSON.stringify(build(0,escapees.at(-1).gear,null,escapees.at(-1).look)),oldModel)
const all=new Set(),fiddlerSides=new Set(),fiddlerModels=new Map()
for(let n=0;n<192;n++){
 const variant=runLook({lootSeed:n,k:0})
 all.add(JSON.stringify(crabAppearance(0,variant)))
 const fid=crabAppearance(1,variant)
 fiddlerSides.add(fid.majorSide)
 if(!fiddlerModels.has(fid.majorSide))fiddlerModels.set(fid.majorSide,build(1,[],null,variant))
}
check.ok(all.size>30)
check.deepEqual([...fiddlerSides].sort(),[-1,1])
const size=(model,name)=>Math.max(...model.find(n=>n.name===name).faces.flatMap(f=>f.slice(0,3).map(([x,y,z])=>Math.hypot(x,y,z))))
for(const [side,m] of fiddlerModels){
 const l=size(m,'Claw_L'),r=size(m,'Claw_R')
 check.equal(l>r,side===1)
}
check.ok(build(0,[]).find(n=>n.name==='Carapace').faces.some(f=>f[3]==='f64723'))
`)(assert)
console.log('Cosmetic distribution, mirrored Fiddler geometry, palette, old-save resume, encounter continuity, and escapee snapshots passed.')
