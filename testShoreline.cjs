const assert=require('node:assert/strict'),fs=require('node:fs')
const source=fs.readFileSync('src/beach.js','utf8')
const sample=eval('('+source.slice(source.indexOf('function sampleVisitors'),source.indexOf('function drawVisitors'))+')')
for(const size of [0,1,2,5,6,20,1000]){
 const pool=Array.from({length:size},(_,id)=>({id}))
 const original=pool.slice()
 for(const value of [0,.1,.25,.5,.99]){
  const picked=sample(pool,()=>value)
  assert.equal(picked.length,size?1+Math.floor(value*Math.min(size,5)):0)
  assert.equal(new Set(picked).size,picked.length)
  assert(picked.every(crab=>pool.includes(crab)))
  assert.deepEqual(pool,original)
 }
 if(size)assert.equal(sample(pool,()=>0)[0],pool[0])
}
const walk=source.slice(source.indexOf('function walkBeach'))
assert(walk.indexOf('drawVisitors(ctx,t)')>=0&&walk.indexOf('drawVisitors(ctx,t)')<walk.indexOf('ctx.drawImage(guest.tile'))
for(const target of ['site/index.html','friends/Crab Bucket.html']){
 const html=fs.readFileSync('dist/'+target,'utf8')
 assert(!/combat items?\b/i.test(html))
}
console.log('Visitor sampling, foreground draw order and consumable labels passed')
const pick=eval('('+source.slice(source.indexOf('function tidalSpecies'),source.indexOf('function openBeach'))+')')
for(const previous of [undefined,...Array.from({length:16},(_,i)=>i)]){
 const eligible=Array.from({length:16},(_,i)=>i).filter(i=>i!==previous)
 assert.deepEqual(eligible.map((_,i)=>pick(previous,16,()=>(i+.5)/eligible.length)),eligible)
}
assert.equal(pick(0,1,()=>.99),0)
assert(!walk.includes('tidalSpecies('))
console.log('All foreground species reachable without immediate repeats or per-frame rerolls')
