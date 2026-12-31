const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const read=name=>fs.readFileSync(path.join(root,name),'utf8').replace(/\r\n/g,'\n')
const v=read('VERSION').trim()
if(!/^\d+\.\d+\.\d+$/.test(v))throw Error('Invalid version')
const {readBooks,compile}=require('./content.cjs')
const data=compile(readBooks())
// Keep only base species from the legacy combat workbook.
data.Fighters=data.Fighters.filter(f=>['crab','fiddler','ghost','blue'].includes(f.ID))
// Preserve the workbook revision used by the v0.33.31 playtest.
const extra=JSON.parse(read('data/extra-items.json'))
for(const tab of ['Equipment','Sets']){
 const [cols,rows]=data.items[tab]
 for(const row of extra[tab]){
  if(row.length!==cols.length||rows.some(old=>old[0]===row[0]&&(tab==='Equipment'||old[1]===row[1])))throw Error('Duplicate or invalid '+tab+' row '+row[0])
  rows.push(row)
 }
}
// Keep the starting Turtle entry in sync with its first evolution stage.
data.Combat.find(row=>row.Species==='Shrimp').HP=65
const babyStats={ATK:7,HP:85}
Object.assign(data.Combat.find(row=>row.Species==='Turtle'),babyStats)
Object.assign(data.Turtle.find(row=>row.Stage==='Baby'),babyStats)
// Balance the shield without changing its original Food Fight stun.
const [headers,equipment]=data.items.Equipment
const tray=equipment.find(r=>r[0]==='lunch_tray')
for(const [key,value] of Object.entries({Attack:'',HP:'20',Block:'35',Amount:'12'}))tray[headers.indexOf(key)]=value
const goldenSlipper=equipment.find(r=>r[0]==='golden_slipper')
for(const key of ['Speed','Dodge'])goldenSlipper[headers.indexOf(key)]='12'
equipment.find(r=>r[0]==='tin_can')[headers.indexOf('Defense')]='12'
equipment.find(r=>r[0]==='cork_float')[headers.indexOf('HP')]='12'
const [passiveHeaders,passives]=data.items.Passives
passives.find(r=>r[0]==='pull_tab'&&r[1]==='Snap Back')[passiveHeaders.indexOf('Power')]='6'
// Keep the mutation cards and combat effects on the same progression values.
for(const [id,power,description,effect] of [
 ['snack_tank',5,'Restore 5 HP after each combat victory.','Victory Heal'],
 ['double_stuffed',20,'+20 HP for this run.'],
 ['lucky_snap',5,'+5% Crit for this run.'],
 ['deadeye',25,'+25% critical damage. Critical hits deal 2.5× normal damage.','Critical Damage'],
 ['side_hustle',5,'+5% Dodge for this run.'],
 ['pinch_hitter',3,'+3 Attack for this run.'],
 ['sand_skater',10,'+10% Speed for this run.']
]){
 const row=data.MutationEffects.find(r=>r['Mutation ID']===id)
 row.Power=power
 if(effect)row.Effect=effect
 data.Mutations.find(m=>m.ID===id).Description=description
}
const [supplyKeys,supplyRows]=data.items.Consumables
for(const [id,values] of Object.entries({
 bubble_wrap:{Power:20},old_sardine:{Power:3,Seconds:5},
 sticky_taffy:{Power:35},sour_lemon:{Power:35},jawbreaker:{Seconds:3}
})){
 const item=supplyRows.find(r=>r[0]===id)
 for(const [key,value] of Object.entries(values))item[supplyKeys.indexOf(key)]=String(value)
}
const json=JSON.stringify(data)
console.log('Catalog checked:',data.items.Equipment[1].length,'gear,',data.items.Consumables[1].length,'supplies,',data.Mutations.length,'mutations,',data.Fighters.length,'fighters,',data.Zones.length,'zones')
const js='const master='+json+';\n'+read('src/order.txt').trim().split('\n').map(f=>read('src/'+f)).join('\n')
const html=read('src/index.html').replace('{{VERSION}}',v).replace('{{CSS}}',()=>read('src/style.css').replace('{{BEACH}}',fs.readFileSync(path.join(root,'references/Crab Bucket Beach Main Menu.png')).toString('base64'))).replace('{{JS}}',()=>'\n'+js+'\n')
const file='dist/Crab-Bucket-v'+v+'.html'
if(!html.includes('<title>Crab Bucket</title>')||html.includes('Battle Sim'))throw Error('Name mismatch')
new Function(js)
if(!process.argv.includes('--verify')){
 fs.mkdirSync(path.join(root,'generated'),{recursive:true})
 fs.writeFileSync(path.join(root,'generated/catalog.json'),JSON.stringify(data,null,2)+'\n')
}
if(process.argv.includes('--preview')){
 fs.mkdirSync(path.join(root,'dist'),{recursive:true})
 fs.writeFileSync(path.join(root,'dist/Crab-Bucket-Preview.html'),html)
 console.log('Updated preview')
}else if(process.argv.includes('--verify')||fs.existsSync(path.join(root,file))){
 if(read(file)!==html)throw Error('Existing release differs. Increment VERSION to produce a new build.')
 console.log('Verified '+file)
}else{
 fs.mkdirSync(path.join(root,'dist'),{recursive:true})
 fs.writeFileSync(path.join(root,file),html,{flag:'wx'})
 console.log('Built '+file)
}


if(!process.argv.includes('--preview')){
 const freshFile='dist/Crab-Bucket-Fresh-v'+v+'.html'
 const fresh=html.replace('<html lang=en>','<html lang=en data-fresh>')
 if(process.argv.includes('--verify')||fs.existsSync(path.join(root,freshFile))){
  if(read(freshFile)!==fresh)throw Error('Fresh release differs')
 }else fs.writeFileSync(path.join(root,freshFile),fresh,{flag:'wx'})
}


