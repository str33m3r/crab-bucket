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
function trigger(i,event,chain=new Set(),hand=-1,excess=0){
 let a=pair[i]
 // Keep the same chain for both fighters. Each physical copy rolls once.
 // Silence locks combat items. Stun suppresses reactions except initial Resolve.
 if(a.h<=0||a.stun)return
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
 a.burn=a.burn.filter(x=>{if(x>t)return true;hurt(i,Math.ceil(a.maxHP*a.fire/100),'#ff9933',true,false,false,'Burn');return false})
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
for(let i of [0,1]){$('s'+i).innerHTML=names.map(n=>'<option>'+n+'</option>').join('');$('s'+i).selectedIndex=i}
let clock=0,endAge=0,shake=0,cam=1
let pair,t,state,rng,rate=1,fx,used,ctx,muted=false,elapsed=0
function startAudio(){
 if(muted||!window.AudioContext)return
 ctx??=new AudioContext()
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
 if(ctx.state==='running')for(const event of audioEvents)window.removeEventListener(event,startAudio,true)
}
const audioEvents=['pointerdown','pointerup','keydown','click']
for(const event of audioEvents)window.addEventListener(event,startAudio,true)
function makeActor(k,b,st,look){const d=st.d;return {k,timed:{},h:st.maxHP,barrier:0,stun:0,silence:0,quiet:0,silentTime:0,resolve:0,immune:0,bleed:0,burn:[],...st,gear:wornItems(b),look,model:build(k,b,null,look),corpse:deadModel(k,look),soul:spirit(k,look),flinch:-20,evade:-20,period:d.slice(),next:attackStarts(d,st.shared),hit:d.map(()=>-20),cold:0,caffeine:0,poison:[]}}
function releaseRider(){
 const node={...journey.path.at(-1),snail:9,k:0}
 const st=foeStats(0,journey.floor,node)
 const rider=makeActor(0,enemyBag(0,node),st,{...pair[1].look,snail:9})
 rider.next=rider.d.map(period=>t+period)
 pair[1]=rider
 historyFrames.length=0
 recovery=null
 elapsed=0
 finishTick()
 captureFight()
 $('notice').textContent='SEA URCHIN'
}
var recovery=null;
function reset(){recovery=null;
 stopCall();replay=null;historyFrames.length=0
 restoreSpent()
 cam=1;clock=endAge=shake=t=elapsed=0;state='ready';rng=seed;fx=[];used=[]
 pair=[0,1].map(i=>{let s=$('s'+i);s.disabled=false;let k=s.selectedIndex,b=i?enemyBag(k):bagFor(k),st=i&&journey?foeStats(k,journey.floor):stats(k,b,!i),d=st.d,look=runLook(journey,!!i);return makeActor(k,b,st,look)})
 if(journey){
  pair[0].h=Math.min(pair[0].maxHP,journey.hp)
  rng=(journey.seed+journey.floor*31337)>>>0
 }
 $('go').textContent='Fight';$('notice').textContent='Ready';ui()
}
function roll(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296}
// Short, pitch-shaped cues. Limit repeats per sound for multi-hit builds.
function stopCall(){
 for(const source of announce.playing||[])try{source.stop()}catch{}
 announce.playing=[]
}
function announce(result){
 if(!ctx||muted)return
 stopCall()
 const win=result==='Victory'
 const notes=win?[[0,523,.15],[.105,659,.18],[.21,784,.21],[.36,1047,.62],[.37,784,.45],[.38,523,.5]]:[[0,330,.3],[.18,294,.32],[.38,220,.34],[.64,147,.84],[.65,73.42,.85]]
 for(const [delay,hz,len] of notes){
  const o=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+delay
  o.type=win?'sine':'triangle';o.frequency.setValueAtTime(hz,at)
  if(!win)o.frequency.exponentialRampToValueAtTime(hz*.94,at+len)
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.135,at+.012)
  g.gain.exponentialRampToValueAtTime(.0001,at+len)
  o.connect(g);g.connect(mixOutput());o.start(at);o.stop(at+len+.02);announce.playing.push(o)
 }
}
function texture(key,now){
 function noise(delay,duration,start,end,level,q=.76){
  const length=Math.ceil(ctx.sampleRate*duration),buf=ctx.createBuffer(1,length,ctx.sampleRate),p=buf.getChannelData(0)
  for(let j=0;j<length;j++)p[j]=(Math.random()*2-1)*level*(1-j/length)**2
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
  filter.type='bandpass';filter.Q.value=q
  filter.frequency.setValueAtTime(start,now+delay)
  filter.frequency.exponentialRampToValueAtTime(end,now+delay+duration)
  src.buffer=buf;src.connect(filter);filter.connect(mixOutput());src.start(now+delay)
 }
 switch(key){
 case 'Hit':noise(0,.074,1930,420,.40);noise(.009,.10,410,90,.26);break
 case 'Crit':noise(0,.105,1190,370,.51);noise(.024,.12,640,150,.24);break
 case 'Freeze':noise(0,.083,5400,2300,.32);noise(.04,.31,2800,6500,.114);break
 case 'Poison':noise(0,.33,740,210,.19,1.9);break
 case 'Burn':noise(0,.5,340,2200,.39);for(let j=0;j<6;j++)noise(.046+j*.053,.027,3900,860,.22);break
 case 'Hemorrhage':noise(0,.194,1440,192,.32);noise(.063,.10,390,1150,.32,3);noise(.125,.14,920,112,.36,2);break
 }
}

const cueTimes=new Map()
const cues={
 Hit:[[0,350,56,.134,'sine',.41],[.003,920,120,.062,'triangle',.19],[0,1560,305,.022,'square',.068],[.018,145,54,.12,'sine',.2]],
 Crit:[[.012,158,34,.25,'sine',.36],[.036,610,85,.088,'sawtooth',.10],[.05,228,55,.11,'triangle',.14]],
 Stun:[[0,960,530,.16],[.09,1310,760,.18],[.2,840,450,.19]],
 Poison:[[0,154,452,.127,'sine',.15],[.09,245,711,.086,'sine',.105],[.165,126,318,.16,'sine',.16],[.233,370,855,.085,'sine',.062]],
 Freeze:[[0,1950,1120,.045,'triangle',.11],[.017,1450,1398,.33,'sine',.088],[.055,2100,2070,.27,'sine',.075],[.091,3110,3040,.23,'sine',.055],[.14,2640,2560,.26,'sine',.042]],
 Burn:[[0,178,47,.32,'triangle',.13],[.043,287,71,.2,'sawtooth',.026]],
 Hemorrhage:[[0,415,70,.109,'triangle',.21],[.045,110,535,.11,'sine',.20],[.104,420,54,.17,'triangle',.2],[.156,130,345,.07,'sine',.13]],
 Silence:[[0,580,550,.09,'square',.035],[.09,367,176,.14,'square',.035]],
 Dodge:[[0,460,1120,.12,'sine',.052]],
 Block:[[0,340,312,.11],[0,910,864,.14]],
 Slow:[[0,480,115,.33,'triangle']],
 Blind:[[0,1160,300,.18],[.07,850,220,.15]],
 Weakness:[[0,315,197,.15],[.12,213,110,.2]],
 'Armor Break':[[0,1030,95,.12,'sawtooth',.04],[.055,720,160,.14]],
 Revive:[[0,261.63,261.63,1.65,'sine',.12],[.09,392,392,1.56,'sine',.105],[.2,523.25,523.25,1.46,'sine',.12],[.31,659.25,659.25,1.32,'sine',.095],[.45,784,784,1.22,'triangle',.064],[.68,1046,1046,1.33,'sine',.084],[.86,1568,1568,.93,'sine',.044]]
}
function cue(key){
 if(!ctx||muted||state!=='live'||!cues[key])return
 const now=ctx.currentTime
 if(now-(cueTimes.get(key)??-1)<(key==='Hit'?.06:.145))return
 cueTimes.set(key,now)
 if(key==='Crit')texture('Hit',now)
 texture(key,now)
 for(const [wait,from,to,duration,type='sine',level=.09] of (key==='Crit'?[...cues.Hit,...cues.Crit]:key==='Revive'?cues.Revive:[...cues[key],[.008,cues[key][0][1],cues[key][0][2],.046,'square',.025]])){
  const osc=ctx.createOscillator(),gain=ctx.createGain(),at=now+wait
  osc.type=type;osc.frequency.setValueAtTime(from,at)
  osc.frequency.exponentialRampToValueAtTime(to,at+duration)
  gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(level,at+(key==='Hit'?.0015:.005))
  gain.gain.exponentialRampToValueAtTime(.0001,at+duration)
  osc.connect(gain);gain.connect(mixOutput());osc.start(at);osc.stop(at+duration+.01)
 }
}

function beep(f){if(ctx&&!muted){let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;o.connect(g);g.connect(mixOutput());g.gain.value=.09;g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.14);o.start();o.stop(ctx.currentTime+.15)}}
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
 return Math.max(1,Math.floor(defense/10))
}
function shoreHit(i,chain,hand){
 const a=pair[i],b=pair[1-i]
 if(!a.stun&&!a.silence){
  if(a.snail===11&&hand===2)applyPower(i,{Effect:'Stun',Power:0,Seconds:1},chain)
  else if((a.snail===11||a.snail===3)&&roll()<.25)applyPower(i,{Effect:'Poison',Power:2,Seconds:3},chain)
  if(a.snail===6&&++a.iceHits%3===0)applyPower(i,{Effect:'Freeze',Power:0,Seconds:1},chain)
 }
 if((b.inflated||b.snail===9||b.snail===13||b.snail===5)&&hurt(i,thornDamage(b),b.inflated?'#ffb922':'#db81ff',false,true,false,'Thorns'))trigger(i,'Hurt',chain)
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
 if(t>0&&a.h>0){
  if(a.snail===16&&!a.silence&&!a.cold&&!a.stun&&t%70===0){
   pop(i,'INK CLOUD','#cc95ff')
   for(const Effect of ['Blind','Weakness'])applyPower(i,{Effect,Power:20,Seconds:2})
  }
  if(a.snail===17&&t%20===0&&a.def>0){
   a.def=Math.max(0,a.def-10)
   if(a.initialDefense!=null)a.initialDefense=Math.max(0,a.initialDefense-10)
  }

 }
 if(a.snail===14&&a.h>0&&!a.silence&&t>0&&t%80===0){
  applyPower(i,{Effect:'Barrier',Power:Math.round(a.maxHP*.15)})
 }
 if(!t||t%30||a.h<=0||a.h>=a.maxHP)return
 const count=Number(a.gear?.[5]==='ocean_heart')+Number(a.gear?.[6]==='ocean_heart')
 if(!count)return
 const gain=healCrab(a,Math.max(1,Math.round(a.maxHP*.02*count)))
 if(gain){pop(i,'+'+gain,'#66ffbb');trigger(i,'Heal')}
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
 const laser=a.snail===18&&!a.silence&&((a.beamCount=(a.beamCount||0)+1)%3===0)
 if(laser)a.laserAt=t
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
 const guard=1+b.def*(1-strength(b,'Armor Break')/100)/100
 let damage=Math.round(Math.max(0,power*(crit?(a.critMultiplier??2):1)*(pierce?2:1)-blocked)/(pierce?1:guard))
 const priorHP=b.h
 const slam=a.snail===12&&!a.silence&&++a.charge===3
 if(slam){
  a.charge=0;damage*=2;shake=10
 }
 let actual=hurt(1-i,damage,crit?'#ffcf32':'#fff6dc',false,false,false,laser?'Laser beam':slam?'Slam':crit?'Critical hit':'Attack')
 if(slam&&actual&&b.h>0)applyPower(i,{Effect:'Stun',Power:0,Seconds:1},chain)
 if(crit&&actual){fx.at(-1).msg+='!';fx.at(-1).crit=true;shake=10}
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
 if(actual&&a.h>0&&(b.h>0||b.snail===5||b.inflated||b.snail===9||b.snail===13))shoreHit(i,chain,j)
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

function ui(){
 $('go').className=state==='live'?'playing':state==='paused'?'hold':''
 $('openPack').hidden=state!=='ready'
 $('openPack').disabled=state!=='ready'
 let b=bagFor(pair[0].k)
 updateSlots(b)
 $('seed').disabled=!!journey||!['ready','done'].includes(state)
 $('reset').disabled=!!journey
 $('go').hidden=!!journey&&state==='done'
 $('reset').hidden=!!journey
 $('go').disabled=!!journey&&state==='done'
 if(journey){$('s0').disabled=$('s1').disabled=true;if(state==='done')$('openPack').disabled=true}
}
$('go').onclick=()=>{
 if(replay)return finishReplay()
 if(state==='done')reset()
 if(state==='ready'){if(journey)savePrep();remember('item',pair[0].gear);for(let i of [0,1])$('s'+i).disabled=true;state='live';elapsed=-180;sim=-2.8}
 else state=state==='live'?'paused':'live'
 $('go').textContent=state==='live'?'Pause':'Resume';ui()
}
$('reset').onclick=$('s0').onchange=$('s1').onchange=reset
$('seed').onclick=()=>{seed=seed%999+1;$('seed').textContent='Seed '+seed;reset()}
Array.from($('rates').children).forEach((b,i)=>b.onclick=()=>{rate=i+1;for(let x of $('rates').children)x.classList.toggle('on',x===b)})
$('sound').onclick=()=>{if(!window.AudioContext)return;ctx??=new AudioContext();ctx.resume();muted=!muted;for(const btn of [$('sound'),$('menuAudio')]){btn.textContent=muted?'Sound off':'Sound on';btn.setAttribute('aria-checked',String(!muted))}if(muted)stopCall();beep(480)}
const controls=['heal','ice','ink'],supplyArt=Object.fromEntries(controls.map(id=>[id,$(id).querySelector('svg').outerHTML]))

// Distinguish offensive supplies from the Coffee mug.
supplyArt.venom='<svg viewBox="0 0 100 76"><g stroke="#0a3515" stroke-width="4" stroke-linejoin="round"><path fill="#89ee36" d="M19 53L78 69M21 69L79 53" stroke-width="9"/><path fill="#93ee28" d="M23 33L23 17 36 5 62 4 77 15 79 33 65 40 63 51 37 51 34 41Z"/></g><path fill="#c6ff67" d="M25 19L37 7 61 6 69 13 43 12Z"/><path fill="#09232b" d="M30 19L46 24 42 34 32 33ZM70 19L54 24 58 34 68 33ZM50 33L45 40H55ZM43 45H47V52H43ZM53 45H57V52H53Z"/></svg>'
supplyArt.flame='<svg viewBox="0 0 100 76"><path fill="#ed3611" stroke="#691513" stroke-width="3" d="M21 50L30 20 39 33 52 2 70 29 74 21 82 50 69 69 45 74 28 66Z"/><path fill="#ffad0a" d="M32 53L49 22 55 43 67 35 72 52 59 69 43 68Z"/><path fill="#fff577" d="M42 59L53 42 61 61 53 70Z"/></svg>'
let buttons=[]
function updateSlots(b){
 const packed=b.slice(19,22),free=controls.slice()
 buttons=packed.map(id=>{let n=free.indexOf(id);return n<0?null:free.splice(n,1)[0]})
 for(let j=0;j<3;j++){
  let id=packed[j],el=$(buttons[j]??=free.shift())
  $('blank'+j).disabled=state!=='ready';$('blank'+j).hidden=!!id;el.hidden=!id;el.disabled=!id||used[j]||!!pair[0].silence||(state==='ready'?!preFightEffects[definitions[id].Effect]:state!=='live')
  el.className=used[j]?'spent':'';el.style.order=j
  // Never replace the pressed SVG between pointer down and click.
  const title=id?(catalog[id][0]+' · '+itemStatLabel(id)).toUpperCase():''
  if(id&&(el.item!==id+j||el.title!==title)){
   el.item=id+j;el.title=title
   el.innerHTML='<i>'+(j+1)+'</i>'+icon(id)+definitions[id].Name
  }
  el.onclick=()=>{if(state==='ready'&&!el.disabled)return useFromBag(19+j,true)
   if(recovery||!id||el.disabled||used[j]||pair[0].silence||state!=='live')return
   used[j]=true;remember("item",[id]);const chain=new Set();applyPower(0,definitions[id],chain);trigger(0,'Item',chain);beep(650);ui()}
 }
}
reset()

window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
 if(e.target?.isContentEditable||['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName))return
 if((e.code==='Space'||e.key===' ')&&!$('runMenu').open){
  if($('plunge').open){e.preventDefault();$('skipDrop').click();return}
  if($('loot').open){
   const skip=$('loot').querySelector('[data-pass-clam],[data-leave-chest],[data-claim="skip"]')
   if(skip&&!skip.disabled&&skip.getClientRects().length){e.preventDefault();skip.click()}
   return
  }
 }
 if(['runMenu','home','loot','workshop','plunge','roster','titlePanel'].some(id=>$(id)?.open))return
 const key=(e.key||'').toLowerCase()
 if($('route').open){
  if(key==='s'){e.preventDefault();$('mapBack').click()}
  return
 }
 if(bagOpen&&key==='escape'){
  if(menuIndex>=0)hideQuick()
  else if(choice>=0){choice=-1;repaint()}
  else closePack()
  return
 }
 if(bagOpen&&(menuIndex>=0||dragging))return
 if(state==='ready'){
  if(['1','2','3'].includes(key)){
   e.preventDefault()
   useFromBag(18+Number(key),true)
   return
  }
  if(key==='s'&&!bagOpen){e.preventDefault();openPack();return}
  if(key==='m'&&journey){
   e.preventDefault()
   if(!bagOpen)openPack()
   $('tip').hidden=true
   showRoute()
   return
  }
  if(key==='f'&&(!journey||journey.routePicked)){
   e.preventDefault()
   if(bagOpen)closePack()
   $('go').click()
   return
  }
 }
 if(bagOpen)return
 if(e.code==='Space'){e.preventDefault();$('go').click()}
 else if(state==='live'&&['1','2','3'].includes(key)){
  e.preventDefault()
  $(buttons[Number(key)-1]).click()
 }
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='live')$('go').click()})

let masterVolume
function mixOutput(){if(!masterVolume||masterVolume.context!==ctx){masterVolume=ctx.createGain();masterVolume.gain.value=.5;masterVolume.connect(ctx.destination)}return masterVolume}
