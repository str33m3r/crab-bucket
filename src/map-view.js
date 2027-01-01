function showRoute(){
 if(!journey)return
 requestBounty()
 beach(0,bucketBiome().sand);const start=10*zoneIndex()+1,route=$('route'),nodes=Array.from({length:10},(_,i)=>floorNodes(start+i)).flat()
 const visited=n=>journey.path.some(p=>p.floor===n.floor&&p.lane===n.lane)
 route.classList.add('sandy')
 route.innerHTML=sandBoard(nodes,start,visited)+'<div class="sandControls">'+mapStatus()+'<button id="mapBack">SACK</button></div><div id="scout" role="tooltip" hidden></div>'
 const stat=(label,value)=>'<div><small>'+label+'</small><b>'+value+'</b></div>'
 function inspectNode(n){
  const scout=$('scout')
  if(!n){scout.textContent='Choose a gold node to see the encounter.';return}
  if(n.playerCrab&&n.guest.username){
   scout.replaceChildren('Bucket Bounty · '+n.guest.name+' · ',playerHandle(n.guest.username),' · Select to inspect')
   return
  }
  const secret=n.mystery&&!visited(n)
  if(secret||n.room){
   const title=secret?'Mystery event':roomNames[n.room]
   const detail=secret?'Choose this path to reveal the encounter':roomDescription(n)
   const art=trailArt(secret?n:{...n,mystery:false})
   scout.innerHTML='<div class="roomSummary"><span class="roomArt">'+art+'</span><div><small>Floor '+n.floor+' · '+(secret?'Unknown':'No battle')+'</small><b>'+title+'</b>'+detail+'</div></div>'
   return
  }
  const s=foeStats(n.k,n.floor,n)
  const hand=i=>s.atk[i]+' / '+(s.d[i]/10).toFixed(1)+'s'
  const entry=fieldEnemies.find(e=>n.snail?e.snail===n.snail:n.elite&&e.elite===n.elite)
  const traits=entry?entry.traits.map(id=>fieldTrait(id)[0]):[master.Combat[n.visual]?.Passive].filter(Boolean)
  if(s.mutations.includes('elite'))traits.push(fieldTrait('elite')[0])
  scout.innerHTML=stat('Floor '+n.floor,'<span style="color:'+rivalTint(n.visual,n.snail,n.elite)+'">'+encounterName(n)+'</span>')+stat('HP',s.maxHP)+stat('DPS',damageRate(s).toFixed(1))+stat('Defense',s.def)+(n.snail?stat('ATK',n.snail===11?'5 × '+s.atk[0]+' / 3.2s · 6.4s':hand(0)):stat('L · ATK / SPD',hand(0))+stat('R · ATK / SPD',hand(1)))+stat('Crit',Math.round(s.crit*100)+'%')+stat('Dodge',Math.round(s.dodge*100)+'%')+stat('Mutations',traits.join(n.elite?' · ':'<br>'))+(n.recover?'<span class="healNote">+'+(pair[0].species===6?31:25)+' HP after victory</span>':'')
  if(n.elite){
   if(n.snail)scout.children[4].style.gridColumn='span 2'
   const drops=baronDrops(n,isOcto())
   const heading=drops.length?Math.round(baronDropChance(n)*100)+'% bonus drop'+(drops.length>1?' · one of two':''):'No compatible drop · Octopus'
   scout.innerHTML+='<section class="dropPreview"><strong>'+heading+'</strong>'+drops.map(r=>'<span>'+icon(r.ID)+r.Name+'</span>').join('')+'</section>'
  }
 }
 if(!route.open)route.showModal()
 const popup=$('scout')
 const hide=()=>{popup.hidden=true}
 const inspect=e=>{
  const node=e.target.closest('[data-node]')
  if(!node)return hide()
  inspectNode(nodes[+node.dataset.node])
  popup.hidden=false
  const box=route.getBoundingClientRect(),r=node.getBoundingClientRect()
  const w=popup.offsetWidth,h=popup.offsetHeight
  const center=r.left-box.left+r.width/2
  const above=r.top-box.top-h-12
  popup.style.left=Math.max(5,Math.min(box.width-w-12,center-w/2))+'px'
  popup.style.top=Math.max(5,Math.min(box.height-h-10,above>6?above:r.bottom-box.top+9))+'px'
 }
 route.onpointerover=route.onfocusin=inspect
 route.onfocusout=hide
 route.onpointerleave=()=>{if(!route.querySelector('.node.keyPick:focus'))hide()}
 route.onpointerdown=e=>{if(e.pointerType==='touch')inspect(e)}
 route.onclick=e=>{
  if(e.target.closest?.('#mapName')){openRunMenu();editName();return}
  if(e.target.id==='mapBack'){route.close();return}
  const node=e.target.closest('[data-node]')
  if(!node)return
  inspect(e)
  const n=nodes[+node.dataset.node]
  if(n.playerCrab&&n.guest.username){hide();return bountyPreview(n,()=>choose(n))}
  choose(n)
 }
 function choose(n){
  if(!availableNode(n))return
  journey.path.push(n);journey.rival=n.k;journey.routePicked=true
  route.close()
  if(n.room)return enterTreasure(n)
  const player=pair[0]
  savePrep();prepareFloor();pair[0]=player;switchTab(false)
  showRivalSummary()
 }
}
