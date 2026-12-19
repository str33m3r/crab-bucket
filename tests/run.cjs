const fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
const run=(file,log,legacy=false)=>{
 let code=read(file).split('<script>')[1].split('</script>')[0]
 // v0.3.8 accidentally granted crit for a pearl in storage. Compare against equipped-only.
 if(file.endsWith('v0.3.8.html'))code=code.replace("b.includes('pearl')","b.slice(0,7).includes('pearl')")
 if(legacy)code+="\nbook.Passives=book.Passives.filter(p=>p.Item!=='glove')\n"
 return new Function('text',read('tests/simulation.txt').replace('// GAME CODE',()=>code))(log)
}
const baseline=run('dist/Crab-Bucket-v0.3.8.html',()=>{})
const current=run('dist/Crab-Bucket-v'+read('VERSION').trim()+'.html',console.log)
// Bell Ringer changes only the 11 matches with the glove fighter (index 4).
const expected=baseline.slice()
const vsGlove=['121,-1,44','121,-1,38','136,-1,32','121,-1,36','136,-7,13','121,-1,16']
const asGlove=['136,12,-1','121,38,-1','136,32,-1','136,20,-1','136,-7,13','121,16,-1']
for(let i=0;i<6;i++){
 expected[6*i+4]=vsGlove[i]
 expected[24+i]=asGlove[i]
}
const check=require('node:assert/strict')
check.deepEqual(current,expected)
const legacy=run('dist/Crab-Bucket-v'+read('VERSION').trim()+'.html',()=>{},true)
check.deepEqual(legacy,baseline)
console.log('All 36 matches verified with and without Bell Ringer.')
