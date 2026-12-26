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


