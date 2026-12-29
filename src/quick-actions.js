// Quick actions use the same swap checks as taps and drag-and-drop.
let menuIndex=-1
function hideQuick(){
 menuIndex=-1
 $('quick').hidden=true
}
function quickMove(index,slot){
 const b=currentBag(),id=b[index]
 if(!id)return
 const dest=movesFor(b,index),to=slot??dest.find(j=>!b[j])??dest[0]
 choice=-1;hideQuick()
 if(to===undefined||!swap(b,index,to)){repaint('No compatible slot');return}
 const location=equipped(to)?slotLabel(to):to>=19?'Combat slot '+(to-18):'SACK'
 repaint(catalog[id][0]+' → '+location)
}
// Only healing and self-buffs with an explicit pre-fight effect belong here.
function preBuff(r){giveTimed(pair[0],r);return timedLabel(r)}
const preFightEffects={
 Regen:preBuff,Thorns:preBuff,
 Coffee:r=>'Restored '+drinkCoffee(pair[0],r)+' HP · +25% Speed for '+(pair[0].caffeine/10)+'s',
 Barrier:r=>{pair[0].barrier+=r.Power;return "Barrier +"+r.Power},
 Heal:r=>{const amount=healCrab(pair[0],r.Power)
  return 'Restored '+amount+' HP'
 }
}
function useFromBag(index,shortcut=false){
 const b=currentBag(),id=b[index]
 if(!supplies.includes(id)||(!bagOpen&&!shortcut)||state!=='ready'||pair[0].silence)return
 const result=preFightEffects[definitions[id].Effect]?.(definitions[id])
 if(!result)return
 remember("item",[id])
 if(!journey)spentBag.push({b,index,id})
 b[index]=null
 if(journey&&index>=19)restockSlots(b)
 
 if(journey)savePrep()
 choice=-1;hideQuick();beep(650);ui()
 if(!bagOpen)return
 repaint(['Heal','Coffee'].includes(definitions[id].Effect)?result.split(' HP')[0]+' HP':' ')
}
function openQuick(index,x,y){
 const b=currentBag(),id=b[index]
 if(!id||!bagOpen||dragging?.ghost)return
 if(!supplies.includes(id)){quickMove(index);return}
 choice=-1;$('tip').hidden=true;repaint()
 menuIndex=index
 const menu=$('quick'),full=definitions[id].Effect==='Heal'&&healingAmount(pair[0],definitions[id].Power)===0
 $('quickName').textContent=catalog[id][0]
 const allowed=!!preFightEffects[definitions[id].Effect]
 $('quickDesc').textContent=!allowed?catalog[id][3]+' · Combat only':full?'Full HP · Use consumes this item for 0 HP':definitions[id].Effect==='Heal'?'Restore '+healingAmount(pair[0],definitions[id].Power)+' HP now':catalog[id][3]
 const item=definitions[id],gain=healingAmount(pair[0],item.Power)
 if(item.Effect==='Coffee'&&allowed)$('quickDesc').textContent='Restore '+gain+' HP · Thaw · +25% Speed for '+item.Seconds+'s'
 if(['Heal','Coffee'].includes(item.Effect)&&gain<healingPower(pair[0],item.Power)&&pair[0].abilities.some(p=>p.Trigger==='Overheal')){
  $('quickDesc').textContent='Restore '+gain+' HP · '+(healingPower(pair[0],item.Power)-gain)+' excess HP for Barrier'+(item.Effect==='Coffee'?' · +25% Speed for '+item.Seconds+'s':'')
 }
 $('quickUse').disabled=!allowed
 $('quickEquip').textContent=index>=19?'Store':'Equip'
 menu.style.left=menu.style.top='0px'
 menu.hidden=false
 menu.style.left=max(6,min(x,window.innerWidth-menu.offsetWidth-8))+'px'
 menu.style.top=max(6,min(y,window.innerHeight-menu.offsetHeight-8))+'px'
}
// Some hosts intercept the native menu before the contextmenu event.
function secondaryAction(tile,e){
 const index=Number(tile.dataset.idx),bag=currentBag(),bar=$('numbers')
 if((e.altKey||e.ctrlKey)&&!equipped(index)&&definitions[bag[index]]?.Slot&&!supplies.includes(bag[index])){
  if(dragging?.ghost||!bagOpen)return
  const current=bar.classList.contains('forecast')&&bar.sackFit?.index===index
  const slot=current?bar.sackFit.slot:gearForecast($('s0').selectedIndex,bag,index)?.slots[0]
  if(slot==null||!equipped(slot))return
  $('tip').hidden=true
  quickMove(index,slot)
  return
 }
 openQuick(index,e.clientX,e.clientY)
}
let secondaryAt=-Infinity
$('cols').onpointerdown=e=>{
 if(e.button!==2||!bagOpen)return
 const tile=e.target.closest('[data-idx]')
 if(!tile)return
 e.preventDefault()
 secondaryAt=e.timeStamp
 secondaryAction(tile,e)
}
document.addEventListener('contextmenu',e=>{
 if(!e.target.closest?.('.clamazon')&&bagOpen&&e.timeStamp-secondaryAt<900){e.preventDefault();e.stopPropagation()}
},true)
$('cols').oncontextmenu=e=>{
 const tile=e.target.closest('[data-idx]')
 if(!tile)return
 e.preventDefault()
 secondaryAction(tile,e)
}
$('quickUse').onclick=()=>useFromBag(menuIndex)
$('quickEquip').onclick=()=>quickMove(menuIndex)
$('quickClose').onclick=hideQuick
document.addEventListener('pointerdown',e=>{if(e.timeStamp!==secondaryAt&&menuIndex>=0&&!e.target.closest('#quick'))hideQuick()})
window.addEventListener('resize',hideQuick)
window.addEventListener('scroll',hideQuick)
