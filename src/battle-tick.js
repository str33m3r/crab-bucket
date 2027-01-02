function pop(i,msg,color='#fff4cf'){
let crit=/^-\d+!$/.test(msg),a=pair[i]
if(msg==='DODGE')a.evade=t
else if(msg.startsWith('-')){a.flinch=t;shake=crit?10:1.5}
fx.push({i,msg,color,start:t,crit,slot:fx.filter(f=>f.i===i&&t-f.start<6).length%3})
}
function changeRamp(a,count){
 const prior=speedFactor(a)
 a.ramp=count
 scaleTimers(a,prior/speedFactor(a))
}
function thornDamage(a){
 const defense=(a.def||0)*(1-(a.timed?strength(a,'Armor Break'):0)/100)
 return Math.max(1,Math.floor(defense/10))*(a.snail===10&&a.enraged?2:1)
}
function shoreHit(i,chain,hand){
 const a=pair[i],b=pair[1-i]
 if(!a.stun&&!a.silence){
  if(a.snail===11&&hand===2)applyPower(i,{Effect:'Stun',Power:0,Seconds:1},chain)
  else if((a.snail===11||a.snail===3)&&roll()<.25)applyPower(i,{Effect:'Poison',Power:2,Seconds:3},chain)
  if(a.snail===6&&++a.iceHits%3===0)applyPower(i,{Effect:'Freeze',Power:0,Seconds:1},chain)
 }
 if((b.snail===10||b.snail===9||b.snail===13||b.snail===5)&&hurt(i,thornDamage(b),b.snail===10?'#ffb922':'#db81ff',false,true,false,'Thorns'))trigger(i,'Hurt',chain)
 if(b.snail===13&&a.h>0)applyPower(1-i,{Effect:'Poison',Power:1,Seconds:2},chain)
}
function speciesHit(i,crit,chain=new Set()){
 const a=pair[i],b=pair[1-i]
 // Resolve both speed mutations independently so only Undercurrent loses stacks.
 if(hasTrait(a,'starter_frenzy')&&hasTrait(a,'starter_undercurrent')){
  const prior=speedFactor(a)
  a.frenzyCount=(a.frenzyCount||0)+1
  scaleTimers(a,prior/speedFactor(a))
 }
 for(const id of new Set([a.starter,...(a.mutations||[])]))switch(id){
 case 'starter_frenzy':case 'starter_undercurrent':
  if(id==='starter_frenzy'&&hasTrait(a,'starter_undercurrent'))break
  changeRamp(a,Math.min(i?(hasTrait(a,'starter_frenzy')?50:25):Infinity,(a.ramp||0)+1))
  break
 case 'starter_chill':{
  if(b.invincibleUntil>t)break
  const slow=(b.chill||0)+5
  const prior=speedFactor(b)
  b.chill=slow>=25?0:slow
  scaleTimers(b,prior/speedFactor(b))
  if(slow>=25)applyPower(i,{Effect:'Freeze',Seconds:2},chain)
  break}
 case 'starter_knockout':if(crit)applyPower(i,{Effect:'Stun',Seconds:1.5},chain);break
 case 'starter_lacerate':if(roll()<.30)applyPower(i,{Effect:'Bleed',Power:1},chain);break
 }
}
function livingFossil(a,i){
 if((a.species!==9&&a.look?.index!==9&&!hasTrait(a,'starter_living_fossil'))||a.h>0||a.revived||(!i&&journey?.revived))return
 a.revived=true;a.rise=0;a.h=0;recovery={age:0}
}
function restoreFossil(a,i){
 if(a.rise==null)return
 delete a.rise;delete a.knocked;a.reviveAt=t
 a.h=Math.ceil(a.maxHP/2)
 if(!i&&journey){journey.revived=true;checkpoint()}
 pop(i,'REVIVED!','#84ff71')
}
function oceanPulse(a,i){
 const target=pair[1-i]
 // The three bones land one tick apart, even if Bones has since tucked in.
 if(a.barrageAt!=null&&t>=a.barrageAt+4&&t<=a.barrageAt+6&&a.h>0&&target.h>0){
  if(hurt(1-i,Math.round(a.bonePower/defenseFactor(target)),'#fff6dc',false,true,false,'Bone Barrage'))trigger(1-i,'Hurt')
 }
 if(t>0&&a.h>0){
  if(a.snail===16&&!a.silence&&!a.cold&&!a.stun&&(t-(a.pulseStart||0))%(a.pulsePeriod||70)===0){
   pop(i,'INK CLOUD','#cc95ff')
   for(const Effect of ['Blind','Weakness'])applyPower(i,{Effect,Power:20,Seconds:2})
  }
  if(a.snail===17&&t%20===0&&a.def>0){
   a.def=Math.max(0,a.def-10)
   if(a.initialDefense!=null)a.initialDefense=Math.max(0,a.initialDefense-10)
  }

 }
 if(a.snail===14&&a.h>0&&!a.silence&&t>0&&(t-(a.pulseStart||0))%(a.pulsePeriod||80)===0){
  applyPower(i,{Effect:'Barrier',Power:Math.round(a.maxHP*.15)})
 }
 if(!t||t%30||a.h<=0||a.h>=a.maxHP)return
 const count=Number(a.gear?.[5]==='ocean_heart')+Number(a.gear?.[6]==='ocean_heart')
 if(!count)return
 const gain=healCrab(a,Math.max(1,Math.round(a.maxHP*.02*count)))
 if(gain){pop(i,'+'+gain,'#66ffbb');trigger(i,'Heal')}
}
function defenseFactor(b){
 const shell=b.gear?.[1]
 const bonus=shell==='baron_skull'?Math.floor(30*(1-Math.max(0,b.h)/b.maxHP)):shell==='rock_claw'?(b.rockDefense||0):0
 return 1+(b.def+bonus)*(1-strength(b,'Armor Break')/100)/100
}
function tick(){
 if(!t){trigger(0,'Start');trigger(1,'Start')}
 // Count control durations at one shared tick boundary, including all eight arms.
 pair.forEach(oceanPulse)
 const disabled=pair.map((_,i)=>locked(i))
 for(let i of [0,1]){
 let a=pair[i],b=pair[1-i]
 if(!disabled[i]&&a.snail&&t<a.hideEnd){a.next=a.next.map(x=>x+1);continue}
 if(disabled[i]||a.stun||a.cold)continue
 a.next.forEach((x,j)=>{
 if(a.h<=0||a.stun||a.cold||x>t+1e-8||a.support?.[j]||a.shields?.[j])return
 a.hit[j]=t
 if(j>=2&&a.snail!==11)a.hit[j%2]=t
 // Only the legacy practice fighter has a discrete missing-health bonus.
 const base=a.species==null&&a.k===3?Math.round(a.d[j]/(1+(100-Math.max(0,a.h))/200)):a.d[j]
 a.period[j]=base/speedFactor(a)
 // Carry sub-tick progress across attacks so small bonuses accumulate.
 a.next[j]=Math.max(t-1,x)+a.period[j]
 const chain=new Set()
 const laser=a.snail===18&&!a.silence&&((a.beamCount=(a.beamCount||0)+1)%(a.enraged?2:3)===0)
 if(laser)a.laserAt=t
 if(a.barrageCharge!=null&&!a.silence&&++a.barrageCharge===3){
  a.barrageCharge=0
  a.barrageAt=t
  a.bonePower=a.atk[j]*(1-strength(a,'Weakness')/100)/3
 }
 const guaranteed=a.boo;a.boo=false
 if(strength(a,'Blind')&&roll()*100<strength(a,'Blind')){pop(i,'MISS');return}
 if(!b.stun&&roll()<b.dodge){if(hasTrait(b,'starter_boo'))b.boo=true;cue('Dodge');pop(1-i,'DODGE');trigger(1-i,'Dodge',chain);if(b.species==null&&b.k===2&&roll()<.5&&!(a.moonUntil>t||a.invincibleUntil>t)){a.h-=5;if(a.h<=0)a.deathCause='Riposte';pop(i,'-5 RIPOSTE')}return}
 let crit=guaranteed||roll()<a.crit,blocked=0
 if(!b.stun)for(let shield of b.blocks)if(roll()*100<shield.chance){blocked+=shield.amount;trigger(1-i,'Block',chain,shield.slot)}
 const weapon=a.gear?.[tentacles[j]]
 const counts=a.weaponHits??=[]
 const hits=counts[j]=(counts[j]||0)+1
 const pierce=weapon==='mantis_gauntlet'&&hits%5===0
 const power=a.atk[j]*(laser?3:1)*(a.snail===14&&!a.silence&&b.h<b.maxHP*.3?1.25:1)*(hasTrait(a,'starter_undercurrent')?1+(a.ramp||0)*.02:1)*(1-strength(a,'Weakness')/100)
 const shell=b.gear?.[1]
 const guard=defenseFactor(b)
 let damage=Math.round(Math.max(0,power*(crit?(a.critMultiplier??2):1)*(pierce?2:1)-blocked)/(pierce?1:guard))
 if(weapon==='haymaker_glove'&&hits%4===0){damage*=2;pop(i,'UPPERCUT','#ffcf32')}
 const priorHP=b.h
 const slam=a.snail===12&&!a.silence&&++a.charge>=(a.enraged?2:3)
 if(slam){
  a.charge=0;damage*=2;shake=10
 }
 let actual=hurt(1-i,damage,crit?'#ffcf32':'#fff6dc',false,false,false,laser?'Laser beam':slam?'Slam':crit?'Critical hit':'Attack')
 if(slam&&actual&&b.h>0)applyPower(i,{Effect:'Stun',Power:0,Seconds:1},chain)
 if(crit&&actual){fx.at(-1).msg+='!';fx.at(-1).crit=true;shake=10}
 if(shell==='rock_claw'&&actual)b.rockDefense=Math.min(24,(b.rockDefense||0)+4)
 if(b.h>0&&a.h>0){
  if(weapon==='jam_whip'){
   applyPower(i,{Effect:'Poison',Power:2,Seconds:3},chain)
   if(hits%6===0)applyPower(i,{Effect:'Stun',Power:0,Seconds:1},chain)
  }
  if(weapon==='vicious_beak'&&roll()<.25)applyPower(i,{Effect:'Blind',Power:30,Seconds:2},chain)
  if((weapon==='snapper_fang'&&crit)||(weapon==='snapper_knuckles'&&hits%3===0))
   applyPower(i,{Effect:'Burn',Power:1,Seconds:3},chain)
  if(a.gear?.[1]==='cyclops_eye'){
   a.eyeHits=((a.eyeHits||0)+1)%6
   if(!a.eyeHits){
    a.laserAt=t
    hurt(1-i,Math.round(power/guard),'#ff2355',false,true,false,'Laser beam')
   }
  }
 }
 if(a.snail===19&&actual>0&&b.h>0&&!a.silence){
  a.scorchHits=((a.scorchHits||0)+1)%3
  if(!a.scorchHits)applyPower(i,{Effect:'Burn',Power:1,Seconds:3},chain)
 }
 if(pierce)pop(i,'CAVITATION','#81eeff')
 if(weapon==='pirate_hook'&&crit&&actual&&a.h>0){
  const gain=healCrab(a,Math.round(Math.min(actual,Math.max(0,priorHP))*.15),chain)
  if(gain){pop(i,'+'+gain,'#66ffbb');trigger(i,'Heal',chain)}
 }
 if(weapon==='crab_cracker'&&!(b.invincibleUntil>t)&&b.def>0&&(b.shatters||0)<5){
  b.initialDefense??=b.def
  b.shatters=(b.shatters||0)+1
  b.def=b.initialDefense*(10-b.shatters)/10
  pop(1-i,'DEF -'+b.shatters*10+'%','#ffc459')
 }
 if(weapon==='poseidon_trident'&&hits%3===0&&b.h>0){
  pop(1-i,'TIDAL SURGE','#50eaff')
  fx.at(-1).tidal=true
  actual+=hurt(1-i,Math.round(.75*power/guard),'#50eaff',false,true,false,'Tidal surge')
  if(b.h>0)applyPower(i,{Effect:'Slow',Power:30,Seconds:2},chain)
 }
 if(b.h>0&&a.h>0&&(a.gear?.[5]==='electric_eel'||a.gear?.[6]==='electric_eel')){
  a.eelHits=((a.eelHits||0)+1)%6
  if(!a.eelHits&&!b.immune){
   pop(i,'STATIC SHOCK','#59f7ff')
   applyPower(i,{Effect:'Stun',Seconds:1,Power:0},chain)
  }
 }
 trigger(i,'Hit',chain,j);if(crit)trigger(i,'Crit',chain,j)
 if(!a.stun&&a.h>0)speciesHit(i,crit,chain)
 if(actual&&a.h>0&&(b.h>0||b.snail===10||b.snail===5||b.snail===9||b.snail===13))shoreHit(i,chain,j)
 if(actual)trigger(1-i,'Hurt',chain)
 if(actual&&!b.stun&&strength(b,'Thorns')&&hurt(i,thornDamage(b),'#db81ff',false,false,false,'Thorns'))trigger(i,'Hurt',chain)
 
 })
 }
 pair.forEach(advanceEffects)
 if(t<1800)pair.forEach(livingFossil)
 if(recovery){elapsed=0;sim=t;return}
 finishTick()
}
function finishTick(){
 let [a,b]=pair
 if(t>=1800){a.h=b.h=0;a.deathCause='Time limit'}
 if(a.h>0&&b.h<=0&&b.snail===5&&journey){
  b.drop=0;recovery={age:0,rider:true};sim=t;elapsed=0
  $('notice').textContent='SEA URCHIN DROPS IN!'
  return
 }
 if(Math.min(a.h,b.h)<=0){sim=t;for(let a of pair)a.finish=[0,1].map(j=>swing(a,j));for(let loser of pair)if(loser.h<=0){let style=Math.floor(Math.random()*3);loser.floating=style!==0;loser.release=style===2}state='done';endAge=0;beep(81);$('notice').textContent=a.h<=0?b.h<=0?'Two crabs, one grave':'Defeat • '+(b.snail?encounterName(b):bodies[b.look?.index]?.[0]||names[b.k])+' wins':'Victory • '+(bodies[a.look?.index]?.[0]||names[a.k])+' wins';$('go').textContent=journey?'':'Rematch'}
 else $('notice').textContent=(Math.floor(t/10)+' s')+(b.cold?' • Frozen':'')+(b.poison.length?' • Poisoned':'')
 t++
 for(const crab of pair)if(crab.caffeine){
  const prior=speedFactor(crab)
  if(!--crab.caffeine)scaleTimers(crab,prior/speedFactor(crab))
 }
 ui()
}

