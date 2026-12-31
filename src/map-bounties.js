// Each zone gets one seeded roll. The selected lane and snapshot travel with the save.
function bountySlots(zone){
 const first=zone*10+1,slots=[]
 for(let floor=first+1;floor<first+9;floor++){
  const prev=floorNodes(floor-1),row=floorNodes(floor)
  for(const n of row){
   if(n.room||n.elite||n.playerCrab||n.recover||n.mystery)continue
   const from=prev.filter(p=>linked(p,n))
   if(from.length&&from.every(p=>row.some(other=>other!==n&&linked(p,other))))slots.push(n)
  }
 }
 return slots
}
async function requestBounty(){
 const run=journey,zone=zoneIndex()
 if(!run.speciesRun||!run.profileOwner||run.guest||run.bounties?.[zone]!==undefined)return
 const seed=appearanceMix(run.lootSeed^0x69af10^zone)
 run.bounties??={}
 run.bounties[zone]=null
 if(seed%100>=(zone+1)*20)return
 const slots=bountySlots(zone)
 if(!slots.length)return
 const skip=Object.values(run.bounties).filter(Boolean).map(b=>b.guest.rivalKey)
 try{
  const {match:m}=await playerProfile.bounty(run.profileOwner,[...new Set(slots.map(n=>n.floor))],skip,run.escapeId)
  if(!m||journey!==run||zoneIndex()!==zone||!/^\w{1,20}$/.test(m.username)||!/^[a-f0-9]{64}$/.test(m.rivalKey)||skip.includes(m.rivalKey))return
  const guest=validateGuest(m)
  if(!guest||!guest.gear.some(Boolean)||!Number.isSafeInteger(m.gearSeed))return
  const traits=new Set(allMutations().filter(x=>x.Status==='Approved').map(x=>x.ID))
  traits.add(starterId(m.visual))
  if(!m.mutations.every(id=>traits.has(id))||!m.mutations.includes(starterId(m.visual)))return
  const eligible=slots.filter(n=>abs(n.floor-m.floor)<=2&&n.floor>run.floor)
  if(!eligible.length)return
  const {floor,lane}=eligible[appearanceMix(seed)%eligible.length]
  Object.assign(guest,{ticket:m.ticket,rivalKey:m.rivalKey,username:m.username,mutations:[...new Set([starterId(m.visual),...m.mutations])],statBonuses:m.statBonuses,sandDollars:m.sandDollars,gearSeed:m.gearSeed})
  run.bounties[zone]={floor,lane,guest}
  if(!run.routePicked){checkpoint();if($('route').open)showRoute()}
 }catch{ /* Offline play keeps the original encounter. */ }
}
function playerHandle(username){
 const tag=document.createElement('span')
 tag.className='playerHandle';tag.textContent='@'+username
 return tag
}
function bountyPreview(n,choose){
 const g=n.guest,s=foeStats(n.k,n.floor,n),ready=availableNode(n)
 const d=document.createElement('dialog')
 d.id='bountyPreview';d.setAttribute('aria-label','Bucket Bounty')
 const gear=[...new Set(g.gear.filter(Boolean))]
 const extraChoice=count=>'Choose 1 of '+Math.min(3,count)+(count>3?' randomly selected':'')+' equipped items'
 const itemList=gear.map(id=>'<div>'+icon(id)+'<span style="color:'+rarityColors[definitions[id].Rarity]+'">'+definitions[id].Name+'</span></div>').join('')
 const traits=s.mutations.map(id=>'<div>'+mutationLogo(id)+'<span>'+(allMutations().find(m=>m.ID===id)?.Name||master.Combat[g.visual].Passive)+'</span></div>').join('')
 d.innerHTML='<div class="bpsection"><div class="bpheader">BUCKET BOUNTY · FLOOR '+n.floor+'</div><div class="bpmain"><div class="bpaside"><h2>WANTED</h2><canvas tabindex="0" aria-label="Rotate crab with drag or arrow keys" width="480" height="320"></canvas><strong></strong><div class="bpsmall"></div></div><div class="bparticle"><div class="bpsummary"></div><h3>EQUIPMENT</h3><div class="bountyList">'+itemList+'</div><h3>MUTATIONS</h3><div class="bountyList">'+traits+'</div></div></div><div class="bpfooter"><b>BOUNTY</b> '+(gear.length===1?'Claim the equipped item':extraChoice(gear.length))+', then collect victory rewards.<br>+50% Sand Dollars · Better equipment and consumable rarity odds</div><div class="bpnav"><button autofocus>BACK</button><button '+(ready?'':'disabled')+'>'+(ready?'HUNT':'PATH LOCKED')+'</button></div></div>'
 const q=sel=>d.querySelector(sel)
 q('strong').textContent=g.name
 q('.bpsmall').replaceChildren(bodies[g.visual][0]+' · ',playerHandle(g.username))
 q('.bpsummary').innerHTML=[['HP',s.maxHP],['DPS',damageRate(s).toFixed(1)],['DEF',s.def],['CRIT',Math.round(s.crit*100)+'%'],['DODGE',Math.round(s.dodge*100)+'%'],['BLOCK',blockPercent(s)+'%']].map(([k,v])=>'<div>'+k+' <b>'+v+'</b></div>').join('')
 const canvas=q('canvas'),ctx=canvas.getContext('2d'),img=ctx.createImageData(480,320),depth=new Float32Array(480*320)
 const model=build(n.k,g.gear,null,runLook({...journey,floor:n.floor,path:[n]},true))
 const scale=model[0].modelScale||1
 let yaw=-.22,x
 function draw(){
  render(model,480,320,img.data,depth,yaw,.22,1.14/scale,0,3,1.84*scale)
  ctx.putImageData(img,0,0)
 }
 canvas.onpointerdown=e=>{x=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(x!=null){yaw+=(e.clientX-x)*2*PI/canvas.clientWidth;x=e.clientX;draw()}}
 canvas.onlostpointercapture=()=>x=null
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();yaw+=e.key==='ArrowLeft'?-.24:.24;draw()}}
 const rotationBack=previewReturn(canvas,()=>yaw,v=>{yaw=v;draw()},()=>-.22)
 d.onclose=()=>{rotationBack.cancel();d.remove()}
 q('button').onclick=()=>d.close()
 q('button:last-child').onclick=()=>{if(ready&&availableNode(n)){d.close();choose()}}
 document.body.append(d);d.showModal();draw()
}
