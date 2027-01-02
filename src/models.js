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

 if(!run||!Number.isInteger(run.lootSeed))return null
 const base=run.lootSeed>>>0
 if(!rival){
  const key=appearanceMix((run.appearanceSeed??base)^0x55b2ad31)
  return bodies[run.visual]&&(run.visual||run.speciesRun)?{key,index:run.visual,giant:run.mutations?.includes('gigantism')||false,stage:min(4,Math.floor((run.floor-1)/10))}:key
 }
 const lane=run.path?.at(-1)?.lane??0
 const key=appearanceMix(base^0x19778de1^Math.imul(run.floor,0x85ebca6b)^Math.round(lane*1000))
 const node=run.path?.at(-1)
 if(node?.snail&&node.floor===run.floor)return {index:0,snail:node.snail,key,stage:0}
 if(node?.playerCrab&&node.guest&&node.floor===run.floor)return {index:node.visual,key:node.guest.key,giant:node.guest.giant,stage:min(4,Math.floor((run.floor-1)/10))}
 return bodies[node?.visual]&&node.floor===run.floor?{key,index:node.visual,elite:node.elite,stage:min(4,Math.floor((run.floor-1)/10))}:key
}
// Shared local meshes. Every mounted instance gets its own vertices before fitting.
const signatureMeshes=new Map()
function signatureMesh(id){
 if(!signatureMeshes.has(id))signatureMeshes.set(id,makeSignatureMesh(id))
 const copies=new Map()
 function clone(v){
  if(!copies.has(v))copies.set(v,v.slice())
  return copies.get(v)
 }
 return signatureMeshes.get(id).map(([a,b,c,color])=>[clone(a),clone(b),clone(c),color])
}
function makeSignatureMesh(id){
 const tau=2*PI
 const sample=snail=>build(0,[],null,{index:0,snail,key:82})
 const part=(snail,name)=>sample(snail).find(n=>n.name===name).faces
 const detail=(snail,name)=>{const n=sample(snail).find(n=>n.name===name);return n.faces.slice(n.detailStart)}
 const map=(faces,fn)=>faces.map(([a,b,c,color])=>[fn(a),fn(b),fn(c),color])
 if(id==='baron_skull')return part(7,'Whorl')
 if(id==='rock_claw')return map(detail(17,'Rival_17'),([x,y,z])=>[1.32*(x-1.34),y-.62,z-1.15])
 if(id==='ham_nail')return map(detail(12,'Hammer'),([x,y,z])=>[x-.52,y-.22,z-1.09])
 if(id==='cod_fedora')return map(part(14,'Fedora'),([x,y,z])=>[x,y-.77*.84,z-.13])
 if(id==='loan_case')return map(part(15,'Briefcase'),([x,y,z])=>[-z-.44,y+.86,x-1.57])
 if(id==='cyclops_eye'){
  const star=sample(18)
  return star.find(n=>n.name==='Rival_18').faces.concat(map(star.find(n=>n.name==='Eye_Cyclops').faces,([x,y,z])=>[x*1.39,y*1.39,z*1.39+.61]))
 }
 function lathe(f,rows,N,fn=(x,y,z)=>[x,y,z]){
 let prev
 for(const [y,r,c,x=0,z=0,d=r] of rows){
 let next=Array.from({length:N},(_,i)=>[x+r*sin(tau*i/N),y,z+d*cos(tau*i/N)]).map(p=>fn(...p))
 if(prev)next.forEach((p,i)=>{let j=(i+1)%N;f.push([prev[i],prev[j],p,c],[p,prev[j],next[j],c])})
 prev=next}}
 if(id==='cod_chain'||id==='boss_chain'){
 const chain=[],point=(i,r)=>[.87*sin(i),.16-.39*cos(i),.96*cos(i)]
 function surface(n,m,fn,color){
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
 let a=fn(i,j),b=fn(i+1,j),c=fn(i+1,j+1),d=fn(i,j+1)
 chain.push([a,b,c,color],[a,c,d,color])}}
 for(let k=0;k<26;k++)if(id==='cod_chain'||k<=5||k>=21)surface(8,5,(i,j)=>{
 let a=i*tau/8,b=j*tau/5,t=k*tau/26,r=.092+.034*cos(b),u=sin(a)*r,v=.034*sin(b),q=k%2?.88:-.32,h=u*cos(q)-v*sin(q),z=u*sin(q)+v*cos(q),p=point(t+cos(a)*(r+.065))
 return [p[0]+z*sin(t),p[1]+h,p[2]+z*cos(t)]},k%2?'ffb410':'ffda38')
 function disk(x,y,z,w,h,d,q,color){
 surface(16,5,(i,j)=>{let a=tau*i/16,r=[0,.88,1,1,.88,0][j],u=w*r*cos(a),v=h*r*sin(a);return [x+u*cos(q)+v*sin(q),y+u*sin(q)-v*cos(q)-.34,z+d*[1,1,.55,-.55,-1,-1][j]+1.05]},color)}
 disk(0,0,0,.26,.26,.064,0,'ffbd0a')
 disk(0,0,.064,.209,.209,.013,0,'ffdf47')
 for(let i=0;i<5;i++){let q=i*tau/5;disk(.101*sin(q),-.101*cos(q),.077,.029,.071,.008,q,'aa5400')}
  return id==='cod_chain'?chain:map(chain,([x,y,z])=>[x*1.04,y-.49,z+.36])
 }
 if(id==='vicious_beak'){
  const beak=[]
 lathe(beak,[[-.49,0],[-.47,.37,'150e28'],[-.32,.41,'7023b0'],[-.23,.42,'1b102c'],[-.07,.48,'9a41d3'],[0,.46,'fa2489'],[.05,0,'421354']],10,(x,y,z)=>[x,-z,y])
 for(let s of [-1,1])lathe(beak,[[0,.4],[.23,.42,'eb8b07'],[.52,.32,'ffbe0e'],[.82,.16,'ffcf20'],[1.06,0,'ffe050']],8,(x,y,z)=>[x,s*(.2+.23*y-.45*y*y+z*.5),y*(s>0?1:.82)])
  for(const f of beak.slice(-48))[f[0],f[1]]=[f[1],f[0]]
  return beak
 }
 if(id==='snapper_fang'){
  const knife=[]
 lathe(knife,[[-.98,0],[-.94,.145,'ed4823'],[-.83,.16,'ffb41c'],[-.8,.103,'771929'],[-.25,.11,'a6201c'],[-.22,.275,'ffb51e'],[-.14,.3,'cd2815'],[-.065,.21,'fa5922'],[-.035,.2,'ffbe3c'],[.34,.19,'ffe8ae',.01],[.72,.13,'fff2cb',.09],[1.14,0,'fffbee',.32]],9)
  return knife
 }
 if(id==='jam_whip'){
 const whip=[]
 lathe(whip,[[-.97,0],[-.91,.14,'ffc544'],[-.81,.14,'67329c'],[-.79,.105,'422062'],[-.25,.105,'622c99'],[-.22,.16,'ffb20c'],[-.14,.16,'ffdf68'],[-.1,.145,'ae75ff']],10)
 let prev
 function curve(t){return [.96*(1-cos(t*4.26))+.18*sin(6.28*t),-.11+1.22*sin(4.26*t)+.13*t,.24*t]}
 for(let i=0;i<=56;i++){
 const t=i/56,[x,y,z]=curve(t),p=curve(t+.001),a=Math.atan2(p[1]-y,p[0]-x),r=.147*(1-t)**.77
 const next=Array.from({length:9},(_,j)=>[x+sin(a)*r*sin(j*tau/9),y-cos(a)*r*sin(j*tau/9),z+r*cos(j*tau/9)])
 if(prev)next.forEach((v,j)=>{let k=(j+1)%9,c=t>.85?'ffcf36':t>.62?'7231c2':t>.33?'9554dc':'ba89ff';whip.push([prev[j],prev[k],v,c],[v,prev[k],next[k],c])})
 if(i%4===2&&t<.75)lathe(whip,[[0,r*.5],[.035,r*.53,'f3dfff'],[.04,r*.27,'fff0fc'],[.025,0,'7a3494']],8,(u,v,w)=>[x+u,y-w,z+r*.86+v])
 prev=next}
  return whip
 }
 if(id==='snapper_knuckles'){
  const f=[]
  for(let s of [-1,1]){
  const rows=[[.11,.17],[.11,.265,'971623'],[.08,.3,'ffbd20'],[-.07,.3,'e78809'],[-.11,.26,'ae2512'],[-.11,.17,'91211b'],[.11,.17,'771121']]
  lathe(f,rows,12,(x,y,z)=>[x+s*.265,z,y])
  }
  lathe(f,[[.19,0],[.22,.53,'ac2516'],[.32,.56,'d32316'],[.37,.48,'ffb62d'],[.37,0,'cf3011']],10,(x,y,z)=>[x,y,z*.28])
  for(let j=0;j<3;j++){
  let k=j-1,h=.57-.075*Math.abs(k)
  lathe(f,[[0,.13],[.3,.111,'f63515'],[.52,.084,'ff9117'],[1,0,'fff1c6']],7,(x,y,z)=>[x+k*.365+k*y*.062,.34+y*h,z])}
  return f
 }
}
function build(k,gear=[],isolated=null,look=null){
 // Boss silhouettes are identical in battle, portraits and the field guide.
 if(!isolated&&(look?.elite||[7,8,10,11,12,14,15,16,17,18,19].includes(look?.snail))){
  look={...look,key:82,standard:true,stage:0}
  gear=[]
 }
 const ids=gear.map(id=>definitions[id]?.baseID||id)
 gear=ids.map((id,i)=>specialGear.has(id)?null:skin(id))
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
 function boxingGlove(s,gold=false){
 const oval=ovalMesh(sweep)
sweep([0,0,-.22],[0,0,.27],[[0,.28,.28,'480e16'],[.025,.392],[.23,.41],[.49,.42,.42,white],[1,.46]],18,'da221b')
oval([0,.045,.61],.61,.6,.635,'f12721')
oval([-.38*s,-.19,.38],.315,.31,.365,'ca1817')
 if(gold){
  const palette={f12721:'ffb209',ca1817:'db7711',da221b:'242038',ffffff:'ffde61'}
  for(const f of n.faces)f[3]=palette[f[3]]||f[3]
 }
 }
 function fitBoot(){
  if(!coconutBoot)return
  for(const q of new Set(n.faces.flatMap(face=>face.slice(0,3)))){
   q[0]*=1.2;q[2]*=.89
  }
 }
 function prop(id,slot,parent,origin,flip=false){
  joint(['Racing helmet','Scallop','Boot L0','Dinner fork','Giant spoon','Pearl','Pearl'][slot],parent,origin)
  n.slot=slot;n.prop=id
  if(id==='glove'||id==='pinch_hitter'||id==='haymaker_glove'){
   boxingGlove(1,id==='haymaker_glove')
   for(const p of new Set(n.faces.flatMap(f=>f.slice(0,3)))){
    const [x,y,z]=p
    p[0]=.96*x+.28*z;p[1]=.96*z-.28*x;p[2]=-y
   }
  }else if(signatureDrops[id]&&id!=='puffer_shell'){
   n.faces=signatureMesh(id)
   if(!isolated){
    const fit={
     baron_skull:([x,y,z])=>[x*.395,y*.36,z*.36],
     rock_claw:([x,y,z])=>[x*.57,y*.54,z*.55],
     cyclops_eye:([x,y,z])=>[x*.31,y*.31,z*.31],
     cod_fedora:([x,y,z])=>a.oct?[x*.79,y*.72,z*.64]:[x,y*1.1,z*.77],
     ham_nail:([x,y,z])=>[(slot===5?-1:1)*(x*1.32+y*.14),y*1.18,z*.85]
    }[id]
    if(fit)for(const p of new Set(n.faces.flatMap(f=>f.slice(0,3))))p.splice(0,3,...fit(p))
    if(id==='ham_nail'&&slot===5)for(const f of n.faces)[f[0],f[1]]=[f[1],f[0]]
    if(slot===1)n.p=[0,id==='cyclops_eye'?.01:-.22,chest+.11]
    if(id==='cod_fedora'&&!a.turtle)n.p[2]-=.14
   }
  }else gearShape(id,{box,sweep,rod,pincer,tri,part:look?.dealMotion?(name,pivot,draw)=>{
   const start=n.faces.length
   draw()
   ;(n.parts??=[]).push({name,pivot,start,end:n.faces.length})
  }:undefined})
  if(!isolated&&id==='roller_skates'){
   // Turn the skate's toe toward the crab's front and seat the wheels on the ground.
   for(const p of new Set(n.faces.flatMap(face=>face.slice(0,3)))){
    const [x,y,z]=p
    p.splice(0,3,-z*.28,(y+.945)*.28,(x+.21)*.28)
   }
  }
  if(!isolated&&id==='pirate_hat'){
   for(const p of new Set(n.faces.flatMap(face=>face.slice(0,3)))){
    p[0]*=1.22;p[1]*=1.48
   }
  }
  if(!isolated&&id==='brass_dome'&&index===14)for(const p of new Set(n.faces.flatMap(f=>f.slice(0,3))))for(let k=0;k<3;k++)p[k]*=.69
  if(isolated&&id==='ship_anchor')for(const p of new Set(n.faces.flatMap(f=>f.slice(0,3)))){p[0]*=-1;p[1]*=-1}
  if((id==='pot_lid'||newShellIDs.has(id))&&!isolated){
   const radius=a.turtle?1.19:a.oct?.74:a.horseshoe?.89:.8
   n.p[1]=-.24
   for(const p of new Set(n.faces.flatMap(f=>f.slice(0,3)))){p[0]*=radius;p[1]*=radius;p[2]*=.82}
  }
  if(flip)mirror(n)
 }
 const index=look?.index??(k%4),key=look?.key??look,stage=look?.stage??0
 const white='ffffff'
  let nodes=[],n
 function joint(name,parent,p){n={name,parent,p,faces:[]};nodes.push(n);return nodes.length-1}
 // Preserve the parent's animation without giving signature props any item stats.
 function looseProp(name,start){
  const parent=n,faces=parent.faces.splice(start)
  if(!look?.defeated){
   joint(name,nodes.indexOf(parent),[0,0,0])
   n.faces=faces
   n=parent
  }
 }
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
  if(isolated==='field_shell'||isolated==='field_puff'){
   const shell=isolated==='field_shell',sample=build(0,[],null,{index:0,key:917,snail:shell?1:10})
   joint('Display',-1,[0,0,0])
   for(const part of sample){
    if(shell?part.name!=='Whorl':part.name!=='Puffer'&&!part.name.startsWith('Eye_'))continue
    for(const face of part.faces)n.faces.push([...face.slice(0,3).map(p=>{
     const [x,y,z]=part.name.startsWith('Eye_')?add(p,part.p):p
     return shell?[1.12*z*cos(.31)+1.12*y*sin(.31),y*cos(.31)-z*sin(.31),-1.18*x]:[x,y,z]
    }),face[3]])
   }
  }else prop(isolated,0,-1,[0,0,0])
  if(isolated==='mapHeart'||isolated==='starter_resilience')for(const p of new Set(n.faces.flatMap(f=>f.slice(0,3))))p[1]*=.905
  if(isolated==='mapBaron'||isolated==='mapSkull'){const dome=n.faces;   for(const p of new Set(dome.flatMap(f=>f.slice(0,3)))){
    if(p[2]<0)p[2]*=1.52
    else p[2]*=1.12
    p[1]=.2+(p[1]-.2)*1.095
   }
}
  // Display angles only. The held and worn versions use their original sockets.
  const lean=({cocktail_pick:.76,soup_ladle:.76,rusty_fork:.76,dock_mallet:.398,poseidon_trident:.398,reef_rake:.398,wreck_axe:.398})[isolated]
  if(lean||isolated==='golden_slipper'||(footwearIDs.has(isolated)&&isolated!=='roller_skates')){
   const turn=rotation([isolated==='swim_fins'?.49:0,footwearIDs.has(isolated)?-.83:isolated==='golden_slipper'?-.54:0,-(lean||0)])
   for(const pt of new Set(n.faces.flatMap(face=>face.slice(0,3))))pt.splice(0,3,...turn(pt))
  }
  const center=meshCenter(n.faces)
  const points=n.faces.flatMap(f=>f.slice(0,3))
  const scale=3.75/max(...points.map(p=>max(...sub(p,center).map(abs)))) 
  n.faces=n.faces.map(([a,b,c,k])=>[a,b,c].map(p=>mul(sub(p,center),scale)).concat(k))
  n.p=[0,1.98,0]
  if(isolated==='mapCasino')for(let j=-1;j<=1;j++)nodes.push(casinoDrum(j,center,scale))
  // Split only encounter previews into movable joints, preserving the bounds
  // and static meshes used for inventory and Corallection.
  if(n.parts){
   for(const part of n.parts.reverse()){
    const p=mul(sub(part.pivot,center),scale)
    const faces=n.faces.splice(part.start,part.end-part.start).map(([a,b,c,k])=>[sub(a,p),sub(b,p),sub(c,p),k])
    nodes.push({name:part.name,parent:0,p,faces})
   }
   n.propScale=scale;n.propCenter=center
  }
  return nodes
 }
 const plan=gripPlan(ids,look)
 const paired=plan?.shared[0]||plan?.shared[1]
 const Y=bodyHeight(index,key)
 const root=joint(names[k],-1,[0,0,0]),body=joint('Carapace',root,[0,Y,0])
 if(look?.snail){
  const seed=Math.imul(key^0x76af,0x9e3779b1)>>>0;const form=look.snail,island=form===4,urchin=form===5,frost=form===6,skull=form===7||form===8,slug=look.snail===3,turbo=look.snail===2,oval=ovalMesh(sweep)
  const skin=slug?'29d9da':turbo?'ffd52d':'83db45',light=slug?'d2ffff':turbo?'fff198':'d1f580'
  const edge=slug?'8145e7':turbo?'fb912b':'439b37',spot=slug?'ffaf26':turbo?'fff6ab':'e6ffa2'
  nodes[root].species=0;nodes[root].spotted=key%3===0;nodes[root].modelScale=.84;nodes[body].p=[0,1.04,0]
  function spikeBall(shell,rider=false){
   urchinCore(sweep,form)
   for(const d of [-1,1]){
    joint((rider?'Passenger_':'Eye_')+(d<0?'L':'R'),shell,[d*.49,.21,.818])
    crabEyes(sweep,[0,0,0],.205)
   }

  }
  if(form>=15&&form<=19){
   nodes[body].p=[0,form===17?1.13:form===18?1.98:form===15?1.88:1.75,0]
   const core=joint('Rival_'+form,body,[0,0,0])
   const eyes=(x,y,z,r)=>{
    for(const d of [-1,1]){
     joint(d<0?'Eye_L':'Eye_R',core,[d*x,y,z])
     crabEyes(sweep,[0,0,0],r)
    }
   }
   if(form===19){
    const main='f43d43',fin='ba1434',tip='ffac82'
    sweep([0,0,-1.54],[0,.04,1.48],[[0,.17,.22],[.31,.49,.6912],[.61,.77,.96],[.82,.74,.8448],[.91,.57,.67],[.96,.42,.46],[.99,.23,.25],[1,.015,.015]],16,main)
    oval([0,-.4512,.27],.63,.4896,1.04,tip)
    const blade=(a,b,w,c)=>sweep(a,b,[[0,w*.69],[.41,w],[1,.012]],6,c)
    for(const d of [-1,1]){
     blade([0,0,-1.35],[0,d*.74,-2.17],.31,fin)
     blade([d*.55,0,.41],[d*1.48,.24,-.58],.32,fin)
     for(let j=0;j<3;j++)blade([d*.44,.42,.65-j*.32],[d*.83,.96,.17-j*.32],.15,tip)
    }
    for(let j=0;j<7;j++)blade([0,.48,.56-j*.22],[0,1.28-j*.09,.16-j*.22],.19,fin)
    oval([0,-.12,1.455],.355,.197,.166,'ff7753')
    oval([0,-.12,1.586],.251,.116,.067,'552539')
    eyes(.56,.24,1.045,.292)
    return nodes
   }
   if(form===15){
    // Loan Shark: slate back, cream belly, necktie and brass-latched briefcase.
    const slate='4977a0'
    sweep([0,0,-2.19],[0,.015,2.06],[[0,.106,.126],[.13,.23,.205],[.39,.54,.51],[.59,.66,.59],[.76,.59,.5],[.9,.39,.265],[1,.063,.055]],14,slate)
    for(const face of n.faces)if(face[0][1]+face[1][1]+face[2][1]<-.38)face[3]='f3e9cc'
    for(const sign of [-1,1]){
     sweep([0,0,-2.01],[0,sign>0?1.02:-.66,sign>0?-2.68:-2.5],[[0,.135,.21],[.24,.107,.22],[.6,.076,.16],[1,.022,.03]],8,slate)
    }
    sweep([0,.26,-.02],[0,1.39,-.74],[[0,.32,.7],[.23,.22,.54],[.39,.145,.398],[.68,.088,.211],[1,.018,.034]],10,slate)
    for(const d of [-1,1]){
     sweep([d*.35,-.02,.31],[d*1.54,-.32,-.57],[[0,.49,.28],[.2,.444,.198],[.41,.32,.113],[.76,.14,.068],[1,.034,.028]],10,slate)
     for(let j=0;j<3;j++)rod([d*.626,.17,.28-.148*j],[d*.657,-.13,.38-.148*j],.029,.015,'1e385c')
    }
    // The right fin holds the handle above the case.
    const caseStart=n.faces.length
    const leather='773815',trim='391e19'
    box([1.57,-.86,-.44],.18,.365,.608,trim)
    box([1.57,-.86,-.44],.197,.326,.565,leather)
    box([1.57,-.706,-.44],.21,.15,.58,'9e5125')
    for(const z of [-.76,-.12]){
     box([1.57,-.82,z],.219,.084,.055,'ffbf25')
     box([1.57,-.94,z],.202,.162,.043,trim)
    }
    for(const z of [-.65,-.23])box([1.52,-.39,z],.045,.137,.049,trim)
    box([1.52,-.28,-.44],.056,.047,.26,trim)
    looseProp('Briefcase',caseStart)
    sweep([0,-.33,1.09],[0,-1.06,1.01],[[0,.19],[.3,.105],[.82,.21],[1,.025]],5,'df2035')
    eyes(.494,.247,1.075,.26)
    for(const eye of nodes.slice(-2)){
     eye.eyeYaw=Math.sign(eye.p[0])*.57
     const outward=rotation([0,eye.eyeYaw,0])
     for(const point of new Set(eye.faces.flatMap(face=>face.slice(0,3))))point.splice(0,3,...outward(point))
    }
   }else if(form===16){
    const skin='6630ae',arm='341663',accent='ff2689',light='ff81c5',ink='171126'
    const w=.94,h=1.74
    const cone=(a,b,r,col)=>sweep(a,b,[[0,r*.68],[.36,r],[1,.007]],7,col)
    const dome=[[0,.64],[.24,1],[.5,.89],[.88,.35],[1,.035]]
    sweep([0,-.34,0],[0,h,-.22],dome.map(([t,r])=>[t,r*w,r*.86]),12,skin)
    for(const d of [-1,1]){
     sweep([d*.18,1,-.12],[d*1.42,.55,-.64],[[0,.42,.62],[.55,.25,.46],[1,.02]],6,skin)
     cone([d*.33,1.1,-.23],[d*.76,1.57,-.45],.24,accent)
     oval([d*.74,-.02,.47],.125,.125,.125,'ffc440')
    }
    for(let j=0;j<5;j++)cone([0,1.01,.36-.22*j],[0,1.72+.51*sin(j*.78),.42-j*.36],.235,accent)
    cone([0,.051,.783],[0,-.256,1.092],.168,'ffcf24')
    eyes(w*.445,.285,.71,.315)
    for(let j=0;j<8;j++){
     const a=(j+.5)*PI/4,x=sin(a),z=cos(a),d=Math.sign(x),outer=abs(x)>.8
     joint('InkArm'+j,core,[x*w*.55,-.174,z*.46])
     let path=[[0,0,0],[x*.31,-.33,z*.2],[x*.47,-.78,z*.4],[x*.62,-1.12,z*.48+.17],[x*.73,-1.03,z*.51+.42]]
     if(outer){
      const u=(X,y,Z)=>[X*d,y,Z+z*.73]
      path=[[0,0,0],u(.48,-.24,.03),u(.94,.06,.14),u(1.05,.67,.29),u(.86,.87,.45)]
     }else path=path.map(([x,y,z])=>[x,y*.77,z])
     for(let k=1;k<path.length;k++){
      const r=(outer?.245:.196)*(1-.145*(k-1)),end=k===4?.033:r-.03
      sweep(path[k-1],path[k],[[0,r],[.34,r*.98],[.68,r*.92,r*.92,ink],[1,end]],9,k===4?accent:arm)
      if(k<4)oval(path[k],end,end,end,arm)
      if(outer&&z>0&&k<4)oval(add(path[k],[0,0,end]),.069,.069,.05,light)
     }
    }
   }else if(form===17){
    const dark='724731',brown='956042',clay='a16d49',rust='ab6037'
    function stone(x,y,z,w,b,h,c,N=7){
     sweep([x,y-h,z],[x,y+h,z],[[0,w*.64,b*.7],[.26,w,b],[.72,w*.9,b*.96],[1,w*.57,b*.63]],N,c)
    }
    stone(0,.14,0,1.2,.93,.66,'865337')
    for(let j=-1;j<=1;j++)stone(j*.615,.49,-.18,.66,.87,j?.59:.88,j?brown:clay,7)
    for(const d of [-1,1]){
     for(let j=0;j<4;j++){
      const x=d*(1.45-.062*j),z=.52-j*.4
      rod([d*.61,-.2,z],[x,-.05,z],.164,.125,rust)
      rod([x,-.05,z],[x*1.16,-.94,z+.18],.168,.043,dark)
     }
     rod([d*.3,.13,.75],[d*.41,1.09,1.06],.113,.087,'df8a4b')
     const x=d*1.34,y=d===1?.32:.06,m=d===1?1.37:.77
     rod([d*.66,-.18,.5],[x,y,.96],.21,.17,rust)
     if(d===1)n.detailStart=n.faces.length
     stone(x,y,1,.51*m,.45*m,.48*m,clay)
     for(const a of [-1,1]){
      const p=x+m*a*.228
      sweep([p,y+.11*m,1.13],[x+m*a*.083,y+.82*m,1.31],[[0,.205*m],[.47,.206*m],[1,.037*m,.045*m,'efbe80']],6,brown)
     }
    }
    eyes(.41,1.09,1.06,.305)
   }else{
    // Five tapered arms share a thick, warm orange center.
    for(let j=0;j<5;j++){
     const x=sin(j*PI*.4),y=cos(j*PI*.4)
     sweep([x*.22,y*.22,0],[x*1.65,y*1.65,.04],[[0,.53,.55],[.3,.49,.42],[.8,.21,.19],[1,.08,.08]],10,'343256')
     for(const r of [.84,1.12,1.36])oval([r*x,r*y,.72-.36*r],.074,.074,.065,'ff3758')
    }
    oval([0,0,.13],.79,.76,.49,'58499b')
    joint('Eye_Cyclops',core,[0,0,.57])
    crabEyes(sweep,[0,0,0],.516)
   }
   return nodes
  }
  if(form===14){
   nodes[body].p=[0,1.86,0]
   const core=joint('Codfather',body,[0,0,0])
   const r=.88,y=.77,skin='ae793c',dark='704128',lip='dbad60',cream='ffe4a6',ink='181729',gold='ffb700'
   sweep([0,0,-1.95],[0,0,1.32],[[0,.18,.21],[.22,.54,.54],[.45,r*.94,y*.96],[.63,r,y],[.79,r*.95,y*.93],[.94,r*.77,y*.73],[1,.49,.39]],14,skin)
   for(let f of n.faces){const h=(f[0][1]+f[1][1]+f[2][1])/3;if(h<-.27)f[3]=cream;else if(h>.53)f[3]=dark}
   sweep([0,0,-1.74],[0,.12,-2.69],[[0,.19,.22],[.26,.12,.22],[.92,.14,.78],[1,.07,.75]],10,dark)
   for(const d of [-1,1]){
   sweep([d*r*.85,-.06,.27],[d*(r+.47),-.37,-.69],[[0,.13,.2],[.53,.16,.43],[1,.06,.24]],9,dark)
   for(let j=0;j<4;j++)oval([d*r*(.98-.04*j),.21+(j%2)*.15,.36-.24*j],.062,.074,.093,dark)
   }
   oval([0,-.22,1.28],.63,.14,.21,'361b1e')
   oval([0,-.34,1.34],.68,.165,.32,lip)
   oval([0,-.1,1.26],.59,.108,.19,skin)
   for(const d of [-1,1])sweep([d*.02,.015,1.46],[d*.81,-.18,1.32],[[0,.06],[.33,.15],[.76,.1],[1,.016]],8,'44261c')
   n.faces.push(...signatureMesh('boss_chain'))
  
   const start=n.faces.length
   const hat='20212b',band='d42124'
   sweep([0,0,0],[0,.125,0],[[0,1.02,1.04],[.4,1.13,1.14],[1,1.08,1.1]],18,hat)
   sweep([0,.1,0],[0,.83,0],[[0,.8],[.06,.81],[.33,.77,.77,band],[.85,.68],[1,.57]],12,hat)
   for(const p of new Set(n.faces.slice(start).flatMap(f=>f.slice(0,3)))){
   const a=.22,x=p[0],h=p[1]
   p[0]=x*cos(a)-h*sin(a);p[1]=y*.84+x*sin(a)+h*cos(a);p[2]+=.13
   }
   looseProp('Fedora',start)
   for(const d of [-1,1]){
   const x=d*.386,h=.34
   joint(d<0?'Eye_L':'Eye_R',core,[x,h,1.16])
   crabEyes(sweep,[0,0,0],.3)
   n=nodes[core]
   rod([d*.07,h+.18,1.44],[d*.73,h+.41,1.29],.092,.125,ink)
   }
   return nodes
  }
  if(form>=10&&form<=12){
   const puff=form===10,bell=form===11
   nodes[body].p=[0,puff?2.11:bell?2.56:2.03,0]
   const core=joint(puff?'Puffer':bell?'Jelly':'Hammer',body,[0,0,0])
   const eyes=(x,y,z,r)=>{
    for(const d of [-1,1]){
     joint('Eye_'+(d<0?'L':'R'),core,[d*x,y,z])
     crabEyes(sweep,[0,0,0],r)
    }
   }
   if(puff){
    // Only the combat model needs separate animated eyes. Keep the wearable intact.
    function pufferEye(draw,[x,y,z],radius){
     joint(x<0?'Eye_L':'Eye_R',core,[x*1.4,y*1.53,z*1.4])
     crabEyes(draw,[0,0,0],radius)
     n=nodes[core]
    }
    gearShape('puffer_shell',{box,sweep,rod,pincer,tri,pufferEye})
    sweep([0,0,-.56],[0,.08,-1.22],[[0,.18,.15],[.38,.075,.081],[.95,.115,.35],[1,.085,.32]],12,'ff7920')
    for(const part of nodes.slice(core))for(const p of new Set(part.faces.flatMap(f=>f.slice(0,3)))){
     p[0]*=1.4;p[1]*=1.53;p[2]*=1.4
    }
   }else if(bell){
    sweep([0,-.165,0],[0,1.045,0],[[0,.73],[.055,.846],[.14,.953],[.29,.936,.936,'bda3ff'],[.48,.868,.868,'cbb7ff'],[.68,.741,.741,'decaff'],[.84,.555,.555,'edddff'],[.95,.326,.326,'f6efff'],[1,.098,.098,'faf8ff']],14,'a683ed')
    for(let j=0;j<5;j++){
     const x=(j-2)*.306,z=[.32,.19,0,-.19,-.32][j],length=2.32-.19*abs(j-2)
     joint('Tendril'+j,core,[x,-.105,z])
     let last
     for(let m=0;m<=12;m++){
      const f=m/12,r=(j===2?.145:.124)*(1-.42*f-.58*f**3),w=.067*sin(f*12+j*.38)*f+.082*sin(f*6)*x
      const ring=Array.from({length:7},(_,n)=>{
       const a=n*2*PI/7
       return [w+r*cos(a),-length*f,.081*sin(f*10+j)*f+z*f*.43+r*sin(a)]
      })
      if(last)for(let n=0;n<7;n++){
       const b=(n+1)%7,c=m>=10?'ffc93f':j===2?'6025bc':j%2?'ba92ff':'ae89fc'
       tri(last[n],last[b],ring[n],c);tri(ring[n],last[b],ring[b],c)
      }
      last=ring
     }
    }
    eyes(.299,.294,.835,.216)
   }else{
    const blue='367b8f',back='193e62'
    sweep([0,0,-1.87],[0,0,1.12],[[0,.14],[.25,.34],[.58,.68],[.77,.722],[.86,.6],[.935,.425],[1,.334]],16,blue)

    sweep([-1.64,.045,1.02],[1.64,.045,1.02],[[0,.32,.33],[.075,.455,.47],[.29,.31,.37],[.5,.43,.49],[.71,.31,.37],[.925,.455,.47],[1,.32,.33]],10,blue)
    // Split the existing head and trunk along one continuous belly line.
    function tintBelow(start,line){
     const faces=nodes[core].faces.splice(start)
     for(const [a,b,c,col] of faces){
      for(const side of [-1,1]){
       const ring=[]
       for(const [p,q] of [[a,b],[b,c],[c,a]]){
        const u=side*line(p),v=side*line(q)
        if(u>=0)ring.push(p)
        if(u*v<0)ring.push(add(p,mul(sub(q,p),u/(u-v))))
       }
       for(let k=2;k<ring.length;k++)tri(ring[0],ring[k-1],ring[k],side<0?'fff4dc':col)
      }
     }
    }
    tintBelow(0,([x,y,z])=>y+.085)
    for(const d of [-1,1]){
     const finStart=nodes[core].faces.length
     // Buried fin root with a continuous cream underside.
     sweep([d*.39,-.126,-.03],[d*1.44,-.39,-.84],[[0,.31,.135],[.46,.27,.09],[1,.014]],8,back)
     tintBelow(finStart,([x,y])=>y+.085+.255*(d*x-.39))
     sweep([0,0,-1.66],[0,d*.83,-2.29],[[0,.17],[.48,.15,.19],[1,.02]],6,blue)
     for(let k=0;k<3;k++){
      const z=.35-.115*k,r=.694-.009*k
      const mid=[d*r,.093,z]
      rod([d*(r-.043),.228,z+.056],mid,.009,.031,'123750')
      rod(mid,[d*(r-.009),-.055,z+.039],.031,.009,'123750')
     }
    }
    sweep([0,.44,-.21],[0,1.42,-.89],[[0,.15,.51],[.45,.11,.29],[1,.016]],6,back)
    // A galvanized nail driven into the hammerhead.
    n.detailStart=n.faces.length
    const nailBase=[.52,.22,1.09],nailEnd=[.805,1.18,1.43]
    sweep(nailBase,nailEnd,[[0,.076],[.81,.076],[.85,.09,.09,'728699'],[.86,.236,.236,'536476'],[.89,.261,.261,'8ca5bd'],[.975,.261,.261,'cedde9'],[1,.23,.23,'f6fcff']],10,'b7cbdd')
    // The stamped cross sits flush with the cap in nail-local coordinates.
    const axis=unit(sub(nailEnd,nailBase)),across=unit(cross([0,0,1],axis)),along=cross(axis,across)
    const stamp=(u,v)=>add(add(nailEnd,mul(axis,.002)),add(mul(across,u),mul(along,v)))
    for(const sign of [-1,1]){
     const corner=(x,y)=>stamp(x-sign*y,sign*x+y)
     const a=corner(-.135,-.027),b=corner(.135,-.027),c=corner(.135,.027),d=corner(-.135,.027)
     tri(a,b,c,'25384f');tri(a,c,d,'25384f')
    }
    eyes(1.705,.09,1.14,.29)
    for(const eye of nodes.slice(-2)){
     eye.eyeYaw=Math.sign(eye.p[0])*1.1
     const outward=rotation([0,eye.eyeYaw,0])
     for(const point of new Set(eye.faces.flatMap(face=>face.slice(0,3))))point.splice(0,3,...outward(point))
    }
   }
   return nodes
  }

  if(form===9||form===13){
   nodes[body].p=[0,1.39,0]
   const shell=joint('Spines',body,[0,0,0])
   spikeBall(shell)
   return nodes
  }
  if(!slug){
  const housing=joint('Whorl',body,[0,turbo?.915:skull?.605:.58,turbo?-.55:skull?-.13:-.49]);nodes[housing].pitch=turbo?.016:skull?-.795:.31
  if(turbo){
   // Shared boot, including its laces, wheels and axles.
   nodes[housing].p=[0,.98,-.57]
   gearShape('sand_skater',{box,sweep,rod,pincer,tri},true)
   for(const p of new Set(n.faces.flatMap(face=>face.slice(0,3)))){
    const [x,y,z]=p;p[0]=-z*1.97;p[1]=y*1.39;p[2]=x*1.31
   }
  }else if(urchin){
   nodes[housing].pitch=-.24;nodes[housing].p=[0,.96,-.72]
   spikeBall(housing,true)
  }else if(skull){
   const headStart=nodes[housing].faces.length
   const id='mapBaron',gold='ffbf13'
     const bone='fff0c9',jaw='ffdfaa',ink='341f22'
  sweep([0,-.43,0],[0,1.04,0],[[0,.53,.32],[.07,.74,.48],[.16,.88,.59],[.29,.97,.66],[.45,1,.69],[.6,.976,.68],[.74,.913,.64],[.85,.79,.559],[.94,.61,.436],[1,.32,.23]],16,bone)
  for(let s of [-1,1]){
   sweep([s*.405,.27,.46],[s*.405,.25,.755],[[0,.33,.32],[.84,.322,.305],[1,.288,.267]],10,ink)
  }
  // Taper each tooth into the same ivory cheek plane.
  for(let i=-1;i<=1;i++){
   const z=.232-.052*abs(i)
   sweep([i*.34,-.72+.055*abs(i),z],[i*.34,-.20,z],[[0,.175,.224],[.12,.209,.267],[.54,.241,.29],[1,.26,.27]],4,bone)
  }
  sweep([0,-.224,.63],[0,.013,.716],[[0,.152,.09],[1,.026,.035]],5,ink)
  if(id==='mapBaron'){
   sweep([0,.80,0],[0,1.06,0],[[0,.78,.69],[.22,.846,.744],[.75,.846,.744],[1,.79,.69]],16,gold)
   // Single crown band with joined peaks and a ruby.
   const rimPt=(i,top)=>{const a=i*PI/6,r=top?.93:.77;return [r*sin(a),top?(i%2?1.12:i%6?1.51:1.69):1,r*.87*cos(a)]}
   for(let j=0;j<12;j++){
    const a=rimPt(j,0),b=rimPt(j+1,0),c=rimPt(j,1),d=rimPt(j+1,1)
    tri(a,b,c,'ffd434');tri(c,b,d,'ffb509');tri(c,b,a,'bd6507');tri(d,b,c,'bd6507')
   }
   sweep([0,1.055,.70],[0,1.055,.84],[[0,.163,.19],[.65,.137,.164],[1,.095,.12]],6,'f52745')
  }
   const dome=nodes[housing].faces.slice(headStart)
   for(const p of new Set(dome.flatMap(f=>f.slice(0,3)))){
    if(p[2]<0)p[2]*=1.52
    else p[2]*=1.12
    p[1]=.2+(p[1]-.2)*1.095
   }
  }else{
   const clay=island?'edb765':urchin?'483478':frost?'69ccfa':['be7555','bd7051','c47a59','b96c50'][seed>>>5&3]
    if(island){
     oval([0,.21,0],.8,.58,.88,'ffdb89')
     oval([0,.94,0],.54,.24,.59,'68c841')
     shorePalm(sweep,[0,.91,0])
     const level=rotation([-.31,0,0])
     for(const p of new Set(nodes[housing].faces.flatMap(f=>f.slice(0,3))))Object.assign(p,level(p))
    }else if(frost){
     for(let j=-3;j<=3;j++){
      const angle=j*.38-.31,r=1.56-.052*abs(j)
      sweep([0,.82*cos(angle),.82*sin(angle)],[0,r*cos(angle),r*sin(angle)],[[0,.164],[.66,.215],[.68,.21,.21,'d6ffff'],[1,.006]],6,j%2?'288bea':'52edff')
     }
    }
   sweep([-.635,0,0],[.635,0,0],[[0,.46],[.18,.88],[.34,1.105],[.66,1.105],[.82,.88],[1,.46]],11,clay)
   for(const sign of [-1,1]){
    let last
    for(let i=0;i<=16;i++){
     const t=-1.92+i*2*PI/11,r=.83-.049*i,w=.27-.012*i,x=.58+.011*i
     const ring=[[0,-w],[.135,-w*.73],[.175,w*.32],[.054,w],[-.21,w*.55],[-.24,-w*.6]].map(([u,v])=>[sign*(x+u),(r+v)*sin(t),(r+v)*cos(t)])
     if(last)for(let j=0;j<6;j++){
      const n=(j+1)%6,c=j===2?(island?'bc783d':urchin?'2b124e':frost?'347acd':'97533f'):clay
      if(sign<0){tri(last[j],last[n],ring[j],c);tri(ring[j],last[n],ring[n],c)}else{tri(last[n],last[j],ring[j],c);tri(last[n],ring[j],ring[n],c)}
     }
     if(i===0||i===16)for(let j=1;j<5;j++)tri(ring[0],ring[j],ring[j+1],clay)
     last=ring
    }
   }
   sweep([0,-.21,.49],[0,-.22,1.13],[[0,.57],[.56,.74,.71,form===1?'b46a4c':clay],[.87,.73,.68,'ffe2ab'],[1,.67,.62,form===1?'c89a65':clay] ],12,clay)
   oval([0,-.22,1.13],.62,.59,.049,'07080d')
  }
  
   const factor=turbo?1.13:1.24
   for(const part of nodes.slice(housing)){
    if(part!==nodes[housing])part.p=mul(part.p,factor)
    for(const p of new Set(part.faces.flatMap(f=>f.slice(0,3))))for(let k=0;k<3;k++)p[k]*=factor
   }
  }
  const foot=joint('Glide',body,[0,0,0]);if(!slug&&!urchin)nodes[foot].fade=turbo?[255,243,162]:[222,255,156]
  const shade=skull?'751831':slug?'7144d6':island?'ffe35d':urchin?'23dfbd':frost?'b5f5ff':turbo?['ffd52d','ffce36','ffdb42','ffca29'][seed&3]:['cadf59','bedf60','d3e46a','c1dc51'][seed&3];const reach=turbo?1.76:1.56
  {
   const lime=shade,cream=skull?'ffdfaa':slug?'ad87fa':urchin?'baffed':turbo?'fff2bb':'f7f5c5'
   let last
   // Cross sections from the upturned tail through the forehead.
   for(const [z,b,t,w,u,lean] of [[-2.15,-.53,-.45,.16,.15,0],[-2,-.72,-.39,.32,.3,0],[-1.56,-.98,-.41,.48,.48,0],[-1.26,-1.03,-.39,.54,.54,0],[.54,-1.03,-.36,.59,.59,0],[reach-.98,-1.03,-.29,.6,.59,0],[reach-.48,-1.03,.44,.59,.415,-.04],[reach-.21,-1.03,.51,.59,.39,-.05],[reach+.19,-1.03,.51,.58,.39,-.04],[reach+.29,-.94,.49,.57,.38,-.04],[reach+.51,-.55,.41,.55,.365,-.15],[reach+.55,-.47,.34,.49,.32,-.128]]){
    const ring=[[w,b+.07,z],[u,t-.06,z+lean],[u-.06,t,z+lean],[-u+.06,t,z+lean],[-u,t-.06,z+lean],[-w,b+.07,z],[-w+.065,b,z],[w-.065,b,z]]
    if(last)for(let a=0;a<8;a++){
     const n=(a+1)%8,col=a===6||z>reach+.53||z>reach+.45&&a>=5?cream:lime
     tri(last[a],last[n],ring[a],col);tri(ring[a],last[n],ring[n],col)
    }
    if(!last||z>reach+.53)for(let a=1;a<7;a++)z<0?tri(ring[0],ring[a+1],ring[a],lime):tri(ring[0],ring[a],ring[a+1],cream)
    last=ring
   }
   if(slug)for(const d of [-1,1])for(let j=0;j<6;j++){
    const z=-1.6+j*.44
    sweep([d*.31,-.48,z],[d*.54,.04+.26*sin(j*.59),z-.19],[[0,.09],[.61,.133],[.63,.132,.132,'8243e6'],[.88,.08,.08,'ffbc36'],[1,.018]],7,'7144d6')
   }
  }
  for(const d of [-1,1]){
   const height=urchin?.54+.045*d:.84+.045*((seed>>8)&7)+.038*(((seed>>12)&7)-3)*d;const stalk=joint('Feeler'+d,foot,[d*.22,.48,reach+.02])
   sweep([0,0,0],[d*.21,height,0],[[0,.104],[1,.071]],7,shade)
   joint('Eye_'+(d<0?'L':'R'),stalk,[d*.21,height,0])
   crabEyes(sweep,[0,0,0],.26)
  }
  return nodes
 }
 const coconutBoot=!isolated&&index===7&&['boot','moon_boots','steel_toes','golden_slipper','hermit_slippers','roller_skates'].includes(ids[2])
 const a=anatomy(index,key,stage,{coconutBoot,standard:look?.standard,headgear:!!ids[0],giant:look?.giant,elite:look?.elite,merchant:look?.merchant,joint,body,rod,sweep})
 const W=a.width,main=a.main
 const charm=j=>{
  const side=j===5?-1:1
  if(a.turtle)return [side*[.99,1.05,1.12,1.17,1.25][stage]*.85,.26,.32]
  if(a.oct)return [side*.91,-.13,.42]
  if(a.horseshoe)return [side*W*.77,.28,.41]
  return [side*W*.86,.44,.38]
 }
 // Seat the rim on the carapace, excluding spikes, eyes and antennae.
 const crown=a.turtle?[0,.59,1.28]:a.hermit?[0,1.14,.48]:index===7?[0,.81,.24]:[0,a.oct?1.44:a.horseshoe?.63:.55,-.08]
 const hatBase=crown.slice()
 const chest=a.turtle?1.73:a.horseshoe?1.29:.82
  for(const j of [0,1,5,6])if(ids[j]!=='diving_goggles'&&specialGear.has(ids[j]))prop(ids[j],j,body,j===0?hatBase:j===1?[0,-.2,chest]:charm(j))
 // Find the shoulder surface along the pad's outward normal.
 function seatPad(part,side){
  const direction=unit([side*.54,1,.28]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
  let depth=-Infinity
  for(const mesh of nodes){
   if(mesh!==nodes[body]&&!['Scutes','Shell','Spotted Shell'].includes(mesh.name))continue
   const origin=mesh===nodes[body]?part.p:sub(part.p,mesh.p)
   for(const [a,b,c] of mesh.faces){
    const u=sub(b,a),v=sub(c,a),p=cross(direction,v),det=dot(u,p)
    if(abs(det)<1e-8)continue
    const w=sub(origin,a),i=dot(w,p)/det,q=cross(w,u),j=dot(direction,q)/det
    if(i>=0&&j>=0&&i+j<=1)depth=max(depth,dot(v,q)/det)
   }
  }
  if(Number.isFinite(depth))part.p=add(part.p,mul(direction,depth+.014))
 }
 for(const jewel of nodes.filter(v=>v.name==='Pearl'&&v.slot>=5)){
  const side=jewel.slot===5?-1:1
  if(jewel.prop==='cod_chain'){
   const layer=jewel.slot===6&&ids[5]==='cod_chain'?1:0
   jewel.p=[0,(a.turtle?-.38:0)+layer*.18,0]
   const front=chest+(ids[1]?.45:.12)+layer*.06
   for(const p of new Set(jewel.faces.flatMap(f=>f.slice(0,3)))){
    p[0]*=W*1.05;p[2]*=p[2]>0?front/.96:1
   }
   continue
  }
  if(jewel.prop==='ham_nail'){seatPad(jewel,side);jewel.p[1]-=.09;continue}
  const tilt=rotation([-1.23,side*.12,-side*.46])
  jewel.p=add(jewel.p,[side*.025,a.turtle?.23:a.horseshoe?.14:.105,-.16])
  seatPad(jewel,side)
  for(const v of new Set(jewel.faces.flatMap(f=>f.slice(0,3))))v.splice(0,3,...tilt([v[0]*.75,v[1]*.75,v[2]*.53]))
 }
 if(gear[1]==='shell'){
 joint('Scallop',body,[0,-.22,chest])
 for(let j=-3;j<=3;j++)sweep([0,-.31,.07],[.19*j,.34-.042*j*j,.09],[[0,.05],[.81,.147],[1,.094]],5,j%2?'df64cb':'ff9be2')
 }
 for(let j=5;j<=6;j++)if(gear[j]){
 joint('Pearl',body,charm(j));seatPad(n,j===5?-1:1)
 sweep([0,-.14,0],[0,.14,0],[[0,.06],[.5,.17],[1,.06]],8,'c6fff9')
 }
 joint('Socket_Hat',body,hatBase);joint('Socket_Back',body,[0,.22,-.74])
if(gear[0]==='hat'){
joint('Racing helmet',body,hatBase.slice())
gearShape('hat',{box,sweep,rod,pincer,tri})
}
 for(let s of [-1,1]){
 const side=s<0?'R':'L'
 a.eye(s,side,ids[0])
 for(let i=0;i<(a.oct?0:a.turtle?1:4);i++){
 const p=a.turtle?add(a.socket(s,false),[0,Y,0]):[s*W*.55,Y-.31,.56-i*.36]
 const leg=joint('Leg_'+side+i,a.horseshoe?body:root,a.horseshoe?sub(p,nodes[body].p):p)
 const tip=a.foot(s,i,p)
 // Keep wide cuffs clear of the Coconut Crab's heavy ankle joints.
 if(coconutBoot)tip[1]-=.14
 if(!(index===3&&i===3)&&specialGear.has(ids[2])){
  prop(ids[2],2,leg,tip,s<0&&ids[2]!=='rubber_bands');n.piece=ids[2];fitBoot()
  if(ids[2]==='peg_legs'){
   const width=a.turtle?1.16:index===6||index===7?1.25:a.tail?.8:1
   const height=a.turtle?.61:Math.max(.5,(p[1]*.43-.02)/.54)
   for(const q of new Set(n.faces.flatMap(f=>f.slice(0,3)))){
    q[0]*=width;q[2]*=width;q[1]*=height
    if(a.turtle){q[0]-=s*q[1]*.58;q[2]+=q[1]*.54}
   }
  }
  if(ids[2]==='rubber_bands'){
   // Center three cuffs around the actual lower leg or flipper axis.
   const ankle=a.turtle?mul(tip,.68):[tip[0],-p[1]*.57,tip[2]]
   const axis=unit(sub(ankle,tip)),u=unit(cross(axis,[0,0,1])),v=cross(u,axis)
   n.p=add(tip,mul(sub(ankle,tip),a.turtle?.38:.58))
   const width=a.turtle?1.95:a.tail?.65:index===7?1.26:.86
   for(const q of new Set(n.faces.flatMap(f=>f.slice(0,3)))){
    const [x,y,z]=q
    const band=Math.round((y-.195)/.085)
    const size=index===6?1.17+.05*band:width
    const at=add(mul(axis,(y-.28)*.84),add(mul(u,(x+.02*band)*size),mul(v,z*(a.turtle?1.16:size))))
    q.splice(0,3,...at)
   }
  }
  if(s<0||i!==0)n.name='Footwear'
  joint('Toe',leg,[0,0,0])
 }
 if(!(index===3&&i===3)&&gear[2]==='boot'){
 joint('Boot '+side+i,leg,tip)
 box([0,.11,0],.125,.11,.17,'9c4821');box([0,.024,0],.14,.04,.18,'372331')
 box([0,.17,.17],.09,.025,.012,'ffbf22')
 n.piece='boot';fitBoot()
 joint('Toe',leg,[0,0,0])
 }
 }
 const big=s===a.major
 const natural=index===1?(big?1.59:.65):index===7||a.lob?(big?1.24:.93):(a.shrimp||a.mantis)?.69:a.snow?.84:index===2?.82:1
 const size=look?.giant?(index===1&&big?2.25:Math.max(1.36,natural*1.42)):natural
 const slot=s===1?3:4,item=gear[slot],replacement=ids[slot]==='mantis_gauntlet'||ids[slot]==='pirate_hook',gloved=replacement||ids[slot]==='haymaker_glove'||ids[slot]==='vicious_beak'||(look?.elite==='Haymaker'&&!look.defeated)||item==='glove'
 const arm=joint('Arm_Grip_'+side,body,a.turtle?a.socket(s,true):a.oct?[s*W*.54,-.24,.28]:[s*W*.73,-.05,.27])
 const hand=ids[slot]==="lunch_tray"?[s*.39,a.oct?-.30:-.21,1.19]:a.oct&&gloved?[s*.38,-.42,1.48]:a.oct?[s*.21,(item||specialGear.has(ids[slot]))?-.20:-.74,1.23]:[s*((index===1&&big?1.21:a.lob?1.17:a.turtle?1.11:.97)-W*.73),a.turtle?(item||specialGear.has(ids[slot])?-.32:-.99):-.24,a.lob?1.21:a.turtle?1.19:.96]
 const heldDrop=ids[slot],pinch=heldDrop==='loan_case',rings=heldDrop==='snapper_knuckles'
 const signatureGrip=pinch||rings||heldDrop==='jam_whip'||heldDrop==='snapper_fang'
 if(pinch)hand[1]+=.35
 if(ids[slot]==='pirate_hook'){hand[0]+=s*.24;hand[1]-=.06}
 if(look?.elite==='Haymaker')hand.splice(0,3,s*.54,.04,.96)
 if(paired){
  hand[0]=s*.54-nodes[arm].p[0]
  hand[1]=(a.turtle?-.54:-.12)-nodes[arm].p[1]
  hand[2]=(a.turtle?2.39:1.62)-nodes[arm].p[2]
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
    const p=q(r,y,-w*s*(look?.giant?1.6:1))
    a.dot3(p,look?.giant?.136:.096,'ffdd93');a.dot3(add(p,q(-.026,.014,look?.giant?-.11*s:-.08*s)),look?.giant?.074:.052,'ea4673')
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
 const hookForward=ids[slot]==='pirate_hook'?unit(a.oct?[0,0,1]:a.turtle?hand:sub(hand,elbow)):null
 const hookUp=hookForward&&cross(hookForward,unit(cross([0,1,0],hookForward)))
 const hookAxis=hookForward&&add(mul(hookUp,.906),mul(hookForward,.423))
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
  const fin=look?.giant?1.65:1
  if(look?.giant&&!paired&&ids[slot]!=='lunch_tray')hand[2]+=.24
  if((paired||item||specialGear.has(ids[slot]))&&!gloved&&ids[slot]!=='lunch_tray'){
   // A single tapered ribbon wraps the handle and folds back under the blade.
   const path=paired?[[0,0,0,.205,.135],[s*.12,-.16,hand[2]*.33,.305,.145],[hand[0]*.46,hand[1]-.08,hand[2]*.69,.275,.132]]:[[0,0,0,.186,.128],[hand[0]*.59,hand[1]*.57,hand[2]*.46,.31,.152]]
   if(paired){
    // Opposite flippers cradle the horizontal shaft in the YZ plane.
    for(let j=0;j<=9;j++){
     const angle=-2.36+j*.49
     path.push([hand[0]-s*.055*j/9,hand[1]+.12+.212*sin(angle),hand[2]+.04+.212*cos(angle),.216-.013*j,.105-.007*j])
    }
   }else for(let j=0;j<=9;j++){
    const angle=-PI/2+j*.54
    path.push([hand[0]+s*.224*cos(angle),hand[1]+.055,hand[2]+.04+.224*sin(angle),.13-j*.009,.236-j*.015])
   }
   let prev
   path.forEach(([x,y,z,r,b],j)=>{
    const v=sub(path[min(path.length-1,j+1)].slice(0,3),path[max(0,j-1)].slice(0,3))
    const u=unit(cross(paired?[0,v[2],-v[1]]:[0,1,0],v)),axis=unit(cross(v,u))
    const gain=1+(fin-1)*(j===0?.38:j<=2?1:.55)
    const ring=Array.from({length:10},(_,k)=>add([x,y,z],add(mul(u,r*gain*cos(k*PI/5)),mul(axis,b*gain*sin(k*PI/5)))))
    for(let k=0;k<10;k++){
     const l=(k+1)%10
     if(prev){tri(prev[k],prev[l],ring[k],a.claw);tri(ring[k],prev[l],ring[l],a.claw)}
     if(j===path.length-1)tri([x,y,z],ring[k],ring[l],a.claw)
    }
    prev=ring
   })
  }else sweep([0,0,0],hand,[[0,.15*Math.sqrt(fin)],[.45,.34*fin,.18*fin],[.78,.25*fin,.145*fin],[1,.08*fin,.075*fin]],9,a.claw)
 }else{
  a.tube([0,0,0],elbow,.138,.151,main)
  if(ids[slot]==='pirate_hook'){
   // Bend the wrist into the cuff along its local axis.
   const wrist=sub(hand,mul(hookAxis,.51))
   a.tube(elbow,wrist,.156,.145,a.claw)
   a.dot3(wrist,.146,a.claw)
   a.tube(wrist,hand,.145,.155,a.claw)
  }else a.tube(elbow,hand,.156,.14,a.claw)
 }
 const claw=joint('Claw_'+side,arm,hand)
 const held=paired||!!item||specialGear.has(ids[slot])
 const tray=ids[slot]==='lunch_tray'
 const growth=paired||a.turtle||a.oct?0:max(0,size-1)
 const grip=gloved?[0,0,0]:tray?[0,0,.23]:a.oct?[s*.13,.06,0]:a.turtle?[0,.12,.04]:[s*.24*growth,.17*growth,.062*size+.055*growth]
 if(a.oct){
  if(paired)a.curl([[0,0,0],[s*.15,-.17,.12],[s*.15,-.19,-.02],[0,.025,-.15],[-s*.07,.16,.04]],[.13,.108,.09,.075,.046],a.claw)
  else if(!gloved)a.curl([[0,0,0],[s*.14,.16,.065],[s*.31,.13,.07],[s*.37,.02,.04]],[.119,.104,.084,.052],a.claw)
 }else if(a.turtle){
  // Grip is part of the flipper mesh.
 }else if(!gloved){
  // Opposing tips curl across the handle, leaving visible shaft above and below.
  const point=(d,e,z)=>[s*(.78*d+.626*e)*size,(.626*d-.78*e)*size,z*size*1.42]
  if(signatureGrip){
   // Turn the pincers around a vertical handle or pinch a horizontal case handle.
   pincer(s,false,a,(d,e,z)=>pinch?[s*d*size,-e*size*(.93-.74*max(0,z)),z*size*1.42]:[s*e*size,d*size,z*size*1.42])
   grip.splice(0,3,0,0,(pinch?.535:rings?.44:.49)*size)
  }else pincer(s,held,a,point)
 }
 const mount=a.oct?[s*.3,-.31,.49]:a.turtle?mul(hand,.43):add(mul(elbow,.84),mul(hand,.16))
 const gearParent=joint('Socket_Grip_'+side,tray?arm:claw,tray?mount:grip)
 // Local shield face sits outside the arm. Its long edge runs from elbow to claw.
 const lengthwise=unit(sub(hand,mount)),vertical=unit(cross(lengthwise,[1,0,0]))
 const normal=mul(unit(cross(vertical,lengthwise)),s)
 const pointOnTray=(along,up,out)=>add(add(mul(lengthwise,along),mul(vertical,up)),mul(normal,out))
 const reach=Math.hypot(...sub(hand,mount))
 // Keep the shield beyond the actual outer face of either claw.
 let gap=a.turtle?.48:.39
 if(tray){
  const project=p=>p[0]*normal[0]+p[1]*normal[1]+p[2]*normal[2]
  for(const face of nodes[claw].faces)for(let j=0;j<3;j++)gap=max(gap,project(face[j])+.052)
  if(look?.giant&&(a.oct||a.turtle))gap+=.16
 }
 if(tray){
  const thickness=a.turtle?.336:a.oct?.223:.192
  sweep(mul(lengthwise,-.12),mul(lengthwise,.12),[[0,thickness],[.16,thickness+.02,thickness+.02,'d2dae7'],[.84,thickness],[1,thickness+.02,thickness+.02,'d2dae7']],10,'664124')
  for(const y of [-.15,.15])sweep(pointOnTray(0,y,.08),pointOnTray(0,y,gap+.06),[[0,.077],[1,.09]],7,'5d3622')
  for(const y of [-.34,.34])sweep(pointOnTray(reach,y,0),pointOnTray(reach,y,gap+.05),[[0,.055],[1,.08]],7,'808fa9')
  sweep(pointOnTray(reach,-.35,0),pointOnTray(reach,.35,0),[[0,.067],[1,.067]],8,'59432c')
 }
 if(replacement){
  const hook=ids[slot]==='pirate_hook'
  prop(ids[slot],slot,gearParent,[0,0,0],hook?s>0:s<0)
  const cuffOffset=(a.oct||a.turtle) ? .38 : .12
  const forward=hookForward||unit(a.oct?[0,0,1]:a.turtle?hand:sub(hand,elbow))
  const right=unit(cross([0,1,0],forward)),up=cross(forward,right)
  for(const p of new Set(n.faces.flatMap(f=>f.slice(0,3)))){
   const [x,y,z]=p
   const rise=hook?.906*(y+cuffOffset)-.423*z:-z
   const depth=hook?.423*(y+cuffOffset)+.906*z:y
   for(let i=0;i<3;i++)p[i]=(x*right[i]+rise*up[i]+depth*forward[i])*(hook?1.17:1)
  }
  continue
 }
 if(signatureGrip||heldDrop==='vicious_beak'){
  prop(heldDrop,slot,gearParent,[0,0,0],s<0)
  let scale=a.oct||a.turtle?.86:rings?size:min(1.15,.8+.2*size)
  if(heldDrop==='jam_whip')scale=a.oct?.68:min(.89,.92/max(1,a.size*size**.55))
  for(const p of new Set(n.faces.flatMap(f=>f.slice(0,3)))){
   const [x,y,z]=p
   let q
   if(pinch)q=[x*1.05,y*.94+max(0,y-.365)*.85-.727,z*.94]
   else if(rings)q=[x,y*.16-z*.99+.015,(y*.99+z*.16)/max(1,size)]
   else if(heldDrop==='snapper_fang')q=[.91*x+s*.24*(y+.51),.91*(y+.51)-s*.24*x,z]
   else if(heldDrop==='jam_whip')q=[x*.69,y*.82+.43,z+s*.22*x]
   else q=[x,y,z+.16]
   p.splice(0,3,...mul(q,scale))
  }
  continue
 }
 if(specialGear.has(ids[slot])&&heldDrop!=='haymaker_glove'){
  prop(ids[slot],slot,gearParent,[0,0,0],s<0)
  if(tray){
   const basis=p=>pointOnTray(reach*.55-s*p[0]+.13,p[1]-.13,gap+p[2])
   n.faces=n.faces.map(([a,b,c,t])=>[basis(a),basis(b),basis(c),t])
  }
 if(ids[slot]!=='lunch_tray'){
  const outward=rotation([0,0,-s*(paired?PI/2:ids[slot]==='ship_anchor'?.58:ids[slot]==='cocktail_pick'?1.06:.88)])
  if(paired&&['poseidon_trident','dock_mallet','reef_rake','wreck_axe'].includes(ids[slot])){
   // Extend the shaft through the second palm before rotating it horizontally.
   sweep([0,-1.75,0],[0,-.71,0],[[0,.15],[1,.15]],8,'844021')
  }
  n.faces=n.faces.map(([a,b,c,col])=>[a,b,c].map(p=>mul(outward(p),paired?1:(ids[slot]==="ship_anchor"?.92:ids[slot]==='cocktail_pick'?.98:.74)*(1+.22*growth))).concat(col))
 }
 continue
}
if(gloved){
joint('Boxing glove',gearParent,[0,0,0])
// Orient the cuff bore on the terminal forearm axis.
const axis=unit(a.oct?[0,0,1]:a.turtle?hand:sub(hand,elbow))
const lateral=unit(cross([0,1,0],axis)),up=cross(axis,lateral)
boxingGlove(s,heldDrop==='haymaker_glove'||look?.elite==='Haymaker')
for(const p of new Set(n.faces.flatMap(f=>f.slice(0,3)))){
 const [x,y,z]=p
 for(let i=0;i<3;i++)p[i]=x*lateral[i]+y*up[i]+z*axis[i]
}
continue}
if(item==='fork'||item==='spoon'){

joint(item==='fork'?'Dinner fork':'Giant spoon',gearParent,[0,0,0])
let Q=(x,y,z)=>mul([x*.57+y*.82,y*.57-x*.82,z],.74*(1+.22*growth)),silver='dadce9'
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
 if(a.tail&&(gear[0]==='hat'||((hatIDs.has(ids[0])||ids[0]==='cod_fedora')&&ids[0]!=='diving_goggles'))){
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
 for(const helmet of nodes.filter(p=>p.name==='Racing helmet')){
  const bottom=Math.min(...helmet.faces.flatMap(f=>f.slice(0,3).map(pt=>pt[1])))
  const lip=ids[0]==='bottle_cap'?.135:ids[0]==='hat'?.13:.065
  helmet.p=[0,crown[1]-bottom-lip,crown[2]]
 }
 // Place plate on the ventral shell, beneath the chin, tilted up towards the camera.
 if(a.turtle)for(const plate of nodes.filter(p=>p.name==='Scallop')){
  const factor=plate.prop?.57:.98
  plate.p=[0,-.71,.60]
  const tilt=rotation([.70,0,0])
  for(const v of new Set(plate.faces.flatMap(f=>f.slice(0,3))))v.splice(0,3,...tilt([v[0]*factor,v[1]*factor,v[2]*factor*.23]))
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

function urchinCore(sweep,form,eyeless=false){
   ovalMesh(sweep)([0,0,0],1.01,1.01,1.01,form===13?'243946':'311451')
   for(let row=-3;row<=3;row++){
    const a=row*PI/7,count=Math.round(13*cos(a))
    for(let j=0;j<count;j++){
     const q=(j+(row%2)*.5)*2*PI/count
     const v=[cos(a)*sin(q),sin(a),cos(a)*cos(q)]
     if(!eyeless&&v[2]>.5&&Math.hypot(abs(v[0])-.49,v[1]-.21)<.365)continue
     const length=1.41+.15*sin(j*17+row*6)
     sweep(mul(v,.8),mul(v,length),[[0,.205],[.27,.185],...(form===13?[[.68,.093],[1,.008,.008,'bcff37']]:[[1,.008]])],6,form===13?'087c6d':(j+row)%2?'48207b':'251143')
    }
   }
}
