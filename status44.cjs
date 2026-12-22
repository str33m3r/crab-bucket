const fs=require('fs'),assert=require('assert')
let t=10,read=x=>fs.readFileSync('src/'+x+'.js','utf8')
eval(read('species').match(/function hasTrait.*$/m)[0]+'\n'+read('statuses')+'\n'+read('hud')+'\n'+read('combat').split('function thornDamage')[1].split('function shoreHit')[0].replace('(a){','function thornDamage(a){')+`
const a={timed:{},poison:[],burn:[],snail:9,def:30}
assert.deepEqual(statusList(a),[['Thorns',Infinity]])
const pair=[a],journey={}
a.mutations=['starter_living_fossil']
assert.equal(statusList(a)[0][0],'Living Fossil')
a.revived=true
assert.deepEqual(statusList(a),[['Thorns',Infinity]])
a.revived=false;journey.revived=true
assert.deepEqual(statusList(a),[['Thorns',Infinity]])
a.mutations=[]
assert.equal(thornDamage(a),3)
a.timed['Armor Break']=[{ticks:22,power:50}]
assert.equal(thornDamage(a),1)
a.snail=10
a.timed={}
assert.deepEqual(statusList(a),[])
a.inflated=true;a.immune=9;a.stun=16;a.poison=[12,21];a.timed.Haste=[{ticks:30}];a.timed.Regen=[{ticks:20},{ticks:15}]
assert.deepEqual(statusList(a),[['Thorns',Infinity],['Resolve',1],['Poison',2],['Stun',2],['Haste',3],['Regen',4]])
console.log('Status checks passed')
`)
eval(read('beach').match(/const crabLetters=.*$/m)[0]+'\n'+read('beach').split("function crabFont")[1].split("$('flap')")[0].replace('(name,','function crabFont(name,')+`
for(const label of ['Sand Bucket','You Escaped!','Game Over','Sack','Clamazon'])assert(!crabFont(label).includes('undefined'))
console.log('Font checks passed')
`)

