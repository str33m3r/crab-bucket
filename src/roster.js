// Shared logbook. Enemy stats come from the encounter calculator at level one.
const fieldTraits={
 interest:['Compound Interest','Gain 5% Attack per 5 Sand Dollars you carry when the fight starts, up to 30%.'],
 inkCloud:['Ink Cloud','Every 7 seconds, inflict 20% Blind and 20% Weakness for 2 seconds.'],
 crumble:['Crumbling Armor','Start with 80 Defense. Lose 10 Defense every 2 seconds.'],
 laser:['Laser Beam','Every third attack fires a laser for triple damage. Silence delays the charge.'],
 protection:['Protection Money','Gain a Barrier equal to 15% of max HP every 8 seconds.'],
 fishes:['Sleeping with the Fishes','Attacks deal 25% more damage to targets below 30% HP.'],
 shell:['Shell Up','After 4 direct hits, hide for 1.5s. Attacks pause and incoming damage is halved, rounded up.'],
 turbo:['Roll Out','Quick, light attacks every 0.7s.'],
 island:['Coconut Water','Heal 3 HP when hiding.'],
 frost:['Cold Snap','Every third damaging hit freezes for 1s.'],
 spikes:['Urchin Spines','Permanent Thorns. Return 1 damage per 10 DEF, minimum 1, even while stunned or silenced.'],
 rider:['Loose Passenger','After the snail falls, fight its Sea Urchin with your remaining HP.'],
 venom:['Venom Spines','When hit, poison the attacker for 1 damage per second for 2s.'],
 skull:['Skull Curse','When hiding, poison for 2 damage per second for 2s. At High Tide, fire 3 bones every third attack.'],
 puff:['Puff Up','Starts with Thorns. Inflates at 50% HP. High Tide doubles Thorns damage.'],
 poison:['Poison Touch','Auto attacks have a 25% chance to poison for 2 damage per second for 3s.'],
 stun:['Sting','The center tentacle stuns for 1s every 6.4s on damage. Only the four outer tentacles roll Poison Touch.'],
 slam:['Hammer Time','Every third landed attack deals double damage. If it hurts you, it also stuns for 1s.'],
 scorch:['Searing Scales','Every third damaging hit burns for 1% of max HP per second for 3 seconds.'],
 elite:["Raid Boss",'Barons only. +'+baronsMight.hp+'% HP and +'+baronsMight.attack+'% ATK, rounded to whole numbers.']
}
const fieldEnemies=[
 [1,1,'shell'],[2,1,'turbo','shell'],[3,1,'poison'],[4,3,'island','shell'],[6,6,'frost','shell'],[5,4,'shell','spikes','rider'],[9,1,'spikes'],[13,3,'venom','spikes'],
 [0,7,'starter_knockout'],[19,7,'scorch'],
 [7,10,'shell','skull'],[10,10,'puff'],[11,10,'poison','stun'],[12,10,'slam'],[14,10,'protection','fishes']
].map(([snail,floor,...traits],i)=>({snail,floor,traits,visual:i===8?11:0,elite:i===8?'Haymaker':i===9?'Red Snapper':null}))
for(const [i,trait] of ['interest','inkCloud','crumble','laser'].entries()){
 const snail=15+i
 fieldEnemies.push({snail,floor:5,visual:0,elite:encounterName({snail}),traits:[trait]})
}
function fieldTrait(id){
 if(fieldTraits[id])return fieldTraits[id]
 const i=startingIds.indexOf(id.slice(8))
 return [master.Combat[i].Passive,passiveDescription(i)]
}
const enemyTiers={scorch:'Epic',interest:'Epic',inkCloud:'Epic',crumble:'Epic',laser:'Epic',shell:'Common',turbo:'Rare',island:'Rare',frost:'Epic',spikes:'Rare',rider:'Epic',venom:'Epic',skull:'Legendary',puff:'Legendary',poison:'Rare',stun:'Legendary',slam:'Legendary',protection:'Legendary',fishes:'Legendary',elite:'Epic'}
function fieldTraitIcon(id){
 return fieldTraits[id]?miniature(id==='elite'?'mapBaron':id==='skull'?'mapSkull':'field_'+id):mutationLogo(id)
}
function fieldTile(id){
 const rarity=enemyTiers[id]||starterTier(startingIds.indexOf(id.slice(8)))
 const [name,desc]=fieldTrait(id)
 return '<article>'+fieldTraitIcon(id)+'<div><strong>'+name+' '+rarityTag(rarity)+'</strong><p>'+desc+'</p></div></article>'
}
function fieldNumbers(data){
 return data.map(([name,value])=>'<div><small>'+name+'</small><b>'+value+'</b></div>').join('')
}
function speciesStats(j,stage){
 const st=j===14?master.Turtle[stage]:master.Combat[j]
 return [['HP',st.HP],['ATK',j===1?'24 / 5':j===7?16:j===15?'8 × 3':st.ATK],['DEF',st.DEF],['Time',j===1?'4.5 / 2s':st['Interval (s)']+'s'],['Crit',st['Crit %']+'%'],['Dodge',st['Dodge %']+'%']]
}
function wildStats(e){
 const a=foeStats(0,1,{...e,floor:1},{speciesRun:true,fresh:true,lootSeed:917})
 return [['HP',a.maxHP],['ATK',e.snail===11?'5 × '+a.atk[0]:e.elite&&!e.snail?'2 × '+a.atk[0]:a.atk[0]],['DEF',a.def],['Time',e.snail===11?'3.2 / 6.4s':a.d[0]/10+'s'],['Crit',Math.round(a.crit*100)+'%'],['Dodge',Math.round(a.dodge*100)+'%']]
}


;(()=>{
 const original=$('roster'),panel=original,open=$('rosterOpen')
 let zoom=1,gaze=[0,0],eyes=[],current=0,key=82,stage=0,yaw=-.39,kit=0,model,img,z,ctx,tab=0,selected=0
 const kits=[[],[null,null,null,'fork','spoon'],[null,null,null,'glove','lunch_tray'],['hat','shell',null,'soup_ladle','rusty_fork'],[null,null,null,'cocktail_pick','fork']]
 const lookFor=(j,e)=>({index:j,key:j===15&&key===82?7:key,stage:j===14?stage:0,giant:!e&&kit>=6,elite:e?.elite,snail:e?.snail||0})
 function refresh(){
  const e=tab?fieldEnemies[selected]:null
  current=e?e.visual:selected
  if(kit===7&&current!==1)kit=6
  const look=lookFor(current,e),gear=e?enemyBag(0,{...e,floor:1},{speciesRun:true,lootSeed:917}):kits[kit]?.slice()||Array(7).fill(null)
  if(!e&&kit>=5&&kit!==6)gear[gripSize(look,1)>gripSize(look,0)?4:3]=kit===5?'dock_mallet':'ship_anchor'
  model=build(0,gear,null,look);eyes=[]
  for(const node of model)if(node.name.startsWith('Eye_')){
   const points=new Set(node.faces.filter(f=>f[3]==='09090d').flatMap(f=>f.slice(0,3)))
   for(const p of points)eyes.push([p,...p])
  }
  $('speciesName').style.color=e?rivalTint(e.visual,e.snail,e.elite):nameTints[current]
  $('speciesName').textContent=e?encounterName(e):current===14?turtleStages[stage]+' Turtle':bodies[current][0]
  $('modelStage').hidden=current!==14
  $('modelStage').textContent='Stage '+(stage+1)+' / 5'
  $('modelKit').hidden=!!tab
  $('modelKit').textContent=['No equipment','Cutlery','Glove + tray','Full kit','Pick + fork','Dock Mallet','Gigantism','Ship Anchor'][kit]
  panel.querySelectorAll('[data-form]').forEach((b,j)=>b.setAttribute('aria-pressed',j===selected))
  $('fieldType').textContent=e?(e.elite||e.floor===10?'Mini-Baron / Baron':'Enemy')+' · Lv 1 base stats':master.Spawn[current].Rarity+' · Base stats · '+master.Spawn[current]['Player %']+'% roll'
  $('fieldStats').innerHTML=fieldNumbers(e?wildStats(e):speciesStats(current,stage))
  $('fieldPowers').innerHTML=(e?(e.elite||e.floor===10?[...e.traits,'elite']:e.traits):[starterId(current)]).map(fieldTile).join('')
  $('fieldPowers').scrollTop=0
 }
 function drawModel(t){
  if(!panel.open)return
  for(const [p,x,y] of eyes){p[0]=x+gaze[0]*.088*cos(yaw)*model[0].modelScale;p[1]=y-gaze[1]*.077*model[0].modelScale}
  const scale=model[0].modelScale,ancient=current===14&&stage===4,form=tab&&fieldEnemies[selected].snail
  const size=ancient?.76:form===10?1.54:form===11?1.2:form===12?.89:form?.98:.91
  render(model,img.width,img.height,img.data,z,yaw,.2,size*zoom,t*.001,0,ancient?3.02:form?1.82:min(1.73/zoom,1.7*scale))
  ctx.putImageData(img,0,0)
  requestAnimationFrame(drawModel)
 }
 let resetView,homeYaw
 function select(j){
  resetView?.cancel()
  selected=j;zoom=1
  const e=tab&&fieldEnemies[j]
  yaw=e?.snail===12?-.93:e?.snail?-.64:j===4?-.91:j>=9&&j<15?-.68:-.26
  homeYaw=yaw
  refresh()
 }
 function grid(t){
  tab=t;kit=0;stage=0
  panel.querySelectorAll('[data-list]').forEach((b,i)=>b.setAttribute('aria-pressed',i===tab))
  const list=tab?fieldEnemies:bodies,area=panel.querySelector('.rGrid')
  area.innerHTML=list.map((v,j)=>'<button data-form="'+j+'"><canvas width="216" height="144"></canvas><span>'+(tab?encounterName(v):v[0])+'</span></button>').join('')
  panel.querySelectorAll('[data-form]').forEach((b,j)=>{
   const c=b.querySelector('canvas'),p=c.getContext('2d'),im=p.createImageData(c.width,c.height)
   const e=tab?fieldEnemies[j]:null,i=e?e.visual:j
   b.querySelector('span').style.color=e?rivalTint(i,e.snail,e.elite):nameTints[i]
   const m=build(0,e?enemyBag(0,{...e,floor:1},{speciesRun:true,lootSeed:917}):[],null,lookFor(i,e))
   render(m,c.width,c.height,im.data,new Float32Array(c.width*c.height),e?.snail===12?-.91:e?-.55:i===4?-.85:i>=9&&i<15?-.62:-.23,.19,e?.snail===10?1.55:1,0,3,e?1.72:1.48)
   p.putImageData(im,0,0)
   b.onclick=()=>select(j)
  })
  select(tab?0:chosenBody)
 }
 open.onclick=()=>{
  gaze=[0,0]
  panel.innerHTML='<div class="rHead"><b>Species</b><nav><button data-list="0">Playable · 16</button><button data-list="1">Enemies · '+fieldEnemies.length+'</button></nav><button id="closeModels" aria-label="Close species">x</button></div><div class="rBody"><div class="rGrid"></div><div class="rDetail"><h2 id="speciesName"></h2><div id="fieldType"></div><div class="rScene"><canvas id="rosterCanvas" tabindex="0" aria-label="Drag or use arrow keys to rotate" width="690" height="476"></canvas></div><div class="rTools"><button id="modelKit"></button><button id="modelStage"></button><button id="changeLook">Reroll look</button></div><div id="fieldStats"></div><div id="fieldPowers"></div></div></div>'
  panel.showModal()
  const surface=$('rosterCanvas')
  resetView=previewReturn(surface,()=>yaw,v=>yaw=v,()=>homeYaw)
  ctx=surface.getContext('2d');img=ctx.createImageData(surface.width,surface.height);z=new Float32Array(surface.width*surface.height)
  panel.querySelectorAll('[data-list]').forEach((b,i)=>b.onclick=()=>grid(i))
  grid(0)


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
  $('closeModels').onclick=()=>panel.close()
  refresh();requestAnimationFrame(drawModel)
 }
})()
