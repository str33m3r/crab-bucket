const nameTints=['#ffffff','#ffba61','#e4daff','#76c6ff','#ffc689','#bef5ff','#efaafa','#e1bb93','#ff7084','#ebd4ae','#ff9dcf','#86ef97','#ff867f','#88aaff','#c3eb72','#cc9eff']
function rivalTint(index){return nameTints[index]||cream}
function panel(a,i){
 let x=i?980.95:31.05
 box(x,16,428,216,32,navy,cream,4.5)
 const name=a.snail?encounterName(a):a.look?.index===14?turtleStages[a.look.stage]+' Turtle':bodies[a.look?.index]?.[0]||names[a.k]
 const rival=journey?.path?.at(-1)
 const title=(!i&&journey?.crabName?journey.crabName:i&&(rival?.playerCrab||rival?.elite)?encounterName(rival):name).toUpperCase()
 g.font='1000 43px "Arial Black",Impact,system-ui,sans-serif'
 const extent=g.measureText(title)
 const size=min(43,Math.floor(43*376/max(1,extent.width,(extent.actualBoundingBoxLeft||0)+(extent.actualBoundingBoxRight||0))))
 label(title,x+214,50,size,i?rivalTint(a.model[0].species):a.model[0].species===0?'#ffffff':cream,'#020920',6)
 function meter(row,key,ratio,text,health=false){
  const y=(a.snail===3||a.snail===9)?106+row*63:a.snail?97+row*46:97+row*42

  box(x+19,y-16,390,32,15,'#020d21',cream,3.5)
  const width=384*min(1,max(0,ratio))
  if(width)box(x+22,y-13,width,26,12,a.snail&&row===2?grad(g,y-13,26,'#a4ffff','#54e6ec','#27bacf'):health?grad(g,y-13,26,'#96ff11','#25ef06','#16ba0c'):grad(g,y-13,26,'#ffea33','#ffce00'))
  const value=key+'  '+text.toUpperCase()
  g.save()
  g.font='1000 20px "Arial Black",Impact,system-ui,sans-serif'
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
   label((stun?'STUN':'POISON '+(slot+1))+'   '+(Math.ceil(left)/10).toFixed(1)+'S',bx+bw/2,by+12,15,cream,'#020920',3)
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
   label((a.shared?.[j]?(j-j%2+1)+'+'+(j-j%2+2):j+1)+'   '+(a.shields?.[j]?'BLOCK':(Math.ceil(remaining)/10).toFixed(1)+'S'),barLeft+barWidth/2,top+10,15,cream,'#020920',3)
  }
 }else for(let j=0;j<(a.singleAttack?1:2);j++){
  if(a.support?.[j])continue
  const remaining=max(0,a.next[j]-max(0,sim))
  meter(a.singleAttack?1:a.shared?.[j]?1.5:j+1,a.singleAttack?'ATK':a.shared?.[j]?'2H':j?'R':'L',1-remaining/a.period[j],a.shields?.[j]?'BLOCK':(Math.ceil(remaining)/10).toFixed(1)+'s')
 }
 if(a.snail===10)meter(2,'PUFF',a.inflated?1:1-a.h/a.maxHP,a.inflated?'REFLECT 2':'AT HALF HP')
 else if(a.snail===12)meter(2,'SLAM',a.charge/3,a.charge===2?'NEXT HIT':a.charge+'/3')
 else if(a.snail===5)meter(2,'RIDER',1,'SEA URCHIN NEXT')
 else if(a.snail&&a.snail!==3&&a.snail<9){
  const left=a.hideEnd?max(0,a.hideEnd-sim):0
  if(left>0)meter(2,'HIDING',min(1,left/15),(left/10).toFixed(1)+'S   −50% DMG')
  else meter(2,'SHELL',(a.taps||0)/4,(a.taps||0)+'/4')
 }
 if(!a.snail||a.snail===3||a.snail===9||a.resolve||a.immune)box(x+19,a.snail?213:207,390,7,3,'#374972')
 if(a.resolve||a.immune)box(x+19,a.snail?213:207,390*(a.immune?a.immune/30:a.resolve/40),7,3,a.immune?gold:'#64e4ff')
 if(state!=='done'){
 const statuses=statusList(a)
 const step=(i?-1:1)*Math.min(55,376/Math.max(1,Math.min(8,statuses.length)-1))
 statuses.forEach(([type,value],j)=>{
  g.save();g.translate(0,j>=8?69:16)
  drawStatus(x+(i?400:26)+step*(j%8),type,value);g.restore()
 })
 }
}
// Effects own their display. Sources (items, gear or passives) never select HUD art.
function statusList(a){
 const seconds=n=>Math.ceil(n/10)
 const remaining=queue=>queue.length?seconds(queue[queue.length-1]-t+1):0
 return [['Freeze',seconds(a.cold)],['Poison',remaining(a.poison)],['Burn',remaining(a.burn)],
  ['Chill',a.chill],['Bleed',a.bleed],['Stun',seconds(a.stun)],['Silence',seconds(a.silence)],
  ['Haste',seconds(Math.max(a.caffeine||0,(a.timed.Haste||[]).reduce((n,d)=>n+d.ticks,0)))||a.ramp],['Barrier',a.barrier],...Object.entries(a.timed).filter(([key])=>key!=='Haste').map(([key,queue])=>[key,seconds(queue.reduce((n,d)=>n+d.ticks,0))])].filter(([,value])=>value>0)
}
function hud(){
 pair.forEach(panel)
 if(journey){box(619,134,202,44,14,navy,cream,3);label('FLOOR '+journey.floor,720,157,27,cream,'#00091f',4)}

 if(state==='paused'||state==='done'&&endAge>1.35||screening){
 let msg=state==='paused'?'PAUSED':state==='live'?'CRAB CAM':pair.every(a=>a.h<=0)?'TWO CRABS, ONE GRAVE':pair[0].h>0?'VICTORY!':'DEFEAT'
 if(state==='done'&&!screening&&!replay){
  const u=min(1,(endAge-1.35)*4)
  g.save();g.translate(720,392);g.scale(1+.23*(1-u),1+.23*(1-u));g.rotate(-.045)
  punchText(msg,msg.length>14?85:174,pair[0].h>0?'green':'red')
  g.restore();return
 }
 let w=282
 box(720-w/2,190,w,59,20,navy,cream,3);label(msg,720,222,36,gold)
 }
}
