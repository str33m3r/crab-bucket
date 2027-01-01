const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('dist/site/index.html','utf8')
const master=JSON.parse(html.split('const master=')[1].split(';\n')[0])
function section(start,end){
 const i=html.indexOf(start),j=html.indexOf(end,i)
 assert(i>=0&&j>i,start)
 return html.slice(i,j)
}
const localStorage={getItem:()=>null},hasTrait=()=>false,healingPalette=()=>['','','#55eeee']
const pose=()=>[[0,0,0],[0,0,0]]
const {sin,cos,PI,min,max}=Math
const cue=()=>{},roll=()=>.8,speciesHit=()=>{},shoreHit=()=>{},livingFossil=()=>{},finishTick=()=>{}
let pair,t=1,fx=[],shake=0,recovery=null
const sim=0,swing=()=>0
const game=eval([
 section('function victoryPay','function floorOffer'),
 section('const timedTypes=', 'function timedLabel')+section('function timedLabel','// Capture'),
 section('let seed=42,journey=null','function swap(b,i,j)'),
 section('function hurt(i,value','for(let i of [0,1]){$'),
 section('function pop(i,msg','function changeRamp'),
 section('function oceanPulse','function finishTick'),
 section('const bodies=[','function speciesTicket'),
 section('function bodyHeight','function passiveDescription'),
 section('function crabEyes','const $=id=>document'),
 section('function ovalMesh(sweep)','function urchinCore('),
 section('function urchinCore(', 'function ease(x)'),
 section('function unarmedModel','function legKick'),
 section('function rotation([x,y,z])','// Place the lowest visible point'),
 section('const namedMeshes=', 'const mutationMeshes='),
 '({render,build,deadModel,spirit,stats,definitions,piratePieces,pirateBonuses,setBonusText,accessoryIDs,victoryPay,applyPower,healCrab,hatIDs,hurt,newShellIDs,footwearIDs,mythicGear,gearShape,gripPlan,tick,statLabel})'
].join('\n'))
for(const id of [...game.mythicGear,...game.footwearIDs,...game.newShellIDs,...game.hatIDs,...game.accessoryIDs]){
 const r=game.definitions[id]
 if(game.mythicGear.has(id))assert.equal(r.Rarity,'Mythic')
 else assert.equal(r.Slot,game.accessoryIDs.has(id)?'Accessory':game.hatIDs.has(id)?'Head':game.newShellIDs.has(id)?'Shell':'Legs')
 const faces=game.build(0,[],id)[0].faces
 assert(faces.length>0&&faces.every(face=>face.slice(0,3).flat().every(Number.isFinite)),id)
 const pixels=new Uint8ClampedArray(192*192*4)
 game.render(game.build(0,[],id),192,192,pixels,new Float32Array(192*192),-.31,.23,.73,0,3)
 assert(pixels.filter((v,i)=>i%4===3&&v).length>300,id)
 let parts=0
 const record=(...args)=>{assert(args.flat(Infinity).every(v=>typeof v!=='number'||Number.isFinite(v)));parts++}
 game.gearShape(id,{box:record,sweep:record,rod:record,tri:record})
 assert(parts>0)
 console.log(r.Name,game.statLabel(r))
}
const crown=cash=>game.stats(0,['king_crown'],true,{},null,cash).atk[0]
assert.equal(crown(4),crown(0))
assert.equal(crown(150),crown(0)*1.3)
assert.equal(crown(200),crown(150))
assert.equal(game.gripPlan([,,, 'crab_cracker'],null),null)
assert(game.gripPlan([,,, 'poseidon_trident'],null).support[1])
function actor(id){return {gear:[,,,id],d:[10],next:[0],atk:[100],hit:[],period:[],abilities:[],blocks:[],h:10000,maxHP:10000,def:0,barrier:0,resolve:0,poison:[],burn:[],timed:{},dodge:0,crit:0}}
function start(id){t=1;pair=[actor(id),actor()];pair[1].next=[Infinity];return pair}
function hit(){pair[0].next=[t];const before=pair[1].h;game.tick();t++;return before-pair[1].h}
let [a,b]=start('poseidon_trident')
assert.deepEqual([hit(),hit(),hit()],[100,100,175])
assert.equal(b.timed.Slow[0].power,30)
;[a,b]=start('mantis_gauntlet');b.def=100
assert.deepEqual(Array.from({length:5},hit),[50,50,50,50,200])
;[a,b]=start('crab_cracker');b.def=100
for(let j=0;j<7;j++)hit()
assert.equal(b.def,50)
;[a,b]=start('pirate_hook');a.crit=1;a.h=500;hit();assert.equal(a.h,530)
;[a,b]=start();a.gear[1]='nautilus_shell';hit();assert.equal(a.barrier,15)
a.gear[5]='ocean_heart';a.h=500;t=29;hit();assert.equal(a.h,500);hit();assert.equal(a.h,700)
assert(!/attack speed/i.test(html))
console.log('Seven Mythics passed')

;[a,b]=start();b.gear[2]='hermit_slippers';b.dodge=1;b.h=700
assert.equal(hit(),-3);assert.equal(b.h,703)
b.h=b.maxHP-1;hit();assert.equal(b.h,b.maxHP)
;[a,b]=start();b.gear[2]='moon_boots';b.dodge=1
hit();hit();assert(!b.moonUntil)
hit();b.dodge=0;b.barrier=10
assert.equal(b.moonUntil,t+9)
t=b.moonUntil-1;assert.equal(hit(),0);assert.equal(b.barrier,10)
assert.equal(hit(),90)
const legs=id=>game.stats(0,[null,null,id])
assert.equal(legs('swim_fins').speedBonus,12)
for(const [id,dodge] of [['hermit_slippers',10],['moon_boots',18],['golden_slipper',12]]){
 assert.equal(Math.round(100*(legs(id).dodge-legs(null).dodge)),dodge)
}
assert.equal(legs('golden_slipper').speedBonus,12)
assert.equal(legs('steel_toes').atk[0],legs(null).atk[0]+3)
assert.equal(legs('steel_toes').def,legs(null).def+10)
assert.equal(legs('roller_skates').def,Math.max(0,legs(null).def-3))
assert.equal(legs('roller_skates').dodge,legs(null).dodge+.14)
for(const id of game.footwearIDs)for(let index=0;index<15;index++){
 const worn=game.build(0,[null,null,id],null,{index,key:917,stage:0}).filter(n=>n.piece===id)
 assert(worn.length>0,id+' on species '+index)
 assert(worn.every(n=>n.faces.length&&n.faces.every(face=>face.slice(0,3).flat().every(Number.isFinite))))
}
console.log('Five footwear items passed on 15 species')

assert.deepEqual(game.build(0,[],'roller_skates')[0].faces,game.build(0,[],'sand_skater')[0].faces)

assert.equal(game.definitions.hermit_slippers.Name,'Pinchy Slippers')
for(const id of game.newShellIDs)for(let index=0;index<15;index++){
 const worn=game.build(0,[null,id],null,{index,key:917,stage:0}).find(n=>n.prop===id)
 assert(worn?.faces.length,id+' on species '+index)
 assert(worn.faces.every(face=>face.slice(0,3).flat().every(Number.isFinite)))
}
const shell=id=>game.stats(0,[null,id])
assert.equal(shell('submarine_hull').maxHP,shell(null).maxHP+30)
assert.equal(shell('submarine_hull').speedBonus,-15)
assert.equal(shell('puffer_shell').def,shell(null).def+12)
assert.equal(shell('iron_skillet').def,shell(null).def+20)
assert.equal(shell('ballast').def,shell(null).def+12)
assert.equal(shell('ballast').blocks[0].chance,15)
assert.equal(shell('ballast').blocks[0].amount,4)
assert.equal(shell('iron_skillet').speedBonus,-5)
assert.equal(shell('coconut_husk').maxHP,shell(null).maxHP+10)
;[a,b]=start();a.gear[1]=b.gear[1]='puffer_shell'
assert.equal(hit(),100);assert.equal(a.h,9985);assert.equal(b.h,9900)
b.barrier=95;hit();assert.equal(a.h,9985)
game.hurt(1,5,'red',true);assert.equal(a.h,9984)
a.barrier=10;hit();assert.equal(a.barrier,0);assert.equal(a.h,9979)
a.moonUntil=t+10;hit();assert.equal(a.h,9979)
a.moonUntil=0;b.h=20;hit();assert.equal(a.h,9976)
console.log('Four shells, Pinchy Slippers and reflection passed')

for(const id of game.hatIDs)for(let index=0;index<16;index++){
 const model=game.build(0,[id],null,{index,key:917,stage:0})
 const fitted=model.filter(n=>id==='diving_goggles'?n.name.startsWith('Eye_')&&n.faces.some(face=>face[3]==='18d8ec'):n.prop===id)
 assert.equal(fitted.length,id==='diving_goggles'?2:1,id+' on species '+index)
 assert(fitted.every(n=>n.faces.length&&n.faces.every(face=>face.slice(0,3).flat().every(Number.isFinite))))
}
const head=id=>game.stats(0,[id])
assert.equal(head('traffic_cone').def,head(null).def+9)
assert.equal(head('tin_can').def,head(null).def+12)
assert.equal(head('chef_hat').maxHP,head(null).maxHP+15)
assert.equal(head('pirate_hat').atk[0],head(null).atk[0]+4)
assert.equal(head('pirate_hat').crit,head(null).crit+.05)
assert.equal(head('diving_goggles').crit,head(null).crit+.20)
;[a,b]=start();a.h=100;a.gear[0]='chef_hat'
assert.equal(game.healCrab(a,20),26)
assert.equal(game.healCrab(a,25),33)
a.h=a.maxHP-4;assert.equal(game.healCrab(a,20),4)
const blind={Effect:'Blind',Power:40,Seconds:4}
b.gear[0]='diving_goggles'
game.applyPower(0,blind);assert(!b.timed.Blind)
game.applyPower(0,{Effect:'Slow',Power:10,Seconds:2});assert(b.timed.Slow)
b.gear[0]=null;game.applyPower(0,blind);assert.equal(b.timed.Blind[0].power,40)
console.log('Headgear, healing and Blind checks passed')

for(const id of game.accessoryIDs)for(let index=0;index<15;index++){
 const worn=game.build(0,[,,,,,id,id],null,{index,key:917,stage:0}).filter(n=>n.prop===id)
 assert.equal(worn.length,2)
 assert(worn.every(n=>n.faces.length&&n.faces.every(face=>face.slice(0,3).flat().every(Number.isFinite))))
}
const charm=id=>game.stats(0,[,,,,,id])
assert.equal(charm('fish_hook').atk[0],charm(null).atk[0]+3)
assert.equal(charm('cork_float').maxHP,charm(null).maxHP+12)
const snapBack=charm('pull_tab').abilities.find(p=>p.Trigger==='Block'&&p.Effect==='Damage')
assert.equal(snapBack.Power,6)
assert.equal(snapBack.Cooldown,2)
assert.equal(Math.round(100*(charm('shark_tooth').crit-charm(null).crit)),12)
assert.equal(charm('electric_eel').speedBonus,10)
assert.equal(Math.round(100*(charm('four_leaf_kelp').dodge-charm(null).dodge)),8)
const pay=(items,n)=>game.victoryPay(11,[null,null,null,null,null,...items],()=>n)
assert.equal(pay(['gold_doubloon'],.5).pay,13)
assert.equal(pay(['four_leaf_kelp'],.1).pay,11)
assert.equal(pay(['four_leaf_kelp'],.099).pay,22)
assert.equal(pay(['gold_doubloon','four_leaf_kelp'],0).pay,26)
assert.equal(pay([null,null,'gold_doubloon'],0).pay,11)
;[a,b]=start();a.gear[5]='electric_eel';b.stun=0;b.dodge=1;hit();b.dodge=0
for(let j=0;j<5;j++)hit()
assert.equal(b.stun,0);hit();assert.equal(b.stun,10)
b.immune=30;b.stun=0
for(let j=0;j<6;j++)hit()
assert.equal(b.stun,0)
console.log('Accessory models, bonuses, victory pay and eel stuns passed')

assert.equal(game.definitions.four_leaf_kelp.Name,'Four-Leaf Clover')

const outfit=['pirate_hat',null,'peg_legs','pirate_hook',null,'gold_doubloon',null]
const pirateStats=bag=>game.stats(0,bag)
const cash=bag=>game.victoryPay(100,bag,()=>1).pay
for(let mask=0;mask<16;mask++){
 const gear=outfit.map((id,i)=>mask&(1<<[0,2,3,5].indexOf(i))?id:null)
 const count=gear.filter(Boolean).length
 const crit=(gear[0]?5:0)+(gear[3]?15:0)+(count>=2?10:0)
 assert(Math.abs(pirateStats(gear).crit-pirateStats([]).crit-crit/100)<1e-8)
 assert.equal(cash(gear),100+(gear[5]?10:0)+(count>=3?25:0))
 assert.equal(pirateStats(gear).abilities.some(a=>a.Trigger==='Crit'&&a.Effect==='Barrier'),count===4)
}
assert.equal(cash([,,, 'pirate_hook','pirate_hook','gold_doubloon']),110)
assert.equal(cash(['pirate_hat',,,,, 'gold_doubloon',null,'peg_legs']),110)
assert.equal(game.victoryPay(11,outfit,()=>1).pay,15)
;[a,b]=start();Object.assign(a,pirateStats(outfit),{gear:outfit,crit:1,next:[0]})
hit();assert.equal(a.barrier,5)
t=20;hit();assert.equal(a.barrier,5)
t=21;hit();assert.equal(a.barrier,10)
console.log(game.pirateBonuses.map(game.setBonusText))
console.log('All 16 pirate combinations, distinct pieces, payouts and 2s cooldown passed')

;[a,b]=start()
a.gear[6]='electric_eel'
a.d=[10,10];a.atk=[100,100];b.stun=0
for(let j=0;j<6;j++){
 a.next=j%2?[Infinity,t]:[t,Infinity]
 game.tick();t++
 assert.equal(b.stun,j===5?10:0)
}
console.log('Eel triggers once on the sixth alternating claw hit')

;[a,b]=start()
Object.assign(b,{stun:0,cold:0,silence:0,silentTime:0,bleed:0,caffeine:0,moonUntil:t+10})
assert.equal(game.hurt(1,40),0)
game.applyPower(0,{Effect:'Slow',Power:25,Seconds:2})
assert.equal(b.timed.Slow[0].power,25)
game.applyPower(0,{Effect:'Poison',Power:3,Seconds:3})
game.applyPower(1,game.definitions.star_pearl)
assert.equal(b.invincibleUntil,t+40)
for(const Effect of ['Slow','Blind','Armor Break','Weakness','Poison','Burn','Silence','Stun','Freeze','Bleed'])game.applyPower(0,{Effect,Power:2,Seconds:2})
assert.equal(b.stun+b.cold+b.bleed+b.silence+b.poison.length+b.burn.length+Object.keys(b.timed).length,0)
t+=39;assert.equal(game.hurt(1,40),0)
t++;assert.equal(game.hurt(1,40),40)
console.log('Silver protection, gold cleanse, debuff immunity and expiration passed')

{
 const definitions=game.definitions,journey={floor:1,bag:[],mutations:[]}
 const equipTargets=()=>[3],isOcto=()=>false,runStats={},victoryPay=()=>({})
 const offer=eval(section('const rarityOrder=', 'const statText=')+section('function floorOffer(', 'function rewardValues')+'\nfloorOffer')
 assert.equal(definitions.star_pearl.Rarity,'Mythic')
 for(const [id,power,seconds] of [['bubble_wrap',20,0],['old_sardine',3,5],['sticky_taffy',35,5],['sour_lemon',35,5],['jawbreaker',0,3],['star_pearl',0,4]]){
  assert.equal(definitions[id].Power,power,id)
  assert.equal(definitions[id].Seconds,seconds,id)
 }
 for(const floor of [1,11,21,31,41]){
  journey.floor=floor
  let found=false
  for(let seed=0;seed<2000&&!found;seed++){
   journey.lootSeed=seed
   found=offer().supply==='star_pearl'
  }
  assert.ok(found,'Star Pearl available on floor '+floor)
 }
 console.log('Star Pearl found in all five zone reward pools')
}

// Signature props are cosmetic. Defeated models retain their natural anatomy.
for(const [look,prop,count] of [
 [{index:11,elite:'Haymaker'},'Boxing glove',2],
 [{index:0,snail:15},'Briefcase',1],
 [{index:0,snail:14},'Fedora',1]
]){
 const live=game.build(0,[],null,look)
 const dead=game.build(0,[],null,{...look,defeated:true})
 assert.equal(live.filter(n=>n.name===prop&&n.faces.length).length,count)
 assert(!dead.some(n=>n.name===prop))
 if(count===2)assert.equal(dead.filter(n=>n.name.startsWith('Claw_')&&n.faces.length).length,2)
}
console.log('Baron props detach and Haymaker retains both claws')

const fighters=[
 ...Array.from({length:16},(_,index)=>({index,key:82})),
 {index:11,elite:'Haymaker'},
 ...Array.from({length:19},(_,i)=>({index:0,snail:i+1,key:82}))
]
for(const look of fighters){
 const eyes=m=>m.filter(n=>n.name.startsWith('Eye_'))
 const pupils=n=>n.faces.filter(f=>f[3]==='09090d')
 const live=eyes(game.build(0,[],null,look))
 assert.equal(live.length,look.snail===18?1:2,JSON.stringify(look))
 for(const make of [game.deadModel,game.spirit]){
  const defeated=eyes(make(0,look))
  assert.equal(defeated.length,live.length)
  for(const eye of defeated){
   const pupil=pupils(live.find(n=>n.name===eye.name)),cross=pupils(eye)
   assert(pupil.length>0)
   assert.equal(cross.length,2*pupil.length)
   assert(cross.every(face=>face.slice(0,3).flat().every(Number.isFinite)))
   assert.notDeepEqual(cross.slice(0,pupil.length),cross.slice(pupil.length))
  }
 }
}
console.log('X eyes verified on all '+fighters.length+' fighter models and spirits')

// Signature drops use the existing fighter sockets, including Octopus rear arms.
{
 const drops=Object.values(game.definitions).filter(r=>r.baron!=null)
 assert.equal(drops.length,13)
 let fits=0
 for(const {ID,Slot} of drops){
  const icon=game.build(0,[],ID)[0]
  assert(icon.faces.length&&icon.faces.every(f=>f.slice(0,3).flat().every(Number.isFinite)),ID)
  for(let index=0;index<16;index++){
   const slots={Head:[0],Shell:[1],Claw:index===15?[3,4,22,23,24,25,26,27]:[3,4],Accessory:[5,6]}[Slot]
   for(const giant of [false,true])for(const stage of index===14?[0,1,2,3,4]:[0]){
    const gear=Array(index===15?28:7).fill(null)
    for(const j of slots)gear[j]=ID
    const model=game.build(0,gear,null,{index,key:82,giant,stage})
    for(const j of slots){
     const mesh=model.find(n=>n.slot===j||ID==='haymaker_glove'&&n.name==='Boxing glove'&&model[n.parent]?.name==='Socket_Grip_'+(j===3?'L':'R'))
     assert(mesh?.faces.length&&mesh.p.every(Number.isFinite)&&mesh.faces.every(f=>f.slice(0,3).flat().every(Number.isFinite)),ID+' '+index+' '+j)
     fits++
    }
   }
  }
 }
 const colors=m=>m.flatMap(n=>n.faces.map(f=>f[3]))
 assert(colors(game.build(0,[],null,{index:11,elite:'Haymaker'})).includes('ffb209'))
 assert(colors(game.build(0,[],'glove')).includes('f12721'))
 console.log(fits,'signature socket and mesh checks passed')
}
;[a,b]=start('haymaker_glove')
assert.deepEqual(Array.from({length:4},hit),[100,100,100,200])
;[a,b]=start('jam_whip');b.stun=0
for(let j=0;j<6;j++)hit()
assert(b.stun&&b.poison.length)
;[a,b]=start('snapper_fang');a.crit=1;hit();assert.equal(b.burn.length,3)
;[a,b]=start('snapper_knuckles');hit();hit();assert.equal(b.burn.length,0);hit();assert.equal(b.burn.length,3)
;[a,b]=start();a.gear[1]='cyclops_eye'
assert.deepEqual(Array.from({length:6},hit),[100,100,100,100,100,200])
;[a,b]=start();b.gear[1]='rock_claw'
for(let j=0;j<8;j++)hit()
assert.equal(b.rockDefense,24)
;[a,b]=start();b.gear[1]='baron_skull';b.h=5000;assert.equal(hit(),87)
;[a,b]=start();b.gear[5]='ham_nail';a.bleed=0;b.blocks=[{chance:100,amount:1,slot:3}];hit();assert.equal(a.bleed,1)
console.log('Baron drop hit, crit, block, defense and stun triggers passed')
