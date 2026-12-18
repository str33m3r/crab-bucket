// Model viewer has its own dummy loadout. Nothing here grants run items.
;(()=>{
 const panel=$('roster'),open=$('rosterOpen')
 let zoom=1,gaze=[0,0],eyes=[]
 let current=0,key=82,stage=0,yaw=-.39,kit=0,model,img,z,ctx
 const kits=[[],[null,null,null,'fork','spoon'],[null,null,null,'glove','lunch_tray'],['hat','shell',null,'soup_ladle','rusty_fork'],[null,null,null,'cocktail_pick','fork']]
 function refresh(){
  const view=$('rosterCanvas')
  ctx=view.getContext('2d')
  img=ctx.createImageData(view.width,view.height);z=new Float32Array(view.width*view.height)
  if(kit===7&&current!==1)kit=6
  const look={index:current,key:current===15&&key===82?7:key,stage,giant:kit>=6}
  const loadout=kits[kit]?.slice()||Array(7).fill(null)
  const heavy=gripSize(look,1)>gripSize(look,0)?4:3
  if(kit===5)loadout[heavy]='dock_mallet'
  if(kit===7)loadout[heavy]='ship_anchor'
  model=build(0,loadout,null,look)
  eyes=[]
  for(const node of model)if(node.name.startsWith('Eye_')){
   for(const p of new Set(node.faces.filter(f=>f[3]==='09090d').flatMap(f=>f.slice(0,3))))eyes.push([p,...p])
  }
  $('speciesName').textContent=current===14?turtleStages[stage]+' Turtle':bodies[current][0]
  $('modelStage').hidden=current!==14
  $('modelStage').textContent='Stage '+(stage+1)+' / 5'
  $('modelKit').textContent=['No gear','Cutlery','Glove + tray','Full kit','Pick + fork','Dock Mallet','Gigantism','Ship Anchor'][kit]
  panel.querySelectorAll('[data-form]').forEach((b,j)=>b.setAttribute('aria-pressed',j===current))
  const detail=current===14?master.Turtle[stage]:master.Combat[current]
  const card=master.Combat[current],info=$('speciesInfo')
  info.hidden=true
  $('useForm').textContent=card.Passive+'  ·  MUTATION'
  $('useForm').setAttribute('aria-expanded','false')
  const description=passiveDescription(current)
  info.textContent=description+' • '+detail['Crit %']+'% CRIT • '+detail['Dodge %']+'% DODGE • '+detail['Interval (s)']+'S BASE INTERVAL'
  panel.querySelector('small').textContent=master.Spawn[current].Rarity+' · '+detail.HP+' HP · '+detail.ATK+' ATK · '+detail.DEF+' DEF · '+master.Spawn[current]['Player %']+'% ROLL'
 }
 function drawModel(t){
  if(!panel.open)return
  for(const [p,x,y] of eyes){p[0]=x+gaze[0]*.088*cos(yaw)*model[0].modelScale;p[1]=y-gaze[1]*.077*model[0].modelScale}
  const scale=model[0].modelScale
  render(model,img.width,img.height,img.data,z,yaw,.2,.91*zoom,t*.001,0,min(1.73/zoom,1.7*scale))
  groundPreview(ctx,img,model,yaw,.876,zoom)
  requestAnimationFrame(drawModel)
 }
 open.onclick=()=>{
  zoom=1;gaze=[0,0];current=chosenBody
  panel.innerHTML='<div class="rHead"><b>Species</b><button id="closeModels">Back</button></div><div class="rBody"><div class="rGrid">'+bodies.map(([name],i)=>'<button data-form="'+i+'"><canvas width="196" height="132"></canvas>'+name+'</button>').join('')+'</div><div class="rDetail"><div class="rScene"><h2 id="speciesName"></h2><canvas id="rosterCanvas" tabindex="0" aria-label="Drag or use arrow keys to rotate" width="690" height="476"></canvas><div id="speciesInfo" hidden></div></div><div class="rTools"><button id="modelKit"></button><button id="modelStage"></button><button id="changeLook">Reroll look</button></div><button id="useForm"></button><small>Species stats</small></div></div>'
  panel.showModal()
  panel.querySelectorAll('[data-form]').forEach((b,j)=>{
   const c=b.querySelector('canvas'),p=c.getContext('2d'),im=p.createImageData(c.width,c.height)
   const m=build(0,[],null,{index:j,key:j===15&&key===82?7:key,stage:0})
   render(m,c.width,c.height,im.data,new Float32Array(c.width*c.height),j===4?-.85:j>=9&&j<15?-.62:-.23,.19,1.01,0,3,1.48)
   groundPreview(p,im,m,j===4?-.85:j>=9&&j<15?-.62:-.23,.873)
   b.onclick=()=>{current=j;yaw=j===4?-.91:j>=9&&j<15?-.68:-.26;refresh()}
  })
  const surface=$('rosterCanvas')
  const fingers=new Map(),limit=x=>max(.64,min(2.65,x))
  const pinch=()=>Math.hypot(...[0,1].map(i=>Array.from(fingers.values())[0][i]-Array.from(fingers.values())[1][i]))
  surface.style.touchAction='none'
  surface.onwheel=e=>{e.preventDefault();zoom=limit(zoom*Math.exp(-e.deltaY*(e.deltaMode?.04:.0017)))}
  surface.onpointerdown=e=>{
   if(e.button!==0||fingers.size>=2)return
   fingers.set(e.pointerId,[e.clientX,e.clientY]);surface.setPointerCapture(e.pointerId)
  }
  panel.onpointermove=e=>{
   const b=surface.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height*.36
   gaze=mul([x,y],1/max(40,Math.hypot(x,y)))
  }
  panel.onpointerleave=()=>gaze=[0,0]
  surface.onpointermove=e=>{
   const old=fingers.get(e.pointerId)
   if(!old)return
   const dist=fingers.size===2?pinch():0
   fingers.set(e.pointerId,[e.clientX,e.clientY])
   if(dist)zoom=limit(zoom*pinch()/dist)
   else yaw+=(e.clientX-old[0])*PI*2/surface.clientWidth
  }
  surface.onlostpointercapture=surface.onpointercancel=surface.onpointerup=e=>fingers.delete(e.pointerId)
  surface.onkeydown=e=>{
   if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();yaw+=(e.key==='ArrowRight'?1:-1)*PI/12
   }
  }
  $('modelKit').onclick=()=>{kit=(kit+1)%(current===1?8:7);refresh()}
  $('changeLook').onclick=()=>{key=appearanceMix(key+1);refresh()}
  $('modelStage').onclick=()=>{stage=(stage+1)%5;refresh()}
  $('useForm').onclick=()=>{
   const info=$('speciesInfo')
   info.hidden=!info.hidden
   $('useForm').setAttribute('aria-expanded',String(!info.hidden))
  }
  $('closeModels').onclick=()=>panel.close()
  refresh();requestAnimationFrame(drawModel)
 }
})()
