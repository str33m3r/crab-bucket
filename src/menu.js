let parkedRun=null,guestCheckpoint=null,saveOwner=null
function selectCheckpoint(owner){
 loadEscapees(owner)
 saveOwner=owner
 parkedRun=owner?null:guestCheckpoint
 try{
  if(owner){
   const key=runKey+'-'+owner
   parkedRun=localStorage.getItem(key)
   const legacy=localStorage.getItem(runKey)
   if(!parkedRun&&legacy&&JSON.parse(legacy).profileOwner===owner){
    localStorage.setItem(key,legacy)
    parkedRun=legacy
    localStorage.removeItem(runKey)
   }
  }
 }catch{runSaved=false}
 $('continueRun').disabled=!parkedRun
}
function clearCheckpoint(){
 parkedRun=null
 if(!saveOwner){guestCheckpoint=null;return}
 try{localStorage.removeItem(runKey+'-'+saveOwner)}catch{runSaved=false}
}
function showHome(){
 document.title='CRAB BUCKET · TIDAL SCREEN'
 if(!$('home').showModal)return
 $('menuAudio').textContent=$('sound').textContent;hideQuick();$('tip').hidden=true
 $('continueRun').disabled=!parkedRun
 $('collectionInfo').textContent=Object.keys(catalog).filter(canTest).length+' items · '+allMutations().filter(m=>knownMutation(m.ID)).length+' mutations unlocked'+(parkedRun?' · New discoveries unlock when the run ends':'')+(progressSaved?'':' · Session only')
 $('home').showModal();openBeach()
}
$('home').addEventListener('close',()=>{document.title='CRAB BUCKET'})
$('home').oncancel=e=>e.preventDefault()
function savePrep(){
 if(!journey)return
 const {h,caffeine,barrier,timed}=pair[0]
 journey.hp=h;journey.preFight={caffeine,barrier,timed}
 checkpoint()
}
$('homeButton').onclick=()=>{
 if(journey)return openRunMenu()
 else restoreSpent()
 showHome()
}
$('newRun').onclick=()=>{
 const offline=playerProfile.unverified()
 if(!parkedRun&&!offline)return beginFreshRun()
 const prompt=document.createElement('dialog')
 prompt.id='replaceRun'
 prompt.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();(document.activeElement===cancel?start:cancel).focus()}e.stopPropagation()}
 prompt.setAttribute('aria-labelledby','replaceTitle')
 prompt.setAttribute('aria-describedby','replaceNote')
 prompt.innerHTML='<h2 id="replaceTitle">'+crabFont('New Run?')+'</h2><p id="replaceNote">Starting over ends your saved run. Your discoveries will unlock in Corallection.</p><div><button autofocus>Cancel</button><button>Start Over</button></div>'
 if(offline&&!parkedRun){
  prompt.querySelector('p').textContent='Could not check your account. Guest runs won’t save stats or crabs. Retry from Profile or play as a guest.'
  prompt.querySelector('button:last-child').textContent='Play as guest'
 }
 document.body.append(prompt)
 const [cancel,start]=prompt.querySelectorAll('button')
 cancel.onclick=()=>prompt.close()
 start.onclick=()=>{start.disabled=true;prompt.close();beginFreshRun()}
 prompt.onclose=()=>prompt.remove()
 prompt.showModal()
}
function beginFreshRun(){
 if(parkedRun)bankDiscoveries(JSON.parse(parkedRun))
 $('home').close()
 journey=null;spentBag.length=0
 $('s0').selectedIndex=0;$('s1').selectedIndex=1;reset();openPack();startJourney(true,rimSeed);dropIn()
}
$('continueRun').onclick=()=>{
 $('home').close();restoreSpent();resumeJourney()
 if(!journey){parkedRun=null;showHome();return}
 openPack();switchTab(false)
}
$('menuAudio').onclick=()=>{$('sound').click();$('menuAudio').textContent=$('sound').textContent}

$('backHome').onclick=()=>$('titlePanel').close()
$('home').onclick=e=>{
 const name=e.target.closest('button')?.dataset.panel
 if(!name)return
 if(name==='Achievements')return playerProfile.showAchievements()
 if(name==='Leaderboards')return playerProfile.showBoard()
 if(name==='Friends')return playerProfile.openFriends()
 if(name==='Corallection')return openCorallection()
 if(name==='The Beach')return showGraves(true)
 $('panelName').textContent=name.replace(/^The /,'')
 $('collectionInfo').hidden=name!=='Corallection'
 $('menuAudio').hidden=name!=='Settings'
 $('clearedCount').hidden=name!=='The Beach'
 $('panelContent').textContent=({
 'Settings':'Game audio',
 'Corallection':'Your discoveries'
 })[name]||'Coming soon'
 if(name==='The Graveyard')return showGraves()
 $('titlePanel').showModal()
}
function editName(){
 if(!journey||confirmingExit)return
 $('nameForm').hidden=false;$('renameCrab').hidden=true
 $('crabName').value=journey.crabName;$('crabName').select()
}
$('renameCrab').onclick=editName
$('cancelName').onclick=()=>runMenuView(false)
$('nameForm').onsubmit=e=>{
 e.preventDefault()
 const name=cleanName($('crabName').value)
 if(!journey||!name)return
 journey.crabName=name;checkpoint()
 if($('route').open)$('mapName').textContent=name+' ✎'
 pausedFrame=false;runMenuView(false);$('runMenu').close()
}
let confirmingExit=false
function runMenuView(confirming){
 confirmingExit=confirming
 $('renameArea').hidden=confirming||!journey?.speciesRun;$('nameForm').hidden=true;$('renameCrab').hidden=false
 $('renameCrab').textContent='RENAME · '+(journey?.crabName||'CRAB')
 $('runHeading').textContent=confirming?'FORFEIT RUN?':'RUN PAUSED'
 $('runWarning').textContent=confirming?'THIS ERASES YOUR RUN. YOUR DISCOVERIES WILL UNLOCK IN CORALLECTION.':'ARROWS MOVE · ENTER SELECTS · F FIGHT · S SACK · M MAP · 1–3 ITEMS · ESC RESUME'
 $('runResume').textContent=confirming?'KEEP PLAYING':'RESUME'
 $('sound').hidden=confirming;$('forfeit').hidden=!journey;
 $('runSave').textContent=journey?.profileOwner?'Save & Exit':'Pause & Exit · This tab only'
 $('runSave').hidden=!journey||confirming||['live','paused'].includes(state)
 $('forfeit').textContent=confirming?'YES, FORFEIT':'FORFEIT RUN'
}
function openRunMenu(){
 if((!journey&&bagOpen)||$('home').open||$('plunge').open||$('runMenu').open||state==='done'&&!journey?.offer&&!journey?.clam&&!journey?.chest)return
 hideQuick();$('tip').hidden=true;runMenuView(false);$('runMenu').showModal();$('runResume').focus()
}
window.addEventListener('click',e=>{if(e.target.closest('[data-run-menu]'))openRunMenu()})
window.addEventListener('keydown',e=>{
 if($('bountyPreview')?.open)return
 if(e.key!=='Escape'||(!journey&&bagOpen)||$('home').open||$('plunge').open||$('workshop').open)return
 e.stopImmediatePropagation();e.preventDefault()
 if(!$('runMenu').open&&$('loot').open&&$('shopSack')?.getAttribute('aria-expanded')==='true'){if(!e.repeat)$('shopSack').click();return}
 if($('runMenu').open&&!$('nameForm').hidden){runMenuView(false);return}
 if(!e.repeat)$('runMenu').open?$('runMenu').close():openRunMenu()
},true)
$('runResume').onclick=()=>$('runMenu').close()
function closeRunLayers(){
 for(const id of ['runMenu','route','loot'])if($(id).open)$(id).close()
 $('arenaMenu').hidden=true
}
$('forfeit').onclick=()=>{
 if(!confirmingExit){runMenuView(true);$('runResume').focus();return}
 closeRunLayers();replay=null;leaveJourney()
}
$('runSave').onclick=()=>{
 if(state==='ready'&&!$('loot').open&&!journey.offer&&!journey.clam&&!journey.chest)savePrep()
 else checkpoint()
 closeRunLayers();spentBag.length=0;journey=null;openPack();showHome()
}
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
 const effects={Haste:'Increases speed.',Barrier:'Absorbs incoming damage.',Dodge:'Increases the chance to avoid attacks.',Regen:'Restores HP over time.',Thorns:'Returns damage when hit.',Resolve:'Builds resistance to control effects.',Invulnerable:'Prevents damage.',Invincible:'Prevents damage and harmful effects.','Living Fossil':'Revives you after a lethal hit.',Chill:'Reduces speed as chill builds.',Slow:'Temporarily lowers speed.',Freeze:'Stops attacks while frozen.',Stun:'Temporarily stops attacks.',Burn:'Deals fire damage over time.',Poison:'Deals poison damage over time.',Bleed:'Deals stacking damage over time.',Blind:'Makes attacks more likely to miss.',Weakness:'Reduces attack.','Armor Break':'Reduces defense.',Silence:'Disables abilities temporarily.'}
 Object.entries(effects).forEach(([name,copy],i)=>groups[6].push({name,copy,kind:i<9?'Buff':'Debuff',art:()=>{
  const c=layer(160,160),g=c.getContext('2d');g.translate(80,80);g.scale(3,3);statusArt(name,g)
  return '<img alt="" src="'+c.toDataURL()+'">'
 }}))
 for(const [id,name,copy] of [['mapBlade','Combat','Defeat an enemy to earn rewards.'],['mapHeart','Heart','Win the fight to restore up to 25 HP.'],['mapMystery','Mystery','Discover a random encounter.'],['mapBarrel','Washed Ashore','Find a random piece of equipment or a consumable.'],['mapChest','Treasure','Open a treasure chest.'],['mapLock','Locked Treasure','Spend coins to unlock the chest.'],['mapShop','Clamazon','Spend coins on equipment and consumables.'],['mapClam','Darwin’s Clam','Choose a mutation.'],['mapWanted0','Bucket Bounty','Defeat a fallen player crab to claim a piece of its equipment before choosing your victory reward.'],['mapSkull','Mini-Baron','Face a stronger opponent.'],['mapBaron','Baron','Defeat the zone Baron to advance.']]){
  groups[7].push({id,name,copy,kind:'Map node',art:()=>miniature(id),model:()=>build(0,[],id)})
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
  box.append(c);make(box,'small','','↔ 360°');draw()
 }
 function inspect(x,b){
  cancelAnimationFrame(pending);pending=0
  for(const el of grid.querySelectorAll('.codexTile'))el.classList.toggle('pick',el===b)
  card.replaceChildren()
  card.scrollTop=0
  const isCreature=current===0||!!x.enemy
  card.classList.toggle('speciesCard',isCreature)
  const locked=x.known===false&&!x.seen
  const title=make(card,'strong','',locked?'???':x.name)
  if(title.textContent.length>15)title.style.fontSize=Math.max(1,22/title.textContent.length)+'cqw'
  if(!isCreature){
  const kind=make(card,'em','',locked?'Undiscovered':[x.tier,x.kind].filter(Boolean).join(' · '))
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
// Reverse an interrupted dive, or circle the bucket after a full dive.
function diveToReef(dialog){
 const c=dialog.querySelector('.scene').getContext('2d')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const back=dialog.querySelector('.back')
 let progress=0,leaving=false,last,painted=-Infinity,frame,time=0
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 const reef=layer(1280,720),g=reef.getContext('2d')
 // Project and depth-sort the reef geometry once, then reuse it during the dive.
 function solid(rings,colors){
  const faces=[]
  for(let j=1;j<rings.length;j++)for(let i=0;i<rings[j].length;i++){
   const k=(i+1)%rings[j].length
   const points=[rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i]]
   const z=points.reduce((sum,p)=>sum+p[2],0)/4
   faces.push({z,points,color:colors[Math.floor((.5+.49*cos((i+.5)*2*PI/rings[j].length+1.1))*colors.length)]})
  }
  for(const f of faces.sort((a,b)=>a.z-b.z)){
   poly(g,f.color,...f.points.map(([x,y,z])=>[640+(x-640)*1200/(1200-z),360+(y-360)*1200/(1200-z)]))
   g.strokeStyle=f.color;g.lineWidth=.7;g.stroke()
  }
 }
 function rock(x,y,r,h,colors){
  solid([[1,0],[.85,.6],[.44,.88],[0,1]].map(([w,t])=>Array.from({length:8},(_,i)=>{
   const a=i*PI/4+.13*t
   return [x+r*(w*cos(a)-.15*t),y-h*(t+w*.08*sin(3*a)),w*r*.58*sin(a)]
  })),colors)
 }
 function branch(x,y,a,len,w,palette,n){
  const X=x+len*sin(a),Y=y-len*cos(a)
  solid([[x,y,w],[X,Y,.74*w],[X+w*.5*sin(a),Y-w*.5*cos(a),0]].map(([u,v,r])=>Array.from({length:7},(_,i)=>{
   const t=i*2*PI/7
   return [u+r*cos(t)*cos(a),v+r*cos(t)*sin(a),r*sin(t)]
  })),palette)
  if(n){
   branch(X,Y,a*.62+.49,len*.72,w*.72,palette,n-1)
   branch(X,Y,a*.65-.62,len*.79,w*.67,palette,n-1)
  }
 }
 const rose=['#dd365e','#ff6777','#ffba8b'],purple=['#784bc6','#ae75ed','#ebb1ff'],orange=['#e75e32','#ffa33e','#ffe07b']
 function bed(){
  g.fillStyle=grad(g,0,720,'#079cc1','#086495','#103664','#102950')
  g.fillRect(0,0,1280,720)
  for(let i=0;i<24;i++){
   const x=i*58-35
   rock(x,660,130,125+145*(.5+.5*cos(i*.73)),['#114975','#10416a','#16547e'])
  }
  for(let j=0;j<3;j++){
   const edge=Array.from({length:19},(_,i)=>[i*76-25,589+48*j+20*sin(i*.68+j)])
   poly(g,['#47afae','#86ccc0','#c2dfbd'][j],...edge,[1320,730],[-10,730])
   for(let i=1;i<edge.length;i++)poly(g,'#f6ffcc28',edge[i-1],edge[i],[edge[i][0]-140,edge[i][1]+77])
  }
  for(const s of [1,-1]){
   g.save()
   if(s===-1){g.translate(1280,0);g.scale(-1,1)}
   const k=s===1?0:36
   for(let i=0;i<7;i++)rock(i*46,674,113,172-i*17+39*sin(i+s),['#155578','#14648a','#0a3c68','#197695'])
   rock(46,665,86,133,['#17456c','#155578','#0a365a'])
   branch(52,563,.03,94-k*.53,17,s===1?rose:purple,3)
   branch(228,613,-.1,56,12,orange,3)
   branch(331,642,.34,38,8,s===1?purple:rose,2)
   for(let i=0;i<8;i++)rock(i*39,717,82,112-9*i+27*cos(i+k),['#14325a','#194975','#0a2649','#236289'])
   for(let i=0;i<5;i++){
    const x=22+i*31,y=612+34*sin(i*2+s)
    poly(g,'#8039a4',[x-14,y],[x+14,y],[x+11,715],[x-5,715])
    poly(g,'#c260de',[x-14,y],[x,y],[x+3,715],[x-5,715])
    ellipse(g,x,y,15,8,'#ed9dff');ellipse(g,x,y,10,5,'#552667')
   }
   branch(179,728,.22,55,10,s===1?purple:rose,3)
   g.restore()
  }
 }
 bed()
 function underwater(t,depth,waterline){
  c.save()
  const z=1+.09*depth
  // Keep the top of the reef behind the highest wave, including when surfacing.
  const offset=Math.min((1-depth)*(orbit?85:402),Math.max(0,waterline-30))
  c.translate(640,360+offset);c.scale(z,z);c.translate(-640,-360)
  c.drawImage(reef,0,0)
  for(let i=-2;i<15;i++){
   const x=i*108+20*sin(t*.36+i*4),w=15+65*(.5+.5*sin(i*31))
   const glow=grad(c,-20,560,'#bcffff40','#74fffe12','#85fff900')
   poly(c,glow,[x,-500],[x+w,-500],[x+w-80,660],[x-240,660])
  }
  for(let i=0;i<18;i++){
   const x=i*81-40,y=10+9*sin(i*1.74+t)
   poly(c,'#93fff74a',[x-88,-5],[x+72,-5],[x+12,y+11],[x-65,y])
  }
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
   const x=((t*(30+j*8)+j*490+i*45+260)%1680)-200
   const y=99+j*118+sin(i*9+j)*26+sin(t*1.7+i)*5
   c.save();c.translate(j===1?1280-x:x,y);c.scale(j===1?-1:1,1)
   const w=15+5*sin(i*2+j),tail=-w*(1.4+.21*sin(t*6+i))
   poly(c,'#073e65',[-w*.58,0],[tail,-w*.46],[tail,w*.46])
   poly(c,'#07446d',[-w,0],[0,-w*.5],[w,0],[0,w*.51])
   poly(c,'#197196',[-w,0],[0,-w*.5],[w,0])
   c.restore()
  }
  for(const s of [1,-1])for(let i=0;i<9;i++){
   const x=(s===1?0:1280)+s*(3+i*47),h=85+112*(.5+.5*cos(i*4+s))
   let prev=[x,731]
   for(let j=1;j<=7;j++){
    const a=j/7,p=[x+21*a*sin(t*1.4+i+a*4),731-h*a]
    poly(c,j%2?'#159987':'#127f7e',prev,[prev[0]+(8-j)*2,prev[1]],[p[0]+(7-j)*2,p[1]],p)
    prev=p
   }
  }
  c.restore()
  for(let i=0;i<50;i++){
   const y=750-((i*181+t*(18+i%5*7)+depth*433)%840),x=(i*337)%1280+11*sin(i+t)
   const r=2+(i%6)*1.1
   c.strokeStyle='#c8ffff65';c.lineWidth=1.3;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()
   ellipse(c,x-r*.32,y-r*.46,r*.24,r*.17,'#eaffffae')
  }
 }
 const layerWater=layer(1280,155)
 let orbit=false
 // Surface on the ocean side of the bucket and swing around its rim.
 function surface(p){
  // Ease velocity and acceleration to zero before revealing the live menu.
  const t=Math.min(1,Math.max(0,(.49-p)/.355))
  const u=t*t*t*(10+t*(6*t-15)),angle=PI*(1-u),swing=sin(angle)
  const x=640-170*swing,y=91+112*(1-u),scale=.63+.37*u
  shoreCamera(c,lastOcean,0,0,true)
  c.save()
  c.globalAlpha=1-smooth((u-.78)/.22)
  const water=layerWater.getContext('2d')
  water.drawImage(c.canvas,0,322,1280,155,0,0,1280,155)
  c.drawImage(layerWater,0,322,1280,398)
  const shore=Array.from({length:44},(_,i)=>{
   const t=i/43
   return [1280*t,334+146*u+sin(11*t+time)*6]
  })
  c.beginPath()
  for(const [X,Y] of shore)c.lineTo(X,Y)
  c.lineTo(1280,720);c.lineTo(0,720);c.closePath();c.clip()
  c.drawImage(plainShore,-160*swing,0,1440,810)
  c.restore()
  const surf=674-175*swing+442*smooth(u/.76)
  if(surf<735){
   const lip=Array.from({length:42},(_,i)=>[i*32,surf+i*32*swing*.58+8*sin(i*.76+time*3)])
   c.save();c.beginPath();for(const pt of lip)c.lineTo(...pt)
   c.lineTo(1320,720);c.lineTo(-10,720);c.closePath();c.clip()
   c.fillStyle='#eaffff';c.fillRect(0,0,1280,720)
   c.save();c.translate(0,surf+9);c.transform(1,swing*.58,0,1,0,0)
   c.drawImage(layerWater,0,0,1280,620);c.restore();c.restore()
  }
  c.save();c.translate(x,y);c.scale(scale,scale)
  const pitch=.065+.09*(1-u)
  const ring=(i,r,h)=>[r*cos(i*PI/16),h*cos(pitch)+r*sin(i*PI/16)*sin(pitch)]
  ellipse(c,28,561,324,48,'#9e591d66')
  // Match the shaded inside wall and rim of the Tidal Screen.
  for(let i=0;i<32;i++){
   const k=.76-.2*cos(i*PI/16-angle)
   const fill='rgb('+[85,113,146].map(n=>Math.round(n*k)).join(',')+')'
   poly(c,fill,ring(i,340,0),ring(i+1,340,0),ring(i+1,252,522),ring(i,252,522))
   c.strokeStyle=fill;c.lineWidth=1.1;c.stroke()
  }
  for(const [r,h,R,H,col] of [[342,13,252,555,[157,179,201]],[254,543,253,559,[85,112,141]],[253,543,256,549,[210,231,243]],[349,7,348,32,[75,97,125]],[353,0,352,23,[180,202,219]],[338,0,354,0,[224,246,255]]]){
   for(let i=0;i<(h?16:32);i++){
    const a=(i+.5)*PI/16,k=.93-.19*cos(a-angle)+.07*sin(a*2+angle*2-PI/16)
    const fill='rgb('+col.map(n=>Math.round(n*k)).join(',')+')'
    poly(c,fill,ring(i,r,h),ring(i+1,r,h),ring(i+1,R,H),ring(i,R,H))
    c.strokeStyle=fill;c.lineWidth=1.1;c.stroke()
   }
  }
  if(u>.72){
   c.globalAlpha=smooth((u-.72)/.27)
   c.drawImage($('walkers'),-640,-91,1280,720)
  }
  c.restore()
 }
 function draw(p){
  const depth=smooth((p-.39)/.48)
  if(orbit&&p<=.145){
   // Reveal the live beach once, then fade only its controls on the same clock.
   dialog.querySelector('.scene').hidden=true
   $('home').style.setProperty('--menuArrival',smooth(1-p/.145))
   return
  }
  else if(orbit&&p<.59)surface(p)
  else if(p<.59){
   const u=smooth((p-.05)/.59),z=1+5*u*u
   c.save()
   c.translate(640,360);c.scale(z,z)
   c.translate(-640+635*(1-1/z),-360-51*u)
   c.drawImage($('tideScene'),0,0)
   c.drawImage($('walkers'),0,0,1280,720)
   c.restore()
  }
  if(p>.36){
   const y=orbit?790-870*smooth((p-.36)/.23)**1.65:790-870*smooth((p-.36)/.23)
   const wave=Array.from({length:35},(_,i)=>[i*40-40,y+16*sin(i*.62+time*5)+7*cos(i*1.7+time*7)+(orbit?145*Math.exp(-(((i-17)/6)**2))*smooth((y+80)/90):0)])
   c.save()
   if(p<.59){
    poly(c,'#b7fffa',...wave,[1320,740],[-40,740])
    c.beginPath();for(const [x,h] of wave)c.lineTo(x,h+10+5*sin(x))
    c.lineTo(1320,740);c.lineTo(-40,740);c.clip()
   }
   underwater(time,depth,y)
   c.restore()
  }
  dialog.style.setProperty('--arrival',smooth((p-.79)/.21))
  dialog.classList.toggle('diving',p<1)
  dialog.classList.toggle('submerged',p===1)
  dialog.querySelector('.scene').style.opacity=orbit?1:smooth(p/.07)
 }
 function reefFrame(now){
  if(!dialog.open)return
  const delta=last==null?0:Math.max(0,Math.min(75,now-last));last=now
  time+=delta/1000
  const moving=leaving||progress<1
  progress=reduced.matches?(leaving?0:1):Math.max(0,Math.min(1,progress+delta*(leaving?(orbit?-1/3050:-1/1750):1/2050)))
  if(leaving&&!progress){
   $('home').style.removeProperty('--menuArrival')
   dialog.close()
   return
  }
  if(moving||now-painted>=50){draw(progress);painted=now}
  if(!reduced.matches)frame=requestAnimationFrame(reefFrame)
 }
 function leave(){
  if(leaving)return
  orbit=progress>=.59
  leaving=true;last=null;cancelAnimationFrame(frame);reefFrame(performance.now())
 }
 dialog.oncancel=e=>{e.preventDefault();leave()}
 back.onclick=leave
 dialog.addEventListener('close',()=>{cancelAnimationFrame(frame);$('home').style.removeProperty('--menuArrival')},{once:true})
 reefFrame(performance.now())
}
