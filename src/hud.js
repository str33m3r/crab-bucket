const nameTints=['#ffffff','#ffba61','#e4daff','#76c6ff','#ffc689','#bef5ff','#efaafa','#e1bb93','#ff7084','#ebd4ae','#ff9dcf','#86ef97','#ff867f','#88aaff','#c3eb72','#cc9eff']
// Keep character colors consistent in both boss roles and in the field guide.
const encounterTints=[null,'#ffffff','#ffab49','#bc91ff','#ffe36a','#62ffdb','#90eaff','#ff6575','#ff6575','#c89aff','#ffda49','#e7beff','#83ceef','#b9ff54',
 '#efbd80', // The Codfather
 '#83bbee', // Loan Shark
 '#ff81c5', // Squid Vicious
 '#dba075', // Rock Bottom
 '#a79aff', // Cyclops
 '#ff6166'] // Red Snapper
function rivalTint(index,form,elite){
 if(encounterTints[form])return encounterTints[form]
 if(elite)return index===11?'#29e3d6':'#ff5166'
 return nameTints[index]||cream
}
function panel(a,i){
 let x=i?980.95:31.05
 box(x,16,428,216,32,navy,cream,4.5)
 const name=a.snail?encounterName(a):a.look?.index===14?turtleStages[a.look.stage]+' Turtle':bodies[a.look?.index]?.[0]||names[a.k]
 const rival=journey?.path?.at(-1)
 const title=(!i&&journey?.crabName?journey.crabName:i&&(rival?.playerCrab||rival?.elite)?encounterName(rival):name).toUpperCase()
 g.font='1000 43px "Arial Black",Impact,system-ui,sans-serif'
 const extent=g.measureText(title)
 const size=min(43,Math.floor(43*376/max(1,extent.width,(extent.actualBoundingBoxLeft||0)+(extent.actualBoundingBoxRight||0))))
 label(title,x+214,50,size,i?rivalTint(a.model[0].species,a.snail,rival?.elite):nameTints[a.model[0].species]||cream,'#020920',6)
 const fontSize=a.snail===11||a.next?.length===8?15:20
 function meter(row,key,ratio,text,health=false){
  const y=a.snail===3?106+row*63:a.snail?97+row*46:97+row*42

  box(x+19,y-16,390,32,15,'#020d21',cream,3.5)
  const width=384*min(1,max(0,ratio))
  if(width)box(x+22,y-13,width,26,12,a.snail&&row===2?grad(g,y-13,26,'#a4ffff','#54e6ec','#27bacf'):health?grad(g,y-13,26,'#96ff11','#25ef06','#16ba0c'):grad(g,y-13,26,'#ffea33','#ffce00'))
  if(health&&a.enrageAt&&!a.enraged){
   const mark=x+22+384*a.enrageAt/100
   for(const offset of [-14,14])box(mark-4,y+offset-4,8,8,2,'#ed283e',cream,2)
  }
  const value=(key+' '+text.toUpperCase()).trim()
  g.save()
  g.font='1000 '+fontSize+'px "Arial Black",Impact,system-ui,sans-serif'
  g.textBaseline='alphabetic';g.textAlign='left';g.lineJoin='round'
  const m=g.measureText(value),cx=x+214+((m.actualBoundingBoxLeft||0)-(m.actualBoundingBoxRight||m.width))/2
  const cy=y+((m.actualBoundingBoxAscent||15)-(m.actualBoundingBoxDescent||0))/2
  g.lineWidth=5;g.strokeStyle='#04101c';g.strokeText(value,cx,cy)
  g.fillStyle=cream;g.fillText(value,cx,cy);g.restore()
 }
 meter(0,'HP',a.h/a.maxHP,max(0,a.h)+'/'+a.maxHP,true)
 if(a.snail===11){
  for(const [slot,j] of [0,1,3,4,2].entries()){
   const stun=j===2,bx=x+19+slot%2*198,by=118+Math.floor(slot/2)*29,bw=stun?390:192
   const left=max(0,a.next[j]-max(0,sim)),w=(bw-4)*max(0,1-left/a.period[j])
   box(bx,by,bw,24,10,'#020d21',cream,2)
   if(w>1)box(bx+2,by+2,w,20,min(8,w/2),stun?'#ffbf20':'#ac76ef')
   const txt=(stun?'STUN':'POISON '+(slot+1))+'  '+(Math.ceil(left)/10).toFixed(1)+'S'
   g.save();g.font='1000 '+fontSize+'px "Arial Black",Impact,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle'
   const metrics=g.measureText(txt)
   label(txt,bx+bw/2+((metrics.actualBoundingBoxLeft||0)-(metrics.actualBoundingBoxRight||0))/2,by+12+((metrics.actualBoundingBoxAscent||0)-(metrics.actualBoundingBoxDescent||0))/2,fontSize,cream,'#020920',3);g.restore()
  }
 }else if(a.next.length===8){
  for(let j=0;j<a.next.length;j++){
   const left=x+19+(j%2)*198,top=117+Math.floor(j/2)*22
   if(a.support?.[j])continue
   const remaining=max(0,a.next[j]-max(0,sim))
   const barLeft=a.shared?.[j]?x+19:left,barWidth=a.shared?.[j]?390:192
   box(barLeft,top,barWidth,19,8,'#020d21',cream,1.8)
   const w=(barWidth-4)*max(0,1-remaining/a.period[j])
   if(w>1)box(barLeft+2,top+2,w,15,min(7,w/2),'#ffda19')
   label((a.shared?.[j]?(j-j%2+1)+'+'+(j-j%2+2):j+1)+'   '+(a.shields?.[j]?'BLOCK':(Math.ceil(remaining)/10).toFixed(1)+'S'),barLeft+barWidth/2,top+10,fontSize,cream,'#020920',3)
  }
 }else for(let j=0;j<(a.singleAttack?1:2);j++){
  if(a.support?.[j])continue
  const remaining=max(0,a.next[j]-max(0,sim))
  meter(a.singleAttack?1:a.shared?.[j]?1.5:j+1,a.singleAttack?'ATK':a.shared?.[j]?'2H':j?'R':'L',1-remaining/a.period[j],a.shields?.[j]?'BLOCK':(Math.ceil(remaining)/10).toFixed(1)+'s')
 }
 if(a.snail===9||a.snail===13||a.snail===10)meter(2,'THORNS',1,a.enraged?'2X':'')

 else if(a.barrageCharge!=null&&!(sim<a.hideEnd))meter(2,'BONE BARRAGE',a.barrageCharge/3,a.barrageCharge===2?'NEXT HIT':a.barrageCharge+'/3')
 else if(a.snail===15)meter(2,'INTEREST',a.bonus/(a.enraged?60:30),'+'+a.bonus+'% ATK')
 else if(a.snail===16||a.snail===14){
  const period=a.pulsePeriod||(a.snail===16?70:80),elapsed=(t-(a.pulseStart||0))%period
  meter(2,a.snail===16?'INK':'BARRIER',elapsed/period,((period-elapsed)/10).toFixed(1)+'S')
 }
 else if(a.snail===17)meter(2,'ARMOR',a.def/80,Math.round(a.def)+' DEF')
 else if(a.snail===19)meter(2,'BURN',(a.scorchHits||0)/3,(a.scorchHits||0)+'/3')
 else if(a.snail===18||a.snail===12){
  const hits=a.enraged?2:3,laser=a.snail===18,charge=laser?(a.beamCount||0)%hits:a.charge
  meter(2,laser?'LASER':'SLAM',charge/hits,charge===hits-1?'NEXT HIT':charge+'/'+hits)
 }

 else if(a.snail&&a.snail!==3&&a.snail<9){
  const left=a.hideEnd?max(0,a.hideEnd-sim):0
  if(left>0)meter(2,'-50% DMG',min(1,left/15),(left/10).toFixed(1)+'S')
  else meter(2,a.snail===5?'URCHIN':'SHELL',(a.taps||0)/4,(a.taps||0)+'/4')
 }
 if(!a.snail||a.snail===3||a.resolve||a.immune)box(x+19,a.snail?213:207,390,7,3,'#374972')
 if(a.resolve||a.immune)box(x+19,a.snail?213:207,390*(a.immune?a.immune/30:a.resolve/40),7,3,a.immune?gold:'#64e4ff')
 if(state!=='done'){
 const statuses=statusList(a)
 const columns=Math.max(8,Math.ceil(statuses.length/2)),step=(i?-1:1)*Math.min(55,376/Math.max(1,Math.min(columns,statuses.length)-1))
 statuses.forEach(([type,value],j)=>{
  g.save();g.translate(0,j>=columns?69:16)
  drawStatus(x+(i?400:26)+step*(j%columns),type,value,undefined,type==='Haste'&&!!(a.ramp||a.frenzyCount));g.restore()
 })
 }
}
// Effects own their display. Sources (items, gear or passives) never select HUD art.
function statusList(a){
 const seconds=n=>Math.ceil(n/10)
 const remaining=queue=>queue.length?seconds(queue[queue.length-1]-t+1):0
 const permanent=a.snail===10||a.snail===9||a.snail===13||a.snail===5
 const ready=(a.species===9||a.look?.index===9||hasTrait(a,'starter_living_fossil'))&&!a.revived&&!(a===pair[0]&&journey?.revived)
 return [['High Tide',a.enraged?Infinity:0],['Living Fossil',ready?1:0],['Thorns',permanent?Infinity:0],['Invulnerable',seconds((a.moonUntil||0)-t)],['Invincible',seconds((a.invincibleUntil||0)-t)],['Resolve',seconds(a.immune)],['Freeze',seconds(a.cold)],['Poison',remaining(a.poison)],['Burn',remaining(a.burn)],
  ['Chill',a.chill],['Bleed',a.bleed],['Stun',seconds(a.stun)],['Silence',seconds(a.silence)],
  ['Haste',a.ramp||a.frenzyCount?hasteBonus(a):seconds(Math.max(a.caffeine||0,(a.timed.Haste||[]).reduce((n,d)=>n+d.ticks,0)))],['Barrier',a.barrier],...Object.entries(a.timed).filter(([key])=>key!=='Haste'&&!(permanent&&key==='Thorns')).map(([key,queue])=>[key,seconds(queue.reduce((n,d)=>n+d.ticks,0))])].filter(([,value])=>value>0)
}
function drawBaronEntrance(node,remaining){
 const tint=rivalTint(node.visual,node.snail,node.elite)
 const appear=ease((1-remaining)/.17)
 g.save()
 g.globalAlpha=appear*ease(remaining/.18)
 g.translate(720,596+10*(1-appear))
 label('BUCKET BARON',0,-44,24,gold,navy,8)
 punchText(encounterName(node),55,['#fffce7',tint,tint,tint,navy])
 g.restore()
}
function hud(){
 const logo=document.querySelector('main header h1')
 if(logo&&(logo.style.visibility==='hidden')!==screening)logo.style.visibility=screening?'hidden':''
 pair.forEach(panel)
 const enemy=pair[1],age=sim-enemy.enragedAt
 if(enemy.enraged&&enemy.h>0&&age>=0&&age<12&&state!=='done'){
  g.save()
  g.globalAlpha=min(1,(12-age)/4)
  g.translate(1220,337-(shoeMotion?.matches?0:age*2))
  punchText('HIGH TIDE!',50,'red')
  g.restore()
 }
 if(journey){box(619,134,202,44,14,navy,cream,3);label('FLOOR '+journey.floor,720,157,27,cream,'#00091f',4)}

 if(state==='live'&&pair[1].entrance)drawBaronEntrance(journey.path.at(-1),pair[1].entrance)
 if(state==='paused'||state==='done'&&endAge>1.35||screening){
 let msg=state==='paused'?'PAUSED':state==='live'?'CRAB CAM':pair.every(a=>a.h<=0)?'TWO CRABS, ONE GRAVE':pair[0].h>0?'VICTORY!':'DEFEAT'
 if(state==='done'&&!screening&&!replay){
  const heal=pair[0].heartHeal
  if(heal!=null&&endAge>=2.05){
   const lift=ease((endAge-2.05)/.48)
   g.save()
   g.translate(300,288-22*lift)
   const barrier=pair[0].heartBarrier
   if(heal||!barrier)punchText(heal?'+'+heal+' HP':'FULL HP',54,'green')
   if(barrier){
    if(heal)g.translate(0,48)
    punchText('+'+barrier+' BARRIER',40,'resolve')
   }
   g.restore()
  }
  const u=min(1,(endAge-1.35)*4)
  g.save();g.translate(720,392);g.scale(1+.23*(1-u),1+.23*(1-u));g.rotate(-.045)
  punchText(msg,msg.length>14?85:174,pair[0].h>0?'green':'red')
  g.restore();return
 }
 if(msg==='CRAB CAM')return drawCamTitle()
 let w=282
 box(720-w/2,190,w,59,20,navy,cream,3);label(msg,720,222,36,gold)
 }
}
