// One countdown per effect. Each dose retains its own power and queues behind prior doses.
const timedTypes=['Slow','Weakness','Armor Break','Blind','Regen','Thorns']
function strength(a,key){return a.timed[key]?.[0].power||0}
function speedFactor(a){return (1+(a.ramp||0)*(a.species===10?.02:.01))*Math.max(.01,1-strength(a,'Slow')/100)}
function giveTimed(a,r){
 const key=r.Effect,prior=speedFactor(a)
 const queue=a.timed[key]??=[]
 queue.push({ticks:r.Seconds*10,power:r.Power})
 if(key==='Slow')scaleTimers(a,prior/speedFactor(a))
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
 const unit={Slow:'% slower',Weakness:'% less attack damage','Armor Break':'% less defense',Blind:'% miss chance',Regen:' HP/sec',Thorns:' damage returned'}
 return r.Effect+' · '+r.Power+unit[r.Effect]+' · '+r.Seconds+'s'
}
