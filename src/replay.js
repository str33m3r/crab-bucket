// Capture the last 2.5 seconds of simulation, keeping immutable meshes by reference.
const historyFrames=[]
let replay=null,screening=false
function camEligible(crabs,run){
 const node=run?.path?.at(-1)
 return crabs[0].h<=0 || (crabs[1].h<=0 && crabs[0].h<=15) ||
  !!(run&&(run.floor%10===0||node?.baron||node?.playerCrab||node?.type==='player'||node?.type==='baron'))
}
function captureFight(){
 const actors=pair.map(a=>({...a,next:a.next.slice(),hit:a.hit.slice(),period:a.period.slice(),
  held:a.held?.slice(),poison:a.poison.slice(),burn:a.burn.slice(),
  timed:Object.fromEntries(Object.entries(a.timed).map(([k,q])=>[k,q.map(d=>({...d}))]))}))
 historyFrames.push({actors,tick:t,clock,effects:fx.slice()})
 if(historyFrames.length>26)historyFrames.shift()
}
function startReplay(){
 if(!camEligible(pair,journey)||!historyFrames.length)return
 const frames=historyFrames.slice(),duration=(frames.length-1)*.1
 replay={frames,duration,age:0,dir:pair[0].h<=0?-1:1,notice:$('notice').textContent}
 $('notice').innerHTML=crabFont('CRAB CAM')+' · SLOW MOTION'
 $('go').hidden=false;$('go').disabled=false;$('go').className='';$('go').textContent='Skip'
 $('openPack').disabled=true
}
function finishReplay(){
 if(!replay)return
 $('notice').textContent=replay.notice
 replay=null;endAge=0;shake=9
 $('go').textContent=journey?'':'Rematch';ui()
}
function playReplay(dt){
 const r=replay
 r.age+=dt/1000
 // Run at 60%, easing down to 28% for the last half second.
 const time=r.age*.52
 if(time>r.duration+.61){finishReplay();return}
 const i=min(r.frames.length-1,Math.floor(time*10)),f=r.frames[i],to=r.frames[i+1]||f
 const live={pair,t,state,sim,fx,clock,actor,fall,spooky}
 try{
  screening=true;pair=f.actors;t=f.tick;fx=f.effects;state='live'
  sim=r.frames[0].tick+min(time,r.duration)*10
  clock=f.clock+(to.clock-f.clock)*min(1,time*10-i)
  const u=min(1,time/max(.01,r.duration))
  const hit=ease(min(1,max(0,(time-r.duration)/.39)))
  const zoom=1+.52*hit
  g.save()
  g.translate(720,416);g.scale(zoom,zoom)
  g.translate(-720-r.dir*165*hit,-416-45*hit)
  g.drawImage(bg,0,0);pair.forEach(fighter);impact();g.restore()
  hud()
  box(583,265,274,7,3,navy)
  if(u>0)box(583,265,274*u,7,Math.min(3,137*u),gold)
 }finally{
  ;({pair,t,state,sim,fx,clock,actor,fall,spooky}=live)
  screening=false
 }
}
