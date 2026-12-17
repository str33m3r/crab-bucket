const fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
const run=(file,log)=>{
 let code=read(file).split('<script>')[1].split('</script>')[0]
 // v0.3.8 accidentally granted crit for a pearl in storage. Compare against equipped-only.
 if(file.endsWith('v0.3.8.html'))code=code.replace("b.includes('pearl')","b.slice(0,7).includes('pearl')")
 return new Function('text',read('tests/simulation.txt').replace('// GAME CODE',()=>code))(log)
}
const baseline=run('dist/Crab-Bucket-v0.3.8.html',()=>{})
const current=run('dist/Crab-Bucket-v'+read('VERSION').trim()+'.html',console.log)
if(JSON.stringify(baseline)!==JSON.stringify(current))throw Error('Combat outcomes changed from v0.3.8. Review balance changes.')
console.log('All 36 matchups match the equipped-only reference.')

