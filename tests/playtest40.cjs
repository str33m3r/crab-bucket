const definitions={},catalog={},tentacles=[3,4,22,23,24,25,26,27],gripPlan=()=>({support:[]})
const fs=require('fs'),assert=require('assert'),s=fs.readFileSync('dist/Crab-Bucket-Preview.html','utf8').split('<script>')[1]
function fn(n){let i=n==='panel'?s.indexOf('function panel(a,i)'):s.indexOf('function '+n+'(');assert(i>=0,n);return s.slice(i,s.indexOf('\n}',i)+2)}
const master=JSON.parse(s.split('const master=')[1].split(';')[0]),names=master.Fighters.map(f=>f.Name),min=Math.min,bodies=master.Spawn.map(r=>[r.Species]),rewardMutations=()=>Array(10),zoneIndex=()=>0,stats=()=>({maxHP:100,atk:[10,10],support:[],shields:[],crit:.05})
const turtleStages=[],royalGear=()=>[],journey={speciesRun:true,fresh:true,biome:'shore',floor:1,path:[]}
const pair=[{},{}],t=10,sim=10,timedTypes=[],trigger=()=>{},cue=()=>{},pop=()=>{},swing=()=>0,hasTrait=()=>false,healCrab=(a,q)=>a.h+=q
eval(['appearanceMix','speciesTicket','rollSpecies','floorNodes','foeStats','runLook','enemyBag','encounterName','thornDamage','shoreHit','hurt','applyPower'].map(fn).join('\n')+`
let seen=new Set()
for(let seed=0;seed<100;seed++){
 journey.lootSeed=seed;assert.equal(new Set([10,20,30,40].map(f=>floorNodes(f)[0].snail)).size,4)
 for(let f=1;f<=50;f++){
  let nodes=floorNodes(f)
  assert.deepStrictEqual(nodes,floorNodes(f))
  if(f%10===0)assert(nodes[0].baron)
  if(f%10===9)assert(nodes.every(n=>n.elite))
  for(let n of nodes)if(!n.room){
   seen.add(encounterName(n))
   const st=foeStats(n.k,f,n)
   assert(st.maxHP>0&&st.atk[0]>0)
   if(n.snail===11)assert(st.d.length===5);else if(n.snail)assert(st.singleAttack&&st.support[1])
  }
 }
}
journey.guest={floor:5,visual:1,name:'Bob'}
assert(floorNodes(9)[0].playerCrab)
let rolls,roll=()=>rolls.shift();for(let name of ['Shrimp','Mantis Shrimp','Sea Slug','Island Snail','Urchin Snail','Frost Snail','Sea Urchin','Venom Urchin','Baron Bones','Ham','Jam','Sir Puffs-a-Lot','Haymaker','Red Snapper'])assert(seen.has(name),name)
for(let id=3;id<=9;id++){
 pair[0]={h:100,barrier:0,cold:0,next:[30,40],poison:[]}
 pair[1]={snail:id,h:50,barrier:0,iceHits:0}
 rolls=[.249,.25,.249];for(let n=0;n<3;n++)shoreHit(1,new Set())
 if(id===3)assert.equal(pair[0].poison.length,6)
 if(id===6)assert.equal(pair[0].cold,10)
 shoreHit(0,new Set())
 assert.equal(pair[0].h,id===5?99:id===9?99:100)
 for(let n=0;n<4;n++)hurt(1,5)
 assert.equal(pair[1].h,id===4?33:30)
 if(id===7||id===8)assert.equal(pair[0].poison.length,2);assert.equal(pair[1].hideEnd,(id===3||id===9)?undefined:25)
}
console.log('5000 floors, guest priority, combat checks passed')
`)
eval(['finishTick','foeStats','runLook','enemyBag','appearanceMix','encounterName'].map(fn).join('\n')+'\n'+s.slice(s.indexOf('function makeActor('),s.indexOf('var recovery=null;'))+`
let t=41,sim=41,elapsed=0,state='live',recovery=null,endAge=0,historyFrames=[],used=[true,false]
const ui=()=>{},build=()=>[],deadModel=build,spirit=build,wornItems=b=>b,attackStarts=d=>d.map(()=>0),captureFight=()=>{},beep=()=>{},$=()=>({})
journey.path=[{floor:1,lane:.62,snail:5,k:0,visual:0}]
const player={h:37,next:[49,62],poison:[46],barrier:4,look:{index:0}}
pair[0]=player;pair[1]={h:0,snail:5,look:{index:0,key:77,snail:5}}
finishTick()
assert(recovery.rider&&state==='live')
releaseRider()
assert.equal(pair[1].snail,9);assert.equal(pair[1].h,23);assert.equal(pair[1].next[0],77)
assert.deepStrictEqual(player,{h:37,next:[49,62],poison:[46],barrier:4,look:{index:0}})
assert.strictEqual(pair[0],player);assert.deepStrictEqual(used,[true,false]);assert.equal(journey.path.length,1)
pair[1].h=0;finishTick();assert.equal(state,'done')
for(const time of [100,1800]){
 state='live';t=time;pair[1].snail=5;pair[0].h=time===100?0:7
 finishTick();assert.equal(state,'done');assert(!recovery)
}
console.log('Rider phase, player state, victory, simultaneous defeat and timeout passed')
`)
const hit=s.slice(s.indexOf(' if(a.snail===12&&!a.silence'),s.indexOf(' let actual=hurt(1-i,damage'))
const strike=s.slice(s.indexOf(' const slam=a.snail'),s.indexOf(' if(crit&&actual){fx.at'))
eval(['thornDamage','shoreHit','hurt','applyPower','panel','encounterName','foeStats','runLook','enemyBag','appearanceMix'].map(fn).join('\n')+`
const nameTints=[],max=Math.max,roll=()=>rng,chain=new Set(),i=1,crit=false
let shake,rng=.249
const b=pair[0]={h:100,barrier:0,stun:0,next:[11,14],poison:[]}
const a=pair[1]={charge:0,snail:12,h:90}
for(const amount of [10,10,20]){let damage=10;${strike};assert.equal(damage,amount)}
assert.equal(b.stun,10);b.stun=0
a.snail=11

for(const j of [0,1,3,4]){
 rng=.249;shoreHit(1,chain,j);rng=.25;shoreHit(1,chain,j)
 assert.equal(b.stun,0)
}
assert.equal(b.poison.length,12)
rng=0
for(let z=0;z<3;z++){
 b.stun=0;shoreHit(1,chain,2);assert.equal(b.stun,10);assert.equal(b.poison.length,12)
}
const st=foeStats(0,1,{snail:11,floor:1,lane:0})
assert.deepEqual(st.d,[32,32,64,32,32])
const labels=[],label=v=>labels.push(v),rivalTint=()=>'',navy='',cream='',box=()=>{},grad=()=>{},state='live',statusList=()=>[],g=new Proxy({measureText:()=>({width:60})},{get:(o,k)=>o[k]||(()=>{})})
panel({...st,model:[{species:0}],h:50,next:st.d,period:st.d},1)
assert.equal(labels.filter(x=>x.startsWith('POISON')).length,4);assert.equal(labels.filter(x=>x.startsWith('STUN')).length,1)
pair[1]={snail:10,h:51,maxHP:100,barrier:0,stun:10,silence:10}
hurt(1,1);assert(pair[1].inflated);shoreHit(0,new Set());assert.equal(b.h,59)
console.log('Ham slam and stun, five jelly bars, 25% poison boundary, isolated center stun, permanent thorns passed')
`)




