function ui(){
 $('go').className=state==='live'?'playing':state==='paused'?'hold':''
 $('openPack').hidden=state!=='ready'
 $('openPack').disabled=state!=='ready'
 let b=bagFor(pair[0].k)
 updateSlots(b)
 $('seed').disabled=!!journey||!['ready','done'].includes(state)
 $('reset').disabled=!!journey
 $('go').hidden=!!journey&&state==='done'
 $('reset').hidden=!!journey
 $('go').disabled=!!journey&&state==='done'
 if(journey){$('s0').disabled=$('s1').disabled=true;if(state==='done')$('openPack').disabled=true}
}
$('go').onclick=()=>{
 if(replay)return finishReplay()
 if(state==='done')reset()
 if(state==='ready'){if(journey)savePrep();remember('item',pair[0].gear);for(let i of [0,1])$('s'+i).disabled=true;state='live';elapsed=-180;sim=-2.8
  if(journey?.path.at(-1)?.baron&&!matchMedia('(prefers-reduced-motion: reduce)').matches)pair[1].entrance=1
 }
 else state=state==='live'?'paused':'live'
 $('go').textContent=state==='live'?'Pause':'Resume';ui()
}
$('reset').onclick=$('s0').onchange=$('s1').onchange=reset
$('seed').onclick=()=>{seed=seed%999+1;$('seed').textContent='Seed '+seed;reset()}
Array.from($('rates').children).forEach((b,i)=>b.onclick=()=>{rate=i+1;for(let x of $('rates').children)x.classList.toggle('on',x===b)})
$('sound').onclick=()=>{if(!window.AudioContext)return;ctx??=new AudioContext();ctx.resume();muted=!muted;for(const btn of [$('sound'),$('menuAudio')]){btn.textContent=muted?'Sound off':'Sound on';btn.setAttribute('aria-checked',String(!muted))}if(muted)stopCall();beep(480)}
const controls=['heal','ice','ink'],supplyArt=Object.fromEntries(controls.map(id=>[id,$(id).querySelector('svg').outerHTML]))

// Distinguish offensive supplies from the Coffee mug.
supplyArt.venom='<svg viewBox="0 0 100 76"><g stroke="#0a3515" stroke-width="4" stroke-linejoin="round"><path fill="#89ee36" d="M19 53L78 69M21 69L79 53" stroke-width="9"/><path fill="#93ee28" d="M23 33L23 17 36 5 62 4 77 15 79 33 65 40 63 51 37 51 34 41Z"/></g><path fill="#c6ff67" d="M25 19L37 7 61 6 69 13 43 12Z"/><path fill="#09232b" d="M30 19L46 24 42 34 32 33ZM70 19L54 24 58 34 68 33ZM50 33L45 40H55ZM43 45H47V52H43ZM53 45H57V52H53Z"/></svg>'
supplyArt.flame='<svg viewBox="0 0 100 76"><path fill="#ed3611" stroke="#691513" stroke-width="3" d="M21 50L30 20 39 33 52 2 70 29 74 21 82 50 69 69 45 74 28 66Z"/><path fill="#ffad0a" d="M32 53L49 22 55 43 67 35 72 52 59 69 43 68Z"/><path fill="#fff577" d="M42 59L53 42 61 61 53 70Z"/></svg>'
let buttons=[]
function updateSlots(b){
 const packed=b.slice(19,22),free=controls.slice()
 buttons=packed.map(id=>{let n=free.indexOf(id);return n<0?null:free.splice(n,1)[0]})
 for(let j=0;j<3;j++){
  let id=packed[j],el=$(buttons[j]??=free.shift())
  $('blank'+j).disabled=state!=='ready';$('blank'+j).hidden=!!id;el.hidden=!id;el.disabled=!id||used[j]||!!pair[0].silence||(state==='ready'?!preFightEffects[definitions[id].Effect]:state!=='live')
  el.className=used[j]?'spent':'';el.style.order=j
  // Never replace the pressed SVG between pointer down and click.
  const title=id?(catalog[id][0]+' · '+itemStatLabel(id)).toUpperCase():''
  if(id&&(el.item!==id+j||el.title!==title)){
   el.item=id+j;el.title=title
   el.innerHTML='<i>'+(j+1)+'</i>'+icon(id)+definitions[id].Name
  }
  el.onclick=()=>{if(state==='ready'&&!el.disabled)return useFromBag(19+j,true)
   if(recovery||!id||el.disabled||used[j]||pair[0].silence||state!=='live')return
   used[j]=true;remember("item",[id]);const chain=new Set();applyPower(0,definitions[id],chain);trigger(0,'Item',chain);beep(650);ui()}
 }
}
reset()

window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
 if(e.target?.isContentEditable||['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName))return
 if((e.code==='Space'||e.key===' ')&&!$('runMenu').open){
  if($('plunge').open){e.preventDefault();$('skipDrop').click();return}
  if($('loot').open){
   const skip=$('loot').querySelector('[data-pass-clam],[data-leave-chest],[data-claim="skip"]')
   if(skip&&!skip.disabled&&skip.getClientRects().length){e.preventDefault();skip.click()}
   return
  }
 }
 if(['runMenu','home','loot','workshop','plunge','roster','titlePanel'].some(id=>$(id)?.open))return
 const key=(e.key||'').toLowerCase()
 if($('route').open){
  if(key==='s'){e.preventDefault();$('mapBack').click()}
  return
 }
 if(bagOpen&&key==='escape'){
  if(menuIndex>=0)hideQuick()
  else if(choice>=0){choice=-1;repaint()}
  else closePack()
  return
 }
 if(bagOpen&&(menuIndex>=0||dragging))return
 if(state==='ready'){
  if(['1','2','3'].includes(key)){
   e.preventDefault()
   useFromBag(18+Number(key),true)
   return
  }
  if(key==='s'&&!bagOpen){e.preventDefault();openPack();return}
  if(key==='m'&&journey){
   e.preventDefault()
   if(!bagOpen)openPack()
   $('tip').hidden=true
   showRoute()
   return
  }
  if(key==='f'&&(!journey||journey.routePicked)){
   e.preventDefault()
   if(bagOpen)closePack()
   $('go').click()
   return
  }
 }
 if(bagOpen)return
 if(e.code==='Space'){e.preventDefault();$('go').click()}
 else if(state==='live'&&['1','2','3'].includes(key)){
  e.preventDefault()
  $(buttons[Number(key)-1]).click()
 }
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='live')$('go').click()})

let masterVolume
function mixOutput(){if(!masterVolume||masterVolume.context!==ctx){masterVolume=ctx.createGain();masterVolume.gain.value=.5;masterVolume.connect(ctx.destination)}return masterVolume}
