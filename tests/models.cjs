const fs=require('node:fs'),assert=require('node:assert/strict')
const v=fs.readFileSync('VERSION','utf8').trim()
const game=fs.readFileSync('dist/Crab-Bucket-v'+v+'.html','utf8').split('<script>')[1].split('</script>')[0]
const mock=fs.readFileSync('tests/simulation.txt','utf8').split('// GAME CODE')[0]
new Function('check',mock+game+`
const held=Object.keys(definitions).filter(id=>definitions[id].Slot==='Claw')
check.ok(held.length>=3)
let count=0
for(const index of bodies.keys()){
 for(const stage of index===14?[0,1,2,3,4]:[0]){
  for(const key of [10,21]){
   const look={index,stage,key}
   for(const item of held){
    let m=build(0,[null,null,null,item,item],null,look)
    check.equal(m.filter(n=>n.name.startsWith('Socket_')).length,index===15?10:4)
    for(let i=0;i<m.length;i++){
     const n=m[i]
     check.ok(n.parent<i && n.p.every(Number.isFinite))
     for(const f of n.faces){
      check.ok(/^[a-f0-9]{6}$/i.test(f[3]))
      check.ok(f[0].every(Number.isFinite)&&f[1].every(Number.isFinite)&&f[2].every(Number.isFinite))
     }
    }
    for(const side of ['L','R']){
     let grip=m.findIndex(n=>n.name==='Socket_Grip_'+side)
     check.ok(grip>0&&m.some(n=>n.parent===grip&&n.faces.length),item+' '+side)
     count++
    }
   }
  }
 }
}
console.log(held.join(', '),count,'grips passed')
`)(assert)
