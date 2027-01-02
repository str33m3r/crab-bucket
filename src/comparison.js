// Preview swaps on a copy. The same stat calculations drive combat and the backpack.
const flavor={
 hat:'The stripes are worth at least two parking tickets.',
 glove:'One size fits most grudges.',
 spoon:'A whole chowder pot fears this claw.',
 fork:'For the crab who likes to get the first bite.',
 shell:'A second shell for a second opinion.',
 boot:'Eight feet. One receipt.',
 pearl:'Lucky for you. Less so for the oyster.',
 heal:'A balanced diet is a fish in each claw.',
 ink:'Hot enough to thaw a crab. Strong enough to wake all eight legs.',
 ice:'Instant winter in a bucket.'
}
function rarityTag(r){return r?'<span class="tierText" style="--tier:'+rarityColors[r]+'">'+r+'</span>':''}
const rarityColors={Common:'#fff5db',Rare:'#67d7ff',Epic:'#ce85ff',Legendary:'#ffbb55',Mythic:'#ff737c'}
// Each shield rolls independently on an eligible incoming strike.
function blockPercent(st){
 return Math.round(100*(1-st.blocks.reduce((miss,b)=>miss*(1-Math.min(100,Math.max(0,b.chance))/100),1)))
}
function statDisplay(value){return Math.round(value*10)/10}
function damageRate(s){
 return s.atk.reduce((total,atk,i)=>total+atk*10/s.d[i],0)*(1+s.crit*((s.critMultiplier??2)-1))
}
function movesFor(b,i){
 if(!b[i])return []
 if(i<7||i>=19)return [b.findIndex((v,j)=>!v&&j>=7&&j<19)].filter(j=>j>=0)
 return equipTargets(b[i]).filter(j=>swap(b.slice(),i,j))
}
function compareMove(k,b,i,j){
 const copy=b.slice()
 if(!swap(copy,i,j))return null
 return compareStats(stats(k,b),stats(k,copy))
}
function compareStats(before,after){
 const rows=[]
 function addStat(name,a,z,unit='',reverse=false){
  if(a===z)return
  rows.push({name,old:a+unit,next:z+unit,better:reverse?+z<+a:+z>+a})
 }
 for(let hand=0;hand<before.atk.length;hand++){
  addStat((before.atk.length===8?'ARM '+(hand+1):hand?'R':'L')+' ATK',statDisplay(before.atk[hand]),statDisplay(after.atk[hand]))
  const label=(before.atk.length===8?'ARM '+(hand+1):hand?'R':'L')+' ATK SPEED'
  const off=s=>s.support[hand]||s.shields[hand]
  if(!!off(before)!==!!off(after))rows.push({name:label,old:off(before)?'OFF':'ON',next:off(after)?'OFF':'ON',better:!off(after)})
  else if(!off(after)&&before.d[hand]!==after.d[hand])rows.push({name:label,old:'',next:rateLabel(before.d[hand]/after.d[hand]),better:after.d[hand]<before.d[hand]})
 }
 addStat('HP',before.maxHP,after.maxHP)
 addStat('DEF',before.def,after.def)
 for(let key of ['dodge','crit'])addStat(key,Math.round(before[key]*100),Math.round(after[key]*100),'%')
 addStat('Block chance',blockPercent(before),blockPercent(after),'%')
 const expected=s=>s.blocks.reduce((n,b)=>n+b.amount*b.chance/100,0).toFixed(0)
 addStat('Avg. block',expected(before),expected(after))
 addStat('DPS',damageRate(before).toFixed(0),damageRate(after).toFixed(0))
 return rows
}
const itemQuips={
 poseidon_trident:'The sea king keeps his salad fork at home.',
 mantis_gauntlet:'Shrimply devastating.',crab_cracker:'Family dinners just got awkward.',
 pirate_hook:'Bought it secondhand.',nautilus_shell:'Rent goes up with every spiral.',
 king_crown:'Long live the king crab!',ocean_heart:'My other locket sank.',
 hermit_slippers:'Two tiny roommates. Neither pays rent.',moon_boots:'One small sidestep for crabkind.',
 puffer_shell:'Hug at your own risk.',chef_hat:'Tonight’s special is whoever loses.',
 diving_goggles:'Finally, some sea clarity.',four_leaf_kelp:'Found it growing between a rock and a lucky plaice.',
 electric_eel:'Always looking for a current outlet.',gold_doubloon:'Heads I win. Tails I plunder.',
 dock_mallet:'For those pier pressure situations.',ship_anchor:'Really ties the boat together.'
}
function describeItem(index,actions){
 const b=currentBag(),id=b[index]
 if(!id)return ''
 const [name,where,rarity,bonus]=catalog[id]
 const kind=supplies.includes(id)?'Consumable':where[0]===3?'Claw':where[0]===5?'Accessory':slots[where[0]]
 let out='<div class="itemHead" style="--tone:'+rarityColors[rarity]+'"><div class="token">'+icon(id)+'</div><div><small>'+kind+' · '+rarityTag(rarity)+'</small><strong>'+name+'</strong><span>'+itemLines(id)+'</span></div></div><div class="lore">'+(itemQuips[id]||definitions[id].Flavor||'')+'</div>'
 if(!actions)return out
 out=''
 const k=$('s0').selectedIndex
 let dest=movesFor(b,index)
 out+='<div class="moves">'
 for(let j of dest){
  let title=equipped(j)?slotLabel(j):j>=19?'Slot '+(j-18):'Store'
  let note=b[j]?'Replace '+catalog[b[j]][0]:equipped(j)?'Equip':j>=19?'Pack':'Store in sack'
  const changes=compareMove(k,b,index,j)
  out+='<button type="button" data-move="'+j+'"><strong>'+title+'</strong><small>'+note+'</small>'
  for(let row of changes)out+='<span class="'+(row.better?'gain':'loss')+'">'+(row.better?'↑ ':'↓ ')+row.name+' '+row.old+' → '+row.next+'</span>'
  out+='</button>'
 }
 return out+'</div>'
}
function showComparison(){
 $('compare').hidden=choice<0
 $('compare').innerHTML=choice<0?'':'<div class="about">'+describeItem(choice,false)+'</div>'+describeItem(choice,true)+'<button id="dismiss" aria-label="Cancel selection">×</button>'
 $('tip').hidden=true
}
$('compare').onclick=e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 if(btn.id==='dismiss'){choice=-1;repaint();return}
 if(btn.dataset.move!==undefined)pick(Number(btn.dataset.move))
}
$('cols').onfocusin=$('cols').onpointerover=e=>{
 let tile=e.target.closest('[data-idx]')
 if(menuIndex>=0||!tile||!bagOpen||choice>=0||dragging||(e.type!=='focusin'&&(e.pointerType!=='mouse'||window.innerWidth<680)))return
 let info=describeItem(Number(tile.dataset.idx),false)+hoverStats(Number(tile.dataset.idx))
 if(!info)return
 let tip=$('tip'),rect=tile.getBoundingClientRect()
 tip.innerHTML=info;tip.hidden=false
 tip.style.left=max(6,min(innerWidth-tip.offsetWidth-6,rect.left>tip.offsetWidth+22?rect.left-tip.offsetWidth-12:rect.right+12))+'px'
 tip.style.top=Math.max(8,Math.min(innerHeight-tip.offsetHeight-8,rect.top))+'px'
}
$('cols').onpointerout=()=>{$('tip').hidden=true}
$('cols').onfocusout=()=>{$('tip').hidden=true}
window.addEventListener('scroll',()=>{$('tip').hidden=true})

function itemLines(id,gear){
 const r=definitions[id]
 let html=details(id).split(' | ').filter(line=>!r.Set||!line.startsWith(r.Set+' • ')).flatMap(line=>line.split(' · ')).map(line=>'<span class="statLine">'+line+'</span>').join('')
 if(!r.Set)return html
 const count=new Set(wornItems(gear||currentBag()).filter(k=>k&&definitions[k]?.Set===r.Set)).size
 html+='<span class="setTitle">'+r.Set+' · '+count+' equipped</span>'
 for(const bonus of book.Sets.filter(s=>s.Set===r.Set)){
  const active=count>=bonus.Pieces
  html+='<span class="statLine '+(active?'setOn':'setOff')+'">'+(active?ownedMark(true,'Active')+' ':'')+setBonusText(bonus)+(active?' · Active':'')+'</span>'
 }
 return html
}


function hoverStats(index){
 const b=currentBag(),id=b[index]
 if(!definitions[id]?.Slot)return ''
 if(journey&&!equipped(index)&&definitions[id].Slot==='Claw')return compareReward(id)
 const groups=equipped(index)?[index]:movesFor(b,index).filter(equipped)
 return groups.map(j=>{
  const off=equipped(index),baseline=b.slice()
  let changes
  if(off){
   baseline[j]=null
   changes=compareMove($('s0').selectedIndex,[...baseline,id],baseline.length,j)
  }else changes=compareMove($('s0').selectedIndex,b,index,j)
  return '<div class="dest">'+slotLabel(j)+' · '+(off?'Equipped bonus':b[j]?'Replace '+catalog[b[j]][0]:'Empty')+'</div>'+
  (changes?.length?changes.map(r=>'<div class="delta '+(r.better?'gain':'loss')+'"><span>'+(r.better?'↑ ':'↓ ')+r.name+'</span><span>'+(r.old?r.old+' → ':'')+r.next+'</span></div>').join(''):'No stat change')
 }).join('')
}

// Each visible stat bar owns its preview. Never write preview choices to the bag.
let alternateFit=false
function changeFitKey(e){
 if(e.type!=='blur'&&!['Alt','Control'].includes(e.key))return
 const held=e.type!=='blur'&&(e.altKey||e.ctrlKey)
 if(held===alternateFit)return
 alternateFit=held
 const bar=$('loot').open?$('loot').querySelector('.previewNumbers'):bagOpen?$('numbers'):null
 if(bar?.switchFit&&bar.getClientRects().length){
  if(e.key==='Alt')e.preventDefault()
  bar.switchFit(false)
 }
}
for(const type of ['keydown','keyup','blur'])window.addEventListener(type,changeFitKey)
function fitControl(bar,host,options,offset,redraw){
 bar.switchFit=null
 let btn=host.querySelector('.cycleFit')
 if(options.length<2){btn?.remove();return}
 if(!btn){
  btn=document.createElement('button');btn.type='button';btn.className='cycleFit'
  btn.onpointerdown=e=>{if(e.pointerType==='mouse')e.preventDefault()}
  btn.onkeydown=e=>{if(e.key===' ')e.stopPropagation()}
  btn.onclick=e=>{e.stopPropagation();bar.switchFit?.(true)}
  host.prepend(btn)
 }
 const current=options[(offset+Number(alternateFit))%options.length]
 const label=current.slots.map(slotLabel).join(' + ')
 btn.textContent=label+(matchMedia('(hover:hover)').matches?' · Hold Alt / Ctrl':' · Tap to switch')
 btn.title=('Previewing '+label+'. Switch comparison slot without equipping.'+(bar===$('numbers')?' Alt / Ctrl + right-click to equip here.':'')).toUpperCase()
 bar.switchFit=cycle=>redraw(cycle?(offset+1)%options.length:offset)
}
// Keep valid claw previews in equipment order even when the right claw hits harder.
function previewOrder(a,b){
 const left=tentacles.indexOf(a.slots[0]),right=tentacles.indexOf(b.slots[0])
 return left>=0&&right>=0?left-right:damageRate(b.after)-damageRate(a.after)
}
function gearForecast(k,b,index,dest,offset=0){
 if(!definitions[b[index]]?.Slot)return null
 if(dest==null&&equipped(index)){
  const off=b.slice();off[index]=null
  return {after:stats(k,off),note:'Unequip · '+slotLabel(index)}
 }
 const slots=dest==null?movesFor(b,index).filter(equipped):[dest]
 const changes=slots.flatMap(j=>{
  const copy=b.slice()
  return swap(copy,index,j)?[{slots:[j],after:stats(k,copy),note:equipped(j)?'Equip · '+slotLabel(j):'Unequip · '+slotLabel(index)}]:[]
 })
 changes.sort(previewOrder)
 return changes.length?{...changes[(offset+Number(alternateFit))%changes.length],options:changes}:null
}
function previewSack(index,dest,offset=0){
 const bar=$('numbers')
 if(!bagOpen)return
 const bag=currentBag(),k=$('s0').selectedIndex
 if(!bar.classList.contains('forecast')){bar.original=bar.innerHTML;bar.tip=bar.title}
 const preview=gearForecast(k,bag,index,dest,offset)
 bar.sackFit=preview?{index,slot:preview.slots?.[0]}:null
 fitControl(bar,$('hint'),preview?.options||[],offset,n=>previewSack(index,dest,n))
 if(!preview){bar.classList.remove('forecast');bar.innerHTML=bar.original;bar.title=bar.tip;return}
 const base=stats(k,bag),next=preview.after
 bar.classList.add('forecast');bar.title=String(preview.note||'').toUpperCase()
 function color(val,change){
  return change?'<span class="'+(change>0?'riseStat':'fallStat')+'">'+(change>0?'▲':'▼')+val+'</span>':String(val)
 }
 const cells=bar.querySelectorAll('b')
 const change=next.maxHP-base.maxHP
 cells[0].innerHTML=color(max(1,pair[0].h+change)+' / '+next.maxHP,change)
 cells[1].innerHTML=color(damageRate(next).toFixed(1),damageRate(next)-damageRate(base))
 cells[2].innerHTML=color(next.def,next.def-base.def)
 for(let j=0;j<2;j++){
  cells[3+j].innerHTML=next.support[j]?color('2H',base.support[j]?0:-1):color(statDisplay(next.atk[j]),next.atk[j]-base.atk[j])+' / '+color(statDisplay(next.d[j]/10)+'s',base.support[j]?1:base.d[j]-next.d[j])
 }
 for(const [j,key] of ['crit','dodge'].entries())cells[5+j].innerHTML=color(Math.round(100*next[key])+'%',next[key]-base[key])
 cells[7].innerHTML=color(blockPercent(next)+'%',blockPercent(next)-blockPercent(base))
}
for(const id of ['cols','compare']){
 const root=$(id)
 function look(e){
  const b=e.target.closest('[data-idx],[data-move]')
  if(!b||dragging||!bagOpen)return
  const slot=Number(b.dataset.idx??b.dataset.move)
  previewSack(choice<0?slot:choice,choice<0||slot===choice?undefined:slot)
 }
 for(const type of ['focusin','pointerover'])root.addEventListener(type,look)
 for(const type of ['focusout','pointerout'])root.addEventListener(type,e=>{
  const b=e.target.closest('[data-idx],[data-move]')
  if(b&&!b.contains(e.relatedTarget)&&bagOpen)previewSack(choice)
 })
}
