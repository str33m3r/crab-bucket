function showGraves(escaped=false){
 const page=document.createElement('dialog')
 page.id='memorial';page.classList.toggle('escaped',escaped);page.setAttribute('aria-label',escaped?'Beach':'Graveyard')
 document.body.append(page)
 page.onclose=()=>page.remove()
 page.innerHTML='<canvas class="scene" width="1280" height="720"></canvas><canvas class="stones" width="1280" height="720"></canvas><div class="heading">'+crabFont(escaped?'Beach':'Graveyard')+'</div><button class="graveBack">Back</button><div class="panel records"><div class="cap">'+(escaped?'Escaped':'Fallen')+' crabs</div><div class="names"></div></div><button class="spirit" aria-label="Drag or use arrow keys to rotate. Click to inspect equipment." hidden></button><div class="nameplate"></div><div class="panel info"></div><div class="summary" hidden></div>'
 const q=s=>page.querySelector(s)
 page.showModal()
 const ctx=q('.scene').getContext('2d')
 if(!escaped){
  const sky=graveSky()
  const waves=moonlitShore(ctx,sky)
  waves(6)
  graveStone(q('.stones').getContext('2d'),640,542,314,-.095)
  beachPan(page,sky,waves)
 }
 let updateBeach=()=>{}
 let selected,tab='Stats',rows=[],cursor,sequence=0
 const info=q('.info'),namesList=q('.names'),spirit=q('.spirit'),plate=q('.nameplate')
 const button=(parent,label,action)=>{
  const b=document.createElement('button');b.textContent=label;b.onclick=action;parent.append(b);return b
 }
 function message(text){
  info.replaceChildren();const p=document.createElement('p');p.textContent=text;info.append(p)
 }
 function graveModel(a){
  return build(0,a.gear,null,{index:a.visual,key:a.key,giant:a.giant,stage:Math.min(4,Math.floor((a.floor-1)/10))})
 }
 const tile=layer(540,390),pen=tile.getContext('2d'),img=pen.createImageData(540,390),depth=new Float32Array(540*390)
 let fit
 let mesh,angle=0,drag,turned=false,frame=0
 const facing=previewReturn(spirit,()=>angle,v=>{angle=v;paint()},()=>-.13)
 function paint(){
  frame=0
  render(mesh,540,390,img.data,depth,angle,.14,fit.zoom,0,3,fit.center)
  if(escaped)groundPreview(pen,img,mesh,angle,.79)
  else pen.putImageData(img,0,0)
 }
 function turn(dx){
  angle=(angle+dx)%(2*Math.PI)
  if(!frame)frame=requestAnimationFrame(paint)
 }
 spirit.onpointerdown=e=>{
  if(e.button!==0||drag)return
  turned=false;drag={id:e.pointerId,x:e.clientX,start:e.clientX}
  spirit.setPointerCapture(e.pointerId)
 }
 spirit.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  if(!turned&&Math.abs(e.clientX-drag.start)<4)return
  turned=true;turn((e.clientX-drag.x)*.018);drag.x=e.clientX
 }
 spirit.onpointerup=spirit.onpointercancel=spirit.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null}
 spirit.onkeydown=e=>{
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
   e.preventDefault();turn(e.key==='ArrowRight'?.25:-.25)
  }
 }
 spirit.onclick=e=>{
  if(e.detail&&turned){turned=false;return}
  tab=tab==='Equipment'?'Stats':'Equipment';details()
 }
 const tip=document.createElement('aside')
 tip.className='panel graveTip';tip.hidden=true;tip.role='tooltip';tip.id='graveTip';page.append(tip)
 function hideTip(){tip.hidden=true}
 page.addEventListener('pointerdown',e=>{if(!e.target.closest('.graveItem'))hideTip()})
 page.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape'&&!tip.hidden){e.preventDefault();hideTip()}
 }
 function bindTip(line,id,item,gear){
  line.className='graveItem';line.setAttribute('aria-describedby',tip.id)
  const show=()=>{
   tip.replaceChildren()
   const title=document.createElement('strong'),body=document.createElement('div')
   title.textContent=item.Name
   if(gear)body.innerHTML=itemLines(id,selected.gear)
   else body.textContent=mutationDetails(item)
   tip.append(title,body);tip.hidden=false
  }
  line.onpointerenter=e=>{if(e.pointerType!=='touch')show()}
  line.onpointerleave=e=>{if(e.pointerType!=='touch')hideTip()}
  line.onfocus=line.onclick=show;line.onblur=hideTip
 }
 function details(){
  hideTip()
  const a=selected
  info.replaceChildren()
  const h=document.createElement('h3');h.textContent=bodies[a.visual][0];info.append(h)
  const tabs=document.createElement('div');tabs.className='graveTabs';info.append(tabs)
  for(const label of ['Stats','Equipment','Mutations'])button(tabs,label,()=>{tab=label;details()}).classList.toggle('active',label===tab)
  const content=document.createElement('div');content.className='graveDetails';info.append(content)
  if(tab==='Stats'){
   function heading(text){
    const title=document.createElement('h4')
    title.textContent=text;content.append(title)
   }
   function rowsOfStats(entries,parent=content){
    for(const [label,value] of entries){
     const line=document.createElement('div'),b=document.createElement('b')
     line.textContent=label;b.textContent=value;line.append(b);parent.append(line)
    }
   }
   const facts=[['Floor',a.floor],['Zone',Math.ceil(a.floor/10)],['Fights won',a.wins],['Mini-Barons',a.miniBarons??'—'],['Barons',a.barons]]
   if(!escaped)facts.push(['Killed by',a.killer],['Cause',a.cause])
   facts.push([escaped?'Escaped':'Died',new Date(a.date).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})])
   if(!escaped)heading('Run stats')
   rowsOfStats(facts)
   if(!escaped){
    const {encounters=0,victories=0,rewards=0}=a.defense||{}
    heading('Bounty stats')
    if(victories>=5){
     const badge=document.createElement('strong')
     badge.className='mostWanted';badge.innerHTML='<span>MOST WANTED</span>'
     content.append(badge)
    }
    const grid=document.createElement('section');grid.className='graveBounties';content.append(grid)
    rowsOfStats([['Encounters',encounters],['Players defeated',victories],['Win rate',encounters?Math.round(100*victories/encounters)+'%':'—'],['Items claimed',rewards]],grid)
    if(victories<5){
     const note=document.createElement('p')
     note.textContent=!a.bounty||!a.gear.some(Boolean)?'This crab is outside the bounty pool.':'Defeat 5 hunters to earn Most Wanted.'
     content.append(note)
    }
   }
  }else{
   const gear=tab==='Equipment'
   const mutations=allMutations()
   for(const id of (gear?a.gear:a.mutations).filter(Boolean)){
    const item=gear?definitions[id]:mutations.find(m=>m.ID===id)
    const line=document.createElement('button')
    if(item){line.innerHTML=gear?icon(id):miniature(id);bindTip(line,id,item,gear)}
    const label=document.createElement('span')
    label.textContent=item?.Name||id.replaceAll('_',' ');line.append(label);content.append(line)
   }
   if(!content.childElementCount)content.textContent=gear?'Nothing equipped':'No mutations'
  }
  content.onscroll=hideTip
 }
 function select(a,b){
  selected=a;updateBeach()
  for(const el of namesList.children)el.classList.toggle('active',el===b)
  plate.replaceChildren()
  const title=document.createElement('strong')
  title.textContent=a.name
  if(escaped)title.style.fontSize=Math.min(1.87,18/a.name.length)+'cqw'
  const floor=document.createElement('small');floor.textContent='Floor '+a.floor
  plate.append(title);if(!escaped)plate.append(floor)
  facing.cancel();mesh=graveModel(a);angle=-.13
  fit=escaped?beachFit(mesh):{center:mesh[1].p[1],zoom:1.24/mesh[0].modelScale}
  cancelAnimationFrame(frame);paint()
  spirit.hidden=false;spirit.replaceChildren(tile)
  details()
 }
 function addRow(a){
  const b=button(namesList,'',()=>select(a,b))
  const name=document.createElement('span')
  name.textContent=a.name;b.title=a.name.toUpperCase()
  b.innerHTML=miniature(null,graveModel(a));b.append(name)
  if(!escaped&&a.defense?.victories>=5){
   const badge=document.createElement('i')
   badge.innerHTML=miniature('mapWanted'+a.visual);badge.title='MOST WANTED';b.append(badge)
  }
  if(!selected)select(a,b)
 }
 async function load(more=false){
  const token=++sequence
  if(!more){
   rows=[];selected=null;cursor=undefined;tab='Stats'
   namesList.replaceChildren();plate.replaceChildren();spirit.hidden=true;q('.summary').hidden=true
   message('Loading crabs…')
  }
  namesList.querySelector('.older')?.remove()
  try{
   const result=await playerProfile.history(escaped,cursor)
   if(token!==sequence||!page.open)return
   if(!result){
    q('.records').hidden=true
    message(escaped?'Log in before starting a run to save your escaped crabs on the Beach.':'Log in before starting a run to save your crabs in the Graveyard.')
    button(info,'Log in',()=>{page.close();$('profileOpen').click();$('loginPlayer').click()})
    return
   }
   const {totals,next}=result
   cursor=next
   for(const r of result.rows){
    const a=validateGuest(r)
    if(!a)continue
    const entry={...r,...a}
    rows.push(entry);addRow(entry)
   }
   updateBeach()
   if(cursor)button(namesList,'Older crabs',()=>load(true)).className='older'
   if(!rows.length)message(escaped?'Escape the bucket to bring your first crab to the Beach.':'Your next fallen crab will appear here.')
   if(totals.total){
    const summary=q('.summary');summary.hidden=false
    summary.innerHTML=escaped?'<span>Escaped <b>'+Number(totals.total)+'</b></span>':'<span>Fallen <b>'+Number(totals.total)+'</b></span><span>Avg. floor <b>'+Math.round(totals.average)+'</b></span>'
   }
  }catch{
   if(token!==sequence||!page.open)return
   if(!more)message('Could not load your crabs.')
   button(namesList,'Retry',()=>load(more)).className='older'
  }
 }
 if(escaped){
  const sand=q('.stones').getContext('2d'),slots=[]
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let lastDraw=-Infinity,elapsed=0,dirty=true,roaming=[],nextSwap=14,slot=0,previous=-1
  function hit(e){
   const r=sand.canvas.getBoundingClientRect()
   const x=(e.clientX-r.left)*1280/r.width,y=(e.clientY-r.top)*720/r.height
   return slots.findLast(w=>w.bounds&&Math.abs(x-w.bounds.x)<w.bounds.size*.45&&Math.abs(y-w.bounds.y)<w.bounds.size*.32)
  }
  sand.canvas.onpointermove=e=>sand.canvas.style.cursor=hit(e)?'pointer':''
  sand.canvas.onclick=e=>{
   const w=hit(e)
   if(!w)return
   const b=namesList.children[rows.indexOf(w.crab)]
   if(b){b.click();b.scrollIntoView({block:'nearest'})}
  }
  function refreshWalkers(){
   roaming=rows.filter(a=>a!==selected)
   nextSwap=elapsed+14;slot=0;previous=-1;slots.length=Math.min(slots.length,roaming.length)
   dirty=true
  }
  function stroll(now){
   if(!page.open)return
   const still=reduced.matches
   if(dirty||(!still&&now-lastDraw>=50)){
    if(Number.isFinite(lastDraw)&&!still)elapsed+=Math.max(0,Math.min(100,now-lastDraw))/1000
    lastDraw=now;dirty=false
    const panning=page.classList.contains('panning')
    if(!panning){
     ctx.save();ctx.translate(1280,0);ctx.scale(-1,1)
     shoreCamera(ctx,lastOcean,0,0,true);ctx.restore()
    }
    sand.clearRect(0,0,1280,720)
    const count=Math.min(6,roaming.length)
    if(roaming.length>6&&elapsed>=nextSwap){
     roaming.push(roaming[slot]);roaming[slot]=roaming.splice(6,1)[0]
     previous=slot;slot=(slot+1)%6;nextSwap=elapsed+3
    }
    for(let i=0;i<count;i++){
     const lane=i%2,rank=i>>1
     const phase=elapsed/(2.1+.17*i)+i*1.7
     const x=640+(lane?1:-1)*(224+42*sin(phase)),y=519+rank*72+10*cos(2*phase)
     const a=roaming[i]
     let w=slots[i]
     if(!w){
      const tile=layer(160,120),pen=tile.getContext('2d')
      w=slots[i]={tile,pen,img:pen.createImageData(160,120),depth:new Float32Array(19200)}
     }
     const changed=w.crab!==a
     if(changed){w.crab=a;w.model=graveModel(a);w.fit=beachFit(w.model,true)}
     const size=105+rank*22
     w.bounds={x,y:y-size*.24,size}
     sand.globalAlpha=roaming.length>6?Math.min(1,i===slot?(nextSwap-elapsed)*2:i===previous?(elapsed-nextSwap+3)*2:1):1
     // During travel reuse the rendered tile between steps, keeping camera work light.
     if(changed||!panning||now-w.drawn>=100){
      const heading=(lane?1:-1)*.62*cos(phase)
      render(w.model,160,120,w.img.data,w.depth,heading,.16,w.fit.zoom,elapsed+i,5,w.fit.center)
      groundPreview(w.pen,w.img,w.model,heading,.9)
      w.drawn=now
     }
     sand.drawImage(w.tile,x-size/2,y-size*.675,size,size*.75)
    }
    sand.globalAlpha=1
    // Each crab now carries its own foot-aligned shadow.
   }
   requestAnimationFrame(stroll)
  }
  updateBeach=refreshWalkers
  stroll(performance.now())
  beachPan(page,null)
 }
 load()
}

