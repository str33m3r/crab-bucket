// One countdown per effect. Each dose retains its own power and queues behind prior doses.
const timedTypes=['Slow','Weakness','Armor Break','Blind','Regen','Thorns']
function strength(a,key){return a.timed[key]?.[0].power||0}
// d already includes permanent speed. Apply only the change in total rate.
function hasteBonus(a){
 const perHit=hasTrait(a,'starter_undercurrent')?2:hasTrait(a,'starter_frenzy')?1:0
 return (a.rageSpeed||0)+(a.ramp||0)*perHit+(a.frenzyCount||0)+(a.caffeine?25:0)+strength(a,'Haste')
}
function speedFactor(a){
 const permanent=100+(a.speedBonus||0),extra=hasteBonus(a)
 return Math.max(10,permanent+extra)/Math.max(10,permanent)*Math.max(.01,1-(strength(a,'Slow')+(a.chill||0))/100)
}
function giveTimed(a,r){
 if(r.Effect==='Blind'&&a.gear?.[0]==='diving_goggles')return
 const key=r.Effect,prior=speedFactor(a)
 const queue=a.timed[key]??=[]
 queue.push({ticks:r.Seconds*10,power:r.Power})
 if(key==='Slow'||key==='Haste')scaleTimers(a,prior/speedFactor(a))
}
function advanceEffects(a,i){
 const prior=speedFactor(a)
 for(const key of Object.keys(a.timed)){
  const queue=a.timed[key],dose=queue[0]
  if(!--dose.ticks){
   queue.shift()
   if(!queue.length)delete a.timed[key]
  }
  if(key==='Regen'&&dose.ticks%10===0&&a.h>0){
   const chain=new Set(),gain=healCrab(a,dose.power,chain)
   if(gain){pop(i,'+'+gain,'#88ff77');trigger(i,'Heal',chain)}
  }
 }
 if(prior!==speedFactor(a))scaleTimers(a,prior/speedFactor(a))
}
function timedLabel(r){
 if(r.Effect==='Thorns')return 'Thorns · 1 damage per 10 DEF (min 1) · '+r.Seconds+'s'
 const unit={Slow:'% slower',Weakness:'% less attack damage','Armor Break':'% less defense',Blind:'% miss chance',Regen:' HP/sec',Thorns:' damage returned'}
 return r.Effect+' · '+r.Power+unit[r.Effect]+' · '+r.Seconds+'s'
}
