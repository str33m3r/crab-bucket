// Stock is derived from the run and reroll number. Only sold positions need saving.
function shopStock(){
 let seed=appearanceMix(journey.lootSeed^Math.imul(journey.floor,7919)^Math.imul(journey.shop.roll,65537))
 const items=Object.values(definitions),zone=currentZone()
 const draw=(test,count)=>{
  const pool=items.filter(r=>test(r)&&(!r.Slot||equipTargets(r.ID).length)),out=[]
  while(pool.length&&out.length<count){
   const weight=r=>(zone[r.Rarity]??1)/pool.filter(p=>p.Rarity===r.Rarity).length
   seed=appearanceMix(seed+1)
   let roll=(seed>>>0)/4294967296*pool.reduce((n,r)=>n+weight(r),0)
   const j=pool.findIndex(r=>(roll-=weight(r))<=0)
   out.push(pool.splice(j,1)[0].ID)
  }
  return out
 }
 const weapons=draw(r=>r.Slot==='Claw',isOcto()?7:3)
 return [weapons.slice(0,3),isOcto()?weapons.slice(3,6):draw(r=>['Head','Shell','Legs'].includes(r.Slot),3),
 isOcto()?weapons.slice(6):draw(r=>r.Slot==='Accessory',1),draw(r=>!r.Slot,3)]
}
function shopPrice(id,selling=false){
 const r=definitions[id],cost=r.Buy||[6,11,18,29,45][rarityOrder.indexOf(r.Rarity)]+(r.Slot?3:0)
 return selling?(r.Sell||Math.floor(cost*.45)):cost
}
function tradeItem(id,index,selling){
 const {bag,shop}=journey
 if(!shop||!id)return false
 const cost=shopPrice(id,selling)
 const slot=selling?index:pickupSlot(bag,id)
 if(selling){
  if(bag[index]!==id)return false
 }else if(shop.sold.includes(index)||shopStock().flat()[index]!==id||journey.cash<cost||slot<0)return false
 const old=stats(journey.k,bag).maxHP
 bag[slot]=selling?null:id
 if(!selling)shop.sold.push(index)
 journey.cash+=selling?cost:-cost
 const fresh=stats(journey.k,bag),next=fresh.maxHP
 journey.hp=pair[0].h=Math.max(1,Math.min(next,journey.hp+next-old))
 pair[0].maxHP=next
 const actor=pair[0]
 Object.assign(actor,fresh,{gear:wornItems(bag),model:build(journey.k,bag,null,runLook(journey))})
 savePrep()
 return true
}
function shellFan(cx,cy,r,h,colors){
 let parts=''
 for(let i=-6;i<=6;i++){
  const points=[-.5,0,.5].map(d=>{
   const a=(i+d)*.236
   return [cx+r*Math.sin(a),cy-h*Math.cos(a)]
  })
  const [p,m,q]=points
  parts+='<path d="M'+cx+' '+cy+' L'+p+' Q'+m[0]+' '+(m[1]-h*.095)+' '+q+' Z" fill="'+colors[(i+6)%colors.length]+'"/>'
  parts+='<path d="M'+cx+' '+cy+' L'+m+' '+q+' Z" fill="#fff" opacity=".1"/>'
 }
 return parts
}
function jeffScene(){
 const fan=(x,y,w,h)=>shellFan(x,y,w,h,['#ff7998','#ff5676','#f94372'])
 const wing=s=>'<path transform="translate(81 53) scale('+s+' 1)" fill="#fff9ec" d="M22 0L75 -31Q80 -17 62 -9L71 -10Q66 3 52 4L61 5Q56 17 26 12Z"/>'
 const eye=(x,y)=>'<g transform="translate('+x+' '+y+')"><path fill="#fff" d="M-25 -11L-10 -26 11 -26 26 -12 26 10 11 26 -11 26 -26 10Z"/><path fill="#d6dce8" d="M-26 10L-11 26 11 26 26 10 8 16 -10 15Z"/><circle class="jeffPupil" r="12" fill="#09162c"/></g>'
 return `<svg class="shopWorld" viewBox="0 0 1200 720" aria-hidden="true">
 <defs><linearGradient id="clamFloor" x2="0" y2="1"><stop stop-color="#199e99"/><stop offset="1" stop-color="#abffdd"/></linearGradient></defs>
 ${shellFan(600,615,606,592,['#ff6780','#f75279','#ff92a1'])}
 ${shellFan(600,608,570,554,['#35c7b8','#45d1bd','#61dfc4'])}
 <path d="M1 574Q600 496 1199 574L1118 680Q600 766 82 680Z" fill="#e83e67"/>
 <ellipse cx="600" cy="568" rx="592" ry="83" fill="url(#clamFloor)" stroke="#ff8ba1" stroke-width="19"/>
 <ellipse cx="245" cy="573" rx="183" ry="19" fill="#003340" opacity=".23"/>
 <g fill="none" stroke="#b75019" stroke-width="14"><path d="M175 386L151 306M242 390L255 322"/></g>
 <g fill="#ffcf82" stroke="#965329" stroke-width="3"><path d="M152 413L90 436 71 483 87 477 108 448 171 441Z"/><path d="M169 417L122 438 105 487 126 478 143 449 185 448Z"/></g>
 <path fill="#ffc16a" d="M115 395L143 364 215 353 291 373 312 414 257 454 154 443Z"/>
 <path fill="#ffe1a4" d="M115 395L143 364 215 353 291 373 246 394Z"/>
 <path fill="#ffdc92" d="M115 395L143 364 168 390 155 430Z"/><path fill="#ffbb5a" d="M143 364L215 353 168 395Z"/>
 <path fill="#f9a045" d="M215 353L291 373 246 394Z"/>
 <path fill="#da813e" d="M115 395L246 394 312 414 257 454 160 441Z"/>
 <path fill="#fea642" d="M115 395L188 397 160 441Z"/><path fill="#e79236" d="M161 441L195 407 257 454Z"/>
 <path fill="white" d="M180 393L248 393 228 415 214 403 202 415Z"/>
 <path fill="#0a1940" d="M204 393L225 393 219 404 226 428 214 439 204 428 210 404Z"/>
 ${eye(151,306)}${eye(255,322)}
 <path fill="#884122" d="M97 480H392L378 566H111Z"/>
 <path fill="#bd6e38" d="M111 490H378L369 556H122Z"/>
 <path fill="#ffc469" d="M68 449L112 429H371L415 449Z"/><path fill="#9f5327" d="M68 449H415V480H68Z"/>
 <path fill="#f19646" d="M68 449H415V467H68Z"/>
 <g stroke="#914723" stroke-width="4"><path d="M142 488L148 565M200 488L201 565M268 488L269 565M336 488L333 565"/></g>
 <g fill="#efd29c"><circle cx="128" cy="515" r="5"/><circle cx="356" cy="515" r="5"/></g>
 <rect x="158" y="502" width="173" height="44" rx="8" fill="#fff0bb"/>
 <text x="244" y="534" text-anchor="middle" font-size="31" font-weight="1000" fill="#081637">JEFF</text>
 <path fill="#53637d" d="M231 443H366L385 353H284L266 433H231Z"/><path fill="#8495ae" d="M274 433L291 360H381L363 433Z"/>
 <path fill="#ffdc86" d="M327 374L333 387 347 388 337 399 340 414 327 407 314 414 317 399 307 388 321 387Z"/>
 <path fill="#ffe6ae" d="M140 418L165 394 201 405 222 434 193 419 201 444 164 442Z"/>
 <path fill="#fff1bd" d="M140 418L165 394 171 422 201 444 164 442Z"/><path fill="#ffa542" d="M165 394L201 405 222 434 187 412Z"/>
 <g id="clamLid">${fan(464,506,76,83)}</g>
 <ellipse cx="464" cy="504" rx="80" ry="19" fill="#9bffdf" stroke="#ff94ac" stroke-width="8"/>
 <path fill="#fb547a" d="M382 509Q464 535 546 509L518 550 461 563 406 545Z"/>
 <path fill="#ff8998" d="M415 521L461 563 483 523Z"/>
 </svg><svg id="wingClam" viewBox="0 0 162 106">${wing(1)+wing(-1)+fan(81,93,51,65)}</svg><div id="delivery"></div>`
}
function showShop(selling=false,delivery=''){
 const modal=$('loot'),{cash,shop,bag}=journey
 const rows=shopStock(),stock=rows.flat(),reroll=5+shop.roll*2
 const labels=isOcto()?['Weapons','Weapons','Weapon','Consumables']:['Weapons','Armor','Accessories','Consumables']
 const tile=(id,i)=>{
  if(!id||(!selling&&shop.sold.includes(i)))return '<div class="shopEmpty">'+(id?'Sold':'')+'</div>'
  const price=shopPrice(id,selling)
  return '<button data-stock="'+i+'" aria-label="'+definitions[id].Name+' '+price+'" class="'+(!selling&&cash<price?'costly':'')+'">'+icon(id)+currency(price)+'</button>'
 }
 let offset=0
 const shelf=selling?'<h3>Sell gear &amp; supplies</h3><div class="sellGrid">'+bag.map((id,i)=>id?tile(id,i):'').join('')+'</div>':
 rows.map((row,i)=>'<div class="stockRow"><b>'+labels[i]+'</b>'+row.map(id=>tile(id,offset++)).join('')+'</div>').join('')
 modal.innerHTML='<section class="clamazon" style="background-image:url('+sandURI+')">'+jeffScene()+
 '<button data-run-menu>Menu</button><h2 id="lootTitle">Clamazon</h2><div class="shopWallet">'+currency(cash)+'</div>'+
 '<div class="shelves">'+shelf+'</div><aside id="shopDetail" hidden></aside><div class="shopActions"><button id="selling">'+(selling?'Shop':'Sell')+'</button><button id="reroll" '+(cash<reroll?'disabled':'')+'>Reroll '+currency(reroll)+'</button><button id="exitShop">Leave</button></div></section>'
 if(!modal.open)modal.showModal()
 const scene=modal.querySelector('.clamazon'),info=$('shopDetail'),wing=$('wingClam')
 const pupils=scene.querySelectorAll('.jeffPupil')
 let target,locked=false,active=-1
 function watch(x,y){
  for(const p of pupils){
   const r=p.parentNode.getBoundingClientRect(),dx=x-r.left-r.width/2,dy=y-r.top-r.height/2
   const scale=10/Math.max(35,Math.hypot(dx,dy))
   p.setAttribute('transform','translate('+dx*scale+' '+dy*scale+')')
  }
 }
 scene.onpointermove=e=>{target=e;if(!scene.classList.contains('shipping'))watch(e.clientX,e.clientY)}
 if(delivery){
  $('delivery').innerHTML=icon(delivery)
  scene.classList.add('shipping')
  const start=performance.now()
  function fly(now){
   if(!scene.isConnected)return
   const r=(now-start<850?wing:$('delivery')).getBoundingClientRect()
   watch(r.left+r.width/2,r.top+r.height/2)
   if(now-start<1650)requestAnimationFrame(fly)
   else {scene.classList.remove('shipping');if(target)watch(target.clientX,target.clientY)}
  }
  requestAnimationFrame(fly)
 }
 function clear(){
  locked=false;active=-1;info.hidden=true
  scene.querySelector('.selectedStock')?.classList.remove('selectedStock')
 }
 function preview(btn,pin){
  if(locked&&!pin)return
  const i=Number(btn.dataset.stock),id=selling?bag[i]:stock[i],r=definitions[id]
  if(!r)return
  clear();locked=pin;active=i;btn.classList.add('selectedStock')
  const price=shopPrice(id,selling),blocked=selling?'':cash<price?'Need '+(price-cash)+' more':pickupSlot(bag,id)<0?'Sack full':''
  info.hidden=false;info.scrollTop=0
  info.innerHTML='<button id="closeTrade" aria-label="Close">×</button><b style="color:'+rarityColors[r.Rarity]+'">'+r.Name+'</b><small>'+(r.Slot||'Consumable')+' · '+r.Rarity+'</small>'+itemLines(id)+
   (!selling&&r.Slot?compareReward(id,cash-price):selling?'<small>'+ (equipped(i)?slotLabel(i):i>=19?'Combat item':'In sack')+'</small>':'')+
   '<button id="trade" '+(blocked?'disabled':'')+'>'+(blocked||((selling?'Sell ':'Buy ')+currency(price)))+'</button>'
  $('closeTrade').onclick=clear
  $('trade').onclick=()=>{if(active===i&&scene.isConnected&&tradeItem(id,i,selling))showShop(selling,selling?'':id)}
 }
 for(const btn of scene.querySelectorAll('[data-stock]')){
  btn.onpointerenter=e=>{if(e.pointerType!=='touch')preview(btn,false)}
  btn.onfocus=()=>preview(btn,false)
  btn.onclick=()=>{preview(btn,true);$('trade').focus({preventScroll:true})}
 }
 scene.onpointerover=e=>{if(!locked&&!e.target.closest('.shelves,#shopDetail'))clear()}
 scene.onkeydown=e=>{if(e.key==='Escape'&&!info.hidden){e.preventDefault();e.stopPropagation();clear()}}
 $('selling').onclick=()=>showShop(!selling)
 $('reroll').onclick=()=>{
  if(journey.cash<reroll)return
  journey.cash-=reroll;shop.roll++;shop.sold=[];checkpoint();showShop()
 }
 $('exitShop').onclick=()=>{delete journey.shop;finishTreasure()}
}
