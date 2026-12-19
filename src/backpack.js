function showRivalSummary(){
 const hint=$('hint'),node=journey.path.at(-1),name=encounterName(node)
 hint.textContent='VS '
 const tag=document.createElement('span')
 tag.style.color=rivalTint(node.visual);tag.textContent=name
 hint.append(tag,document.createTextNode(rivalSummary().slice(3+name.length)))
}
function rivalSummary(){
 const node=journey?.path?.at(-1)
 if(!node||!journey.routePicked||node.room)return ''
 const st=foeStats(node.k,node.floor,node)
 return 'VS '+encounterName(node)+' · '+st.maxHP+' HP · '+damageRate(st).toFixed(1)+' DPS · '+st.def+' DEF'
}
const preview=$('turntable'),pc=preview.getContext('2d'),pb=pc.createImageData(720,340),pd=new Float32Array(720*340)
let sample,lastPaint=-100,dragX=null
function previewFrame(ms){
 if(ms-lastPaint<33)return
 lastPaint=ms;actor=sample;fall=0;spooky=false
 render(sample.model,720,340,pb.data,pd,turn,.13,.96,ms*.001,0,1.7)
 groundPreview(pc,pb,sample.model,turn,.926,1,true)
}
function currentBag(){return bagFor($('s0').selectedIndex)}
function repaint(msg){
 let k=$('s0').selectedIndex,b=currentBag(),st=stats(k,b)
 pair[0].h=Math.max(1,Math.min(st.maxHP,pair[0].h+st.maxHP-pair[0].maxHP));pair[0].maxHP=st.maxHP
 renderTraits(k)
 displayRun()
 sample={k,model:build(k,b,null,runLook(journey))};saveGear()
 let target=choice<0?null:b[choice]
 function tile(i){
 let id=b[i],title=id?catalog[id][0]+' · '+catalog[id][3]:equipped(i)?slotLabel(i):i>=19?'Combat '+(i-18):'Empty'
 let legal=target&&swap(b.slice(),choice,i)
 const limb=tentacles.indexOf(i)
 const busy=limb>=0&&st.support[limb]
 if(busy)title='Supporting two-handed weapon'
 let css='cell'+(id?' loaded':'')+(id&&equipped(i)?' worn':'')+(choice===i?' active':legal?' match':'')
 let symbol=id
 let btn='<button class="'+css+'" aria-label="'+title+'" data-idx="'+i+'">'+(i>=19&&i<22?'<i>'+(i-18)+'</i>':'')+(busy?'<strong>2H</strong>':symbol?icon(symbol):'')+'</button>'
 const size=limb<0?0:gripSize(runLook(journey),limb)
 return equipped(i)?'<label><span class="slotName">'+slotLabel(i)+(size?'<small>'+(size===2?'XXL':'XL')+'</small>':'')+'</span>'+btn+'</label>':btn
 }
 for(let [id,start,num] of [['armor',0,3],['hands',3,4],['storage',7,12],['supply',19,3]])$(id).innerHTML=Array.from({length:num},(_,j)=>tile(j+start)).join('')
 if(isOcto()){
  $('hands').innerHTML=tentacles.slice(0,4).map(tile).join('')
  $('armor').innerHTML=tentacles.slice(4).map(tile).join('')
 }
 $('armor').style.gridTemplateColumns=isOcto()?'repeat(4,1fr)':''
 let action=$('equipNow');action.hidden=!target
 if(target){
 let [name,idx,rarity,info]=catalog[target]
 $('hint').textContent=name+' · '+rarity+' · '+info
 action.textContent=choice<7||choice>=19?'Store':supplies.includes(target)?'Pack':'Equip'
 }else $('hint').textContent=msg||rivalSummary()||'Right-click for quick actions · Hover for stats · Drag to equip'
 if(journey&&!msg&&choice<0&&journey.routePicked&&rivalSummary()&&document.createTextNode)showRivalSummary()
 const rows=[['HP',pair[0].h+' / '+st.maxHP],['DPS',damageRate(st).toFixed(1)],['Defense',st.def],['L · Atk / Time',st.support[0]?'2H':st.atk[0]+' / '+Number((st.d[0]/10).toFixed(2))+'s'],['R · Atk / Time',st.support[1]?'2H':st.atk[1]+' / '+Number((st.d[1]/10).toFixed(2))+'s'],['Crit',Math.round(st.crit*100)+'%'],['Dodge',Math.round(st.dodge*100)+'%'],['Block',st.blocks.map(v=>v.chance+'% × '+v.amount).join(' + ')||'—']]
 $('numbers').innerHTML=rows.map(([label,value])=>'<div><small>'+label+'</small><b>'+value+'</b></div>').join('')
 $('numbers').title='DPS averages both claws and critical hits before defense, evasion, temporary buffs and triggered effects. Block shows chance × damage prevented.'.toUpperCase()
 showComparison()

}
function pick(i){
 let b=currentBag()
 if(choice===i)choice=-1
 else if(choice>=0&&swap(b,choice,i)){choice=-1;repaint('Loadout updated');return}
 else if(b[i])choice=i
 else if(choice>=0){$('hint').textContent='Choose a highlighted slot for '+catalog[b[choice]][0];return}
 else {repaint('Choose an item first');return}
 repaint()
}
$('cols').onclick=e=>{
 const el=e.target.closest('[data-idx]')
 if(!el)return
 const index=Number(el.dataset.idx)
 if(choice<0&&supplies.includes(currentBag()[index])){
  const r=el.getBoundingClientRect()
  openQuick(index,e.clientX||r.left,e.clientY||r.top)
 }else if(!e.detail||e.pointerType==='touch')pick(index)
 // Equipment stays drag or right-click only.
}
$('equipNow').onclick=()=>{
 let b=currentBag(),id=b[choice];if(!id)return
 let dest=movesFor(b,choice)
 if(!dest.length)return
 pick(dest.find(j=>!b[j])??dest[0])
}

$('ccw').onclick=()=>turn-=PI/5;$('cw').onclick=()=>turn+=PI/5
preview.onpointerdown=e=>{dragX=e.clientX;preview.setPointerCapture(e.pointerId)}
preview.onpointermove=e=>{if(dragX!==null){turn+=(e.clientX-dragX)*.018;dragX=e.clientX}}
preview.onlostpointercapture=()=>dragX=null
function switchTab(mutations){
 $('gearPane').hidden=mutations;$('mutPane').hidden=!mutations
 $('gearTab').setAttribute('aria-pressed',String(!mutations))
 $('mutTab').setAttribute('aria-pressed',String(mutations))
 choice=-1;hideQuick();$('tip').hidden=true;repaint()
}
$('gearTab').onclick=()=>switchTab(false)
$('mutTab').onclick=()=>switchTab(true)
function mutationDetails(m){
 const amounts=master.MutationEffects.filter(p=>p['Mutation ID']===m.ID).map(p=>{
  if(p.Trigger==='Overheal')return p.Power+'% of excess healing'
  if(p.Effect==='Resolve')return '+'+p.Power+' Resolve per application'
  if(p.Trigger==='Always')return ''
  return p.Chance+'% on '+p.Trigger+' · '+effectLabel(p)
 }).filter(Boolean)
 return [m.Description,...amounts].join(' ')
}
function describeMutation(id){
 if(journey)return
 const m=master.Mutations.find(m=>m.ID===id)
 if(m)$('mutHelp').textContent=displayName(m.Name)+' · '+mutationDetails(m)
}
let starterPortrait
function startingPortrait(){
 const look=runLook(journey),key=[look.index,look.key,look.stage].join('/')
 if(starterPortrait?.key!==key)starterPortrait={key,svg:miniature(null,build(0,[],null,look))}
 return starterPortrait.svg
}
function renderTraits(k){
 const list=$('traits'),offset=list.scrollTop,help=$('mutHelp')
 help.hidden=!!journey
 if(journey){
  const row=(icon,name,info)=>'<section class="mutationRow">'+icon+'<div><strong>'+name+'</strong><div>'+info+'</div></div></section>'
  list.innerHTML=[...new Set(journey.mutations)].map(id=>{
   if(journey.speciesRun&&id===starterId(journey.visual)){
    const i=journey.visual,used=i===9&&journey.revived
    return row(startingPortrait(),master.Combat[i].Passive+(used?' · USED':''),passiveDescription(i))
   }
   const m=master.Mutations.find(m=>m.ID===id)
   return m?row(mutationLogo(id),displayName(m.Name),mutationDetails(m)):''
  }).join('')
 }else{
  help.textContent=inRoom?'Tap an unlocked mutation to add or remove it for testing.':'Hover to inspect. Add a mutation to practice.'
  list.innerHTML=master.Mutations.filter(m=>m.Status==='Approved'&&(!inRoom||knownMutation(m.ID))).map(m=>{
   const on=chosenMutations[k].has(m.ID)
   return '<button class="traitToggle" data-mut="'+m.ID+'" data-active="'+on+'">'+mutationLogo(m.ID)+'<span>'+displayName(m.Name)+'</span><small>'+m.Rarity+'</small><b>'+(on?'✓':'+')+'</b></button>'
  }).join('')||'Choose a mutation in a normal run to unlock it here.'
 }
 list.scrollTop=offset
}
$('traits').onpointerover=$('traits').onfocusin=e=>describeMutation(e.target.closest('[data-mut]')?.dataset.mut)
$('traits').onclick=e=>{
 const id=e.target.closest('[data-mut]')?.dataset.mut
 if(!id||state!=='ready')return
 if(!journey){
  const active=chosenMutations[$('s0').selectedIndex]
  if(inRoom&&!knownMutation(id))return
  if(inRoom&&active.has(id)){
   active.delete(id)
   if(!gripPlan(currentBag(),runLook(journey))){active.add(id);$('mutHelp').textContent='Store a weapon before shrinking your claws.';return}
  }else active.add(id)
  choice=-1;hideQuick();repaint();syncPlayer()
  $('traits').querySelector('[data-mut="'+id+'"]').focus({preventScroll:true})
 }
 describeMutation(id)
}
function openPack(){
 paintSatchel()
 if(state==='live'||state==='paused')return
 if(state==='done')reset()
 if(inRoom)$('pickRival').selectedIndex=$('s1').selectedIndex
 choice=-1;bagOpen=true;document.querySelector('main').hidden=true;$('pack').hidden=false;repaint();window.scrollTo(0,0)
}
function closePack(){
 if(journey&&!journey.routePicked){showRoute();return}
 stopCarry();hideQuick();$('tip').hidden=true;
 bagOpen=false;$('pack').hidden=true;document.querySelector('main').hidden=false;syncPlayer();window.scrollTo(0,0)
}
$('openPack').onclick=openPack;$('enter').onclick=$('leave').onclick=closePack
for(let j=0;j<3;j++)$('blank'+j).onclick=openPack

function syncPlayer(){
 const a=pair[0],b=currentBag(),st=stats(a.k,b)
 const look=runLook(journey)
 if(look?.giant!==a.look?.giant){
  a.look=look;a.corpse=deadModel(a.k,look);a.soul=spirit(a.k,look)
 }
 Object.assign(a,st,{gear:wornItems(b),model:build(a.k,b,null,a.look),period:st.d.slice(),next:attackStarts(st.d,st.shared)})
 if(a.caffeine)scaleTimers(a,1/speedFactor(a))
 ui()
}

