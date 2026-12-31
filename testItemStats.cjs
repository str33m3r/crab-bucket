const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('cloud43/pages/index.html','utf8')
const master=JSON.parse(html.split('const master=')[1].split(';\n')[0])
const [keys,rows]=master.items.Equipment
const definitions=Object.fromEntries(rows.map(row=>[row[0],Object.fromEntries(keys.map((k,i)=>[k,i>=5&&i<=13?Number(row[i]):row[i]]))]))
const seed=1,book={Modifiers:[]}
for(const source of [html,fs.readFileSync('src/items.js','utf8')]){
 const section=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)))
 const label=eval(section('function rateLabel','function effectLabel')+section('function itemStatLabel','const chosenMutations')+'\nitemStatLabel')
 for(const id of Object.keys(definitions)){
  const names=label(id).split(' · ').filter(x=>/^[+0-9-]/.test(x)).map(x=>x.replace(/^[+0-9.%-]+ /,''))
  assert.equal(new Set(names).size,names.length,id)
 }
 assert.equal(label('lunch_tray'),'+20 HP · +35% Block · +12 damage per block')
 assert.equal(label('reef_rake'),'Two-handed · +23 Attack · +4% Speed')
 book.Modifiers=[2,3].map(n=>({Item:'reef_rake',Stat:'Attack',Chance:100,Min:n,Max:n}))
 assert.equal(label('reef_rake'),'Two-handed · +28 Attack · +4% Speed')
 book.Modifiers=[]
}
console.log(rows.length,'equipment descriptions passed')
