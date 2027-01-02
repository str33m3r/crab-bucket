// Offline XLSX reader. Only workbook relationships, cells and strings are read.
async function readBook(file){
 if(file.size>8e6)throw Error('Choose an .xlsx file under 8 MB.')
 const buf=await file.arrayBuffer(),d=new DataView(buf),utf=new TextDecoder()
 const u=p=>d.getUint32(p,true),v=p=>d.getUint16(p,true)
 let at=buf.byteLength-22
 while(at>=0&&u(at)!==0x06054b50)at--
 if(at<0)throw Error('Please save as an unencrypted .xlsx workbook.')
 const entries=new Map()
 let p=u(at+16),total=0
 for(let i=0;i<v(at+10);i++){
  if(u(p)!==0x02014b50)throw Error('Invalid workbook directory.')
  let name=utf.decode(new Uint8Array(buf,p+46,v(p+28)))
  entries.set(name,[u(p+42),u(p+20),v(p+10)])
  p+=46+v(p+28)+v(p+30)+v(p+32)
 }
 async function xml(name){
  if(!entries.has(name))throw Error('Missing workbook part '+name)
  let [q,len,method]=entries.get(name),start=q+30+v(q+26)+v(q+28)
  let stream=new Blob([buf.slice(start,start+len)]).stream()
  if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))
  else if(method!==0)throw Error('Unsupported compression')
  let decoder=new TextDecoder(),str='',reader=stream.getReader()
  while(true){let {done,value}=await reader.read();if(done)break
   if((total+=value.length)>32000000){reader.cancel();throw Error('Workbook expands beyond 32 MB.')}
   str+=decoder.decode(value,{stream:true})
  }
  str+=decoder.decode()
  if(/<!DOCTYPE/i.test(str))throw Error('Unsupported XML')
  let doc=new DOMParser().parseFromString(str,'application/xml')
  if(doc.querySelector('parsererror'))throw Error('Malformed workbook')
  return doc
 }
 const all=(el,n)=>Array.from(el.getElementsByTagNameNS('*',n))
 const string=el=>all(el,'t').map(t=>t.textContent).join('')
 const shared=entries.has('xl/sharedStrings.xml')?all(await xml('xl/sharedStrings.xml'),'si').map(string):[]
 const rels=new Map(all(await xml('xl/_rels/workbook.xml.rels'),'Relationship').map(r=>[r.getAttribute('Id'),r.getAttribute('Target')]))
 const tabList=all(await xml('xl/workbook.xml'),'sheet'),out={}
 for(let [tab,[headers]] of Object.entries({...starters,Mutations:[["ID","Name","Rarity","Source","Status","Description","Notes"]]})){
  const s=tabList.find(t=>t.getAttribute('name')===tab)
  if(!s&&tab==='Mutations')continue
  if(!s)throw Error('Missing tab '+tab)
  const target=rels.get(s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id'))
  let doc=await xml(new URL(target,'https://local.invalid/xl/').pathname.slice(1))
  const rows=out[tab]=[];let found=false
  for(let row of all(doc,'row')){
   let number=Number(row.getAttribute('r'));if(number<2)continue
   let values=[]
   for(let cell of all(row,'c')){
    let key=cell.getAttribute('r').replace(/[0-9]/g,'')
    if(key.length!==1||key.charCodeAt(0)-65>=headers.length)continue
    if(all(cell,'f').length)throw Error(tab+' '+cell.getAttribute('r')+' needs a value instead of a formula.')
    let type=cell.getAttribute('t'),value=all(cell,'v')[0]?.textContent??''
    values[key.charCodeAt(0)-65]=String(type==='s'?shared[+value]:type==='inlineStr'?string(cell):value).trim()
   }
   if(number===2){if(headers.some((x,j)=>values[j]!==x))throw Error('Restore the original header row on '+tab);found=true}
   else if(values[0])rows.push({...Object.fromEntries(headers.map((h,j)=>[h,values[j]??''])),row:number})
  }
  if(!found)throw Error('Missing headers in '+tab)
 }
 return out
}

function details(id){
 let r=definitions[id],lines=[itemStatLabel(id)]
 if(r.signatureEffect)lines.push(r.signatureEffect)
 if(mythicGear.has(id)||id==='hermit_slippers'||id==='moon_boots'||id==='puffer_shell'||id==='chef_hat'||id==='diving_goggles'||id==='four_leaf_kelp'||id==='electric_eel')lines.push(id==='electric_eel'?'Static Shock • Stun for 1s every 6 hits.':r.Flavor)
 if(r.Set)lines.push(r.Set+' • '+book.Sets.filter(s=>s.Set===r.Set).map(setBonusText).join(', '))
 for(const p of book.Passives)if(p.Item===(r.baseID||id)){
  const when={Start:'Battle start',Poison:'Apply poison',Hurt:'Lose HP to direct damage',Heal:'Restore HP',Block:definitions[id].Block&&definitions[id].Slot==='Claw'?'Block with this shield':'Block'}[p.Trigger]||p.Trigger
  lines.push(p.Name+' • '+when+' → '+(p.Chance<100?p.Chance+'% ':'')+effectLabel(p)+(p.Cooldown?' · '+p.Cooldown+'s cooldown':''))
 }
 return lines.filter(Boolean).join(' | ')
}
function listItems(msg=''){
 $('importLabel').hidden=$('defaults').hidden=false
 const b=currentBag(),query=$('findItem').value.toLowerCase()
 $('loadReport').textContent=(msg||Object.keys(catalog).length+' designs')+' · '+b.slice(7,19).filter(Boolean).length+'/12 in bag · Add copies for testing'
 $('shelfItems').innerHTML=Object.keys(catalog).filter(id=>(id+' '+definitions[id].Name+' '+definitions[id].Rarity+' '+(definitions[id].Effect||'')).toLowerCase().includes(query)).map(id=>{
  let r=definitions[id],i=b.indexOf(id,7),inBag=i>=7&&i<19
  return '<div class="record">'+icon(id)+'<div><strong><span class="itemName">'+r.Name+'</span> · '+(r.Slot?r.Slot+' · ':'')+rarityTag(r.Rarity)+'</strong><small>'+id+' · '+(r.Slot||'Consumable')+' · '+details(id)+'</small></div>'+(inBag?'<button data-remove="'+id+'">Remove</button>':'')+'<button data-add="'+id+'">+ Add</button></div>'
 }).join('')

 for(const z of master.Zones){
  if(!['zone',z.Name,z.ID].join(' ').toLowerCase().includes(query))continue
  const row=document.createElement('div')
  row.className='mutationPreview'
  row.textContent=z.Name+' · Zone Preview · '
  for(const k of ['Common','Rare','Epic','Legendary','Mythic']){
   row.insertAdjacentHTML('beforeend',rarityTag(k));row.append(' '+z[k]+'%'+(k==='Mythic'?'':' / '))
  }
  $('shelfItems').append(row)
 }
 for(const m of master.Mutations){
  if(![m.ID,m.Name,m.Rarity,'mutation'].join(' ').toLowerCase().includes(query))continue
  const row=document.createElement('div'),title=document.createElement('strong'),sub=document.createElement('small')
  row.className='mutationPreview'
  title.textContent=displayName(m.Name)+' · ';title.insertAdjacentHTML('beforeend',rarityTag(m.Rarity));title.append((m.Status==='Approved'?' · Toggle under Equipment':' · Mutation Draft'))
  sub.textContent=m.ID+' · '+m.Description
  row.append(title,sub)
  $('shelfItems').append(row)
 }
}
$('shelfItems').onclick=e=>{
 let {add,remove}=e.target.dataset,b=currentBag()
 if(remove){let j=b.indexOf(remove,7);if(j<7||j>=19)return;b[j]=null}
 else if(add){let j=pickupSlot(b,add);if(j<0)return listItems('Bag full — remove an item');b[j]=add}
 else return
 choice=-1;repaint();listItems()
}
$('openCatalog').onclick=()=>{hideQuick();$('findItem').value='';listItems();$('workshop').showModal()}
$('findItem').oninput=()=>listItems()
$('doneCatalog').onclick=()=>$('workshop').close()
function activate(data){
 importRows(data)
 restoreSpent()
 for(let b of Object.values(bags))for(let i=0;i<b.length;i++)if(b[i]&&(!definitions[b[i]]||!accepts(b[i],i)))b[i]=null
 choice=-1;reset();repaint();$('findItem').value=''
 let msg='Loaded '+Object.keys(catalog).length+' designs'
 try{localStorage.setItem(catalogKey,JSON.stringify(data))}catch{msg+=' (session only)'}
 listItems(msg)
}
$('pickBook').onchange=async e=>{
 let file=e.target.files[0];if(!file)return
 e.target.value=''
 try{activate(await readBook(file))}catch(err){$('loadReport').textContent='Import failed — '+err.message}
}
$('defaults').onclick=()=>{if(confirm(('Restore starter definitions? Custom items will leave the bag.').toUpperCase()))activate(starterRows())}
