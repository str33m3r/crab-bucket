function ovalMesh(sweep){
 const oval=([x,y,z],rx,ry,rz,c)=>sweep([x,y-ry,z],[x,y+ry,z],Array.from({length:9},(_,i)=>{
  const angle=PI*i/8,r=max(.025,sin(angle))
  return [(1-cos(angle))/2,r*rx,r*rz]
 }),14,c)
 return oval
}
const {sin,cos,PI,sqrt,max,min,abs}=Math,add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],unit=a=>mul(a,1/(Math.hypot(...a)||1)),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
const names=master.Fighters.map(f=>f.Name)
// Isolated appearance hash: never reads or advances the combat or loot RNG.
function appearanceMix(n){
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 return (n^(n>>>16))>>>0
}
function crabAppearance(k,key){
 if(!Number.isInteger(key))return {eyes:[0,0],width:1,majorSide:1}
 const h=appearanceMix((key>>>0)^Math.imul(k+1,0x9e3779b9))
 const heights=[-.14,0,.16,.28]
 return {eyes:[heights[h&3],heights[(h>>>2)&3]],width:[.94,.98,1.02,1.06][(h>>>5)&3],majorSide:k===1&&(h&16)?-1:1}
}
function runLook(run,rival=false){
 if(!run&&!rival&&inRoom&&chosenMutations[$('s0').selectedIndex]?.has('gigantism'))return {index:0,giant:true,stage:0,key:917}
 if(!run||!Number.isInteger(run.lootSeed))return null
 const base=run.lootSeed>>>0
 if(!rival){
  const key=appearanceMix((run.appearanceSeed??base)^0x55b2ad31)
  return bodies[run.visual]&&(run.visual||run.speciesRun)?{key,index:run.visual,giant:run.mutations?.includes('gigantism')||false,stage:min(4,Math.floor((run.floor-1)/10))}:key
 }
 const lane=run.path?.at(-1)?.lane??0
 const key=appearanceMix(base^0x19778de1^Math.imul(run.floor,0x85ebca6b)^Math.round(lane*1000))
 const node=run.path?.at(-1)
 return bodies[node?.visual]&&node.floor===run.floor?{key,index:node.visual,stage:min(4,Math.floor((run.floor-1)/10))}:key
}
function build(k,gear=k===4?["hat",null,null,"glove"]:k===5?[null,null,null,"spoon"]:[],isolated=null,look=null){
 const ids=gear
 gear=gear.map((id,i)=>specialGear.has(id)?null:skin(id))
 function pincer(s,held,a,point){
  // Each half of the palm tapers continuously into a curved finger.
  for(const sign of [-1,1]){
   const opening=held?.018:.117
   let prev
   for(const [z,e,r,d] of [[-.38,.025,.03,.05],[-.31,.07,.16,.22],[-.2,.124,.24,.33],[-.07,.166,.27,.362],[.04,.204,.248,.33],[.13,.263,.203,.287],[.215,.295,.174,.23],[.29,.292,.15,.19],[.358,.26,.135,.148],[.405,.199,.104,.11],[.438,opening+.052,.066,.073],[.45,opening,.012,.018]]){
    const ring=Array.from({length:12},(_,i)=>point(d*cos(i*PI/6),sign*e+r*sin(i*PI/6),z))
    const color=z>.35?a.tip:a.claw
    for(let i=0;i<12;i++){
     const j=(i+1)%12
     const face=(x,y,v)=>s>0?tri(x,v,y,color):tri(x,y,v,color)
     if(prev){face(prev[i],prev[j],ring[i]);face(ring[i],prev[j],ring[j])}
     else face(point(0,e*sign,z),ring[j],ring[i])
     if(z===.45)face(point(0,e*sign,z),ring[i],ring[j])
    }
    prev=ring
   }
  }
 }
 function boxingGlove(s){
 const oval=ovalMesh(sweep)
sweep([0,0,-.22],[0,0,.27],[[0,.28,.28,'480e16'],[.025,.392],[.23,.41],[.49,.42,.42,white],[1,.46]],18,'da221b')
oval([0,.045,.61],.61,.6,.635,'f12721')
oval([-.38*s,-.19,.38],.315,.31,.365,'ca1817')
 }
 function prop(id,slot,parent,origin,flip=false){
  joint(['Racing helmet','Scallop','Boot L0','Dinner fork','Giant spoon','Pearl','Pearl'][slot],parent,origin)
  n.slot=slot;n.prop=id
  if(id==='glove'||id==='pinch_hitter'){
   boxingGlove(1)
   for(const p of new Set(n.faces.flatMap(f=>f.slice(0,3)))){
    const [x,y,z]=p
    p[0]=.96*x+.28*z;p[1]=.96*z-.28*x;p[2]=-y
   }
  }else gearShape(id,{box,sweep,rod,pincer,tri})
  if(flip)mirror(n)
 }
 const index=look?.index??(k===5?0:k%4),key=look?.key??look,stage=look?.stage??0
 const white='ffffff'
  let nodes=[],n
 function joint(name,parent,p){n={name,parent,p,faces:[]};nodes.push(n);return nodes.length-1}
 function tri(a,b,c,color){n.faces.push([a,b,c,color])}
 // Sweep faceted rings along an axis. Radii are measured in the two perpendicular directions.
 function sweep(a,b,rings,N,color){
 let w=unit(sub(b,a)),u=unit(cross(abs(w[1])>.93?[0,0,1]:[0,1,0],w)),v=cross(w,u),prev
 rings.forEach(([t,r,h=r,col=color],j)=>{
 let mid=add(a,mul(sub(b,a),t)),q=Array.from({length:N},(_,i)=>add(mid,add(mul(u,r*cos((i+.5)*2*PI/N)),mul(v,h*sin((i+.5)*2*PI/N)))))
 for(let i=0;i<N;i++){let l=(i+1)%N
 if(prev){tri(prev[i],prev[l],q[i],col);tri(q[i],prev[l],q[l],col)}
 else tri(mid,q[l],q[i],col)
 if(j===rings.length-1)tri(mid,q[i],q[l],col)}
 prev=q})
 }
 function box([x,y,z],a,b,d,col){sweep([x,y-b,z],[x,y+b,z],[[0,a*sqrt(2),d*sqrt(2)],[1,a*sqrt(2),d*sqrt(2)]],4,col)}
 function rod(a,b,r,d,col){sweep(a,b,[[0,r],[1,d]],4,col)}
 function mirror(node){node.faces=node.faces.map(([a,b,c,k])=>[a,c,b].map(([x,y,z])=>[-x,y,z]).concat(k))}
 if(isolated){
  prop(isolated,0,-1,[0,0,0])
  if(isolated==='mapHeart')for(const p of new Set(n.faces.flatMap(f=>f.slice(0,3))))p[1]*=.905
  const center=meshCenter(n.faces)
  const points=n.faces.flatMap(f=>f.slice(0,3))
  const scale=3.75/max(...points.map(p=>max(...sub(p,center).map(abs)))) 
  n.faces=n.faces.map(([a,b,c,k])=>[a,b,c].map(p=>mul(sub(p,center),scale)).concat(k))
  n.p=[0,1.98,0]
  return nodes
 }
 const plan=gripPlan(ids,look)
 const paired=plan?.shared[0]||plan?.shared[1]
 const Y=bodyHeight(index,key)
 const root=joint(names[k],-1,[0,0,0]),body=joint('Carapace',root,[0,Y,0])
 const a=anatomy(index,key,stage,{merchant:look?.merchant,gold:k===5&&look?.index==null,joint,body,rod,sweep})
 const W=a.width,main=a.main
 const charm=j=>{
  const side=j===5?-1:1
  if(a.turtle)return [side*[.99,1.05,1.12,1.17,1.25][stage]*.85,.26,.32]
  if(a.oct)return [side*.91,-.13,.42]
  if(a.horseshoe)return [side*W*.77,.28,.41]
  return [side*W*.86,.32,.38]
 }
 const hatBase=a.turtle?[0,.51,1.27]:[0,.54,-.26]
 const chest=a.turtle?1.73:a.horseshoe?1.29:.82
  for(const j of [0,1,5,6])if(specialGear.has(ids[j]))prop(ids[j],j,body,j===0?hatBase:j===1?[0,-.2,chest]:charm(j))
 if(gear[1]==='shell'){
 joint('Scallop',body,[0,-.22,chest])
 for(let j=-3;j<=3;j++)sweep([0,-.31,.07],[.19*j,.34-.042*j*j,.09],[[0,.05],[.81,.147],[1,.094]],5,j%2?'df64cb':'ff9be2')
 }
 for(let j=5;j<=6;j++)if(gear[j]){
 joint('Pearl',body,charm(j))
 sweep([0,-.14,0],[0,.14,0],[[0,.06],[.5,.17],[1,.06]],8,'c6fff9')
 }
 joint('Socket_Hat',body,hatBase);joint('Socket_Back',body,[0,.22,-.74])
if(gear[0]==='hat'){
joint('Racing helmet',body,a.turtle?[0,.30,1.24]:[0,a.horseshoe?-.16:0,a.tail?-.14:-.23])
let cobalt='1e40fb'
sweep([0,.26,0],[0,1.51,0],[[0,1.16,.81],[.55,1.32,.94],[1,1.18,.86]],12,cobalt)
box([0,.97,.94],.92,.54,.115,'111e39')
box([0,1.405,1.065],.88,.036,.015,'5186ae')
box([0,.45,1.048],.91,.053,.022,'101324')
for(let s of [-1,1]){
 box([s*1,.86,.65],.14,.59,.34,cobalt)
 sweep([s*1.09,.72,.51],[s*1.33,.72,.51],[[0,.23],[.8,.23],[1,.18]],10,'d6d5e1')
}
let bands=[[-1.32,.1],[-1.15,.56],[-.82,.86],[-.48,.967],[-.29,.99],[-.11,1],[.11,1],[.29,.99],[.48,.967],[.82,.86],[1.15,.56],[1.32,.1]]
for(let j=1;j<bands.length;j++){
 let [x,r]=bands[j-1],[u,v]=bands[j]
 let arc=(X,R,i)=>[X,1.49+R*.89*sin(i*PI/6),.02+1.14*R*cos(i*PI/6)]
 for(let i=0;i<6;i++){
 let a=arc(x,r,i),b=arc(u,v,i),c=arc(u,v,i+1),d=arc(x,r,i+1),color=[5,7].includes(j)?white:cobalt
 tri(a,b,c,color);tri(a,c,d,color)
 
 if(j===1)tri([x,1.49,.02],a,d,cobalt)
 if(j===bands.length-1)tri([u,1.49,.02],c,b,cobalt)
 }
 tri(arc(x,r,0),arc(x,r,6),arc(u,v,6),cobalt);tri(arc(x,r,0),arc(u,v,6),arc(u,v,0),cobalt)
}
box([0,1.55,.94],.93,.094,.23,cobalt)
}
 for(let s of [-1,1]){
 const side=s<0?'R':'L'
 a.eye(s,side,ids[0])
 for(let i=0;i<(a.oct?0:a.turtle?1:4);i++){
 const p=a.turtle?add(a.socket(s,false),[0,Y,0]):[s*W*.55,Y-.31,.56-i*.36]
 const leg=joint('Leg_'+side+i,root,p)
 const tip=a.foot(s,i,p)
 if(specialGear.has(ids[2])){
  prop(ids[2],2,leg,tip,s<0);n.piece=ids[2]
  if(ids[2]==='rubber_bands'){
   // Center three cuffs around the actual lower leg or flipper axis.
   const ankle=a.turtle?mul(tip,.68):[tip[0],-p[1]*.57,tip[2]]
   const axis=unit(sub(ankle,tip)),u=unit(cross(axis,[0,0,1])),v=cross(u,axis)
   n.p=add(tip,mul(sub(ankle,tip),a.turtle?.38:.58))
   const width=a.turtle?1.95:a.tail?.65:index===6||index===7?1.26:.86
   for(const q of new Set(n.faces.flatMap(f=>f.slice(0,3)))){
    const [x,y,z]=q
    const at=add(mul(axis,(y-.28)*.84),add(mul(u,(x+.02*(y-.195)/.085)*width),mul(v,z*(a.turtle?1.16:width))))
    q.splice(0,3,...at)
   }
  }
  if(s<0||i!==0)n.name='Footwear'
  joint('Toe',leg,[0,0,0])
 }
 if(gear[2]==='boot'){
 joint('Boot '+side+i,leg,tip)
 box([0,.11,0],.125,.11,.17,'9c4821');box([0,.024,0],.14,.04,.18,'372331')
 box([0,.17,.17],.09,.025,.012,'ffbf22')
 n.piece='boot'
 joint('Toe',leg,[0,0,0])
 }
 }
 const big=s===a.major
 const natural=index===1?(big?1.59:.65):index===7||a.lob?(big?1.24:.93):(a.shrimp||a.mantis)?.69:a.snow?.84:index===2?.82:1
 const size=look?.giant?(index===1&&big?2.25:Math.max(1.36,natural*1.42)):natural
 const slot=s===1?3:4,item=gear[slot],gloved=item==='glove'
 const arm=joint('Arm_Grip_'+side,body,a.turtle?a.socket(s,true):a.oct?[s*W*.54,-.24,.28]:[s*W*.73,-.05,.27])
 const hand=ids[slot]==="lunch_tray"?[s*.39,a.oct?-.30:-.21,1.19]:a.oct&&gloved?[s*.38,-.42,1.48]:a.oct?[s*.21,(item||specialGear.has(ids[slot]))?-.20:-.74,1.23]:[s*((index===1&&big?1.21:a.lob?1.17:a.turtle?1.11:.97)-W*.73),a.turtle?(item||specialGear.has(ids[slot])?-.32:-.99):-.24,a.lob?1.21:a.turtle?1.19:.96]
 if(paired){
  hand[0]=s*.54-nodes[arm].p[0]
  hand[1]=(a.turtle?-.43:-.12)-nodes[arm].p[1]
  hand[2]=(a.turtle?2.23:1.62)-nodes[arm].p[2]
 }else if(look?.giant)hand[0]+=s*.32
 const elbow=[s*.46,-.17,.37]
 if(a.oct){
  for(let j=0;j<3;j++){
   const theta=s*(3+j*2)*PI/8,dx=sin(theta),dz=cos(theta)
   const extra=joint('Tentacle_'+side+j,body,[dx*.58,-.63,dz*.58])
   const q=(r,y,w=0)=>[dx*r+dz*w,y,dz*r-dx*w]
   const linked=plan?.shared[2+j*2]||plan?.shared[3+j*2]
   const rise=linked ? .16 :[.23,0,.13][j]
   const u=linked?sub([s*.46,-.38,-.66-j*.46],nodes[extra].p):q(.89,.09+rise,.17*s)
   a.curl([[0,0,0],q(.33,-.38),q(.76,-.51),q(1.16,-.47),q(1.39,-.18),q(1.3,.11+rise),q(1.05,.22+rise,.09*s),u],[.413,.282,.19,.168,.143,.118,.088,.046],a.claw)
   for(const [r,y,w] of [[.72,-.43,.18],[.95,-.41,.17],[1.16,-.35,.14],[1.25,-.19,.09],[1.23,.025+rise,.08]]){
    const p=q(r,y,-w*s)
    a.dot3(p,.096,'ffdd93');a.dot3(add(p,q(-.026,.014,-.08*s)),.052,'ea4673')
   }
   const socket=joint('Socket_Extra_'+side+j,extra,u)
   const at=22+2*j+(s<0?1:0)
   if(ids[at]){
    // Reuse the same local weapon geometry as a front grip, rotated around the mantle.
    const sample=build(0,[null,null,null,ids[at]],null,look?.giant?{index:0,giant:true,key:917}:null)
    const mesh=sample.find(node=>sample[node.parent]?.name==='Socket_Grip_L')
    if(mesh){
     joint(mesh.name,socket,[0,0,0])
     n.slot=at
     const linked=plan?.shared[at-20]
     const orient=rotation([0,linked?(s===1?0:PI):theta-PI/2,0])
     n.faces=mesh.faces.map(([a,b,c,col])=>[a,b,c].map(v=>orient(mul(v,.8))).concat(col))
    }
   }
  }
 }
 joint('Forearm',arm,[0,0,0])
 if(a.oct){
  if(ids[slot]==='lunch_tray')a.curl([[0,0,0],[s*.29,-.32,.34],hand],[.235,.19,.145],a.claw)
  else if(gloved)a.curl([[0,0,0],[s*.04,-.52,.31],[s*.38,-.42,.82],hand],[.34,.25,.18,.153],a.claw)
  else a.curl([[0,0,0],[-s*.03,-.46,.32],[-s*.14,-.82,.83],[s*.03,-.84,1.18],hand],[.245,.235,.195,.15,.116],a.claw)
  if(!gloved&&ids[slot]!=="lunch_tray")for(let i=0;i<3;i++){
   const p=[s*(-.10+.123*i),-.736,1.13+.117*i]
   a.dot3(p,.096,'ffdd93');a.dot3(add(p,[0,.014,.08]),.052,'ea4673')
  }
 }else if(a.turtle){
  if((paired||item||specialGear.has(ids[slot]))&&!gloved&&ids[slot]!=='lunch_tray'){
   // A single tapered ribbon wraps the handle and folds back under the blade.
   const path=[[0,0,0,.186,.128],[hand[0]*.59,hand[1]*.57,hand[2]*.46,.31,.152]]
   for(let j=0;j<=9;j++){
    const angle=-PI/2+j*.54
    path.push([hand[0]+s*.224*cos(angle),hand[1]+.055,hand[2]+.04+.224*sin(angle),.13-j*.009,.236-j*.015])
   }
   let prev
   path.forEach(([x,y,z,r,b],j)=>{
    const v=sub(path[min(path.length-1,j+1)].slice(0,3),path[max(0,j-1)].slice(0,3))
    const u=unit(cross([0,1,0],v)),axis=unit(cross(v,u))
    const ring=Array.from({length:10},(_,k)=>add([x,y,z],add(mul(u,r*cos(k*PI/5)),mul(axis,b*sin(k*PI/5)))))
    for(let k=0;k<10;k++){
     const l=(k+1)%10
     if(prev){tri(prev[k],prev[l],ring[k],a.claw);tri(ring[k],prev[l],ring[l],a.claw)}
     if(j===path.length-1)tri([x,y,z],ring[k],ring[l],a.claw)
    }
    prev=ring
   })
  }else sweep([0,0,0],hand,[[0,.15],[.45,.34,.18],[.78,.25,.145],[1,.08,.075]],9,a.claw)
 }else{
  a.tube([0,0,0],elbow,.138,.151,main)
  a.tube(elbow,hand,.156,.14,a.claw)
 }
 const claw=joint('Claw_'+side,arm,hand)
 const held=paired||!!item||specialGear.has(ids[slot])
 const tray=ids[slot]==='lunch_tray'
 const grip=gloved?[0,0,0]:tray?[0,0,.23]:a.oct?[s*.13,.06,0]:a.turtle?[0,.12,.04]:[0,0,.062*size]
 if(a.oct){
  if(paired)a.curl([[0,0,0],[s*.15,-.17,.12],[s*.15,-.19,-.02],[0,.025,-.15],[-s*.07,.16,.04]],[.13,.108,.09,.075,.046],a.claw)
  else if(!gloved)a.curl([[0,0,0],[s*.14,.16,.065],[s*.31,.13,.07],[s*.37,.02,.04]],[.119,.104,.084,.052],a.claw)
 }else if(a.turtle){
  // Grip is part of the flipper mesh.
 }else if(!gloved){
  // Opposing tips curl across the handle, leaving visible shaft above and below.
  const point=(d,e,z)=>[s*(.78*d+.626*e)*size,(.626*d-.78*e)*size,z*size*1.42]
  pincer(s,held,a,point)
 }
 const mount=a.oct?[s*.3,-.31,.49]:a.turtle?mul(hand,.43):add(mul(elbow,.84),mul(hand,.16))
 const gearParent=joint('Socket_Grip_'+side,tray?arm:claw,tray?mount:grip)
 // Local shield face sits outside the arm. Its long edge runs from elbow to claw.
 const lengthwise=unit(sub(hand,mount)),vertical=unit(cross(lengthwise,[1,0,0]))
 const normal=mul(unit(cross(vertical,lengthwise)),s)
 const pointOnTray=(along,up,out)=>add(add(mul(lengthwise,along),mul(vertical,up)),mul(normal,out))
 const reach=Math.hypot(...sub(hand,mount)),gap=a.turtle?.48:.39
 if(tray){
  const thickness=a.turtle?.336:a.oct?.223:.192
  sweep(mul(lengthwise,-.12),mul(lengthwise,.12),[[0,thickness],[.16,thickness+.02,thickness+.02,'d2dae7'],[.84,thickness],[1,thickness+.02,thickness+.02,'d2dae7']],10,'664124')
  for(const y of [-.15,.15])sweep(pointOnTray(0,y,.08),pointOnTray(0,y,gap+.06),[[0,.077],[1,.09]],7,'5d3622')
  for(const y of [-.34,.34])sweep(pointOnTray(reach,y,0),pointOnTray(reach,y,gap+.05),[[0,.055],[1,.08]],7,'808fa9')
  sweep(pointOnTray(reach,-.35,0),pointOnTray(reach,.35,0),[[0,.067],[1,.067]],8,'59432c')
 }
 if(specialGear.has(ids[slot])){
  prop(ids[slot],slot,gearParent,[0,0,0],s<0)
  if(tray){
   const basis=p=>pointOnTray(reach*.55-s*p[0]+.13,p[1]-.13,gap+p[2])
   n.faces=n.faces.map(([a,b,c,t])=>[basis(a),basis(b),basis(c),t])
  }
 if(ids[slot]!=='lunch_tray'){
  const outward=rotation([0,0,-s*(paired?PI/2:.88)])
  if(paired&&ids[slot]==='dock_mallet'){
   // Extend the shaft through the second palm before rotating it horizontally.
   sweep([0,-1.75,0],[0,-.71,0],[[0,.15],[1,.15]],8,'844021')
  }
  n.faces=n.faces.map(([a,b,c,col])=>[a,b,c].map(p=>mul(outward(p),paired||ids[slot]==="ship_anchor"?1:.74)).concat(col))
 }
 continue
}
if(item==='glove'){
joint('Boxing glove',gearParent,[0,0,0])
// Orient the cuff bore on the terminal forearm axis.
const axis=unit(a.oct?[0,0,1]:a.turtle?hand:sub(hand,elbow))
const lateral=unit(cross([0,1,0],axis)),up=cross(axis,lateral)
boxingGlove(s)
for(const p of new Set(n.faces.flatMap(f=>f.slice(0,3)))){
 const [x,y,z]=p
 for(let i=0;i<3;i++)p[i]=x*lateral[i]+y*up[i]+z*axis[i]
}
continue}
if(item==='fork'||item==='spoon'){

joint(item==='fork'?'Dinner fork':'Giant spoon',gearParent,[0,0,0])
let Q=(x,y,z)=>[.74*(x*.57+y*.82),.74*(y*.57-x*.82),.74*z],silver='dadce9'
sweep(Q(0,-.46,0),Q(0,1.34,-.12),[[0,.13],[.036,.235],[.14,.22],[.89,.15],[1,.115]],7,silver)
if(item==='fork'){
 for(let z of [-.38,-.126,.126,.38])sweep(Q(z,1.34,0),Q(z,2.45,0),[[0,.11],[.84,.095],[1,.04]],5,silver)
 rod(Q(-.43,1.35,0),Q(.43,1.35,0),.2,.2,silver)
 if(s<0)mirror(n)
 continue}
let ring=(r,z)=>Array.from({length:12},(_,i)=>Q(.56*r*cos(i*PI/6),2.04+.85*r*sin(i*PI/6),z))
let prev=ring(.001,-.18)
for(let [r,z,col] of [[.54,-.12,'bebccc'],[.89,.09,silver],[1,.16,silver],[1,.05,silver],[.63,-.22,'a6a6b4'],[.001,-.30,silver]]){
let next=ring(r,z)
for(let i=0;i<12;i++){let j=(i+1)%12;tri(prev[i],next[i],next[j],col);tri(prev[i],next[j],prev[j],col)}
prev=next}
if(s<0)mirror(n)
continue}
 }
 if(a.tail&&gear[0]==='hat'){
 for(const part of nodes)if(part.name.startsWith('Antenna_')){
  part.p[2]=1.02
  for(const q of new Set(part.faces.flatMap(f=>f.slice(0,3)))){
   q[1]*=.53;q[2]*=.12
  }
 }
 const helmet=nodes.find(part=>part.name==='Racing helmet')
 for(const pt of new Set(helmet.faces.flatMap(f=>f.slice(0,3)))){pt[0]*=.86;pt[1]*=.93}
}
 if(a.turtle)for(const part of nodes){
  if(part.name!=='Racing helmet')continue
  const factor=part.prop==='tin_can' ? .61 : part.prop ? .59 : .55
  part.faces=part.faces.map(([x,y,z,c])=>[mul(x,factor),mul(y,factor),mul(z,factor),c])
 }
 if(a.size!==1)for(const node of nodes){
  node.p=mul(node.p,a.size)
  const memo=new Map()
  for(const f of node.faces)for(let j=0;j<3;j++){
   if(!memo.has(f[j]))memo.set(f[j],mul(f[j],a.size))
   f[j]=memo.get(f[j])
  }
 }
 nodes[0].pattern=appearanceMix(key??917);nodes[0].stage=stage;nodes[0].species=index;nodes[0].modelScale=a.size
 return nodes
}
