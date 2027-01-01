function hurt(i,value,color,periodic=false,burst=false,reflected=false,cause='Attack'){
 if(pair[i].moonUntil>t||pair[i].invincibleUntil>t){if(!periodic)pop(i,'IMMUNE','#a7daff');return 0}
 const a=pair[i],shield=Math.min(a.barrier,value)
 a.barrier-=shield
 const tucked=a.snail&&t<a.hideEnd
 const n=tucked?Math.ceil((value-shield)/2):value-shield
 const source=pair[1-i]
 if(source?.gear?.[1]==='nautilus_shell'&&source.h>0&&n>0){
  // Carry fractional points across small hits, including poison and burn.
  const credit=(source.shellCredit||0)+Math.min(Math.max(a.h,0),n)*15
  source.barrier+=Math.floor(credit/100)
  source.shellCredit=credit%100
 }
 // Only HP actually lost counts. Keep fractional credit across hits and never reflect a reflection.
 if(!reflected&&a.gear?.[1]==='puffer_shell'&&source?.h>0&&n>0){
  const credit=(a.spineCredit||0)+15*Math.min(Math.max(a.h,0),n)
  a.spineCredit=credit%100
  if(credit>=100)hurt(1-i,Math.floor(credit/100),'#ff9944',false,true,true)
 }
 if(a.h>0&&n>=a.h)a.deathCause=reflected?'Reflected damage':cause
 a.h-=n
 if(a.enrageAt&&!a.enraged&&a.h>0&&a.h*100<=a.maxHP*a.enrageAt)enrage(a)
 if(a.snail===10&&!a.inflated&&a.h>0&&a.h<=a.maxHP/2){
  a.inflated=true;a.inflateAt=t
  pop(i,'PUFF UP','#ffb922')
 }
 if(a.snail&&a.snail!==3&&a.snail<9&&n&&!periodic&&!burst&&!tucked&&a.h>0){
  a.taps=(a.taps||0)+1
  if(a.taps===4){
   a.taps=0;a.hideEnd=t+15
   if(!a.stun&&!a.silence&&a.snail===4)applyPower(i,{Effect:'Heal',Power:3})
   if(!a.stun&&!a.silence&&(a.snail===7||a.snail===8))applyPower(i,{Effect:'Poison',Power:2,Seconds:2})
  }
 }
 if(!periodic&&!burst)cue(n?color==='#ffcf32'?'Crit':'Hit':'Block')
 if(n&&!periodic&&hasTrait(a,'starter_undercurrent')&&a.ramp)changeRamp(a,Math.ceil(a.ramp/2))
 pop(i,n?'-'+n:'BLOCK',color)
 return n
}
function enrage(a){
 a.enraged=true
 a.enragedAt=t
 if(a.snail===7||a.snail===8)a.bonesThorns=true
 else if(!a.snail||a.snail===11){
  const prior=speedFactor(a)
  a.rageSpeed=a.snail===11?30:25
  scaleTimers(a,prior/speedFactor(a))
 }else if(a.snail===12)a.charge=Math.min(1,a.charge)
 else if(a.snail===18)a.beamCount=Math.min(1,(a.beamCount||0)%3)
 else if(a.snail===17){
  a.def+=40
  if(a.initialDefense!=null)a.initialDefense+=40
 }else if(a.snail===15){
  a.atk=a.atk.map(n=>Math.round(n*(100+2*a.bonus)/(100+a.bonus)))
  a.bonus*=2
 }else if(a.snail===14||a.snail===16){
  // Carry the completed fraction of the current cooldown into the faster cycle.
  const normal=a.snail===14?80:70
  a.pulsePeriod=a.snail===14?50:40
  a.pulseStart=t-Math.floor((t%normal)*a.pulsePeriod/normal)
 }
}
function trigger(i,event,chain=new Set(),hand=-1,excess=0){
 let a=pair[i]
 // Keep the same chain for both fighters. Each physical copy rolls once.
 // Silence locks consumables. Stun suppresses reactions except initial Resolve.
 if(a.h<=0||a.stun)return
 if(event==='Block'&&a.gear?.slice(5,7).includes('ham_nail'))applyPower(i,{Effect:'Bleed',Power:1},chain)
 if(event==='Dodge'){
  if(a.gear?.[2]==='hermit_slippers')applyPower(i,{Effect:'Heal',Power:3},chain)
  if(a.gear?.[2]==='moon_boots'){
   a.moonSteps=((a.moonSteps||0)+1)%3
   if(!a.moonSteps){a.moonUntil=t+10;pop(i,'MOONWALK','#a7daff')}
  }
 }
 for(let p of a.abilities){
  if(p.Trigger!==event||p.ready>t||chain.has(p)||chain.size>=32)continue
  if(a.stun||a.h<=0)break
  if(tentacles.includes(p.slot)){
   if(event==='Block'&&p.slot!==hand)continue
   if((event==='Hit'||event==='Crit')&&p.slot!==tentacles[hand])continue
  }
  chain.add(p)
  if(roll()*100>=p.Chance)continue
  p.ready=t+Math.ceil(p.Cooldown*10)
  if(event==='Overheal'){a.barrier+=overhealBarrier(p,excess);continue}
  if(event==='Freeze or stun'){a.resolve+=p.Power;continue}
  applyPower(i,p,chain)
 }
}
// Preserve progress on both timers when caffeine starts or expires.
function scaleTimers(a,factor){
 a.next=a.next.map(x=>t+Math.max(0,x-t)*factor)
 a.period=a.period.map(x=>x*factor)
}
function drinkCoffee(a,r,chain){
 const gain=healCrab(a,r.Power,chain)
 a.cold=0
 const prior=speedFactor(a)
 a.caffeine+=r.Seconds*10
 scaleTimers(a,prior/speedFactor(a))
 return gain
}
function applyPower(i,p,chain=new Set()){
 const a=pair[i],b=pair[1-i],q=p.Power+(p.Effect==='Poison'?(a.venomBonus||0):0),d=p.Seconds*10
 if(p.Effect==='Invincible'){
  const prior=speedFactor(a)
  a.invincibleUntil=Math.max(a.invincibleUntil||0,t+d)
  a.stun=a.cold=a.silence=a.silentTime=a.bleed=a.chill=0
  a.poison=[];a.burn=[]
  for(const key of ['Slow','Weakness','Armor Break','Blind'])delete a.timed[key]
  scaleTimers(a,prior/speedFactor(a))
  pop(i,'INVINCIBLE','#ffcf23')
  return
 }
 if(b.invincibleUntil>t&&['Stun','Freeze','Silence','Bleed','Poison','Burn','Slow','Weakness','Armor Break','Blind'].includes(p.Effect))return
 if(p.Effect==='Blind'&&b.gear?.[0]==='diving_goggles'){pop(1-i,'IMMUNE','#7afaff');return}
 if(p.Effect==='Haste')return giveTimed(a,p)
 if(timedTypes.includes(p.Effect))cue(p.Effect)
 if(timedTypes.includes(p.Effect))return giveTimed(['Regen','Thorns'].includes(p.Effect)?a:b,p)
 switch(p.Effect){
  case 'Coffee':{
   const frozen=a.cold,gain=drinkCoffee(a,p,chain)
   pop(i,(frozen?'THAW  ':'')+'+'+gain+' HP','#ffdf65')
   if(gain)trigger(i,'Heal',chain)
   break
  }
 case 'Heal':{let n=healCrab(a,q,chain);pop(i,'+'+n,'#86ff76');if(n)trigger(i,'Heal',chain);break}
 case 'Barrier':a.barrier+=q;pop(i,'+'+q,'#8affff');break
 case 'Damage':if(hurt(1-i,q,undefined,false,false,false,'Item effect'))trigger(1-i,'Hurt',chain);break
 case 'Poison':case 'Burn':{
  cue(p.Effect)
  const burn=p.Effect==='Burn',queue=burn?b.burn:b.poison
  if(!burn)b.venom=queue.length?Math.max(b.venom,q):q
  else b.fire=queue.length?Math.max(b.fire,q):q
  for(let j=0;j<p.Seconds;j++)queue.push((queue.at(-1)??(t-1))+10)
  if(!burn)trigger(i,'Poison',chain)
  break}
 case 'Stun':case 'Freeze':
  if(!b.immune){
   cue(p.Effect)
   if(p.Effect==='Stun'&&!b.stun){
    b.stunStart=t
    b.stunPose=[0,1].map(j=>swing(b,j))
   }
   b.held=b.next.map((_,j)=>b.next[j]-sim<=2.8?swing(b,j):0)
   // Resolve is gained on contact, before the new stun suppresses passives.
   trigger(1-i,"Freeze or stun",chain)
   if(p.Effect==='Stun')b.stun+=d;else b.cold+=Math.round(d)
  }break
 case 'Silence':if(!b.quiet)cue('Silence');if(!b.quiet)b.silence=Math.min(50-b.silentTime,b.silence+d);break
 case 'Bleed':b.bleed+=q;if(b.bleed>=5){cue('Hemorrhage');const bursts=Math.floor(b.bleed/5);b.bleed%=5;if(hurt(1-i,Math.ceil(b.maxHP*.10)*bursts,'#ef1932',false,true,false,'Bleed'))trigger(1-i,'Hurt',chain)}break
 }
}
function locked(i){
 const a=pair[i]
 a.poison=a.poison.filter(x=>{if(x>t)return true;hurt(i,a.venom,'#b760ff',true,false,false,'Poison');return false})
 a.burn=a.burn.filter(x=>{if(x>t)return true;hurt(i,Math.ceil(a.maxHP*a.fire/100)*(pair[1-i].snail===19&&pair[1-i].enraged?2:1),'#ff9933',true,false,false,'Burn');return false})
 if(a.quiet)a.quiet--
 if(a.silence){a.silentTime++;if(!--a.silence){a.quiet=20;a.silentTime=0}}
 if(a.immune)a.immune--
 if(a.stun||a.cold){
  if(a.stun)a.stun--;if(a.cold)a.cold--
  a.next=a.next.map(x=>x+1)
  if(++a.resolve>=40){a.cold=a.stun=a.resolve=0;a.immune=30;pop(i,'RESOLVE')}
  return true
 }
 if(a.snail&&t<a.hideEnd){a.next=a.next.map(x=>x+1);return true}
 a.resolve=Math.max(0,a.resolve-.5)
 return false
}
function healingPower(crab,amount){
 const base=hasTrait(crab,'starter_resilience')?amount*1.25:amount
 return crab.gear?.[0]==='chef_hat'?Math.round(base*1.3):Math.floor(base)
}
function healingAmount(crab,amount){return Math.max(0,Math.min(healingPower(crab,amount),(crab.maxHP??100)-crab.h))}
function overhealBarrier(effect,excess){return Math.floor(excess*effect.Power/100)}
function healCrab(crab,amount,chain=new Set()){
 const gain=healingAmount(crab,amount)
 amount=healingPower(crab,amount)
 crab.h+=gain
 if(gain<amount&&crab.abilities){
  const i=pair.indexOf(crab)
  if(i>=0)trigger(i,'Overheal',chain,-1,amount-gain)
 }
 return gain
}
