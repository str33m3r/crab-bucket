function summary(win){
 qualifyNextRun()
 if(win){
  recordEscape()
  const equipped=wornItems(journey.bag).filter(Boolean)
  remember('item',equipped)
  remember('mutation',journey.mutations||[])
  remember('mastery',[...equipped,...(journey.mutations||[])])
 }
 try{
  const cause=pair[0]?.deathCause||'Attack'
  const foe=pair[1]?.snail===9?'Sea Urchin':encounterName(journey.path.at(-1))
  const crab=journey.profileOwner&&journey.speciesRun?{...fallenRecord(journey),bounty:!win,gearSeed:journey.seed>>>0,date:Date.now(),mutations:journey.mutations.slice(),killer:win?'':cause==='Time limit'?'Time limit':cleanName(foe),cause:win?'':cause}:null
  playerProfile.record(journey,win,crab)
 }catch{progressSaved=false}
 bankDiscoveries(journey)
 parkedRun=null
 clearCheckpoint()
 return showEscape(journey,win)
}
function inspectSlot(e){
 const btn=e.target.closest('[data-inspect]')
 if(!btn||!journey)return
 const id=journey.bag[Number(btn.dataset.inspect)]
 const label=$('inspectText')
 label.textContent=btn.getAttribute('aria-label')
 if(id){label.append(' · '+(definitions[id].Slot?definitions[id].Slot+' · ':''));label.insertAdjacentHTML('beforeend',rarityTag(definitions[id].Rarity));label.append(' · '+details(id))}
}
$('loot').onpointerover=$('loot').onfocusin=inspectSlot
$('loot').oncancel=e=>e.preventDefault()
$('loot').onclick=e=>{
 const btn=e.target.closest('button')
 if(!btn||!journey)return
 const data=btn.dataset
 if(data.side){
  const box=btn.closest('.rewardBag'),pane=box.querySelector('.rewardTraits'),traits=data.side==='traits'
  for(const b of box.querySelectorAll('[data-side]'))b.setAttribute('aria-pressed',String(b===btn))
  box.classList.toggle('traitsOpen',traits);pane.hidden=!traits
  if(traits){pane.innerHTML=rewardTraits();pane.scrollTop=0}
  return
 }
 if(data.inspect!==undefined){inspectSlot(e);return}
 if('return' in data)return leaveJourney()
 if(journey.chest?.event&&data.mystery)return chooseMystery(data.mystery,data.value)
 if(journey.chest&&'payChest' in data)return payChest()
 if(journey.chest&&'leaveChest' in data)return finishTreasure()
 if('passClam' in data&&journey.clam==='room')return finishTreasure()
 if(data.evolve&&journey.clam){
  const final=journey.clam==='final',room=journey.clam==='room'
  if(!rewardMutations().some(m=>m.ID===data.evolve)||journey.mutations.includes(data.evolve))return
  journey.mutations.push(data.evolve);remember("mutation",[data.evolve]);journey.clam=false
  if(final)return summary(true)
  const was=pair[0].maxHP
  journey.hp+=stats(journey.k,journey.bag).maxHP-was
  if(room)return finishTreasure()
  $('loot').close();prepareFloor();checkpoint();repaint();showRoute();return
 }
 if(!journey.offer)return
 if(data.claim)return claim(data.claim)
 if('cancelReplace' in data)return showOffers()
 if(data.replace&&discardOffer){
  const panel=btn.closest('.swapDeal')
  for(const cell of panel.querySelectorAll('[data-replace]'))cell.setAttribute('aria-pressed',String(cell===btn))
  panel.querySelector('.swapOut').innerHTML=swapCard('Discard',journey.bag[Number(data.replace)])
  panel.querySelector('[data-confirm-replace]').disabled=false
 }
 if('confirmReplace' in data&&discardOffer){
  const selected=btn.closest('.swapDeal').querySelector('[aria-pressed=true]')
  if(selected)claim(discardOffer,Number(selected.dataset.replace))
 }
}

function showEscape(run,win=true){
 const modal=$('loot'),look=runLook(run),gear=wornItems(run.bag)
 const cleared=win?run.path:run.path.slice(0,-1),wins=cleared.filter(n=>!n.room).length,barons=cleared.filter(n=>n.baron||n.floor%10===0).length
 const achievements=[win?(barons>=5?'BARON SWEEPER':'RIM RUNNER'):'FELL ON FLOOR '+run.floor]
 if(win&&run.hp<=10)achievements.push('BY A WHISKER')
 if(cleared.some(n=>n.playerCrab))achievements.push('BOUNTY HUNTER')
 if(cleared.some(n=>n.snail===5))achievements.push('DOUBLE TROUBLE')
 const miniBarons=cleared.filter(n=>n.elite&&!n.baron&&!n.room&&n.floor%10!==0).length
 const statsList=[['FLOORS',win?run.floor:run.floor-1],['MUTATIONS',run.mutations.filter(id=>!id.startsWith('starter_')).length],['SAND DOLLARS',run.cash],['FIGHTS WON',wins],['MINI-BARONS',miniBarons],['BARONS',barons]]
 const card=document.createElement('div')
 card.className=win?'escapeScene':'escapeScene lost'
 card.innerHTML='<div class="sunburst"></div><div class="congrats">'+(win?'CONGRATULATIONS':'DEATH IS PERMANENT')+'</div><h2 id="lootTitle">'+(win?crabFont('Escaped!','green'):crabFont('Game Over','red'))+'</h2><div class="trophy"><section><canvas width="704" height="400"></canvas><strong></strong></section><div class="runNumbers">'+statsList.map(([name,value])=>'<div><b>'+Number(value)+'</b>'+name+'</div>').join('')+'</div></div><div class="honors">'+achievements.map(x=>'<span>★ '+x+'</span>').join('')+'</div><button data-return class="skipLoot">TIDAL SCREEN</button>'
 card.querySelector('strong').innerHTML=crabFont(cleanName(run.crabName)||'ESCAPEE')
 modal.replaceChildren(card)
 if(!modal.open)modal.showModal()
 const canvas=card.querySelector('canvas'),pen=canvas.getContext('2d'),img=pen.createImageData(540,390),depth=new Float32Array(540*390)
 const model=build(run.k,gear,null,look),still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const start=performance.now()
 const burst=card.querySelector('.sunburst')
 let crop
 function aim(){
  const a=canvas.getBoundingClientRect(),b=card.getBoundingClientRect()
  if(!b.width||!b.height)return
  burst.style.left=100*(a.left+a.width/2-b.left)/b.width+'%'
  burst.style.top=100*(a.top+a.height/2-b.top)/b.height+'%'
 }
 aim()
 const watch=new ResizeObserver(aim);watch.observe(card);watch.observe(canvas);modal.addEventListener('close',()=>watch.disconnect(),{once:true})
 const tile=layer(540,390),tc=tile.getContext('2d')
 function celebrate(now){
  if(!card.isConnected||!modal.open)return
  const t=(now-start)/1000
  render(model,540,390,img.data,depth,.43*sin(t*1.35),.19,.94/(model[0].modelScale||1),t,win?5:0,1.87*(model[0].modelScale||1))
  if(!crop){
   let left=540,top=390,right=0,bottom=0
   for(let i=0;i<540*390;i++)if(img.data[4*i+3]){
    const x=i%540,y=Math.floor(i/540)
    left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y)
   }
   // Keep the body on axis even when one claw holds a long weapon.
   const cx=270,cy=(top+bottom)/2
   const zoom=min(333/max(1,cx-left,right-cx),370/max(1,bottom-top),5)
   crop=[cx,cy,zoom]
  }
  const [cx,cy,z]=crop
  tc.putImageData(img,0,0);pen.clearRect(0,0,704,400)
  pen.drawImage(tile,352-cx*z,200-cy*z,540*z,390*z)
  if(!still)requestAnimationFrame(celebrate)
 }
 celebrate(start)
}

