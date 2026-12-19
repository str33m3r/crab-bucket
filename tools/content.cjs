const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const schema=require('./schema.json')
function readBooks(){
 const command=process.platform==='win32'?'powershell.exe':'pwsh'
 return JSON.parse(require('node:child_process').execFileSync(command,['-NoProfile','-ExecutionPolicy','Bypass','-File',path.join(__dirname,'read-books.ps1')],{encoding:'utf8',maxBuffer:16000000}).replace(/^\uFEFF/,''))
}
function compile(input){
 const master={items:{}},ids=new Map()
 const column=i=>String.fromCharCode(65+i)
 function fail(r,message){throw Error(r.tab+' row '+r.row+' - '+message)}
 function num(r,key,min=0,max=10000){
  const n=Number(r[key])
  if(!r[key]||!Number.isFinite(n)||n<min||n>max)fail(r,key+' must be '+min+' to '+max)
  return r[key]=n
 }
 function link(r,k,table){
  const found=table.find(x=>x.ID===r[k])
  if(!found)fail(r,'Unknown '+k+' '+r[k])
  return found
 }
 for(const [file,tabs] of Object.entries(schema))for(const [tab,[cols,,lists]] of Object.entries(tabs)){
  const rows=input[tab],header=rows[0]
  if(header?.row!==2||cols.some((c,i)=>header.cells[column(i)]!==c))throw Error(file+'.xlsx / '+tab+' - restore the row 2 headings')
  master[tab]=rows.slice(1).map(({row,cells})=>{
   const r={row,tab:file+'.xlsx / '+tab}
   if(Object.keys(cells).some(c=>c.length!==1||c.charCodeAt(0)-65>=cols.length))fail(r,'Unexpected column')
   cols.forEach((k,i)=>{
    let v=r[k]=cells[column(i)]??''
    const list=lists[column(i)]
    if(list&&!(k==='Grip'&&!v)&&!list.split(',').includes(v))fail(r,'Check '+k+' in the dropdown')
    if(v.length>300||/[<>]/.test(v))fail(r,'Check text in '+k)
   })
   if(!r[cols[0]])fail(r,'Missing '+cols[0])
   if('Name' in r&&!r.Name)fail(r,'Missing Name')
   if(r.ID){
    const key=(file==='Items'?file:tab)+':'+r.ID
    if(!/^[a-z][a-z0-9_]{0,39}$/.test(r.ID)||ids.has(key))fail(r,'Duplicate or invalid ID '+r.ID)
    ids.set(key,true)
   }
   return r
  })
  if(file==='Items')master.items[tab]=[cols,master[tab].map(r=>cols.map(k=>r[k])),lists]
 }
 // Join by stable IDs and names. Sorting the workbook must never change model indices.
 const idsInOrder='crab fiddler_crab ghost_crab blue_crab hermit_crab snow_crab land_crab coconut_crab king_crab horseshoe_crab shrimp mantis_shrimp lobster blue_lobster turtle octopus'.split(' ')
 if(master.Spawn.length!==16||master.Combat.length!==16||master.Turtle.length!==5)throw Error('Species.xlsx requires 16 species and five Turtle stages')
 master.Spawn=idsInOrder.map(id=>{
  const r=master.Spawn.find(x=>x.ID===id)
  if(!r||r.Species.toLowerCase().replaceAll(' ','_')!==id)throw Error('Check species ID '+id)
  return r
 })
 for(const k of ['Player %','Enemy %']){
  let sum=0
  for(const r of master.Spawn){
   const tickets=num(r,k,0,100)*2
   if(!Number.isInteger(tickets))fail(r,k+' needs 0.5% steps')
   sum+=tickets
  }
  if(sum!==200)throw Error(k+' must total 100%')
 }
 master.Combat=master.Spawn.map(({Species})=>master.Combat.find(r=>r.Species===Species))
 master.Turtle=['Baby','Kid','Teen','Adult','Ancient'].map((stage,i)=>master.Turtle.find(r=>r.Stage===stage&&Number(r.Floor)===1+10*i))
 for(const r of [...master.Combat,...master.Turtle]){
  if(!r)throw Error('Missing species or Turtle stage')
  for(const key of ['HP','ATK','DEF','Crit %','Dodge %']){
   if(!Number.isInteger(num(r,key,key==='HP'?1:0,key.includes('%')?100:10000)))fail(r,key+' must be an integer')
  }
  num(r,'Interval (s)',.2,60)
 }
 const equipment=master.Equipment,all=[...equipment,...master.Consumables]
 const core={hat:'Head',glove:'Claw',fork:'Claw',spoon:'Claw',shell:'Shell',boot:'Legs',pearl:'Accessory',heal:'Heal',ice:'Freeze',ink:'Coffee'}
 for(const [id,type] of Object.entries(core)){
  const r=all.find(x=>x.ID===id)
  if(!r||(r.Slot||r.Effect)!==type)throw Error('Items.xlsx needs starter '+id+' with type '+type)
 }
 for(const r of master.Sets)if(new Set(equipment.filter(x=>x.Set===r.Set).map(x=>x.ID)).size<Number(r.Pieces))fail(r,'Not enough distinct pieces for '+r.Set)
 for(const r of master.MutationEffects){
  link(r,'Mutation ID',master.Mutations)
  num(r,'Chance',0,100);num(r,'Power',-10000);num(r,'Seconds');num(r,'Cooldown')
  const positive=['Venom','Buying Power','Haste','Barrier','Heal','Regen','Thorns','Resolve','Attack','Defense','HP','Speed','Crit','Dodge']
  if(r.Target!==(positive.includes(r.Effect)?'Self':'Enemy'))fail(r,'Wrong target for '+r.Effect)
  if(r.Trigger==='Always'){
   if(['Venom','Buying Power'].includes(r.Effect)&&r.Power<=0)fail(r,'Positive power required')
   if(!['Attack','Defense','HP','Speed','Crit','Dodge','Venom','Buying Power'].includes(r.Effect)||r.Chance!==100||r.Seconds||r.Cooldown)fail(r,'Always requires a permanent stat at 100% chance')
  }else if(r.Trigger==='Item'){
   if(r.Effect!=='Haste'||r.Power<=0||!Number.isInteger(r.Seconds)||r.Seconds<=0)fail(r,'Item needs Haste and whole seconds')
  }else if(r.Trigger==='Overheal'){
   if(r.Effect!=='Barrier'||r.Unit!=='% excess'||r.Power<0)fail(r,'Overheal requires Barrier in % excess')
  }else if(r.Trigger==='Freeze or stun'){
   if(r.Effect!=='Resolve'||r.Power<0)fail(r,'Freeze or stun requires Resolve')
  }else{
   if(!schema.Items.Passives[2].E.split(',').includes(r.Effect))fail(r,'Unsupported triggered effect')
   if(!['Damage','Heal','Barrier','Bleed'].includes(r.Effect)&&(!Number.isInteger(r.Seconds)||!r.Seconds))fail(r,'Enter positive whole seconds')
   if(!['Freeze','Stun','Silence'].includes(r.Effect)&&r.Power<=0||r.Power>({Slow:90,Blind:100,Weakness:100,'Armor Break':100}[r.Effect]||10000))fail(r,'Invalid power')
  }
 }
 const order=['crab','fiddler','ghost','blue','dave','gerald']
 if(master.Fighters.length!==6)throw Error('Enemies.xlsx needs the six supported fighters')
 master.Fighters=order.map(ID=>{
  const r=master.Fighters.find(x=>x.ID===ID)
  if(!r)throw Error('Enemies.xlsx needs '+ID)
  num(r,'HP',1);for(const k of ['Left','Right','Defense'])num(r,k)
  for(const k of ['Left Sec','Right Sec'])num(r,k,.2,60)
  num(r,'Crit',0,100);num(r,'Dodge',0,95)
  r.gear=['Head','Shell','Legs','L Claw','R Claw','Acc 1','Acc 2'].map((k,i)=>{
   if(!r[k])return null
   if(link(r,k,equipment).Slot!==['Head','Shell','Legs','Claw','Claw','Accessory','Accessory'][i])fail(r,'Wrong slot for '+k)
   return r[k]
  })
  return r
 })
 if(!master.Zones.length)throw Error('World.xlsx needs a zone')
 for(const r of master.Zones){
  const sum=['Common','Rare','Epic','Legendary','Mythic'].reduce((n,k)=>n+num(r,k,0,100),0)
  if(Math.abs(sum-100)>.00001)fail(r,'Rarity percentages must total 100')
  for(const key of schema.World.Zones[0].slice(7)){
   if(!Number.isInteger(num(r,key,1,100)))fail(r,key+' must be a whole number')
  }
 }
 for(const r of master.Encounters){link(r,'Zone',master.Zones);link(r,'Fighter',master.Fighters);num(r,'Weight',.001)}
 for(const r of master.Shops){link(r,'Zone',master.Zones);link(r,'Item',all);num(r,'Buy');num(r,'Sell')}
 for(const tab of Object.keys(master.items))delete master[tab]
 master.revision=require('node:crypto').createHash('sha256').update(JSON.stringify(master)).digest('hex').slice(0,16)
 const source=fs.readFileSync(path.join(__dirname,'../src/statuses.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'../src/items.js'),'utf8').split('let bags=')[0]
 const rows={}
 for(const [tab,[cols]] of Object.entries(master.items)){
  rows[tab]=input[tab].slice(1).map(({cells,row})=>{
   const fields=Object.fromEntries(cols.map((key,i)=>[key,cells[column(i)]??'']))
   return {...fields,row}
  })
 }
 try{
  vm.runInNewContext(source.split('importRows(starterRows())')[0]+'\nimportRows(rows)',{master,rows},{timeout:3000})
 }catch(error){throw Error('Items.xlsx / '+error.message)}
 return master
}
module.exports={compile,readBooks}

