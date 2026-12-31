function ease(x){x=min(1,max(0,x));return x*x*(3-2*x)}
function swing(a,j){
 if(state==='ready'||a.snail&&sim<a.hideEnd)return 0
 if(a.support?.[j])j^=1
 let since=sim-a.hit[j],until=a.next[j]-sim
 if(a.stun&&(state==='live'||state==='paused')){
  const age=Math.max(0,sim-(a.stunStart??sim))
  return (a.stunPose?.[j]||0)*(1-ease(age/2.4))
 }
 if(since>=0&&since<5.6)return 1-ease(since/5.6)
 if(state==='done')return (a.finish?.[j]||0)*(1-ease(endAge/.32))
 if(a.cold)return a.held[j]??0
 return 1-ease(until/2.8)
}
function recoil(age,peak,duration){return ease(age/peak)*(1-ease((age-peak)/(duration-peak)))}
let actor,sim=0,fall=0,spooky=false
function unarmedModel(k,look){
 return build(k,[],null,look?.elite||look?.snail?{...look,defeated:true}:look)
}
function deadModel(k,look=null){
 let m=unarmedModel(k,look)
 for(let n of m.filter(n=>n.name.startsWith('Eye_'))){
 let faces=n.faces.filter(f=>f[3]==='09090d'),pts=faces.flatMap(f=>f.slice(0,3)),center=mul(pts.reduce(add,[0,0,0]),1/pts.length)
 n.faces=n.faces.filter(f=>f[3]!=='09090d')
 // Form the X in the pupil plane, including the outward-facing shark eyes.
 const yaw=n.eyeYaw||0,local=rotation([0,-yaw,0]),world=rotation([0,yaw,0])
 for(const sign of [-1,1]){
  const tilt=rotation([0,0,sign*PI/4])
  for(const face of faces)n.faces.push([...face.slice(0,3).map(p=>{
   const [x,y,z]=local(sub(p,center))
   return add(center,world(tilt([x*.32,y*1.52,z])))
  }),face[3]])
 }
 }return m
}
function spirit(k,look=null){let m=deadModel(k,look);for(let n of m)for(let f of n.faces)if(f[3]!=='09090d'&&f[3]!=='ffffff')f[3]='b6ffff';return m}
function legKick(time){
 return recoil(time-1.21,.055,.17)+.72*recoil(time-1.51,.05,.16)
}
function pose(name,t,move){
 if(name.startsWith('Rival_')){
  const hit=move===1&&actor?swing(actor,0):0,rock=name==='Rival_17'
  return [[0,rock?0:.085*sin(t*3),hit*.5],[-hit*.21,.06*sin(t*3),name==='Rival_18'?.18*sin(t*3):0],name==='Rival_19'?1.25:name==='Rival_18'?1.22:name==='Rival_15'?1.15:1]
 }
 if(name.startsWith('InkArm'))return [[0,0,0],[.22*cos(t*4+Number(name.slice(6))),0,.19*sin(t*4+Number(name.slice(6)))]]
 if(name==='Puffer')return [[0,.095*sin(t*2.6),0],[0,0,0],move===1&&actor?.inflated?.72+.67*ease((sim-actor.inflateAt)/4):.72]
 if(name==='Jelly')return [[0,.082*sin(t*3),0],[0,0,.05*sin(t*3)]]
 if(name.startsWith('Tendril')){
  const j=Number(name.slice(7)),strike=move===1&&actor?.snail===11?swing(actor,j):0
  return [[0,0,0],[.084*sin(t*3+j)-1.12*strike,0,.058*cos(t*3+j*.64)],1+.14*strike]
 }
 if(name==='Codfather'){
  const lunge=move===1&&actor?.snail===14?swing(actor,0):0
  return [[0,.08*sin(t*3),.34*lunge],[-.12*lunge,.075*sin(t*3),0],1.28]
 }
 if(name==='Hammer')return [[0,.07*sin(3*t),0],[0,.09*sin(t*3),0],1.68]

 if(move===1&&actor?.drop!=null){
  const u=actor.drop,h=ease(u/.58),p=min(1,u/.75),bounce=max(0,(u-.75)/.25)
  if(name==='Glide')return [[0,-1.04*h,0],[0,0,0],1-.999*h]
  if(name==='Whorl')return [[0,.8*sin(PI*p)-.61*p*p+.16*sin(PI*bounce),.72*ease(p)],[.24*p+.7*sin(PI*p),0,0],1-.194*ease(p)]
 }
 if(name==='SkateWheel')return [[0,0,0],[move===1&&actor.h>0?-sim*.55:0,0,0]]
 if(name==='Glide'||name.startsWith('Feeler')||name==='Whorl'){
  const left=move===1&&actor?.h>0?(actor.hideEnd||0)-sim:0
  const hide=ease((15-left)/1.6)*ease(left/3.6)
  if(name==='Glide')return [[0,actor?.snail===2?-.18*hide:-.04*hide,actor?.snail===2?.18*hide:-.37*hide],[0,0,0],1-.92*hide]
  if(name==='Whorl')return [[0,actor?.snail===2?-.23*hide:(actor?.snail===7||actor?.snail===8?-.58:-.138)*hide,0],[.035*sin(t*3)+.14*hide,0,0]]
  return [[0,0,0],[.14*sin(t*4),0,.13*sin(t*4+Number(name.slice(6)))]]
 }
 if(move===8){
  const u=actor.rise,dir=actor===pair[0]?1:-1
  const up=ease(u/.53),back=ease((u-1.47)/.59),wag=ease((u-.45)/.18)*(1-ease((u-1.42)/.23))
  if(name==='Carapace')return [[0,1.02*sin(PI*up)+1.38*sin(PI*back)+.12*(up-back),0],[0,0,dir*(PI*(up+back)+.065*wag*sin(u*21))]]
  if(name==='Telson')return [[0,0,0],[wag*(.23+.64*sin(u*21))+.8*sin(PI*back),wag*.26*cos(u*21),0]]
  if(name.startsWith('Leg_'))return [[0,0,0],[0,0,.24*wag*sin(u*19+Number(name.slice(-1)))]]
  return [[0,0,0],[0,0,0]]
 }
 if(move===6){
  const slip=ease((t%4.4-1.8)/.26)*(1-ease((t%4.4-2.5)/1.82))
  if(name==='Arm_Grip_R')return [[-.24,.07,0],[-.29-.16*sin(t*6)+.24*slip,0,-.12]]
  if(name==='Arm_Grip_L')return [[.24,.07,0],[-.16+.19*slip-.09*sin(t*4.2),0,.12]]
  if(name==='Claw_R')return [[0,0,0],[.54,0,-1.21+.24*sin(t*6)]]
  if(name==='Claw_L')return [[0,0,0],[.22,0,.72]]
  return [[0,0,0],[0,0,0]]
 }
 if(move===5){
  const s=name.includes('_L')?1:-1
  if(name.startsWith('Leg_'))return [[0,0,0],[.07*sin(8*t),0,s*.29*max(0,s*sin(8*t+Number(name.slice(-1))*PI))]]
  if(name==='Carapace')return [[0,.055*abs(sin(t*8)),0],[0,0,.058*sin(t*8)]]
  if(name.startsWith('Arm'))return [[0,0,0],[.12*cos(t*4),0,.18*sin(t*8)+s*.16]]
  if(name.startsWith('Eye'))return [[0,0,0],[0,0,-s*.18+.09*sin(t*7)]]
  return [[0,0,0],[0,0,0]]
 }
 if(move===4){
 const air=ease((t-.52)/.36)*(1-ease((t-4.31)/.26))
 const brace=ease((t-4.87)/.36)*(1-ease((t-5.48)/.32))
 const pull=ease((t-5.39)/.25)*(1-ease((t-5.7)/.39))
 const side=name.includes('_L')?1:-1
 if(name.startsWith('Leg'))return [[0,0,0],[0,0,air*side*.58*sin(t*25+Number(name.slice(-1)))]]
 if(name.startsWith('Arm'))return [[0,.18*brace,0],[.15*air-1.23*brace+.34*pull,.34*side*brace,side*air*(.82+.42*sin(t*18+side))+.055*side*sin(t*4)]]
 if(name.startsWith('Eye'))return [[0,.08*air,0],[0,0,side*(air*.32*sin(t*15)-.17*(1-air))]]
 return [[0,0,0],[0,0,0]]
 }
 if(move===3)return [[0,0,0],[0,0,0]]
 let s=name.includes('_L')?1:-1,beat=sin(t*3),strike=move===1?swing(actor,s===1?0:1):0,dance=move===2
 if(move===1&&fall&&!spooky){
 if(names.includes(name)){
 let angle=PI*ease(fall)*(actor===pair[0]?1:-1),pivot=actor.k===2?1.52:1.29
 return [[pivot*sin(angle),1.98-pivot*cos(angle),0],[0,0,angle]]
 }
 if(actor.floating&&name.startsWith('Leg_')){
 if(actor.release&&endAge>=soulTime(pair.indexOf(actor)))return [[0,0,0],[0,0,0]]
 let j=Number(name.slice(-1)),age=endAge-.72-.043*j-(s<0?.16:0)
 let flick=recoil(age,.065,.24)+.7*recoil(age-.34,.04,.18)+.86*recoil(age-1.17,.055,.23)+.48*recoil(age-1.89,.055,.25)+.65*recoil(age-2.08,.045,.19)
 return [[0,0,0],[.14*flick,-s*.22*flick,-s*(.46-.055*j)*flick]]
 }
 let kick=legKick(endAge)
 if(name==='Leg_L0')return [[0,0,0],[0,-kick*.28,-kick*.57]]
 return [[0,0,0],[0,0,0]]
}
if(names.includes(name)&&dance)return [[.28*sin(t*3),0,0],[0,0,0]]
 if(move===1&&actor.stun&&!actor.cold&&actor.h>0&&(state==='live'||state==='paused')){
  const age=max(0,sim-(actor.stunStart??sim)),weight=ease(age/2)*ease(actor.stun/3)
  const sway=weight*sin(age*.55)
  if(name==='Carapace')return [[0,-.05*weight,0],[.045*weight,0,.095*sway]]
  if(name.startsWith('Eye'))return [[0,0,0],[0,0,-.16*s-.14*sway]]
  if(name.startsWith('Arm_Grip'))return [[0,0,0],[0,0,s*(.35*strike-.21*weight)]]
  if(name.startsWith('Leg'))return [[0,0,0],[0,0,0]]
 }
 if(move===1&&!actor.cold&&actor.h>0){
  const bonk=recoil(sim-actor.flinch,.98,5.4),duck=recoil(sim-actor.evade,1.3,5)
  const shove=max(swing(actor,0),swing(actor,1))
  if(name.startsWith('Eye'))return [[0,.19*bonk+.12*duck,0],[.08*beat,0,s*(-.16+.42*bonk+.22*shove)+.18*bonk*sin(sim*3+s)]]
  if(name.startsWith('Leg'))return [[0,0,0],[0,.1*duck,s*.24*(duck+shove)*sin(12*t+Number(name.slice(-1))*2)]]
  if(name==='Carapace')return [[0,.032*beat+.095*shove,0],[.14*shove,.08*bonk,.08*(swing(actor,0)-swing(actor,1))]]
 }
 if(name==='Carapace')return [[0,dance?.14*abs(sin(t*5)):.032*beat,0],[0,dance?.32*sin(t*5):0,dance?.16*cos(t*5):0]]
 if(name.startsWith('Tentacle_')){
  const j=Number(name.slice(-1)),wave=sin(t*(dance?7:3)+j*1.4+s)
  return [[0,0,0],[.11*wave,0,s*wave*(dance?.36:.11)]]
 }
 if(name==='Tail')return [[0,0,0],[.067*beat,0,0]]
 if(name.startsWith('Antenna'))return [[0,0,0],[0,.12*beat,s*.08*sin(t*4+s)]]
 if(name.startsWith('Arm_Grip_')&&move===1&&(actor.shared?.[0]||actor.shared?.[1]))return [[0,.11*strike,.44*strike],[0,0,0]]
 if(name.startsWith('Arm_Grip_'))return [[0,0,0],[-.46*strike,-s*.47*strike,s*(.35*strike+.035*beat+(dance?.60+.29*s*sin(t*6):0))]]
 if(name.startsWith('Arm'))return [[0,0,0],[-strike*.42, -s*strike*(s===1?.26:2.14),s*(.06*beat+(dance?.55+.48*s*sin(t*6):0))]]
 if(name.startsWith('Pincer'))return [[0,0,0],[0,0,s*(.055+.115*sin(t*4+s)-.46*strike)]]
 if(name.startsWith('Eye'))return [[0,0,0],[.05*beat,0,-s*.17+.025*sin(t*3+s)+strike*.17*s]]
 if(name.startsWith('Leg')&&dance)return [[0,0,0],[0,.1*sin(t*5+Number(name.slice(-1))),s*.13*max(0,s*sin(t*5))]]
 return [[0,0,0],[0,0,0]]
}
