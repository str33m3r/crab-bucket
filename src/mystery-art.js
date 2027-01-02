// Six faces per reel. The machine and its three joints share the same
// normalization as the other models in Corallection.
function casinoDrum(index,center,scale){
 const {node,strip,face}=shopMesh()
 node.parent=0
 node.p=mul(sub([index*.48-.1,.07,.64],center),scale)
 for(let k=0;k<6;k++){
  const turn=rotation([k*PI/3,0,0])
  const point=(x,y,z)=>turn(mul([x,y,z],scale))
  strip(point(-.213,-.21,.364),point(.213,-.21,.364),
   point(.213,.21,.364),point(-.213,.21,.364),'fff4d9')
  // Flat, low-poly reel art. Work in hundredths of a model unit.
  const mark=(x,y,z=.37)=>point(x*.01,y*.01,z)
  if(k%3===0){
   const radial=(a,r,z)=>mark(r*sin(a),r*cos(a),z)
   for(let i=0;i<12;i++){
    const a=i*PI/6,b=a+PI/6
    face(mark(0,0),radial(a,15),radial(b,15),'ffbb21')
    strip(radial(a,15),radial(a,17),radial(b,17),radial(b,15),'b85e0e')
   }
   for(let i=0;i<5;i++){
    const a=i*2*PI/5
    strip(radial(a,1.5,.376),radial(a-.36,8,.376),radial(a,14,.376),radial(a+.36,8,.376),'753518')
   }
  }else if(k%3===1){
   // Two curved fingers with a cream gap between the tips.
   const palm=mark(-2,-6)
   const edge=[[-13,-8],[-16,1],[-14,10],[-6,17],[7,17],[-2,9],[-3,2],[6,4],[15,12],[16,2],[11,-7],[3,-12],[-6,-13]]
   const rim=edge.map(p=>mark(...p))
   rim.forEach((p,i)=>face(palm,p,rim[(i+1)%rim.length],i<5?'ee273b':'c71436'))
   strip(mark(-11,-9),mark(-4,-13),mark(-7,-18),mark(-15,-14),'a91630')
  }else{
   const hinge=mark(0,-14)
   for(let i=-2;i<=2;i++){
    const tip=(j,r)=>mark(r*sin(j*.47),-14+r*cos(j*.47))
    const peak=tip(i,30-2*i*i)
    face(hinge,tip(i-.5,26-2*(i-.5)**2),peak,'7031ab')
    face(hinge,peak,tip(i+.5,26-2*(i+.5)**2),'b369e9')
   }
   strip(mark(-7,-16),mark(7,-16),mark(4,-11),mark(-4,-11),'692396')
  }
 }
 return node
}
// The payout is visual only. Positions are in the cabinet's local coordinates.
function payoutBurst(model,round){
 const {propScale:scale,propCenter:center}=model[0]
 const token=build(0,[],'dealDollar')[0]
 const faces=token.faces.map(([a,b,c,k])=>[mul(a,.047*scale),mul(b,.047*scale),mul(c,.047*scale),k])
 const count=3+round*2,base=model.length
 const coins=Array.from({length:count},(_,i)=>({
  name:'Payout',parent:0,faces,p:[0,0,0],lane:(i%2?1:-1)*(.5-Math.floor(i/2)/(count-1))
 }))
 return (age,yaw)=>{
  model.length=base
  for(let i=0;i<count;i++){
   const coin=coins[i],t=age-i*.09
   if(t<0||t>1.85)continue
   const z=.72+.85*Math.min(1,t*4)
   // Fan out around the camera center as the coins clear the slot.
   const aim=center[0]-Math.tan(yaw)*(z-center[2])
   const x=-.1+(aim+.1+coin.lane*1.96)*Math.min(1,t*2.25)
   // Arc from the slot, bounce twice and fall over the front edge.
   const floor=-.91,v=3.25+.67*(i%3),g=11
   const hit=(v+sqrt(v*v+2*g*.29))/g
   let y=-.65+t*(v-g*t/2)
   if(t>hit){
    let dt=t-hit,speed=(g*hit-v)*.46
    if(dt>2*speed/g){dt-=2*speed/g;speed*=.42}
    y=floor+dt*(speed-g*dt/2)
   }
   coin.p=mul(sub([x,y,z],center),scale)
   coin.roll=t*(5+2*(i%2))+i
   coin.pitch=.66*sin(t*11+i)
   model.push(coin)
  }
 }
}
function lightDeal(ctx,light){
 const {xy:[x,y],strength,radius,color}=light
 const halo=ctx.createRadialGradient(x,y,0,x,y,radius)
 halo.addColorStop(0,'#ffffe5');halo.addColorStop(.3,color);halo.addColorStop(1,color+'00')
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=strength
 ctx.fillStyle=halo;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);ctx.restore()
}
// Draw short ballistic streaks from the projected metal, following the camera.
function forgeSparks(ctx,[x,y],age,upgrade){
 ctx.save()
 ctx.globalCompositeOperation='lighter'
 ctx.lineCap='round'
 for(let i=0;i<(upgrade?34:11);i++){
  const t=age-(i%5)*.012,life=(upgrade?.55:.32)+i%4*.047
  if(t<0||t>=life)continue
  const angle=.23+(i*2.39996)%2.68,speed=(upgrade?232:148)+i%7*19
  const vx=cos(angle)*speed,vy=sin(angle)*speed
  const px=x+vx*t,py=y-vy*t+420*t*t
  if(py>y+18)continue
  const tail=Math.min(t,.032)
  ctx.globalAlpha=1-(t/life)**2
  ctx.lineWidth=(upgrade?3.8:2.7)*(1-t/life)
  ctx.strokeStyle=['#ff7014','#ffb021','#ffeb83'][i%3]
  ctx.beginPath()
  ctx.moveTo(px,py)
  ctx.lineTo(px-vx*tail,py+(vy-840*t)*tail)
  ctx.stroke()
 }
 ctx.restore()
}
// Keep the sail attached to the yard and ripple the fly end of the flag.
function wreckMotion(model,pieces,salvaged,damage){
 const root=model[0],scale=root.propScale,base=model.length
 const vertices=node=>Array.from(new Set(node.faces.flatMap(f=>f.slice(0,3))),p=>({p,x:p[0]/scale,y:p[1]/scale,z:p[2]}))
 const sail=vertices(pieces.Sail),flag=vertices(pieces.Flag).filter(v=>v.x>.94)
 const fragments=Array.from({length:salvaged?12:0},(_,i)=>{
  const {node,box,strip}=shopMesh()
  node.parent=0
  if(damage){
   box(0,0,0,.024*scale,(.06+i%3*.025)*scale,.018*scale,i%2?'ce7436':'8f411b')
  }else{
   for(const s of [-1,1]){
    const v=.095*scale*s
    strip([0,v,0],[v*.22,v*.22,0],[v,0,0],[0,0,0],'ffcc19')
    strip([0,v,0],[-v*.22,v*.22,0],[-v,0,0],[0,0,0],'fff2a1')
   }
  }
  return node
 })
 return t=>{
  const breeze=sin(2.4*t)
  pieces.Flag.roll=.052*sin(3*t)
  for(const {p,z,x} of flag)p[2]=z+scale*(x-.94)*.49*sin(4*t-5*x)
  for(const {p,z,x,y} of sail){
   const drop=Math.max(0,-y-.162*x)
   p[2]=z+scale*drop*(.18*breeze+.13*sin(3*t-3*x))
  }
  if(!salvaged)return
  model.length=base
  if(damage)root.roll=.085*sin(53*t)*Math.max(0,1-t/.37)**2
  if(t>.85)return
  fragments.forEach((n,i)=>{
   const u=t-(i%3)*.045
   if(u<0||u>.72)return
   const side=i%2?1:-1,speed=.55+(i*7%11)*.17
   const y=-.62+u*(damage?2.7+i%4*.59-7*u:1.9+i%4*.32-1.6*u)
   if(y< -1.05)return
   n.p=mul(sub([side*(.09+speed*u),y,.48+.46*u],root.propCenter),scale)
   n.roll=side*u*(damage?13:2.5)
   if(damage)n.pitch=i+u*6
   else n.pitch=.35*sin(6*u+i)
   model.push(n)
  })
 }
}
// Keep the plinth fixed. The skull and both pincers share the same lift.
function idolMotion(model,pieces,lights,enter,curse,still,panel,c){
 const scale=model[0].propScale,base=model.length,gem=pieces.Emerald
 const clamp=x=>Math.max(0,Math.min(1,x))
 const smooth=x=>{const u=clamp(x);return u*u*(3-2*u)}
 const eyes=[pieces['Socket-1'],pieces.Socket1]
 for(const n of [...eyes,gem]){
  n.light={color:'#79ff39',radius:n===gem?35:24,strength:0}
  lights.push(n.light)
 }
 // Split the existing beveled heart along its central seam.
 const halves=[]
 if(curse&&!still){
  const heart=build(0,[],'mapHeart')[0]
  for(const side of [-1,1]){
   const {node}=shopMesh()
   node.parent=0
   for(const [a,b,d,color] of heart.faces){
    if((a[0]+b[0]+d[0])*side>0)node.faces.push([...[a,b,d].map(p=>mul(p,.085*scale)),color])
   }
   const vertices=node.faces.flatMap(f=>f.slice(0,3)).map(p=>[p,p.slice()])
   halves.push({node,vertices})
  }
 }
 let exit=null,awake=1,flash=0
 if(!still)panel.dismissIdol=()=>{
  exit??=performance.now()
  panel.querySelector('.dealActions').inert=true
 }
 function update(t,now){
  const closing=exit===null?0:smooth((now-exit)/360)
  if(closing===1){
   if(journey?.chest===c)finishTreasure()
   return false
  }
  awake=(enter&&!still?smooth(t/.65):1)*(1-closing)
  const charge=curse&&!still?smooth(t/.47)*(1-smooth((t-1.05)/.54)):0
  flash=curse&&!still&&t>=1.02?Math.exp(-5*(t-1.02)):0
  const lift=scale*(-.08+awake*(.19+.068*sin(t*2.5)+.11*flash))
  const shake=scale*.026*charge*sin(48*t)
  for(let i=1;i<base;i++){
   const n=model[i]
   n.p[0]=n.rest[0]+shake
   n.p[1]=n.rest[1]+lift
  }
  pieces.Grin.p[1]+=.058*scale*flash
  for(const s of [-1,1]){
   const claw=pieces['IdolClaw'+s],thumb=pieces['Thumb'+s]
   claw.p[1]+=scale*(.2*charge+.034*sin(t*3+s)*awake)
   thumb.p[1]=claw.p[1]
   claw.roll=s*(.45*charge+.08*sin(t*2+s))
   thumb.roll=claw.roll-s*(.56*Math.pow(.5+.5*cos(t*3.1+s*.55),9)+.46*charge)
  }
  for(const eye of eyes){
   eye.p[2]=eye.rest[2]-.17*scale*(1-awake)
   eye.light.strength=awake*(.42+.16*sin(t*3.6)+.4*flash)
  }
  gem.light.strength=awake*(.32+.17*sin(t*2.4)+.48*flash)
  gem.light.radius=35+72*flash
  model.length=base
  if(t<1.02)halves.forEach(({node,vertices},i)=>{
   const s=i?1:-1,u=smooth((t-.19)/.83),angle=u*PI*1.55
   node.p=add(gem.p,mul([s*.68*sin(angle)*(1-u),-(1-u)*(.96+.26*s*sin(angle)),(1-u)*(.74+.23*s*sin(angle))],scale))
   node.roll=s*u*PI*2
   node.pitch=u*PI*.5
   const size=1-smooth((u-.68)/.32)
   for(const [p,rest] of vertices)for(let k=0;k<3;k++)p[k]=rest[k]*size
   model.push(node)
  })
 }
 function sparks(ctx,t){
  if(still)return
  const [x,y]=gem.light.xy
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<26;i++){
   const burst=i>=10,u=burst?(t-1.02)/.64:(t*.43+i*.37)%1
   if(burst&&(!curse||u<0||u>1))continue
   const a=i*2.4,d=113*(1-(1-u)**2)
   const px=x+(burst?d*cos(a):111*cos(a)+7*sin(t+i))
   const py=y+(burst?d*sin(a):133-175*u)
   ctx.globalAlpha=awake*(burst?1-u:.74*sin(PI*u))
   ctx.fillStyle=i%3?'#80ff37':'#edff8b'
   if(burst){
    ctx.save()
    ctx.translate(px,py)
    ctx.rotate(a)
    ctx.fillRect(-19*(1-u),-2,21*(1-u),4)
    ctx.restore()
   }else ctx.fillRect(px,py,4,6)
  }
  ctx.restore()
 }
 return {update,sparks}
}
// All offsets are relative to the X on the sand. The lid rotates about its back edge.
const digChestScale=.85
function digProps(model,mark,amount){
 const tier=amount===20?3:amount===10?2:1
 const spade=shopMesh(),trunk=shopMesh(),lid=shopMesh()
 const brass='ffba29',wood='ac481b'
 spade.box(0,1.48,0,.083,1.04,.084,'c17237')
 spade.box(0,.52,0,.44,.37,.09,'aecbea')
 spade.face([-.44,.15,0],[.44,.15,0],[0,-.24,0],'719bbe')
 spade.box(0,2.96,0,.38,.107,.115,'ff5335')
 for(const s of [-1,1]){
  spade.box(s*.306,2.69,0,.074,.28,.085,'ff5335')
  spade.box(s*.159,2.42,0,.204,.077,.097,'ff5335')
 }
 trunk.box(0,.5,0,1.36,.5,.88,wood)
 trunk.box(0,1,0,1.39,.07,.91,brass)
 trunk.box(0,1.08,0,1.23,.035,.74,'ffec75')
 trunk.box(0,.78,.922,.24,.23,.06,brass)
 trunk.box(0,.8,1,.064,.11,.02,'522728')
 lid.box(0,.22,.88,1.36,.22,.88,wood)
 lid.box(0,-.012,.88,1.15,.02,.66,'662315')
 for(const s of [-1,1]){
  trunk.box(s*1.08,.51,0,.105,.51,.914,brass)
  lid.box(s*1.08,.22,.88,.105,.25,.912,brass)
 }
 for(const piece of [spade,trunk,lid])piece.node.parent=0
 for(const piece of [trunk,lid]){
  const points=new Set(piece.node.faces.flatMap(face=>face.slice(0,3)))
  for(const p of points)for(let i=0;i<3;i++)p[i]*=digChestScale
 }
 trunk.node.light={color:'#ffb51b',strength:0,radius:0}
 const grains=Array.from({length:22},(_,i)=>{
  const {node,box}=shopMesh()
  node.parent=0
  box(0,0,0,.075,.095,.075,i%2?'ffdb79':'db8a32')
  return node
 })
 const faces=build(0,[],'dealDollar')[0].faces.map(([a,b,d,k])=>[mul(a,.104),mul(b,.104),mul(d,.104),k])
 const coins=Array.from({length:2*tier+1},()=>({name:'Payout',parent:0,faces}))
 const at=(x,y,z)=>add(mark.p,[x,y,z])
 const clamp=x=>Math.max(0,Math.min(x,1))
 return t=>{
  if(t<.6){
   const u=t/.3%1,stroke=sin(PI*u)
   spade.node.p=at(.63*(1-stroke),1.34*(1-stroke),.22)
   spade.node.roll=-.87+.72*stroke
   model.push(spade.node)
  }
  grains.forEach((n,i)=>{
   const u=t-.15-(i%2)*.3-i%4*.014
   if(u<0||u>.43)return
   const y=u*(13+i%5-42*u)
   if(y<0)return
   n.p=at((i%4<2?1:-1)*u*(5+i%7),y,.26+u*3)
   n.roll=i+u*15
   model.push(n)
  })
  if(t<.53)return
  const rise=clamp((t-.53)/.41),bounce=clamp((t-.94)/.14)
  const y=-1.48*(1-rise)+2.01*sin(PI*rise)+.2*sin(PI*bounce)
  const open=clamp((t-.95)/.22)
  trunk.node.p=at(0,y,.18)
  lid.node.p=at(0,y+1.05*digChestScale,.18-.88*digChestScale)
  lid.node.pitch=-1.76*sin(open*PI/2)
  model.push(trunk.node,lid.node)
  const glow=trunk.node.light
  glow.strength=open*(.15+.045*tier+(.23+.095*tier)*(1-clamp((t-1.16)/.4)))
  glow.radius=(41+12*tier)*digChestScale
  coins.forEach((coin,i)=>{
   const u=(t-1.025-.017*i)/.41
   if(u<0||u>1)return
   const lane=i/(coins.length-1)*2-1
   coin.p=at(lane*3.9*u,1.12*digChestScale+u*(12-2*Math.abs(lane)-16*u),.18+.54*digChestScale+u*1.58)
   coin.roll=i+u*8
   coin.pitch=sin(u*12+i)*1.35
   model.push(coin)
  })
  return glow
 }
}
function digIsland(canvas,i,amount){
 const model=build(0,[],['mapDigPalm','mapDigCoral','mapDigAnchor'][i],{dealMotion:true})
 const draw=shopCanvas(canvas),ctx=canvas.getContext('2d')
 const {Fronds,Mooring,DigMark}=Object.fromEntries(model.map(n=>[n.name,n]))
 const base=model.length,props=amount&&digProps(model,DigMark,amount)
 const water=Array.from(new Set(model[0].faces.filter(f=>f[3]==='16a7c0').flatMap(f=>f.slice(0,3))),p=>({p,x:p[0],y:p[1],z:p[2]}))
 return (t,age,still)=>{
  model.length=base
  if(Fronds){
   Fronds.roll=.095*sin(t*2.4)
   Fronds.pitch=.068*sin(t*3)
  }
  if(Mooring)Mooring.roll=.118*sin(t*2)
  for(const {p,x,y,z} of water){
   const wave=sin(t*3.5+x+z)
   p[0]=x*(1+.023*wave)
   p[1]=y+.046*wave
   p[2]=z*(1+.024*wave)
  }
  if(props&&age>=.45)DigMark.faces=[]
  const light=props?.(age)
  draw(model,.92,-.21,.43,1.86)
  if(light){
   const [x,y]=light.xy
   lightDeal(ctx,{...light,xy:[x,y-27*digChestScale]})
  }
  if(still)return
  ctx.save()
  if(i===1){
   for(let k=0;k<6;k++){
    const u=(t*.52+k/6)%1,x=127+54*sin(k*2.19)+5*sin(8*u),y=119-u*107
    ctx.globalAlpha=sin(PI*u)
    ctx.strokeStyle='#9df6ff';ctx.lineWidth=1.8
    ctx.beginPath();ctx.arc(x,y,3+k%4,0,2*PI);ctx.stroke()
    ctx.fillStyle='#ffffff';ctx.fillRect(x-2,y-3,2,2)
   }
  }
  if(Mooring){
   const u=t%3.1
   if(u<.62){
    const r=sin(PI*u/.62)
    ctx.translate(99+70*u,60-8*u)
    ctx.rotate(u*2)
    ctx.fillStyle='#fff9ce'
    ctx.fillRect(-2,-14*r,4,28*r);ctx.fillRect(-11*r,-2,22*r,4)
   }
  }
  ctx.restore()
 }
}
function animateDig(c,digging,quote){
 const panel=$('loot').querySelector('.buried'),start=performance.now()
 const islands=Array.from(panel.querySelectorAll('canvas'),(canvas,i)=>digIsland(canvas,i,i===c.dug?c.hauls[i]:undefined))
 let last=-100
 function frame(now){
  if(!panel.isConnected||!$('loot').open)return
  const still=shoeMotion?.matches,t=still?0:(now-start)/1000
  if(!still)requestAnimationFrame(frame)
  if(!still&&now-last<(digging?15:42))return
  last=now
  const age=digging&&!still?t:2
  islands.forEach(draw=>draw(t,age,still))
  if(digging&&age>=1.55){
   digging=false
   panel.parentElement.querySelector('p').textContent=quote
   panel.classList.remove('digging')
  }
 }
 frame(start)
}
function animateDeal(c,effect,enter){
 const spin=effect==='spin',upgrade=effect==='forge'
 const panel=$('loot').querySelector('.mysteryDeal'),canvas=panel.querySelector('canvas')
 const model=build(0,[],mysteryModels[c.kind],{dealMotion:true}),draw=shopCanvas(canvas)
 const casino=c.kind==='casino',still=shoeMotion?.matches
 const pieces=Object.fromEntries(model.map(n=>[n.name,n])),scale=model[0].propScale
 const start=performance.now(),lights=[]
 const wreck=c.kind==='wreck'&&!still?wreckMotion(model,pieces,effect==='salvaged',c.damage):null
 const burst=casino&&spin&&c.pot&&!still?payoutBurst(model,c.round):null
 const bulbs=casino?[pieces.Lamp0,pieces.Lamp1,pieces.Lamp2]:[]
 for(const n of model){
  n.rest=n.p.slice()
  if(!still&&(n===pieces.Crystal||bulbs.includes(n))){
   n.light={color:casino?'#ffac21':'#31ecce',radius:casino?19:38,strength:0}
   lights.push(n.light)
  }
 }
 const idol=pieces.Skull?idolMotion(model,pieces,lights,enter,effect==='curse',still,panel,c):null
 const heat=pieces.Ingot
 if(heat){
  heat.light={color:'#ff670b',radius:40,strength:.48}
  lights.push(heat.light)
 }
 const period=2*PI/3.6,firstHit=upgrade?.23:period/2
 let last=-100,rolling=spin&&!still
 function spinning(on){
  panel.classList.toggle('rolling',on)
  panel.querySelector('.dealActions').inert=on
 }
 if(rolling)spinning(true)
 function frame(now){
  if(!canvas.isConnected||!$('loot').open)return
  if(!still)requestAnimationFrame(frame)
  const ms=now-start,t=still?0:ms/1000
  const reveal=enter&&!still?Math.max(0,1-t/.42)**3:0
  const age=t<firstHit?-1:(t-firstHit)%period
  const big=upgrade&&t<firstHit+period
  const sparks=heat&&!still&&age>=0&&age<(big?.76:.53)
  const absorbing=idol&&effect==='curse'&&t<1.7
  if(now-last<(absorbing||effect==='salvaged'&&t<.85||sparks||rolling||reveal||burst&&t<3.6?15:40))return
  last=now
  const yaw=-.21+.105*sin(t*1.55)-.48*reveal
  if(casino){
   for(let i=0;i<3;i++){
    const stop=c.round&&!c.pot?(i-1)*PI/3:0
    const u=rolling?Math.min(1,ms/(650+175*i)):1
    model[i+1].pitch=(stop+PI*2*(3+i))*(1-(1-u)**2)
    if(!still)bulbs[i].light.strength=burst&&t>=1&&t<2.6?.65+.3*sin(14*t):.13+.65*(.5+.5*cos(t*(rolling?15:4)-i*2))
   }
   if(rolling&&ms>=1000){rolling=false;spinning(false)}
   pieces.Lever.pitch=rolling&&ms<470?1.86*sin(PI*ms/470)**2:0
   if(burst&&t>=1)burst(t-1,yaw)
  }else if(idol){
   if(idol.update(t,now)===false)return
  }else if(c.kind==='wreck'){
   wreck?.(t)
  }else if(pieces.Hammer){
   const swing=.5+.5*cos((t-firstHit)*3.6)
   pieces.Hammer.roll=still?0:.18-1.73*Math.pow(swing,7)
   if(!still){
    const flash=age<0?0:Math.exp(-age*6)
    heat.light.strength=.46+.05*sin(t*5)+flash*(big?.49:.35)
    heat.light.radius=39+flash*(big?46:24)
   }
  }else if(!still&&pieces.PearlOrb){
   const orb=pieces.PearlOrb
   orb.p[1]=orb.rest[1]+scale*(.24+.11*sin(t*2.1))*(1-reveal)
  }else if(!still){
   pieces.Crystal.light.strength=.38+.22*sin(t*2.7)
   for(let i=0;i<8;i++){
    const arm=pieces['Curl'+i],wave=.122*sin(2.2*t+i*1.55)
    arm.pitch=-wave*sin(i*PI/4);arm.roll=wave*cos(i*PI/4)
   }
   for(let i=0;i<3;i++){
    const bubble=pieces['Bubble'+i],u=(t*(.81+i*.09)+i/3)%1
    bubble.p[0]=bubble.rest[0]+scale*.065*sin(PI*2*u)
    bubble.p[1]=scale*(-.51+.59*u-model[0].propCenter[1])
   }
  }
  const zoom=(c.kind==='pearl'?1.02:.94)*(1-.24*reveal)
  draw(model,zoom,yaw,c.kind==='pearl'?.34:casino?.1:.16,1.98+.12*sin(t*2)+reveal)
  const ctx=canvas.getContext('2d')
  for(const light of lights)lightDeal(ctx,light)
  idol?.sparks(ctx,t)
  if(sparks)forgeSparks(ctx,heat.light.xy,age,big)
 }
 frame(start)
}
