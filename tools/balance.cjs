// Run the existing fixed-seed upgrade strategy against the current combat code.
const fs=require('node:fs'), assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const n=50
execFileSync(process.execPath,['tools/zone-one.cjs',String(n),'--full','--upgrade'],{stdio:'inherit'})
const groups=new Map()
for(const {species,seed,fights} of JSON.parse(fs.readFileSync('dist/crab-current.json'))){
  const [floor,,,,hp,left]=fights.at(-1)
  assert(Number.isInteger(floor)&&floor>=1&&floor<=50&&Number.isFinite(left)&&hp>0)
  assert(left<=0||floor===50)
  if(!groups.has(species))groups.set(species,{seeds:new Set(),floors:0,escapes:0})
  const g=groups.get(species)
  g.seeds.add(seed)
  g.floors+=floor
  if(left>0)g.escapes++
}
assert.equal(groups.size,16)
const results={}
for(const [species,g] of groups){
  assert.equal(g.seeds.size,n)
  results[species]={meanFloor:g.floors/n,escapes:g.escapes}
}
const path='tests/balance-baseline.json'
const report={runsPerSpecies:n,results}
fs.writeFileSync('dist/balance.json',JSON.stringify(report,null,2)+'\n')
if(process.argv.includes('--record')){
  fs.copyFileSync('dist/balance.json',path,fs.constants.COPYFILE_EXCL)
}else{
  const baseline=JSON.parse(fs.readFileSync(path))
  assert.equal(n,baseline.runsPerSpecies)
  const rows=['| Species | Mean floor | Change | Escapes / 50 | Change |','|---|---:|---:|---:|---:|']
  let drift=false
  for(const [name,r] of Object.entries(results)){
    const b=baseline.results[name]
    const diff=r.meanFloor-b.meanFloor, wins=r.escapes-b.escapes
    rows.push('| '+[name,r.meanFloor,diff.toFixed(2),r.escapes,wins].join(' | ')+' |')
    if(Math.abs(diff)>=2||Math.abs(wins)>=4)drift=true
  }
  const table=rows.join('\n')+'\n'
  console.log(table)
  if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,table)
  assert(!drift,'Balance changed substantially. Review the simulation before releasing.')
}
