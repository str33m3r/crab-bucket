// Standard PvE floors use a copy of the sandbox loadout.
// Persistent, independently seeded run identity. Combat and loot RNG stay untouched.
const bucketBiomes=[{id:'shore',name:'Sand Bucket',sand:1}]
function bucketBiome(){return bucketBiomes.find(b=>b.id===journey?.biome)||bucketBiomes[0]}
const punNames=['Clawdia','Sir Pinch-a-Lot','Clawrence','Shellvis','Clawdius','Sandy Claws','Crabigail','Shellby','Crabraham','Snip Diesel','Crabriella','Pinch Charming','Shellton','Clawford','Shelldon','Crabatha','Clawdia Jean','Shellma','Pinchard','Snapoleon','Clawbert','Crabriel','Clawrence Jr','Shellvester','Clawdelia','Pinch Perkins','Clawdia Mae','Snap Jack','Crabulous Maximus','Shellshock Holmes','Clawdette','Clawson']
function cleanName(s){
 return Array.from(String(s||'').normalize('NFC').replace(/[<>&"\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/\s+/g,' ')).slice(0,22).join('')
}
const oceanNames=['Fin Diesel','Gill Murray','Sandy Cheekshell','Reel Slim Shady','Salmon Ella','Ray Charles','Marlin Brando','Tide Turner','Coral Singer','Bait Midler','Buoy George','Kelp Me','Shelly Shore','Captain Current','Mussel Hustle','Tuna Turner','Squid Vicious','Sea Minor','Codfather','Wade Pool','Sea Biscuit','Hali Butters','Billow Smith','Gillbert','Wave Dave','Reef Witherspoon']
function identifyRun(run){
 const seed=run.lootSeed>>>0
 const family=run.visual<10?punNames:run.visual<=11?
 ['Shrimply Red','Prawn Solo','Prawn Star','Shrimp Bizkit','Prawn Connery','Shrimpossible','Prawn Jovi','Krill Bill','Scampi Davis Jr','Shrimp Shady']:
 run.visual<=13?['Lob Ross','Lob Marley','Clawster','Lobert De Niro','Lob Dylan','Bisque Taker']:
 run.visual===14?['Shell Speed','Turt Reynolds','Turt Cobain','Slow Moe','Turtle Recall','Shelly Long','Turt Russell','Snap Van Winkle','Shell Yeah']:
 ['Octavia','Ink Floyd','Octo Pocus','Tentacool','Arms McGee','Inky Minaj','Octo Mom','Eight Ball','Ink Sinatra','Suction Cup Sid']
 const pool=appearanceMix(seed^0xa735)%4!==0?family:oceanNames
 run.crabName=cleanName(run.crabName)||pool[appearanceMix(seed^0xc1a0)%pool.length]
 run.biome??=bucketBiomes[(appearanceMix(seed^0x53ea)>>>0)%bucketBiomes.length].id
}
function fallenRecord(run){
 return {format:'Crab Bucket 1',name:cleanName(run.crabName),visual:run.visual,floor:run.floor,key:runLook(run).key,giant:run.mutations.includes('gigantism'),gear:wornItems(run.bag)}
}
function validateGuest(r){
 if(r?.format!=='Crab Bucket 1'||!Number.isInteger(r.visual)||!bodies[r.visual]||!Number.isInteger(r.key)||!Number.isInteger(r.floor)||r.floor<1||r.floor>50||typeof r.name!=='string'||!cleanName(r.name))return null
 const oct=r.visual===15
 if(!Array.isArray(r.gear)||r.gear.length!==(oct?28:7))return null
 const gear=r.gear.slice()
 for(let j=0;j<gear.length;j++){
  const id=gear[j]
  if(id===null)continue
  if(typeof id!=='string'||!Object.hasOwn(definitions,id)||!definitions[id].Slot||!(oct?tentacles.includes(j)&&definitions[id].Slot==='Claw':catalog[id][1].includes(j)))return null
 }
 const look={index:r.visual,key:r.key>>>0,giant:r.giant===true}
 if(!gripPlan(gear,look))return null
 return {format:r.format,name:cleanName(r.name),visual:r.visual,floor:r.floor,key:look.key,giant:look.giant,gear}
}
