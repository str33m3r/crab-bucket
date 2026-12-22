const fs=require('fs'),assert=require('assert'),read=f=>fs.readFileSync(f,'utf8'),s=read('dist/Crab-Bucket-Preview.html').split('<script>')[1],part=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)))
const fn=n=>{const i=s.indexOf('function '+n+'(');return s.slice(i,s.indexOf('\n}',i)+2)}
eval(part('const master=','const $=')+part('const namedMeshes','function groundPreview')+s.match(/function healingPalette.*$/m)[0]+read('src/items.js')+['damageRate','floorNodes','foeStats','trigger','applyPower'].map(fn).join('\n')+`
const zoneIndex=()=>0,cue=()=>{},pop=()=>{},roll=()=>0,t=0,timedTypes=[]
journey={mutations:[],speciesRun:true,fresh:true,biome:'shore',floor:1,path:[]}
sim=0;let state='ready';let count=0,items=new Set(),firsts=[],pair=[{h:100,stun:0,poison:[],next:[30,40],abilities:[]},{}]

const totals={},species=new Set()
for(let index=0;index<bodies.length;index++){
 for(let id of ['brass_dome','hat','tin_can','bottle_cap']){
 const parts=build(0,[id],null,{index,key:917,stage:0})
 const hat=parts.find(p=>p.name==='Racing helmet')
 const y=(hat.p[1]+Math.min(...hat.faces.flatMap(f=>f.slice(0,3).map(v=>v[1]))))/parts[0].modelScale
 assert(Number.isFinite(y)&&y>.32&&y<1.55,index+' '+id+' '+y)
 }
}
console.log('64 head mounts checked')
for(let index=0;index<16;index++){
 const p=build(0,[null,'pot_lid'],null,{index,key:917,stage:0}).find(v=>v.prop==='pot_lid')
 assert(p&&p.p.every(Number.isFinite)&&p.faces.flatMap(f=>f.slice(0,3)).flat().every(Number.isFinite))
}
console.log('16 pot lids checked')
for(let seed=0;seed<100;seed++){
 journey.lootSeed=seed
 const bosses=[10,20,30,40,50].map(f=>floorNodes(f)[0].snail)
 assert(new Set(bosses.slice(0,4)).size===4&&bosses[0]===bosses[4])
 firsts.push(bosses[0])
 for(let f=1;f<=50;f++)for(const n of floorNodes(f)){
  
 if(!n.room&&!n.elite&&!n.baron){const name=n.snail?'mob'+n.snail:master.Spawn[n.visual].Rarity;totals[name]=(totals[name]||0)+1}
 if(n.room||n.snail)continue
  let bag=enemyBag(n.k,n),look=runLook({...journey,floor:f,path:[n]},true),a=foeStats(n.k,f,n)
  journey.path=[n];journey.floor=f
 assert.equal(damageRate(a),damageRate(foeStats(n.k,f)))
 journey.path=[];journey.floor=1
 if(bag.some(Boolean))species.add(n.visual);assert(gripPlan(bag,look),JSON.stringify(bag))
  assert(Number.isFinite(a.maxHP)&&a.atk.every(Number.isFinite)&&a.d.every(Number.isFinite))
  for(let id of bag.filter(Boolean))items.add(id)
  if(n.elite==='Haymaker')assert(a.abilities.filter(p=>p.Item==='glove').length===2)
  if(seed===0)build(n.k,bag,null,look)
  count++
 }
}
console.log(totals,species.size);assert.equal(species.size,16);console.log(count,items.size,firsts.slice(0,14))
for(const id of ['rusty_fork','glove']){
 const foe=stats(0,[null,null,null,id,null],false,null,{index:0,stage:0,key:917})
 pair[1]={...foe,h:80}
 trigger(1,'Hit',new Set(),1)
 assert(!pair[0].poison.length&&!pair[0].stun)
 trigger(1,'Hit',new Set(),0)
 if(id==='rusty_fork'){assert.equal(pair[0].poison.length,3);pair[0].poison=[]}
 else assert.equal(pair[0].stun,10)
}
console.log('enemy poison and glove checks passed')
`)

function timedLabel(){return 'test'}

