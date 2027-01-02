// Stock is derived from the run and reroll number. Only sold positions need saving.
function shopStock(){
 let seed=appearanceMix(journey.lootSeed^Math.imul(journey.floor,7919)^Math.imul(journey.shop.roll,65537))
 const items=Object.values(definitions).filter(r=>r.baron==null),zone=currentZone()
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
 if(selling)pair[0].barrier+=bankChainBarrier(cost)
 const fresh=stats(journey.k,bag),next=fresh.maxHP
 journey.hp=pair[0].h=Math.max(1,Math.min(next,journey.hp+next-old))
 pair[0].maxHP=next
 const actor=pair[0]
 Object.assign(actor,fresh,{gear:wornItems(bag),model:build(journey.k,bag,null,runLook(journey))})
 savePrep()
 return true
}
// Shop models use the same depth buffer, lights and triangle renderer as fighters.
function shopCanvas(canvas){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 const frame=ctx.createImageData(w,h),depth=new Float32Array(w*h)
 return (mesh,zoom=1,yaw=0,pitch=0,center=0)=>{
  render(mesh,w,h,frame.data,depth,yaw,pitch,zoom,0,3,center)
  ctx.putImageData(frame,0,0)
 }
}
function shopMesh(){
 const faces=[],node={name:'Shop',parent:-1,p:[0,0,0],faces}
 const face=(a,b,c,col)=>faces.push([a,b,c,col],[a,c,b,col])
 function strip(a,b,c,d,col){face(a,b,c,col);face(a,c,d,col)}
 function box(x,y,z,w,h,d,col){
  const pts=[-1,1].map(k=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w,y+j*h,z+k*d]))
  for(const [a,b,c,e] of pts)strip(a,b,c,e,col)
  for(let i=0;i<4;i++){const j=(i+1)%4;strip(pts[0][i],pts[0][j],pts[1][j],pts[1][i],col)}
 }
 return {node,face,strip,box}
}
// Bowl and lid share the rear hinge. Each lobe has a recessed valley,
// a raised spine, a pale lip and a deeper coral exterior.
function scallop(open,parcel=false,palette){
 const {node,strip,face}=shopMesh()
 for(const top of [false,true]){
  const angle=top?open*1.72:0
  let prev
  const count=parcel?28:60
  for(let i=0;i<=count;i++){
   const t=PI*(i/count-.5),ridge=sin(i*PI/4)**2
   const span=parcel?.91+.09*ridge:.965+.035*ridge
   const edgeX=span*sin(t)*(parcel?1.55:4.05)
   const edgeZ=span*cos(t)*(parcel?1.98:3.57)
   const point=(r,height)=>{
    const z=r*edgeZ,y=(top?1:-1)*height
    return [r*edgeX,y*cos(angle)+z*sin(angle)+(parcel?-.43:-.79),z*cos(angle)-y*sin(angle)-(parcel?.85:1.41)]
   }
   // Both valves meet along the full rear diameter, even when hinged open.
   const height=(parcel?.85:1.1)*Math.min(1,3*cos(t)**2)
   // Match radial samples and diagonals so the outer shell stays behind the lining.
   const profile=parcel?[[0,0],[.32,.32],[.67,.36],[.87,.17],[.938,.062],[.976,.012],[1,.04],[.976,.19],[.938,.31],[.87,.43],[.67,.63],[.32,.52],[0,0]]:[[0,0],[.32,.32],[.67,.36],[.87,.17],[.938,.062],[.976,.012],[1,.04],[.976,.19],[.88,.38],[.62,.63],[.28,.46],[0,0]]
   const row=profile.map(([r,h])=>point(r,height*(h+ridge*r*(1-r)*(parcel?.15:.35))))
   const colors=palette||['ff99b9','ffb3ce','ffc9df','ffe1ef','85ceff','c4edff','79caff','51aff5','348fe1','2469ba','235598']
   if(prev)for(let j=1;j<row.length;j++){
    if(parcel&&j>6)strip(prev[j],prev[j-1],row[j-1],row[j],colors[Math.min(j-1,10)])
    else strip(prev[j-1],prev[j],row[j],row[j-1],parcel&&j===5?colors[3]:colors[j-1])
   }
   prev=row
  }
 }
 return [node]
}
function deliveryClam(open,palette){return scallop(open,true,palette)}
function shopKeeper(canvas){
 const draw=shopCanvas(canvas)
 const crab=build(0,[],null,{index:0,key:21,merchant:true})
 const {node,face,strip,box}=shopMesh()
 node.parent=crab.findIndex(n=>n.name==='Carapace')
 // Navy jacket, lapels and shirt.
 for(const d of [-1,1]){
  strip([0,-.41,.93],[d*.81,-.41,.58],[d*.81,.055,.59],[0,.055,.93],'182f56')
  face([d*.58,.09,.79],[d*.28,.09,.96],[d*.10,-.39,.97],'34558b')
  face([0,.08,.97],[d*.26,.08,.97],[0,-.38,.97],'fffbed')
 }
 // Shirt collar and red tie.
 for(const s of [-1,1])face([0,.08,.97],[s*.38,.08,.97],[s*.18,-.12,.97],'fff7e8')
 strip([-.11,.1,1],[.11,.1,1],[.069,-.05,1],[-.069,-.05,1],'f43246')
 strip([0,.01,1.01],[.123,-.24,1.01],[0,-.35,1.01],[-.123,-.24,1.01],'f43246')
 box(0,-.93,1.52,1.69,.48,.36,'994923')
 for(let i=-3;i<=3;i++)box(i*.47,-.93,1.91,.227,.43,.039,i%2?'ba6a38':'ac5b2b')
 box(0,-.45,1.56,1.84,.09,.57,'f7ac53')
 box(0,-.51,1.56,1.86,.057,.58,'bf622d')
 box(0,-.92,1.98,.82,.247,.061,'ffe7ae')
 // Open laptop with a sand-dollar inlay.
 box(.99,-.326,1.64,.61,.034,.41,'778498')
 const pt=(x,y,z=0)=>[.99+x,-.31+y,1.88+y*.24+z]
 strip(pt(-.56,0),pt(.56,0),pt(.56,.87),pt(-.56,.87),'52627f')
 strip(pt(-.525,.03,.01),pt(.525,.03,.01),pt(.525,.84,.01),pt(-.525,.84,.01),'8594ad')
 // Match the wallet token, including its five narrow petal cutouts.
 function emblem(cx,cy,rx,ry,a,z,col){
  const point=(x,y)=>pt(cx+x*cos(a)+y*sin(a),cy+y*cos(a)-x*sin(a),z)
  const edge=j=>point(rx*cos(j*PI/12),ry*sin(j*PI/12))
  for(let j=0;j<24;j++)face(point(0,0),edge(j),edge(j+1),col)
 }
 emblem(0,.44,.258,.258,0,.032,'fff3cd')
 emblem(0,.44,.234,.234,0,.044,'ffdca3')
 for(let j=0;j<5;j++){
  const a=j*2*PI/5
  emblem(.123*sin(a),.44+.123*cos(a),.028,.077,a,.056,'794321')
 }
 crab.push(node)
 const pupils=[]
 for(const n of crab.filter(n=>n.name.startsWith('Eye_'))){
  const points=new Set(n.faces.filter(f=>f[3]==='09090d').flatMap(f=>f.slice(0,3)))
  for(const p of points)pupils.push([p,p[0],p[1]])
 }
 let dx=0,dy=0,pending=false
 function paint(){
  pending=false
  for(const [p,x,y] of pupils){p[0]=x+dx;p[1]=y+dy}
  draw(crab,1.29,0,.095,1.57)
  const c=canvas.getContext('2d')
  c.fillStyle='#091931';c.font='1000 34px system-ui';c.textAlign='center'
  c.fillText('JEFF',canvas.width/2,canvas.height*.51+(1.57-1.28+.92+.194)*Math.min(canvas.width/8.65,canvas.height/5.2)*1.29+11)
 }
 paint()
 return (x,y)=>{
  const r=canvas.getBoundingClientRect(),u=x-r.left-r.width*.5,v=y-r.top-r.height*.25
  const scale=.11/Math.max(r.width*.28,Math.hypot(u,v))
  dx=u*scale;dy=-v*scale
  if(!pending){pending=true;requestAnimationFrame(paint)}
 }
}
function jeffScene(delivery){
 return '<div class="marketStage"><canvas class="bigShell" width="1200" height="720"></canvas><canvas id="merchant" width="600" height="480"></canvas>'+
 (delivery?'<div id="wingClam"><canvas width="256" height="216"></canvas><div id="delivery">'+icon(delivery)+'</div></div>':'')+'</div>'
}
let shopBackdrop
function setupMarket(scene,delivery){
 const shell=scene.querySelector('.bigShell')
 if(!shopBackdrop){
  shopCanvas(shell)(scallop(1),.95,0,.30,.71)
  shopBackdrop=document.createElement('canvas');shopBackdrop.width=shell.width;shopBackdrop.height=shell.height;shopBackdrop.getContext('2d').drawImage(shell,0,0)
 }else shell.getContext('2d').drawImage(shopBackdrop,0,0)
 const watch=shopKeeper($('merchant'))
 let target,flying=!!delivery
 scene.onpointermove=e=>{target=e;if(!flying)watch(e.clientX,e.clientY)}
 if(!delivery)return
 const wing=$('wingClam'),draw=shopCanvas(wing.querySelector('canvas'))
 const start=performance.now()
 function fly(now){
  if(!scene.isConnected)return
  const t=now-start,land=ease(t/660),open=ease((t-715)/395)
  const bounce=Math.max(0,1-Math.abs(t-748)/88)
  wing.style.transform='translate('+(-310*(1-land))+'%,'+(-265*(1-land)-58*sin(PI*land)-bounce*7)+'%) rotate('+(-24*(1-land))+'deg)'
  if(t<=1140||!wing.dataset.open){
   draw(deliveryClam(open),2.34,0,.39,.34)
   if(open===1)wing.dataset.open='1'
  }
  const r=wing.getBoundingClientRect()
  watch(r.left+r.width*.5,r.top+r.height*.45)
  if(t<1580)requestAnimationFrame(fly)
  else {flying=false;if(target)watch(target.clientX,target.clientY)}
 }
 fly(start)
}
function showShop(selling=false,delivery=''){
 const modal=$('loot'),{cash,shop,bag}=journey
 const rows=shopStock(),stock=rows.flat(),reroll=5+shop.roll*2
 if(!selling)remember('seen',stock)
 const labels=isOcto()?['Weapons','Weapons','Weapon','Consumables']:['Weapons','Armor','Accessories','Consumables']
 const tile=(id,i)=>{
  if(!id||(!selling&&shop.sold.includes(i)))return '<div class="shopEmpty">'+(id?'Sold':'')+'</div>'
  const price=shopPrice(id,selling),owned=!selling&&bag.includes(id)
  return '<button title="'+(selling?'SELL ':'')+definitions[id].Name.toUpperCase()+'" data-stock="'+i+'" aria-label="'+definitions[id].Name+' '+price+(owned?' · Already owned':'')+'" class="'+(!selling&&cash<price?'costly':'')+'">'+icon(id)+currency(price)+ownedMark(owned)+'</button>'
 }
 let offset=0
 const supported=gripPlan(bag,runLook(journey))?.support||[]
 const group=(name,indices)=>'<div class="saleRow"><b>'+name+'</b>'+indices.map(i=>bag[i]?tile(bag[i],i):'<div class="vacant">'+(supported[tentacles.indexOf(i)]?'2H':'·')+'</div>').join('')+'</div>'
 const shelf=selling?'<div class="saleBag"><h3>SACK · RIGHT-CLICK TO SELL</h3>'+
 group('Equipment',isOcto()?tentacles:[3,4,5,6,0,1,2])+group('BAG',[7,8,9,10,11,12])+group('',[13,14,15,16,17,18])+group('ITEMS',[19,20,21])+'</div>':
 rows.map((row,i)=>'<div class="stockRow"><b>'+labels[i]+'</b>'+row.map(id=>tile(id,offset++)).join('')+'</div>').join('')
 modal.innerHTML='<section class="clamazon" style="background-image:url('+sandURI+')">'+jeffScene(delivery)+
 '<button data-run-menu>Menu</button><h2 id="lootTitle">' + crabFont('Clamazon') + '</h2><div class="shopWallet">'+currency(cash)+'</div>'+
 '<div class="shelves">'+shelf+'</div><aside id="shopDetail" hidden></aside><div class="shopActions"><button id="shopSack" aria-expanded="'+selling+'">'+(selling?'Shop':'Sack')+'</button><button id="reroll" '+(cash<reroll?'disabled':'')+'>Reroll '+currency(reroll)+'</button><button id="exitShop">Leave</button></div></section>'
 if(!modal.open)modal.showModal()
 const scene=modal.querySelector('.clamazon'),info=$('shopDetail')
 setupMarket(scene,delivery)
 
 const marketStats=attachStats(scene)
 let locked=false,active=-1
 function clear(){
  locked=false;active=-1;info.hidden=true;marketStats()
  scene.querySelector('.selectedStock')?.classList.remove('selectedStock')
 }
 function preview(btn,pin){
  if(locked&&!pin)return
  const i=Number(btn.dataset.stock),id=selling?bag[i]:stock[i],r=definitions[id]
  if(!r)return
  clear();locked=pin;active=i;btn.classList.add('selectedStock')
  const price=shopPrice(id,selling),blocked=selling?'':cash<price?'Need '+(price-cash)+' more':pickupSlot(bag,id)<0?'Sack full':''
  marketStats({id,index:i,selling,price})
  info.hidden=false;info.scrollTop=0
  info.style.setProperty('--tone',rarityColors[r.Rarity])
  info.innerHTML='<button id="closeTrade" aria-label="Close">×</button><b class="itemName">'+r.Name+ownedMark(bag.includes(id))+'</b><small>'+(r.Slot||'Consumable')+' · '+rarityTag(r.Rarity)+'</small>'+itemLines(id)+
   (!selling&&r.Slot?compareReward(id,cash-price):selling?'<small>'+ (equipped(i)?slotLabel(i):i>=19?'Consumable':'In sack')+'</small>':'')+
   '<button id="trade" '+(blocked?'disabled':'')+'>'+(blocked||((selling?'Sell ':'Buy ')+currency(price)))+'</button>'
  $('closeTrade').onclick=()=>{clear();btn.blur()}
  $('trade').onclick=()=>{if(active===i&&scene.isConnected&&tradeItem(id,i,selling))showShop(selling,selling?'':id)}
 }
 for(const btn of scene.querySelectorAll('[data-stock]')){
  btn.onpointerenter=e=>{if(e.pointerType!=='touch')preview(btn,false)}
  btn.onfocus=()=>preview(btn,false)



  btn.oncontextmenu=e=>{
   e.preventDefault()
   if(!scene.isConnected)return
   preview(btn,true)
   if(!$('trade').disabled)$('trade').click()
  }
  btn.onclick=()=>{preview(btn,true);$('trade').focus({preventScroll:true})}
 }
 scene.onpointerover=e=>{if(!locked&&!e.target.closest('.shelves,#shopDetail'))clear()}
 const sack=$('shopSack')
 function toggleSack(){showShop(!selling)}
 sack.onclick=toggleSack








 scene.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key.toLowerCase()==='s'||(e.key==='Escape'&&selling)){
   e.preventDefault();e.stopImmediatePropagation();toggleSack()
  }
 },true)
 scene.onkeydown=e=>{if(e.key==='Escape'&&!info.hidden){e.preventDefault();e.stopPropagation();clear()}}

 $('reroll').onclick=()=>{
  if(journey.cash<reroll)return
  journey.cash-=reroll;shop.roll++;shop.sold=[];checkpoint();showShop(selling)
 }
 $('exitShop').onclick=()=>{delete journey.shop;finishTreasure()}
}
