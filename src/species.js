// Geometry and pigments only. The population and stat tables stay separate.
const bodies=[
 ['Crab','f64723 ff5737 76304a ffd784 fff0bd',1],
 ['Fiddler Crab','893716 ff8520 944314 c77629 ffe5a2',1],
 ['Ghost Crab','edeaff fffaff b39aee ffe8ce af89ed',.91],
 ['Blue Crab','193de4 00aafa 162279 b4f8ff fffbe2',1],
 ['Hermit Crab','ff8721 ff941f b44611 ffd38f fff3cd',1],
 ['Snow Crab','f5fcff f9ffff 2188ef 7de0ef 1361d3',1],
 ['Land Crab','742b73 ff811e eb6816 ffe6ac ffde58',1.02],
 ['Coconut Crab','983910 fe681d 963217 ffe2a3 ffedb7',1.15],
 ['King Crab','e11e39 ee1b34 93172c ffe8ac fff3ce',1.45],
 ['Horseshoe Crab','dcb988 ac6332 774227 77422c fff3db',.98],
 ['Shrimp','ff8466 fc7152 e34c39 ffe1bb fff6cf',.6],
 ['Mantis Shrimp','18ad4d f63432 038783 a8e99c ff602d',.85],
 ['Lobster','ea1426 ef1d25 a2151e ffdfa1 801020',1.15],
 ['Blue Lobster','1236f5 193dfa 0917a9 abeaff 0d147e',1.15],
 ['Turtle','8db52a 99bb32 8fb137 ffd647 efb53c',1],
 ['Octopus','9224be b039cc 8d29ba e58dea ff9dde',1]
]
const turtleStages=master.Turtle.map(r=>r.Stage)
const octoColors=['9224be b039cc 8d29ba e58dea ff9dde','ed5019 ff691d c9310f ffc772 ffe4b0','ff456d ff6383 e53766 ffaac8 fff2ce','066489 008d92 066c82 80f6cd b6ffde']
let chosenBody=0
function speciesTicket(ticket,enemy=false){
 if(enemy){
  // Preserve player odds. Allocate enemy tickets by tier, then split across registered species.
  const odds={Common:74,Rare:16,Epic:7,Legendary:2,Mythic:1}
  const counts={}
  for(const row of master.Spawn)counts[row.Rarity]=(counts[row.Rarity]||0)+1
  const weights=master.Spawn.map(row=>(odds[row.Rarity]??1)/counts[row.Rarity])
  let target=(ticket+.000001)*weights.reduce((a,b)=>a+b,0)/200
  return master.Spawn.findIndex((_,i)=>(target-=weights[i])<0)
 }
 const field=enemy?'Enemy %':'Player %'
 return master.Spawn.findIndex(row=>(ticket-=row[field]*2)<0)
}
function rollSpecies(seed,enemy=false){
 const h=appearanceMix(seed^0x971be23)>>>0;return speciesTicket(enemy?h/4294967296*200:h%200,enemy)
}
// IDs stay stable across display-name changes. Both lobsters share Lacerate.
const startingIds=['jack_of_all_trades','heavy_handed','boo','frenzy','fortified','chill','resilience','bruiser','royal_inheritance','living_fossil','undercurrent','knockout','lacerate','lacerate','adaptive_evolution','eight_armed']
const starterId=index=>startingIds[index]&&'starter_'+startingIds[index]
function grantStarter(run){
 if(!run.speciesRun)return
 const id=starterId(run.visual)
 run.mutations=[id,...new Set(run.mutations.filter(m=>m!==id&&(!m.startsWith('starter_')||transferable().some(x=>x.ID===m))))]
}
// Body, anatomy and initial equipment stay species-specific.
function starterTier(i){
 return i===0?'Epic':[8,9,14,15].includes(i)?'Legendary':[3,5,7,10,11].includes(i)?'Epic':'Rare'
}
function transferable(){
 return [0,2,3,4,5,6,7,9,10,11,12].map(i=>({
  ID:starterId(i),Name:master.Combat[i].Passive,Status:'Approved',
  Rarity:starterTier(i),
  Description:passiveDescription(i)
 }))
}
function allMutations(){return master.Mutations.concat(transferable())}
function rewardMutations(){
 return allMutations().filter(m=>m.Status==='Approved'&&!journey.mutations.includes(m.ID)&&!(isOcto()&&m.ID==='starter_fortified'))
}
function hasTrait(a,id){return a.starter===id||a.mutations?.includes(id)}
function speciesBase(look){
 const index=look.index,r=index===14?master.Turtle[look.stage]:master.Combat[index]
 const major=index===1?crabAppearance(index,look.key).majorSide:0
 return {HP:r.HP,Defense:r.DEF,Crit:r['Crit %'],Dodge:r['Dodge %'],
  Left:major===-1?5:r.ATK,Right:major===1?5:r.ATK,
  'Left Sec':major===-1?2:r['Interval (s)'],'Right Sec':major===1?2:r['Interval (s)']}
}
function royalGear(seed){
 const bag=Array(7).fill(null)
 const pool=Object.keys(definitions).filter(id=>definitions[id].baron==null&&definitions[id].Rarity==='Legendary'&&definitions[id].Grip!=='Colossal'&&definitions[id].Slot&&catalog[id]?.[1].some(j=>j<7))
 if(pool.length){
  const id=pool[appearanceMix(seed)%pool.length]
  bag[catalog[id][1].find(j=>j<7)]=id
 }
 return bag
}
function enemyBag(k,node=journey?.path.at(-1),run=journey){
 if(node?.snail||node?.elite||node?.baron)return Array(7).fill(null)
 if(node?.playerCrab&&node.guest)return node.guest.gear.slice()
 if(run?.speciesRun&&node?.floor&&!node.room){
  const floor=node.floor,oct=node.visual===15
  const bag=Array(oct?28:7).fill(null)
  const seed=appearanceMix(run.lootSeed^Math.imul(floor,0x59b5d)^Math.round(node.lane*1000))>>>0
  const roll=i=>(appearanceMix(seed^Math.imul(i+1,0x9437))>>>0)
  const look=runLook({...run,floor,path:[node]},true)
  const limbs=oct?tentacles:[3,4],hand=limbs[roll(0)%limbs.length]
  const pool=Object.keys(definitions).filter(id=>definitions[id].baron==null&&catalog[id]?.[1].some(j=>j<7))
  function equip(slot,royal=false){
   if(bag[slot]||gripPlan(bag,look)?.support[tentacles.indexOf(slot)])return
   const choices=pool.filter(id=>{
    const item=definitions[id]
    if(!catalog[id][1].includes(slot>=22?3:slot))return false
    if(royal?item.Rarity!=='Legendary':floor<({Common:1,Rare:5,Epic:13,Legendary:24,Mythic:38}[item.Rarity]??1))return false
    const trial=bag.slice();trial[slot]=id
    return !!gripPlan(trial,look)
   })
   if(choices.length)bag[slot]=choices[roll(10+slot)%choices.length]
  }
  if(node.visual===8)Object.assign(bag,royalGear(run.lootSeed^floor))
  if(floor>=3||seed%3===0)equip(hand)
  if(floor>=10)equip(limbs[(limbs.indexOf(hand)+1)%limbs.length])
  if(!oct){
   if(floor>=5)equip(seed%2)
   if(floor>=16)equip(2)
   if(floor>=21)equip(1-seed%2)
   if(floor>=26)equip(5)
   if(floor>=40)equip(6)
  }
  return bag
 }
 return master.Fighters[k].gear.slice()
}
function attackStarts(d,shared){if(d.length===5)return [0,8,52,16,24];return d.map((v,j)=>v*(shared?.[j]?j-j%2:j)/d.length)}
function encounterName(node){
 if(node?.snail===15&&node.elite==="The Loan Shark")return "Loan Shark"
 if(node?.elite)return node.elite
 if(node?.snail)return ['','Snail','Turbo Snail','Sea Slug','Island Snail','Urchin Snail','Frost Snail','Baron Bones','Baron Bones','Sea Urchin','Sir Puffs-a-Lot','Jam','Ham','Venom Urchin',"The Codfather","Loan Shark","Squid Vicious","Rock Bottom","Cyclops","Red Snapper"][node.snail]
 if(node?.playerCrab&&node.crabName)return cleanName(node.crabName)
 return node?.visual===14?turtleStages[min(4,Math.floor((node.floor-1)/10))]+' Turtle':bodies[node?.visual]?.[0]||names[node?.k]
}
function bodyHeight(index,key){return index===5?2.05+(appearanceMix(key??917)%13)/60:index===9?.91:index===15?1.25:index===14?1.33:index===11?1.72:1.28}
// Connected tapered sections with a soft bend at each control point.
function anatomy(index,key,stage,tools){
 const {rod,sweep,joint,body}=tools
 const h=appearanceMix(key??917),pick=(h>>>9)%4
 const oct=index===15,turtle=index===14,shrimp=index===10,mantis=index===11,lob=index===12||index===13
 const tail=lob||shrimp||mantis,snow=index===5,horseshoe=index===9,hermit=index===4
 const [,palette,scale]=bodies[index]
 const [shell,claw,leg,bely,tip]=(tools.elite?(mantis?'05c7bf 0889af 193661 fff199 ffda48':'b50b31 ff1734 740d32 ff996e ff4923'):tools.merchant?'fbb964 ffd28c b76534 182f56 fff1c4':tools.gold?'ffca12 ffd826 ac6114 ffe49b ffff99':oct?octoColors[tools.standard?0:pick]:palette).split(' ')
 const tint=(col,v)=>col.match(/../g).map(a=>max(0,min(255,parseInt(a,16)+v)).toString(16).padStart(2,'0')).join('')
 const main=tint(tools.gold?"ffc401":shell,tools.standard||key==null?0:(h%19)-9)
 const shape=crabAppearance(index,key)
 const width=([1.09,1.02,.99,1.32,.93,.84,1.22,1.15,1.19,1.48,.8,.8,.9,.9,.91,.91][index])*shape.width
 const size=tools.elite?scale*1.29:turtle?1.08*1.1**stage:scale
 const major=shape.majorSide===-1||([7,12,13].includes(index)&&(h&16))?-1:1
 const dot3=(p,r,c,d=r,b=r)=>sweep(add(p,[0,-b,0]),add(p,[0,b,0]),[[0,r*.36,d*.36],[.22,r*.84,d*.84],[.54,r,d],[.84,r*.77,d*.77],[1,r*.29,d*.29]],9,c)
 const oval=ovalMesh(sweep)
 const tube=(a,b,r,v,c)=>sweep(a,b,[[0,r],[1,v]],6,c)
 const chain=(pts,r,c)=>{for(let i=1;i<pts.length;i++)tube(pts[i-1],pts[i],r[i-1],r[i],c)}
 function curl(path,r,c){
  if(oct&&tools.giant)r=r.map((v,j)=>v*(j?1.62:1.34))
  if(oct){
   const pts=[path[0]],widths=[r[0]]
   for(let j=1;j<path.length;j++)for(const t of [.23,.77]){
    pts.push(add(mul(path[j-1],1-t),mul(path[j],t)))
    widths.push(r[j-1]*(1-t)+r[j]*t)
   }
   pts.push(path.at(-1));widths.push(r.at(-1))
   path=pts;r=widths
  }
  for(let j=1;j<path.length;j++){
   tube(path[j-1],path[j],r[j-1],r[j],c)
   dot3(path[j],r[j],c)
  }
 }
 const shellJoint=()=>joint('Shell',body,[0,0,0])
 const socket=(s,front)=>[s*[.99,1.05,1.12,1.17,1.25][stage]*.76,-.34,front?.36:-.68]
 const W=width
 if(oct){
  sweep([0,-1.05,-.08],[0,1.44,-.08],[[0,.65],[.09,1.01],[.16,1.09],[.25,.95],[.39,W*1.09,1.05],[.61,W*1.13,1.09],[.78,.95],[.91,.72],[.98,.4],[1,.15]],14,main)

 }
 else if(horseshoe){
  sweep([0,-.42,0],[0,.63,0],[[0,W,1.3],[.13,W,1.34,bely],[.58,W*.83,1.14],[.9,W*.48,.67],[1,.39,.39]],12,main)
  dot3([0,-.19,-1.15],.89,main,.83,.37)
  joint('Telson',body,[0,-.24,-1.48]);tube([0,0,0],[0,.46,-1.72-(h%8)/12],.18,.012,bely)
 }else if(turtle){
  const R=[.99,1.05,1.12,1.17,1.25][stage],H=.81+.106*stage
  oval([0,-.24,-.28],R,.52,1.25,'ffcc63')
  joint('Scutes',body,[0,0,0])
  sweep([0,-.21,-.28],[0,H,-.28],[[0,R,1.27],[.07,R*1.1,1.39,'b66c24'],[.17,R*1.1,1.39,'ffe08d'],[.21,R*1.02,1.32,'ffe08d'],[.45,R*.98,1.25,'8d391b'],[.68,R*.86,1.12,'a3451c'],[.86,R*.65,.85,'bd5924'],[.96,R*.38,.51,'c86926'],[1,.12,.15,'e18735']],14,'aa501b')
  joint('Shell detail',body,[0,0,0])
  if(stage>=3){
   if(stage===4){
    for(const [x,z,size,lean] of [[-.46,-.51,.74,-.16],[.39,-.51,.94,.1],[.02,.18,.54,.07]]){
     const y=H-.14-.22*Math.hypot(x,z+.28)
     oval([x,y+.044,z],size*.35,.162,size*.36,'6aba39')
     shorePalm(sweep,[x,y,z],size,lean)
    }
   }
  }
  // Recessed openings remain part of the shell during retraction.
  tube([0,-.22,.74],[0,-.22,1.33],.346,.36,main)
  sweep([0,-.52,1.28],[0,.59,1.28],[[0,.44,.46],[.14,.66,.67,'dae591'],[.29,.73,.79,'e7efad'],[.44,.75,.77],[.72,.72,.68],[.93,.51,.46],[1,.26,.28]],12,main)
  for(const s of [-1,1]){
   dot3([s*.115,-.07,2.045],.037,'345629')

  }
  if(stage>1)for(const s of [-1,1])for(let j=0;j<3;j++)dot3([s*(.52+.06*j),.12-.12*(j%2),1.62-.11*j],.057,'fff1b0')
 }else{
  sweep([0,-.56,0],[0,.55,0],[[0,W*.62,.53,bely],[.29,W*.93,.79,bely],[.43,W,.82,bely],[.58,W*1.06,.86],[.89,W*.78,.69],[1,W*.49,.43]],10,main)
  if(index===3)for(let s of [-1,1])tube([s*1.01,0,0],[s*1.69,.16,0],.23,.01,main)
  if(index===8)for(let j=-2;j<=2;j++){
   if(tools.headgear&&abs(j)<2)continue
   const x=j*.48,v=.46-j*j*.075
   tube([x,v,-.09],[x*1.26,v+.42+(h%4)*.03,-.09],.19,.008,'ffc622')
  }
  if(index===7){
   // The abdomen curves up behind the thorax and tapers towards the tail.
   sweep([0,.17,-.16],[0,.55,-2.32],[
    [0,.91,.6],[.18,1.19,.87],[.42,1.34,1.11],[.65,1.25,1.03],
    [.71,1.18,.96,'843415'],[.84,.98,.81,'a94a21'],[.93,.69,.58,'973917'],[1,.33,.29,'843415']
   ],12,main)
  }
  if((index===0&&h%4!==0)||index===6||index===13||h%3===1){
   for(const s of [-1,1])for(let j=0;j<2+pick%2;j++){
    const x=.38+.14*j
    dot3([s*W*x,.28-.05*j,.69-.068*j],index===0?.103:.069,index===0?'b82c19':index===13?'39f6ff':'ffebaa',.072,.077)
   }
  }
 }
 if(hermit){
  joint(h%3?'Shell':'Spotted Shell',body,[0,0,0])
  sweep([0,.31,.07],[0,.93,-2.53],[[0,.95,.95,'090910'],[.068,1.09,1.09,'120d12'],[.08,1.17,1.17,'c89a65'],[.13,1.23,1.23,'ffe2ab'],[.16,1.16],[.3,1.36],[.48,1.32],[.63,1.07],[.69,.79],[.72,.88],[.8,.74],[.85,.46],[.89,.51],[.96,.28],[1,.045]],14,'394962')
  // The renderer samples a spiral in local coordinates on this mesh.
 }
 if(tail){
  tube([0,.32,.59],[0,.44,1.13],.16,.012,mantis?'ff8620':main)
  joint('Tail',body,[0,0,-.38])
  for(let j=0;j<5;j++){
  
   dot3([0,-(mantis?.24:.09)*j,-.28-j*(mantis?.24:.32)],.81-.085*j,j%2?leg:main,.57,.56-.059*j)
  }
  for(let j=-1;j<=1;j++)dot3([j*.32,mantis?-1.16:-.53,(mantis?-1.68:-2.03)+abs(j)*.14],.24,mantis?'05b8c1':claw,.54,.115)
  for(let s of [-1,1]){
   joint('Antenna_'+(s>0?'L':'R'),body,[s*.15,.46,.49])
   const reach=1.44+(h%8)*.05
   chain([[0,0,0],[s*.22,.82,0],[s*.62,1.45,-.17],[s*1.1,reach,-.42],[s*1.55,reach-.18,-.7]],[.05,.038,.033,.021,.005],mantis?(tools.elite?'46e7dd':'ff9620'):main)
  }
 }
 const eye=(s,side,hat)=>{
  const reach=(turtle?.65:oct?.91:horseshoe?.61:snow?.88:index===2?1.06:1.02)+shape.eyes[s>0?1:0]
  const X=(turtle||oct?.414:.47)+(h%5)*.014,z=turtle?1.66:horseshoe?.92:.61
  // Keep stalk roots embedded even during a hit. Only the tips clear the hat.
  const stalk=!oct&&!turtle,base=stalk?.45:z
  const depth=stalk&&hat&&hat!=='diving_goggles'?(hat==='bottle_cap'?1.23:1.34):z+.15
  joint('Eye_'+side,body,[s*X*.77,stalk?.08:.22,base])
  const p=[s*X*.23,(turtle?.12+shape.eyes[s>0?1:0]*.22:oct?.59+shape.eyes[s>0?1:0]*.27:reach+.04),depth-base],r=(turtle?.242:oct?.42:.397)
  if(!oct&&!turtle)tube([0,0,0],p,.105,.089,tools.merchant?'db5529':main)
  crabEyes(sweep,p,r)
  // Fit the goggles to each moving eye independently, preserving the pupils.
  if(hat==='diving_goggles'){
   const at=(x,y,z)=>add(p,[r*x,r*y,r*z])
   sweep(at(0,0,-.27),at(0,0,.65),[[0,r*1.09],[.67,r*1.09],[.7,r*1.12,r*1.12,'ffaf17'],[1,r*1.12]],20,'152840')
   for(let j=0;j<20;j++){
    const edge=i=>at(.952*cos(i*PI/10),.952*sin(i*PI/10),.87)
    rod(edge(j),edge(j+1),.146*r,.146*r,'18d8ec')
   }
   const rise=(shape.eyes[s>0?0:1]-shape.eyes[s>0?1:0])*(turtle?.12:oct?.135:.5)
   rod(at(-s*.68,0,.7),at(-s*X/r,rise/r,.7),r*.16,r*.16,'173451')
  }
 }
 function foot(s,i,p){
  let dx=(tail?.58:horseshoe?.86:snow?1.34:index===2?1.48:1.22)*[.75,1,.96,.73][i],z=[.46,.16,-.29,-.69][i]
  if(tools.coconutBoot)z+=[.23,.08,-.08,-.23][i]
  const tip=[s*dx,-p[1]+(tools.coconutBoot?.14:.04),z]
  if(turtle){
   const f=tools.giant?1.44:1,end=[s*.73*Math.sqrt(f),-p[1]+.035,-.68*Math.sqrt(f)]
   sweep([0,0,0],end,[[0,.19],[.48,.37*f,.22*f],[.84,.26*f,.15*f],[1,.09*f,.08*f]],8,leg)
   return end
  }
  const mid=[s*dx*.72,snow?.06:-.11,z*.73],a=[s*dx,-p[1]*.57,z]
  const r=tail?.076:index===6||index===7?.206:.133
  if(tools.coconutBoot){
   // A raised, tapered ankle disappears just inside the boot cuff.
   a[1]=-p[1]+.64
   chain([[0,0,0],mid,a,tip],[r,r*.88,.13,.075],leg)
   dot3(mid,.18,'ffb83f')
   return tip
  }
  chain([[0,0,0],mid,a,tip],[r,r*1.04,r*.82,index===6?.12:.038],leg)
  if(snow||index===7||index===8||index===1){
   for(let q of [mid,a])dot3(q,r*1.12,snow?'f5fcff':index===7?'ffb83f':claw)
  }
  if(index===3&&i===3)dot3(tip,.43,leg,.23,.09)
  return tip
 }
 return {socket,oval,curl,eye,foot,dot3,tube,chain,oct,turtle,tail,lob,shrimp,mantis,snow,horseshoe,hermit,width,size,major,main,claw:oct?main:claw,leg,tip,bely}
}

function passiveDescription(index){
 const overrides={
  0:'Gain an extra random stat point with stat rewards. No combat effect.',
  1:'Your XL claw swings two-handed weapons alone. Gigantism grows it to XXL for Colossal weapons.',
  4:'Gain half your equipped shell defense as bonus defense, rounded down.',
  5:'Each landed hit adds 5% slow. At 25%, clear Chill and freeze for 2 seconds.',
  3:'Each hit adds +1% speed to your other speed bonuses until combat ends.',
  10:'Each hit adds +2% speed and +2% damage. Direct HP damage removes half your stacks, rounded down.',
  7:'Gain 1 ATK on each claw per full 20 max HP.',
  9:'Revive once per run at 50% max HP.',
  13:'Each hit has a 30% chance to add one Bleed stack, just like Lobster.',
  15:'Eight independently timed arms. Only weapons and shields fit.',
  14:'Base stats grow at the start of each new zone.'
 }
 return overrides[index]||master.Combat[index===13?12:index]['Effect • design target']
}

function crabEyes(sweep,[x,y,z],r,side=1){
 const at=d=>[x,y,z+side*r*d]
 sweep(at(-.75),at(.73),[[0,r*.48],[.27,r*.96],[.62,r],[1,r*.66]],12,'ffffff')
 sweep(at(.72),at(.79),[[0,r*.54],[1,r*.52]],12,'09090d')
}

function shorePalm(sweep,base,size=1,lean=0){
 const pt=(x,y,z)=>add(base,mul([x+y*lean,y,z],size)),tip=pt(0,.89,0)
 sweep(base,tip,[[0,.129],[.38,.114],[.43,.118,.118,'774122'],[.74,.094],[.8,.099,.099,'784321'],[1,.081]],7,'a65f2e')
 for(let j=0;j<7;j++){
  const q=j*PI*2/7,reach=.67-.054*(j%2)
  sweep(tip,pt(reach*sin(q),.67+.22*(j%2),reach*cos(q)),[[0,.06],[.44,.19,.105],[1,.012]],5,j%2?'109952':'45d751')
 }
 const oval=ovalMesh(sweep)
 for(let j=0;j<5;j++){
  const q=(j+.45)*2*PI/5,r=.117*size
  oval(pt(.182*sin(q),.72-.038*(j%2),.182*cos(q)),r,r*1.06,r,j%2?'814728':'653419')
 }
}
