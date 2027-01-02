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
function animateDeal(c,effect,enter){
 const spin=effect==='spin',upgrade=effect==='forge'
 const panel=$('loot').querySelector('.mysteryDeal'),canvas=panel.querySelector('canvas')
 const model=build(0,[],mysteryModels[c.kind],{dealMotion:true}),draw=shopCanvas(canvas)
 const casino=c.kind==='casino',still=shoeMotion?.matches
 const pieces=Object.fromEntries(model.map(n=>[n.name,n])),scale=model[0].propScale
 const start=performance.now(),lights=[]
 const burst=casino&&spin&&c.pot&&!still?payoutBurst(model,c.round):null
 const bulbs=casino?[pieces.Lamp0,pieces.Lamp1,pieces.Lamp2]:[]
 for(const n of model){
  n.rest=n.p.slice()
  if(!still&&(n===pieces.Crystal||bulbs.includes(n))){
   n.light={color:casino?'#ffac21':'#31ecce',radius:casino?19:38,strength:0}
   lights.push(n.light)
  }
 }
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
  if(now-last<(sparks||rolling||reveal||burst&&t<3.6?15:40))return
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
  }else if(c.kind==='wreck'){
   if(!still)pieces.Flag.roll=.055*sin(3*t)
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
  if(sparks)forgeSparks(ctx,heat.light.xy,age,big)
 }
 frame(start)
}
