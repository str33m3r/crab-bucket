function openCorallection(){
 const d=document.createElement('dialog')
 d.id='memorial';d.className='book';d.setAttribute('aria-label','Corallection')
 d.innerHTML='<canvas class="scene" width="1280" height="720"></canvas><button class="back">Back</button><div class="logo">'+crabFont('Corallection')+'</div><div class="progress"></div><div class="panel categories"></div><div class="panel shelf"></div><div class="panel card"></div>'
 document.body.append(d)
 const find=s=>d.querySelector(s),card=find('.card'),grid=find('.shelf')
 const make=(parent,tag,cls,text='')=>{
  const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el
 }
 const action=(parent,cls,label,fn)=>{
  const b=make(parent,'button',cls,label);b.onclick=fn;return b
 }
 const cats=['Species','Equipment','Mutations','Consumables','Enemies','Barons','Effects','Encounters']
 const icons=[miniature(null,build(0,[],null,42),true),icon('fork'),miniature('starter_adaptive_evolution'),icon('lobster_roll'),miniature(null,build(0,[],null,{index:0,key:82,snail:1}),true),miniature('mapBaron'),icon('ice'),miniature('mapMystery')]
 const groups=cats.map(()=>[])
 const creature=(i,e)=>()=>build(0,[],null,{index:i,key:i===15?7:82,stage:0,elite:e?.elite,snail:e?.snail||0})
 bodies.forEach(([name],i)=>groups[0].push({name,model:creature(i),species:i,kind:master.Combat[i].Passive,copy:passiveDescription(i)}))
 for(const id of Object.keys(catalog)){
  const r=definitions[id],gear=!!r.Slot
  const prop=namedMeshes.has(id)||specialGear.has(id)
  groups[gear?1:3].push({id,name:r.Name,kind:r.Slot||'Consumable',tier:r.Rarity,art:()=>icon(id),model:prop?()=>build(0,[],id):null,copy:()=>details(id).split(' | ').join('\n'),quote:itemQuips[id]||r.Flavor,known:canTest(id),seen:usedInRun.has('seen:'+id),mastery:gear?'Escape with this equipped.':null})
 }
 for(const m of allMutations()){
  const id=m.ID
  groups[2].push({id,name:m.Name,kind:'Mutation',tier:m.Rarity,art:()=>miniature(id),model:id==='starter_eight_armed'?creature(15):()=>build(0,[],id),copy:()=>mutationDetails(m),known:knownMutation(id),mastery:'Escape with this mutation.'})
 }
 fieldEnemies.forEach((e,i)=>groups[i<8?4:5].push({name:encounterName(e),enemy:e,model:creature(e.visual,e)}))
 const effects={'High Tide':'Barons unleash a special power at 25% HP in Zone 3, 50% in Zone 4 and 75% in Zone 5.',Haste:'Increases speed.',Barrier:'Absorbs incoming damage.',Dodge:'Increases the chance to avoid attacks.',Regen:'Restores HP over time.',Thorns:'Returns damage when hit.',Resolve:'Builds resistance to control effects.',Invulnerable:'Prevents damage.',Invincible:'Prevents damage and harmful effects.','Living Fossil':'Revives you after a lethal hit.',Chill:'Reduces speed as chill builds.',Slow:'Temporarily lowers speed.',Freeze:'Stops attacks while frozen.',Stun:'Temporarily stops attacks.',Burn:'Deals fire damage over time.',Poison:'Deals poison damage over time.',Bleed:'Deals stacking damage over time.',Blind:'Makes attacks more likely to miss.',Weakness:'Reduces attack.','Armor Break':'Reduces defense.',Silence:'Disables abilities temporarily.'}
 Object.entries(effects).forEach(([name,copy],i)=>groups[6].push({name,copy,kind:i<9?'Buff':'Debuff',art:()=>{
  const c=layer(160,160),g=c.getContext('2d');g.translate(80,80);g.scale(3,3);statusArt(name,g)
  return '<img alt="" src="'+c.toDataURL()+'">'
 }}))
 for(const [id,name,copy] of [['mapBlade','Combat','Defeat an enemy to earn rewards.'],['mapHeart','Heart','Win the fight to restore up to 25 HP.'],['mapMystery','Mystery','Discover a random encounter.'],['mapBarrel','Washed Ashore','Find a random piece of equipment or a consumable.'],['mapChest','Treasure','Open a treasure chest.'],['mapLock','Locked Treasure','Spend Sand Dollars to unlock the chest.'],['mapShop','Clamazon','Spend Sand Dollars on equipment and consumables.'],['mapClam','Darwin’s Clam','Choose a mutation.'],['mapWanted0','Bucket Bounty','Defeat a fallen player crab to claim a piece of its equipment before choosing your victory reward.'],['mapSkull','Mini-Baron','Face a stronger opponent.'],['mapBaron','Baron','Defeat the zone Baron to advance.']]){
  groups[7].push({id,name,copy,kind:'Map node',art:()=>miniature(id),model:()=>build(0,[],id)})
 }
 for(const [room,id] of Object.entries(mysteryModels)){
  groups[7].push({id,name:roomNames[room],copy:roomDescription({room}),kind:'Mystery',art:()=>miniature(id),model:()=>build(0,[],id)})
 }
 const collected=a=>a.filter(x=>x.known).length
 const track=groups.flat().filter(x=>x.known!==undefined)
 const pct=Math.round(100*collected(track)/Math.max(1,track.length))
 find('.progress').innerHTML='Collection <b>'+pct+'%</b><i style="--percent:'+pct+'%"></i>'
 find('.progress').title='EQUIPMENT, MUTATIONS AND CONSUMABLES USED IN COMPLETED RUNS ON THIS DEVICE'
 let current=1,index=0,filter='',pending=0
 const tabs=cats.map((label,i)=>{
  const b=action(find('.categories'),'cat','',()=>{current=i;index=0;filter='';show()})
  b.innerHTML=icons[i];make(b,'span','',label)
  
  const a=groups[i]
  make(b,'small','',([1,2,3].includes(i)?collected(a)+'/':'')+a.length)
  return b
 })
 function preview(box,x){
  const nodes=x.model(),c=layer(432,432),g=c.getContext('2d'),img=g.createImageData(432,432),depth=new Float32Array(432*432)
  const scale=nodes[0].modelScale||1,prop=x.id&&x.id!=='starter_eight_armed'
  let yaw=-.31,drag
  function draw(){
   pending=0
   render(nodes,432,432,img.data,depth,yaw,.19,prop ? .74 : 1.09/scale,0,3,prop?1.98:1.84*scale)
   g.putImageData(img,0,0)
  }
  function turn(delta){yaw+=delta;if(!pending)pending=requestAnimationFrame(draw)}
  c.tabIndex=0;c.setAttribute('aria-label',x.name+'. Drag or use left and right arrows to rotate.')
  c.onpointerdown=e=>{drag={x:e.clientX,id:e.pointerId};c.setPointerCapture(e.pointerId)}
  c.onpointermove=e=>{if(drag?.id===e.pointerId){turn((e.clientX-drag.x)*2*Math.PI/c.clientWidth);drag.x=e.clientX}}
  c.onlostpointercapture=c.onpointercancel=c.onpointerup=()=>drag=null
  c.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowLeft'?-.24:.24)}}
  previewReturn(c,()=>yaw,v=>{yaw=v;draw()},()=>-.31)
  box.append(c);make(box,'small','','↔ 360°');draw()
 }
 function openDrop(id){
  current=1;filter=''
  const position=groups[1].findIndex(item=>item.id===id)
  index=Math.floor(position/16)
  show()
  const tile=grid.querySelectorAll('.codexTile')[position%16]
  tile.click();tile.focus({preventScroll:true})
 }
 function inspect(x,b){
  cancelAnimationFrame(pending);pending=0
  for(const el of grid.querySelectorAll('.codexTile'))el.classList.toggle('pick',el===b)
  card.replaceChildren()
  card.scrollTop=0
  const isCreature=current===0||!!x.enemy
  card.classList.toggle('speciesCard',isCreature)
  const drops=current===5?baronDrops(x.enemy):[]
  card.classList.toggle('baronCard',drops.length>0)
  const source=current===1?definitions[x.id].baron:null
  const locked=x.known===false&&!x.seen
  const title=make(card,'strong','',locked&&source==null?'???':x.name)
  if(title.textContent.length>15)title.style.fontSize=Math.max(1,22/title.textContent.length)+'cqw'
  if(!isCreature){
  const kind=make(card,'em','',locked?'Undiscovered':[x.tier,x.kind].filter(Boolean).join(' · '))
  if(source!=null){
   const owner=source===0?'Haymaker':encounterName({snail:source})
   kind.textContent=(locked?'Locked':x.tier)+' · From '+owner
   kind.title=owner.toUpperCase()+' · '+x.kind.toUpperCase()
  }
  kind.style.color=rarityColors[x.tier]||'#9fd1fa'
  }
  const box=make(card,'div','hero')
  if(locked||!x.model){box.innerHTML=b.firstElementChild.outerHTML;if(locked)box.classList.add('missing')}
  else preview(box,x)
  if(isCreature){
   const values=x.enemy?wildStats(x.enemy):speciesStats(x.species,0)
   const table=make(card,'div','speciesValues')
   const icons={HP:'HP',ATK:'Attack',DEF:'Defense',Time:'Speed',Crit:'Crit',Dodge:'Dodge'}
   for(const i of [0,2,1,3,4,5]){
    const [label,value]=values[i]
    const cell=make(table,'div','')
    cell.innerHTML=statIcon(icons[label])
    make(cell,'span','',label==='Time'?'SPD':label)
    const number=make(cell,'b','',value)
    if(String(value).length>7)number.style.fontSize='.98cqw'
    if(label==='Time')cell.title='SECONDS BETWEEN ATTACKS'
   }
   const trait=make(card,'div','speciesTrait')
   const ids=x.enemy?x.enemy.traits:[starterId(x.species)]
   const copy=make(card,'div','copy')
   if(ids.length===1){
    const [name,desc]=x.enemy?fieldTrait(ids[0]):[x.kind,x.copy]
    trait.innerHTML=x.enemy?fieldTraitIcon(ids[0]):mutationLogo(ids[0])
    make(trait,'b','',name)
    copy.textContent=desc
   }else{
    trait.classList.add('traitChoices')
    const choices=make(trait,'div','')
    const label=make(trait,'b','')
    const buttons=ids.map(id=>{
     const [name,desc]=fieldTrait(id)
     const btn=action(choices,'','',()=>{
      label.textContent=name;copy.textContent=desc;copy.scrollTop=0
      for(const el of buttons)el.setAttribute('aria-pressed',String(el===btn))
     })
     btn.innerHTML=fieldTraitIcon(id);btn.title=name.toUpperCase();btn.setAttribute('aria-label',name)
     return btn
    })
    buttons[0].click()
   }
   if(drops.length){
    const list=make(card,'div','signatureList')
    const total=drops.filter(r=>canTest(r.ID)).length
    make(list,'small','','Signature drops · '+total+'/'+drops.length)
    for(const r of drops){
     const btn=action(list,'','',()=>openDrop(r.ID))
     const label=drops.length>1?r.Name.split('’s ').at(-1):r.Name
     btn.innerHTML=icon(r.ID)+'<span>'+label+'</span>'+ownedMark(canTest(r.ID),'Collected')
     btn.setAttribute('aria-label',r.Name+(canTest(r.ID)?' collected':' uncollected'))
    }
   }
   return
  }
  if(x.known===false){
   make(card,'div','copy',current===2?'Gain this mutation during a run.':current===3?'Use this consumable during a run.':'Wear this equipment in battle.')
   make(card,'div','quote','Discoveries unlock when the run ends.')
   return
  }
  make(card,'div','copy',typeof x.copy==='function'?x.copy():x.copy)
  if(x.quote)make(card,'div','quote','“'+x.quote+'”')
  if(x.mastery){
   const q=make(card,'div','quest')
   const done=usedInRun.has('mastery:'+x.id)
   make(q,'b','',done?'★ Mastered':'☆ Mastery')
   make(q,'div','copy',x.mastery)
  }
 }
 const header=make(grid,'div','row')
 const category=make(header,'span','')
 const toggle=action(header,'slotFilter','All slots',()=>{
  openSlots(options.hidden)
  if(!options.hidden)options.querySelector('[aria-pressed=true]').focus()
 })
 const options=make(header,'div','slotOptions')
 const count=make(header,'small','')
 toggle.setAttribute('aria-label','Equipment slot')
 function openSlots(open){
  options.hidden=!open;toggle.setAttribute('aria-expanded',String(open))
 }
 for(const v of ['',...new Set(groups[1].map(x=>x.kind))]){
  const b=action(options,'',v||'All slots',()=>{filter=v;index=0;show();toggle.focus()})
  b.dataset.slot=v
 }
 header.onkeydown=e=>{
  if(options.hidden)return
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();openSlots(false);toggle.focus()}
  if(['ArrowUp','ArrowDown'].includes(e.key)){
   e.preventDefault()
   const step=e.key==='ArrowUp'?-1:1
   const a=Array.from(options.children);a[(a.indexOf(document.activeElement)+step+a.length)%a.length].focus()
  }
 }
 d.addEventListener('pointerdown',e=>{if(!header.contains(e.target))openSlots(false)})
 header.onfocusout=e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget))openSlots(false)}
 function show(){
  tabs.forEach((b,i)=>b.classList.toggle('chosen',current===i))
  while(grid.lastChild!==header)grid.lastChild.remove()
  category.textContent=cats[current]
  toggle.hidden=current!==1
  toggle.textContent=filter||'All slots'
  toggle.setAttribute('aria-label','Equipment slot, '+toggle.textContent)
  openSlots(false)
  for(const b of options.children)b.setAttribute('aria-pressed',String(b.dataset.slot===filter))
  const all=groups[current],entries=all.filter(x=>!filter||x.kind===filter)
  count.textContent=entries.length+' entries'
  const pages=Math.ceil(entries.length/16)
  const list=entries.slice(index*16,index*16+16)
  let first
  for(const x of list){
   const locked=x.known===false&&!x.seen
   const b=action(grid,'codexTile'+(locked?' missing':''),'',()=>inspect(x,b))
   b.title=locked?'UNDISCOVERED':x.name.toUpperCase();b.setAttribute('aria-label',b.title)
   b.style.setProperty('--r',rarityColors[x.tier]||'#628abc')
   b.innerHTML=x.art?x.art():miniature(null,x.model(),true)
   if(x.mastery&&usedInRun.has('mastery:'+x.id))b.classList.add('mastered')
   if(locked)make(b,'b','','?')
   else if(x.known)make(b,'b','',usedInRun.has('mastery:'+x.id)?'★':'✓')
   if(!first&&!locked)first=b
  }
  const footer=make(grid,'div','pages')
  if(pages>1){
   action(footer,'','Previous',()=>{index--;show()}).disabled=!index
   footer.append('　'+(index+1)+' / '+pages+'　')
   action(footer,'','Next',()=>{index++;show()}).disabled=index+1===pages
  }
  ;(first||grid.querySelector('.codexTile'))?.click()
 }
 d.onclose=()=>{cancelAnimationFrame(pending);d.remove()}
 d.showModal();show();diveToReef(d)
}
