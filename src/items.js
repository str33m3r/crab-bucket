let seed=42,journey=null
const unlockKey='crab-bucket-used-v1'
let progressSaved=true
const usedInRun=new Set()
try{
 for(const key of JSON.parse(localStorage.getItem(unlockKey)||'[]'))usedInRun.add(key)
}catch{progressSaved=false}
function remember(kind,ids){
 if(!journey||!journey.fresh)return
 const pending=journey.discoveries??=[]
 for(const id of ids)if(id&&!pending.includes(kind+':'+(definitions[id]?.baseID||id)))pending.push(kind+':'+id)
}
function bankDiscoveries(run){
 if(!run?.fresh)return
 for(const key of run.discoveries||[])usedInRun.add(key)
 try{localStorage.setItem(unlockKey,JSON.stringify([...usedInRun]))}catch{progressSaved=false}
}
const canTest=id=>usedInRun.has('item:'+id)
const knownMutation=id=>usedInRun.has('mutation:'+id)
// Playtest rows use the existing Equipment schema and allow workbook overrides.
const mythicGear=new Set(["poseidon_trident","mantis_gauntlet","crab_cracker","pirate_hook","nautilus_shell","king_crown","ocean_heart"])
const footwearIDs=new Set(["peg_legs","swim_fins","roller_skates","steel_toes","hermit_slippers","moon_boots"])
const newShellIDs=new Set(["coconut_husk","iron_skillet","puffer_shell","submarine_hull"])
const hatIDs=new Set(["traffic_cone","pirate_hat","chef_hat","diving_goggles"])
const accessoryIDs=new Set(["fish_hook","shark_tooth","four_leaf_kelp","electric_eel","gold_doubloon"])
const heavyGear=[
 {ID:'dock_mallet',Name:'Dock Mallet',Grip:'Two',Attack:32,Interval:4.5,Rarity:'Rare',Flavor:'Both claws or one oversized claw.'},
 {ID:'ship_anchor',Name:'Ship Anchor',Grip:'Colossal',Attack:64,Interval:5,Rarity:'Legendary',Flavor:'Requires one colossal claw.'}
]
if(!master.Mutations.some(m=>m.ID==='heavyweight'))master.Mutations.push({ID:'heavyweight',Name:'Heavyweight',Rarity:'Epic',Status:'Approved',Description:'+10% max HP and +10% ATK.'})
if(!master.Mutations.some(m=>m.ID==='gigantism'))master.Mutations.push({ID:'gigantism',Name:'Gigantism',Rarity:'Legendary',Status:'Approved',Description:'Grow each grip one size. Unlock heavier weapons without changing stats.'})
for(const p of master.MutationEffects)if(p['Mutation ID']==='toxic_touch'&&p.Trigger==='Hit')p.Chance=50
const toxicRow=master.Mutations.find(m=>m.ID==='toxic_touch')
if(toxicRow)toxicRow.Description='Hits have a 50% chance to poison for 2 damage per second for 3s.'
// Keep the saved shell ID. New workbook rows are also added to older books on import.
const signatureDrops={
 baron_skull:[7,'Baron’s Skull','Shell',{Defense:12},'Up to +30 DEF as HP falls.','A head start.'],
 puffer_shell:[10,'Sir Puffs’ Shell'],
 jam_whip:[11,'Jam’s Whip','Claw',{Attack:5},'Poison for 2 per second for 3s. Every sixth hit stuns for 1s.','A sting operation.'],
 ham_nail:[12,'Ham’s Nail','Accessory',{Attack:5},'Apply 1 Bleed on block.','Hammer sold separately.'],
 cod_fedora:[14,'Codfather’s Fedora','Head',{Defense:8},'+30% victory Sand Dollars.','An offer you can wear.'],
 cod_chain:[14,'Codfather’s Chain','Accessory',{HP:10},'Bank 1 Barrier per Sand Dollar earned for next fight, up to 20% HP.','Keep the change.'],
 loan_case:[15,'Loan Shark’s Briefcase','Claw',{Attack:4},'+1 ATK on this claw per 10 Sand Dollars, up to +20.','Business is booming.'],
 vicious_beak:[16,'Vicious Beak','Claw',{Attack:7},'25% chance to inflict 30% Blind for 2s.','Squid pro quo.'],
 rock_claw:[17,'Rock Bottom’s Claw','Shell',{Defense:12},'+4 DEF per damaging hit taken, up to +24 this fight.','Solid investment.'],
 cyclops_eye:[18,'Cyclops Eye','Shell',{Defense:10},'Every sixth landed hit fires a laser for an extra hit of damage.','Eye for an eye.'],
 snapper_fang:[19,'Snapper’s Fang','Claw',{Attack:6,Crit:5},'Critical hits burn for 1% max HP per second for 3s.','A little bite to it.'],
 snapper_knuckles:[19,'Snapper’s Knuckles','Claw',{Attack:6},'Every third hit burns for 1% max HP per second for 3s.','Knuckle sandwich, extra spicy.'],
 haymaker_glove:[0,'Haymaker’s Glove','Claw',{Attack:7},'Every fourth hit deals double damage.','Signed, sealed, delivered.']
}
const starters=master.items
const pearlPower=['star_pearl','Star Pearl','Mythic','Invincible','0','4','','','Four seconds of shell supremacy.']
if(!starters.Consumables[1].some(r=>r[0]==='star_pearl'))starters.Consumables[1].push(pearlPower)
if(!starters.Consumables[2].D.split(',').includes('Invincible'))starters.Consumables[2].D+=',Invincible'
const starterRows=()=>({Mutations:master.Mutations.map(m=>({...m})),...Object.fromEntries(Object.entries(starters).map(([tab,[headers,rows]])=>[tab,rows.map((r,i)=>({...Object.fromEntries(headers.map((key,j)=>[key,String(r[j]??'')])),row:i+3}))]))})
let definitions,book,catalog,supplies
const slots=['Head','Shell','Legs','L Claw','R Claw','Acc 1','Acc 2']
const models={Head:['hat'],Shell:['shell'],Legs:['boot'],Claw:['glove','fork','spoon'],Accessory:['pearl']}
const powers={Coffee:'ink',Heal:'heal',Barrier:'heal',Freeze:'ice',Poison:'venom',Burn:'flame',Stun:'ice',Silence:'ice'}
function displayName(value){
 return value.trim().replace(/[\p{L}\d]+(?:['’][\p{L}]+)*/gu,word=>{
  if(word===word.toUpperCase() && !['HP','XP','DNA'].includes(word))word=word.toLowerCase()
  return word[0].toUpperCase()+word.slice(1)
 })
}
const coreIds=new Set(['hat','glove','spoon','fork','shell','boot','pearl','heal','ice','ink',...master.Fighters.flatMap(f=>f.gear.filter(Boolean))])
const pirateSet="Dead Man's Treasure"
const piratePieces=new Set(['pirate_hat','pirate_hook','gold_doubloon','peg_legs'])
const pirateBonuses=[
 {Set:pirateSet,Pieces:2,Stat:'Crit',Bonus:10},
 {Set:pirateSet,Pieces:3,Stat:'Victory Sand Dollars',Bonus:25},
 {Set:pirateSet,Pieces:4,Stat:'Barrier on Crit',Bonus:5,Cooldown:2}
]
function piratePayBonus(bag){
 const unique=new Set(wornItems(bag).filter(id=>piratePieces.has(id)))
 return unique.size>=pirateBonuses[1].Pieces?pirateBonuses[1].Bonus:0
}
function importRows(data){
 // Existing saved workbooks may lack newer equipment.
 for(const row of starterRows().Equipment)if((mythicGear.has(row.ID)||footwearIDs.has(row.ID)||newShellIDs.has(row.ID)||hatIDs.has(row.ID)||accessoryIDs.has(row.ID))&&!data.Equipment.some(r=>r.ID===row.ID))data.Equipment.push(row)
 if(!data.Consumables.some(r=>r.ID==='star_pearl'))data.Consumables.push(starterRows().Consumables.find(r=>r.ID==='star_pearl'))
 for(const weapon of heavyGear)if(!data.Equipment.some(r=>r.ID===weapon.ID)){
  const row=Object.fromEntries(starters.Equipment[0].map(k=>[k,'']))
  data.Equipment.push({...row,Slot:'Claw',Model:'fork',...weapon,Attack:String(weapon.Attack),Interval:String(weapon.Interval),row:data.Equipment.length+3})
 }
 for(const [ID,[boss,Name,Slot,stats,effect,Flavor]] of Object.entries(signatureDrops)){
  let row=data.Equipment.find(r=>r.ID===ID)
  if(!row){
   row={...Object.fromEntries(starters.Equipment[0].map(k=>[k,''])),ID,Slot,Model:models[Slot][0],...stats,Flavor,row:data.Equipment.length+3}
   data.Equipment.push(row)
  }
  row.Name=Name;row.Rarity='Legendary';row.baron=boss;row.signatureEffect=effect
 }
 // Restore membership for old catalogs. Special combat and reward effects live outside workbook stat columns.
 for(const row of data.Equipment)if(piratePieces.has(row.ID))row.Set=pirateSet
 data.Sets=data.Sets.filter(s=>s.Set!==pirateSet)
 data.Mutations??=master.Mutations.map(m=>({...m}))
 const defs=Object.create(null),newCatalog=Object.create(null)
 const gearSlots={Head:[0],Shell:[1],Legs:[2],Claw:[3,4],Accessory:[5,6]}
 for(let [tab,[keys,,lists]] of Object.entries(starters)){
  for(let row of data[tab]){
   // Legacy books used ink for the original poison Coffee.
   if(tab==='Consumables'&&row.ID==='ink'&&row.Effect==='Poison'){
    Object.assign(row,{Effect:'Coffee',Rarity:'Epic',Power:20,Seconds:6,Flavor:starters.Consumables[1].find(r=>r[0]==='ink')[8]})
   }
   function fail(msg){throw Error(tab+' row '+row.row+' — '+msg)}
   for(let key of keys){
    let val=row[key]
    if(typeof val==='string'&&(/[<>&"\x00-\x1f]/.test(val)||val.length>200))fail('Use plain text under 200 characters for '+key)
    const list=lists[String.fromCharCode(65+keys.indexOf(key))]
    if(list&&!(key==='Grip'&&!val)&&!list.split(',').includes(val))fail('Check '+key+' against its dropdown')
    if('Attack Defense HP Speed Dodge Crit Interval Block Amount Buy Sell Power Seconds Chance Cooldown Pieces Bonus Min Max'.split(' ').includes(key)){
     let n=Number(val)
     if(!Number.isFinite(n)||Math.abs(n)>10000)fail('Invalid '+key)
     if(['Chance','Block','Dodge','Crit','Speed'].includes(key)&&(n>100||n< (key==='Chance'?0:-100)))fail(key+' outside range')
     if(['Interval','Seconds','Cooldown','Buy','Sell','Power','Amount'].includes(key)&&n<0)fail(key+' must be positive')
     if(['Interval','Seconds','Cooldown'].includes(key)&&n>600)fail(key+' exceeds 600 seconds')
     row[key]=n
    }
   }
   if(row.ID==='four_leaf_kelp'&&row.Name==='Four-Leaf Kelp')row.Name='Four-Leaf Clover'
   if(row.ID==='hermit_slippers'&&['Hermit Slippers','Clawfoot Slippers'].includes(row.Name))row.Name='Pinchy Slippers'
   if(row.Name)row.Name=row.ID==='ocean_heart'?'Heart of the Ocean':displayName(row.Name)
   if(row.ID){
    if(!/^[a-z][a-z0-9_]{0,39}$/.test(row.ID)||row.ID in Object.prototype||defs[row.ID])fail('Use a unique lowercase ID')
    if(!row.Name)fail('Missing name')
    if(tab==='Equipment'&&!models[row.Slot].includes(row.Model))fail('Model does not match slot')
    let id=row.ID
    defs[id]=row
    let info=row.Effect?effectLabel(row):statLabel(row)
    newCatalog[id]=[row.Name,gearSlots[row.Slot]||[19,20,21],row.Rarity,info]
   }else if(row.Item&&!defs[row.Item]?.Slot)fail('Unknown equipment ID '+row.Item)
   if(row.Effect){
    if(['Slow','Weakness','Armor Break','Blind','Regen','Thorns'].includes(row.Effect)&&(!Number.isInteger(row.Power)||row.Power>({Slow:90,Blind:100,Weakness:100,'Armor Break':100}[row.Effect]||10000)))fail('Invalid Power for '+row.Effect)
    if(['Invincible','Freeze','Stun','Silence','Poison','Burn','Coffee','Slow','Weakness','Armor Break','Blind','Regen','Thorns'].includes(row.Effect)&&(!Number.isInteger(row.Seconds)||row.Seconds<1))fail('Enter whole seconds for timed effects')
    if(!['Invincible','Freeze','Stun','Silence'].includes(row.Effect)&&!(row.Power>0))fail('Enter positive Power')
   }
   if(tab==='Modifiers'&&(!Number.isInteger(row.Min)||!Number.isInteger(row.Max)||row.Min>row.Max))fail('Check Min and Max')
   if(tab==='Sets'&&(!Number.isInteger(row.Pieces)||row.Pieces<1||row.Pieces>7))fail('Pieces must be 1–7')
  }
 }
 for(let r of [...starters.Equipment[1],...starters.Consumables[1]].filter(r=>coreIds.has(r[0])))if(!defs[r[0]]||(defs[r[0]].Slot??defs[r[0]].Effect)!==(r.length===19?r[2]:r[3]))throw Error('Keep starter ID and type for '+r[0])
 const seen=new Set()
 for(const m of data.Mutations||[]){
  if(!/^[a-z][a-z0-9_]{0,39}$/.test(m.ID)||seen.has(m.ID)||!m.Name?.trim())throw Error('Mutations row '+m.row+' needs a unique lowercase ID and a name')
  seen.add(m.ID)
  m.Name=displayName(m.Name)
 }
 // Hyphens are reserved outside workbook IDs. Keep forged copies out of
 // random drops, shop stock and the collection's item count.
 for(const row of Object.values(defs)){
  const tier=['Common','Rare','Epic'].indexOf(row.Rarity)
  if(row.Slot!=='Claw'||tier<0||row.baron!=null)continue
  const ID='forged-'+row.ID,Rarity=['Rare','Epic','Legendary'][tier]
  const upgraded={...row,ID,Rarity,baseID:row.ID,Attack:row.Attack+2+tier,forgeCost:5*(tier+1)}
  Object.defineProperty(defs,ID,{value:upgraded})
  Object.defineProperty(newCatalog,ID,{value:[row.Name,[3,4],Rarity,statLabel(upgraded)]})
 }
 data.Sets.push(...pirateBonuses)
 book=data;definitions=defs;catalog=newCatalog;supplies=Object.keys(defs).filter(id=>defs[id].Effect)
}
function setBonusText(s){
 if(s.Stat==='Victory Sand Dollars')return s.Pieces+' pcs · +'+s.Bonus+'% Victory Sand Dollars'
 if(s.Stat==='Barrier on Crit')return s.Pieces+' pcs · +'+s.Bonus+' Barrier on Crit ('+s.Cooldown+'s cooldown)'
 return s.Pieces+' pcs · '+(s.Bonus>0?'+':'')+s.Bonus+(['Crit','Speed','Dodge'].includes(s.Stat)?'% ':' ')+(s.Stat==='Amount'?'damage blocked per block':s.Stat==='Speed'?'Speed':s.Stat)}
function rateLabel(ratio){
 const n=Math.round((ratio-1)*100)
 return (n>0?'+':'')+n+'%'
}
function statLabel(r){
 if(r.ID==='gold_doubloon')return '+10% Victory Sand Dollars (rounded up)'
 const grip=r.Grip==='Two'?'Two-handed · ':r.Grip==='Colossal'?'Colossal · ':''
 const labels=[]
 for(const key of ['Attack','Defense','HP','Speed','Dodge','Crit','Block','Amount']){
  if(key==='Speed' && r.Interval){
   const rate=master.Combat[0]['Interval (s)']/r.Interval*(1+(r.Speed||0)/100)
   labels.push(rateLabel(rate)+' Speed')
   continue
  }
  if(!r[key])continue
  const unit=['Speed','Dodge','Crit','Block'].includes(key)?'% ':' '
  const name=key==='Amount'?'damage per block':key==='Speed'?'Speed':key
  labels.push((r[key]>0?'+':'')+r[key]+unit+name)
 }
 return grip+(labels.join(' · ')||'No base bonuses')
}
function effectLabel(r){
 if(r.Effect==='Invincible')return 'Cleanse debuffs · Immune to damage and debuffs for '+r.Seconds+'s'
 if(['Slow','Weakness','Armor Break','Blind','Regen','Thorns'].includes(r.Effect))return timedLabel(r)
 if(r.Effect==='Coffee')return 'Heal '+r.Power+' HP · Thaw · +25% Speed for '+r.Seconds+'s'
 return r.Effect+(r.Power?' '+r.Power+(r.Effect==='Burn'?'%':''):'')+(r.Seconds?' · '+r.Seconds+'s':'')}
function skin(id){return definitions[id]?.Model||powers[definitions[id]?.Effect]||id}
const catalogKey='crab-bucket-book-'+master.revision
importRows(starterRows())
try{let saved=localStorage.getItem(catalogKey);if(saved)importRows(JSON.parse(saved))}catch{}

let bags={},bagOpen=false,choice=-1,turn=0
const storageKey='crab-bucket-loadouts-03'
const spentBag=[]
function restoreSpent(){
 for(const {b,index,id} of spentBag){
 let j=!b[index]?index:b.findIndex((v,i)=>!v&&i>=7&&i<19)
 if(j>=0)b[j]=id
 }
 spentBag.length=0
}
function savedBags(){
 const copy={...bags}
 for(const [k,b] of Object.entries(bags)){
 const clone=b.slice()
 for(const s of spentBag)if(s.b===b){
 const j=!clone[s.index]?s.index:clone.findIndex((v,i)=>!v&&i>=7&&i<19)
 clone[j]=s.id
 }
 copy[k]=clone
 }
 return copy
}
function saveGear(){if(journey)return;try{localStorage.setItem(storageKey,JSON.stringify(savedBags()))}catch{}}
try{
 let saved=JSON.parse(localStorage.getItem(storageKey)||'{}')
 for(let [key,b] of Object.entries(saved)){
 if(Array.isArray(b)&&b.length===22&&b.every((id,i)=>id===null||Object.hasOwn(catalog,id)&&accepts(id,i)))bags[key]=b
 }
}catch{}
function bagFor(k){
 if(journey&&journey.k===k)return journey.bag

 if(!bags[k]){
 let b=Array(22).fill(null)
 let list=['heal','spoon','ink','ice','shell','boot','fork','pearl','hat','glove'].filter(id=>!b.includes(id))
 list.forEach((id,i)=>b[i+7]=id);bags[k]=b
 }
 return bags[k]
}
// One total per unconditional stat. Keep triggered effects and set requirements separate.
function itemStatLabel(id){
 return definitions[id].Slot?statLabel(rolled(id)):effectLabel(definitions[id])
}
function rolled(id,itemSeed=seed){
 let r={...definitions[id]},hash=itemSeed
 id=r.baseID||id
 for(let ch of id)hash=Math.imul(hash^ch.charCodeAt(0),16777619)
 function randomBonus(){hash=(Math.imul(hash,1664525)+1013904223)>>>0;return hash/4294967296}
 for(let m of book.Modifiers)if(m.Item===id&&randomBonus()*100<m.Chance)r[m.Stat]+=m.Min+Math.floor(randomBonus()*(m.Max-m.Min+1))
 return r
}
const chosenMutations=master.Fighters.map(()=>new Set())
// Preserve indices 7–21 for the shared Sack and consumables in every save.
const tentacles=[3,4,22,23,24,25,26,27]
const isOcto=(run=journey)=>!!run?.speciesRun&&run.visual===15
const equipped=i=>i<7||i>=22
const slotLabel=i=>isOcto()&&tentacles.includes(i)?'Arm '+(tentacles.indexOf(i)+1):slots[i]
// Pair adjacent arms. The supporting slot stays empty, so there is only one item to save or drop.
function gripSize(look,j){
 const major=look?.index===1&&j===(crabAppearance(1,look.key).majorSide===1?0:1)
 return Number(!!major)+Number(!!look?.giant)
}
function gripPlan(b,look){
 const support=[],shared=[]
 for(let j=0;j<(look?.index===15?8:2);j++){
  const grip=definitions[b[tentacles[j]]]?.Grip
  if(grip==='Colossal'&&gripSize(look,j)<2)return null
  if(grip==='Two'&&!gripSize(look,j)){
   if(b[tentacles[j^1]])return null
   support[j^1]=true;shared[j]=true
  }
 }
 return {support,shared}
}
function canPlace(b,id,j,run=journey){
 if(!accepts(id,j,run))return false
 if(!tentacles.includes(j))return true
 const copy=b.slice();copy[j]=id
 return !!gripPlan(copy,runLook(run))
}
function equipTargets(id,run=journey){
 const targets=catalog[id][1]
 if(targets[0]>=19)return targets
 if(!targets.includes(3))return isOcto(run)?[]:targets
 const slots=isOcto(run)?tentacles:targets
 const look=runLook(run),grip=definitions[id].Grip
 if(grip==='Colossal')return slots.filter(i=>gripSize(look,tentacles.indexOf(i))===2)
 if(grip==='Two')return slots.slice().sort((a,b)=>gripSize(look,tentacles.indexOf(b))-gripSize(look,tentacles.indexOf(a)))
 return slots
}
function wornItems(b){return b.length===28?[...b.slice(0,7),...Array(15).fill(null),...b.slice(22)]:b.slice(0,7)}
function stats(k,b,player=true,runBonus=journey?.stats,look=player&&journey?.speciesRun?runLook(journey):null,cash=journey?.cash,traits=journey?.mutations,rivalSeed){
 const species=look?.index
 const mutations=rivalSeed!==undefined?traits.slice():player&&journey?.speciesRun&&species===journey.visual
  ?traits.slice():species==null?[]:[starterId(species)]
 if(player)for(const id of (journey?.k===k?traits:chosenMutations[k]))if((id.startsWith('starter_')||id==='heavyweight')&&!mutations.includes(id))mutations.push(id)
 const starter=mutations.find(id=>id.startsWith('starter_'))
 const f=species==null?master.Fighters[k]:speciesBase(look)
 let d=[Math.round(f['Left Sec']*10),Math.round(f['Right Sec']*10)]
 let atk=[f.Left,f.Right],bonus={},counts={},blocks=[],abilities=[]
 const inc=(stat,x)=>bonus[stat]=(bonus[stat]||0)+x
 if(player&&journey?.k===k)Object.assign(bonus,runBonus)
 if(bonus.PearlCost)inc('HP',-bonus.PearlCost)
 if(player)for(const p of master.MutationEffects){
  if(!(journey?.k===k?traits.includes(p['Mutation ID']):chosenMutations[k].has(p['Mutation ID'])))continue
  if(p.Effect==='Buying Power')inc('Attack',Math.floor((cash||0)/p.Power))
  else if(p.Trigger==='Always')inc(p.Effect,p.Power)
  else abilities.push({...p,slot:-1,ready:0})
 }
 const shields=[]
 const {support,shared}=gripPlan(b,look)||{support:[],shared:[]}
 if(species===15)for(let j=2;j<8;j++){atk.push(f.Left);d.push(Math.round(f['Left Sec']*10))}
 for(const i of species===15?tentacles:[0,1,2,3,4,5,6]){
  if(!b[i])continue
  let r=rolled(b[i],rivalSeed)
  if(r.Set)(counts['#'+r.Set]??=new Set()).add(b[i])
  const limb=tentacles.indexOf(i)
  if(limb>=0){
   if(species!=null&&(r.baseID||b[i])==='lunch_tray')shields[limb]=true
   atk[limb]+=r.Attack
   if(r.ID==='loan_case')atk[limb]+=Math.min(20,Math.floor((cash||0)/10))
   if(r.Interval){
    // Each limb inherits its species cadence relative to an unarmed Crab.
    const relative=species==null?1:d[limb]/(master.Combat[0]['Interval (s)']*10)
    d[limb]=r.Interval*10*relative
   }
  }else inc('Attack',r.Attack)
  for(let key of ['HP','Speed','Defense','Dodge','Crit'])inc(key,r[key])
  if(r.Block>0)blocks.push({chance:r.Block,amount:r.Amount,slot:i})
  for(let p of book.Passives)if(p.Item===(r.baseID||b[i]))abilities.push({...p,slot:i,ready:0})
 }
 if(mutations.includes('starter_fortified')&&b[1])inc('Defense',Math.floor(Math.max(0,rolled(b[1],rivalSeed).Defense||0)/2))
 if(mutations.includes('starter_bruiser'))inc('Attack',Math.floor(Math.max(1,f.HP+(bonus.HP||0))/20))
 for(const s of book.Sets)if(counts['#'+s.Set]?.size>=s.Pieces){
  if(s.Stat==='Barrier on Crit')abilities.push({Trigger:'Crit',Effect:'Barrier',Power:s.Bonus,Chance:100,Cooldown:s.Cooldown,slot:-1,ready:0})
  else if(s.Stat!=='Victory Sand Dollars')inc(s.Stat,s.Bonus)
 }
 if(bonus.Block)blocks.push({chance:bonus.Block,amount:0})
 for(let block of blocks)block.amount+=bonus.Amount||0
 d=d.map(n=>Math.max(2,n/Math.max(.1,1+(bonus.Speed||0)/100)))
 const weight=player&&mutations.includes('heavyweight')?1.1:1
 const treasury=b[0]==='king_crown'&&player?Math.min(30,Math.floor((cash||0)/5)):0
 atk=atk.map(n=>Math.max(0,n+(bonus.Attack||0))*(100+treasury)/100*weight)
 shields.forEach((v,i)=>{if(v)atk[i]=0})
 support.forEach((v,i)=>{if(v)atk[i]=0})
 return {support,shared,species,starter,mutations,critMultiplier:2*(1+(bonus['Critical Damage']||0)/100),victoryHeal:bonus['Victory Heal']||0,venomBonus:bonus.Venom||0,speedBonus:bonus.Speed||0,shields,d,atk,blocks,abilities,maxHP:Math.max(1,Math.round((f.HP+(bonus.HP||0))*weight)),def:Math.max(0,f.Defense+(bonus.Defense||0)),crit:Math.min(1,f.Crit/100+(bonus.Crit||0)/100),dodge:Math.min(species==null ? .95 : player ? 1 : .75,f.Dodge/100+(bonus.Dodge||0)/100)}
}
function accepts(id,i,run=journey){return i>=7&&i<19||!!id&&equipTargets(id,run).includes(i)}
function swap(b,i,j){
 if(!b[i]||!accepts(b[i],j)||b[j]&&!accepts(b[j],i))return false
 const next=b.slice()
 next[i]=b[j];next[j]=b[i]
 if(!gripPlan(next,runLook(journey)))return false
 ;[b[i],b[j]]=[b[j],b[i]];return true
}
