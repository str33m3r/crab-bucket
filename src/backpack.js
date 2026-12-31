function showRivalSummary(){
 const hint=$('hint'),node=journey.path.at(-1),name=encounterName(node)
 hint.textContent='VS '
 const tag=document.createElement('span')
 tag.style.color=rivalTint(node.visual,node.snail,node.elite);tag.textContent=name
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
 if(ms-lastPaint<8)return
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
 let id=b[i],title=id?catalog[id][0]+' · '+itemStatLabel(id):equipped(i)?slotLabel(i):i>=19?'Combat '+(i-18):'Empty'
 let legal=target&&swap(b.slice(),choice,i)
 const limb=tentacles.indexOf(i)
 const busy=limb>=0&&st.support[limb]
 if(busy)title='Supporting two-handed weapon'
 let css='cell'+(busy?' occupied2h':'')+(id?' loaded':'')+(id&&equipped(i)?' worn':'')+(choice===i?' active':legal?' match':'')
 let symbol=id
 let btn='<button class="'+css+'" aria-label="'+title+'" '+(busy?'disabled ':'')+'data-idx="'+i+'">'+(i>=19&&i<22?'<i>'+(i-18)+'</i>':'')+(busy?'<strong>2H</strong>':symbol?icon(symbol):'')+'</button>'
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
 $('hint').textContent=name+' · ';$('hint').insertAdjacentHTML('beforeend',rarityTag(rarity));$('hint').append(' · '+info)
 action.textContent=choice<7||choice>=19?'Store':supplies.includes(target)?'Pack':'Equip'
 }else $('hint').textContent=msg||rivalSummary()||'Right-click for quick actions · Hover for stats · Drag to equip'
 if(journey&&!msg&&choice<0&&journey.routePicked&&rivalSummary()&&document.createTextNode)showRivalSummary()
 if(choice<0&&state==='ready'&&document.createElement&&pair[0].timed){
  const buffs=statusList(pair[0]).filter(([key])=>['Barrier','Haste','Thorns','Regen'].includes(key))
  for(const [key,value] of buffs){
   const tile=layer(132,120),pen=tile.getContext('2d')
   pen.scale(2,2);pen.translate(0,-224);drawStatus(28,key,value,pen)
   tile.title=(key+' '+value).toUpperCase();tile.className='prepStatus';$('hint').append(tile)
  }
 }
 const rows=[['HP',pair[0].h+' / '+st.maxHP],['DPS',damageRate(st).toFixed(1)],['Defense',st.def],['L · ATK / SPD',st.support[0]?'2H':statDisplay(st.atk[0])+' / '+statDisplay(st.d[0]/10)+'s'],['R · ATK / SPD',st.support[1]?'2H':statDisplay(st.atk[1])+' / '+statDisplay(st.d[1]/10)+'s'],['Crit',Math.round(st.crit*100)+'%'],['Dodge',Math.round(st.dodge*100)+'%'],['Block',blockPercent(st)+'%']]
 $('numbers').switchFit=null
 $('numbers').classList.remove('forecast');$('numbers').innerHTML=rows.map(([label,value])=>'<div><small>'+label+'</small><b>'+value+'</b></div>').join('')
 $('numbers').title='DPS averages both claws and critical hits before defense, evasion, temporary buffs and triggered effects. Block is the chance at least one block activates when hit while you are not stunned.'.toUpperCase()
 showComparison()
 if(choice>=0)previewSack(choice)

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
// Some mobile browsers synthesize a mouse click after touchend.
let tappedSlot=null
$('cols').addEventListener('pointerdown',e=>{
 tappedSlot=e.pointerType==='touch'?e.target.closest('[data-idx]'):null
})
$('cols').onclick=e=>{
 const el=e.target.closest('[data-idx]')
 if(!el)return
 const index=Number(el.dataset.idx)
 if(choice<0&&supplies.includes(currentBag()[index])){
  const r=el.getBoundingClientRect()
  openQuick(index,e.clientX||r.left,e.clientY||r.top)
 }else if(!e.detail||el===tappedSlot||e.pointerType!=='mouse'||e.sourceCapabilities?.firesTouchEvents)pick(index)
 tappedSlot=null
}
$('equipNow').onclick=()=>{
 let b=currentBag(),id=b[choice];if(!id)return
 let dest=movesFor(b,choice)
 if(!dest.length)return
 pick(dest.find(j=>!b[j])??dest[0])
}

const sackRotation=previewReturn(preview,()=>turn,v=>turn=v)
$('ccw').onclick=()=>{turn-=PI/5;sackRotation.delay()}
$('cw').onclick=()=>{turn+=PI/5;sackRotation.delay()}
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
 const m=allMutations().find(m=>m.ID===id)
 if(m)$('mutHelp').textContent=displayName(m.Name)+' · '+mutationDetails(m)
}
function renderTraits(k){
 const list=$('traits'),offset=list.scrollTop,help=$('mutHelp')
 help.hidden=!!journey
 if(journey){
  list.innerHTML=[...new Set(journey.mutations)].map(id=>mutationRow(id)).join('')
 }else list.innerHTML=''
 list.scrollTop=offset
}
$('traits').onpointerover=$('traits').onfocusin=e=>describeMutation(e.target.closest('[data-mut]')?.dataset.mut)
$('traits').onclick=e=>{
 const id=e.target.closest('[data-mut]')?.dataset.mut
 if(!id||state!=='ready')return

 describeMutation(id)
}
function openPack(){
 paintSatchel()
 if(state==='live'||state==='paused')return
 if(state==='done')reset()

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


function mutationRow(id,preview=false){
 const row=(icon,name,info,spent=false)=>{
  const tag=preview?'article':'section'
  const attrs=(preview?' tabindex="0"':'')+(spent?' aria-label="Living Fossil spent"':'')
  return '<'+tag+attrs+' class="mutationRow'+(spent?' spentFossil':'')+'">'+icon+'<div><strong>'+name+'</strong><div>'+info+'</div></div></'+tag+'>'
 }
   if(id.startsWith('starter_')&&startingIds.includes(id.slice(8))){
    const i=startingIds.indexOf(id.slice(8)),used=i===9&&journey.revived
    return row(mutationLogo(id),master.Combat[i].Passive+' '+rarityTag(starterTier(i)),passiveDescription(i),used)
   }
   const m=allMutations().find(m=>m.ID===id)
   return m?row(mutationLogo(id),displayName(m.Name)+' '+rarityTag(m.Rarity),mutationDetails(m)):''

}
