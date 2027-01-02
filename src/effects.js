// Separate each side and its ghost. A deferred canvas draw must never see
// another fighter's pixels. Keep the HUD and arena at native resolution.
const battleLayers=[]
let battleScale=1,battleCeiling=1,slowFrames=0,fastFrames=0
function sizeBattle(){
 const width=min(innerWidth,innerHeight*16/9)
 battleCeiling=width<900?.75:width<1150?.875:1
 battleScale=battleCeiling
 slowFrames=fastFrames=0
}
sizeBattle()
window.addEventListener('resize',sizeBattle)
function tuneBattle(cost){
 slowFrames=cost>13?slowFrames+1:max(0,slowFrames-1)
 fastFrames=cost<7?fastFrames+1:0
 if(slowFrames>=4||fastFrames>=120){
  battleScale=max(.5,min(battleCeiling,battleScale+(slowFrames>=4?-.125:.125)))
  slowFrames=fastFrames=0
 }
}
function battleLayer(slot){
 const w=Math.round(830*battleScale),h=Math.round(604*battleScale)
 let target=battleLayers[slot]
 if(target?.w===w)return target
 const surface=target?.surface||layer(w,h)
 if(target){surface.width=w;surface.height=h}
 const sc=surface.getContext('2d')
 return battleLayers[slot]={surface,sc,w,h,pixels:sc.createImageData(w,h),depth:new Float32Array(w*h)}
}
function sprite(a,i,x,move,ghost=false){
 const {surface,sc,w,h,pixels,depth}=battleLayer(i+(ghost?2:0))
 actor=a;spooky=ghost
 if(a.h<=0&&!a.knocked)a.knocked=a.model.map((n,j)=>n.name.startsWith('Eye_')?a.corpse.find(v=>v.name===n.name):n)
 render(ghost?a.soul:fall?a.corpse:a.knocked||a.model,w,h,pixels.data,depth,(i?-1:1)*(a.snail>=16?.36+.32*swing(a,0):a.snail?.96+.1*swing(a,0):a.rise!=null?.28+.81*sin(PI*a.rise/2.14)**2:.28+.46*swing(a,1)),.17,.83,clock,a.rise!=null?8:move)
 sc.putImageData(pixels,0,0);g.save()
 if(ghost){
 let age=endAge-soulTime(i)
 if(a.release){
 let size=.18+.32*ease(age/.14)
 g.globalAlpha=.91*ease(age/.08)*(1-ease((age-.57)/.42))
 g.translate(x+16*sin(age*6),340-365*age-65*age*age);g.scale(size,size)
 }else{
 g.globalAlpha=.79*ease(age/.24)*(1-ease((age-1.38)/.85))
 g.translate(x+20*sin(age*4.5),528-age*154);g.scale(.44,.44)}
 }else if(fall){
 let start=a.k===2?452:470
 if(a.release){
 let phase=endAge-soulTime(i),lift=ease((endAge-.86)/(soulTime(i)-.86))
 let landing=phase-.84,drop=min(1,max(0,phase/.84)),bounce=landing>=0&&landing<.24?11*sin(PI*landing/.24):0
 let height=start+(442-start)*ease(fall)-58*sin(PI*fall)**2-102*lift
 height+=((a.k===2?444:473)-340)*drop**1.65-bounce
 g.globalAlpha=1-ease((landing-.48)/.8)
 g.beginPath();g.rect(0,-300,1440,875);g.clip()
 g.translate(x+16*sin(lift*PI),height)
 g.rotate(.08*sin(lift*PI*2)+.12*sin(drop*PI))
 }else if(a.floating){
 let u=max(0,endAge-.86),drift=ease(u/.7)
 let height=86*(u<.4?u*u/.8:u-.2)+13*max(0,u-2)**2
 let y=start+(442-start)*ease(fall)-58*sin(PI*fall)**2-height
 g.globalAlpha=1-ease((u-3.05)/1.55)
 g.translate(x+drift*21*sin(u*2.8),y)
 g.rotate(.085*drift*sin(3.3*u))
 }else{
 let y=start+(494-start)*fall-4*110*fall*(1-fall)+(a.snail===12?12:98)*ease((endAge-.86)/.26)
 g.beginPath();g.rect(0,-300,1440,875);g.clip();g.translate(x,y)}
 }else{
 const whack=move===1?recoil(sim-a.flinch,.85,4.3):0
 const dodge=move===1?recoil(sim-a.evade,1.25,5):0
 const hop=move===2?abs(sin(clock*6)):0
 g.translate(x,418+11*whack-40*dodge-24*hop)
 g.rotate((i?-1:1)*(.14*whack-.21*dodge))
 g.scale(1+.105*whack-.05*hop,1-.14*whack+.065*hop)
 if(a.cold)g.filter='brightness(1.38) grayscale(1) sepia(1) saturate(4) hue-rotate(155deg)'}
 g.drawImage(surface,-415,-302,830,604)
 if(!ghost&&!fall&&(a.snail===18||a.gear?.[1]==='cyclops_eye')){
  const p=a.model.find(n=>n.name==='Eye_Cyclops'||n.prop==='cyclops_eye')?.pupil
  if(p){
   const x=p[0]*830,y=p[1]*604
   const matrix=g.getTransform()
   a.laserOrigin=[matrix.a*x+matrix.c*y+matrix.e,matrix.b*x+matrix.d*y+matrix.f]
   if((a.enraged?a.beamCount%2===1:a.beamCount%3===2)&&!a.silence&&a.h>0){
    const u=1-min(1,max(0,(a.next[0]-sim)/a.period[0]))
    ellipse(g,x,y,8+14*u,8+14*u,'#ff1659aa')
    ellipse(g,x,y,3+8*u,3+8*u,'#ffefad')
   }
  }
 }
 g.restore()
 if(move===1&&!ghost&&a.stun&&!a.cold&&a.h>0&&(state==='live'||state==='paused')){
  const age=max(0,sim-(a.stunStart??sim))
  g.save()
  g.globalAlpha=ease(age/1.5)*ease(a.stun/3)
  for(let j=0;j<3;j++){
   const angle=age*.33+j*2*PI/3
   const y=max(303,398-86*(a.model[0].modelScale||1))
   g.save();g.translate(x+77*cos(angle),y+13*sin(angle));g.rotate(angle*.6)
   const turn=rotation([.42,.45*sin(angle),0])
   const project=(k,z)=>{
    const r=(k%2?8:17)*(1+.13*sin(angle))
    return turn([r*cos(k*PI/5),r*sin(k*PI/5),z]).slice(0,2)
   }
   const front=Array.from({length:10},(_,k)=>project(k,3))
   const back=Array.from({length:10},(_,k)=>project(k,-4))
   const peak=turn([0,0,8]).slice(0,2)
   g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#100e1d'
   for(const ring of [back,front]){
    g.beginPath();for(const [u,v] of ring)g.lineTo(u,v)
    g.closePath();g.stroke();g.fillStyle='#bd550b';g.fill()
   }
   for(let k=0;k<10;k++){
    const l=(k+1)%10
    poly(g,k%2?'#ce690d':'#994614',front[k],back[k],back[l],front[l])
   }
   for(let k=0;k<10;k++)poly(g,['#ffe23a','#ffb009','#fff58a','#ffce09'][k%4],peak,front[k],front[(k+1)%10])
   g.restore()
  }
  g.restore()
 }
}
// Use battle pixels per world unit for detached gear. Measure its rotated
// silhouette once on landing so every shape meets its own contact shadow.
const lootCanvas=layer(440,440),lc=lootCanvas.getContext('2d'),lp=lc.createImageData(440,440),ld=new Float32Array(440*440)
const gearScale=min(830/8.65,604/5.2)*.83
function scatter(a,i,x){
 if(!a.drops){
  a.drops=[]
  for(const n of a.model){
   if(n.piece&&n.name!=='Boot L0')continue
   const type=n.name==='Fedora'?0:n.name==='Briefcase'?2:['Racing helmet','Boxing glove','Giant spoon','Dinner fork','Scallop','Boot L0','Pearl'].indexOf(n.name)
   if(type<0||!n.faces.length)continue
   const mid=meshCenter(n.faces),points=new Map()
   const centered=p=>{if(!points.has(p))points.set(p,sub(p,mid));return points.get(p)}
   const faces=n.faces.map(([p,q,r,c])=>[centered(p),centered(q),centered(r),c])
   const v=[...points.values()],radius=Math.ceil(v.reduce((r,p)=>max(r,Math.hypot(...p)),0)*gearScale)
   const dim=max(440,2*radius+24)
   const canvas=dim===440?lootCanvas:layer(dim,dim),pen=canvas.getContext('2d')
   const order=a.drops.length,sign=i?-1:1
   const from=n.dropOrigin?[x+n.dropOrigin[0],418+n.dropOrigin[1]]:[x,418]
   const to=max(radius+5,min(1435-radius,(i?1046:394)+sign*[-241,217,-87,77,-163,146,8,-306,268,41][order%10]))
   a.drops.push({type,mesh:[{name:n.name,parent:-1,p:[0,1.98,0],faces}],v,from,to,dim,canvas,pen,
    img:dim===440?lp:pen.createImageData(dim,dim),depth:dim===440?ld:new Float32Array(dim*dim),ground:580+order%3*8})
  }
 }
 for(const d of a.drops){
  const j=min(2,d.type),age=max(0,endAge-.18),duration=[.68,.57,.72][j],u=min(1,age/duration),b=max(0,age-duration)
  const hop=b<.24?24*sin(PI*b/.24):b<.38?7*sin(PI*(b-.24)/.14):0
  const drift=1-(1-u)**1.55,yaw=.24*(1-u)+.45*sin(PI*u)
  const angle=[-.32,3.48,-1.03][j]*drift
  const dim=d.dim
  if(!d.landed){
   const tilt=rotation([.16,0,0]),spin=rotation([0,yaw,0])
   let ceiling=Infinity,floor=-Infinity,lo=Infinity,hi=-Infinity
   for(const v of d.v){
    const [vx,vy]=tilt(spin(v))
    const xx=gearScale*(vx*cos(angle)+vy*sin(angle)),yy=gearScale*(vx*sin(angle)-vy*cos(angle))
    ceiling=min(ceiling,yy);floor=max(floor,yy);lo=min(lo,xx);hi=max(hi,xx)
   }
   d.burial=min(32,(floor-ceiling)*.24);d.bottom=floor;d.width=hi-lo
   render(d.mesh,dim,dim,d.img.data,d.depth,yaw,.16,gearScale*8.65/dim,clock,3)
   d.pen.putImageData(d.img,0,0)
   if(u===1){
    d.landed=layer(dim,dim)
    d.landed.getContext('2d').drawImage(d.canvas,0,0)
   }
  }
  const px=d.from[0]+(d.to-d.from[0])*drift
  const py=d.from[1]*(1-u)+(d.ground-d.bottom)*u-4*[85,119,112][j]*u*(1-u)-hop
  ellipse(g,px,d.ground,max(9,d.width*.44)*(.65+.35*u),7,'#60370f75')
  // Sink only once the last bounce finishes. Clip in world space.
  const buried=d.burial*(1-(1-min(1,max(0,(b-.38)/.24)))**2)
  g.save()
  if(buried>0){g.beginPath();g.rect(px-dim,0,dim*2,d.ground);g.clip()}
  g.translate(px,py+buried);g.rotate(angle);g.drawImage(d.landed||d.canvas,-dim/2,-dim*.51);g.restore()
  if(buried>0)for(let k=-2;k<=2;k++)ellipse(g,px+k*d.width*.12,d.ground,5+d.width*.04,2+buried*.074,k%2?'#fbbb54':'#ffdc87')
  if(b>0&&b<.33)for(let v=-2;v<=2;v++)ellipse(g,px+v*(19+55*b),d.ground-25*sin(b*PI/.33)*(1-abs(v)*.21),14*(1-b/.33),9*(1-b/.33),'#fff0c6c0')
 }
}
function soulTime(i){return (pair[i].release?2.14:1.85)+(pair.every(a=>a.h<=0)?i*.21:0)}
function sand(x,impact=.86,brief=false){
 let age=endAge-impact;if(age<0)return
 g.save();g.translate(x,574)
 let mound=ease(age/.24)
 if(!brief)for(let j=-6;j<=6;j++){
 let h=(13+5*cos(j*4))*mound,y=4+3*sin(j*3)
 ellipse(g,j*20,y,24,h,'#dc8824')
 ellipse(g,j*20,y-4,23,h,'#ffb734')
 ellipse(g,j*20-5,y-5-h*.6,11,h*.31,'#ffd773')
 }
 let u=min(1,age/.59)
 if(u<1){
 g.globalAlpha=1-u*u
 for(let s of [-1,1])for(let j=0;j<12;j++){
 let v=(j*17%13)/13,dx=s*(27+j*6+u*(62+v*88)),dy=-(1-u)*(14+u*4*(23+v*79))
 let r=(1-u)*(j%3===0?6:19+v*15)
 ellipse(g,dx,dy,r,r*.82,j%2?'#ffe4a0':'#fff1c9')
 ellipse(g,dx*1.04,dy*1.6,4,3,'#ffcd61')
 }}
 g.restore()
}
function chime(f,d,low=false){
 if(!ctx||muted)return
 let now=ctx.currentTime
 if(!low){
  for(const [t,h] of [[0,230],[.114,345],[.29,450],[.5,690]]){
   const o=ctx.createOscillator(),v=ctx.createGain(),a=now+t
   o.frequency.setValueAtTime(h,a);o.frequency.exponentialRampToValueAtTime(h*2.35,a+.11)
   v.gain.setValueAtTime(.0001,a);v.gain.linearRampToValueAtTime(.115,a+.015);v.gain.exponentialRampToValueAtTime(.0001,a+.179)
   o.connect(v);v.connect(mixOutput());o.start(a);o.stop(a+.19)
  }
  return
 }
 for(let ratio of low?[1,1.4]:[1,2.01,2.73]){
 let o=ctx.createOscillator(),v=ctx.createGain();o.type=low?'triangle':'sine'
 o.frequency.setValueAtTime(f*ratio,now)
 if(low)o.frequency.exponentialRampToValueAtTime(42,now+d)
 v.gain.setValueAtTime((low?.18:.075)/ratio,now);v.gain.exponentialRampToValueAtTime(.0001,now+d)
 o.connect(v);v.connect(mixOutput());o.start(now);o.stop(now+d)
 }}
function fighter(a,i){
 let dir=i?-1:1,dead=a.h<=0,done=state==='done',dancing=done&&!dead&&endAge>.4
 fall=dead?min(1,max(0,(endAge-.18)/.68)):0
 let hit=a.snail?swing(a,0):max(swing(a,0),swing(a,1)),dodge=recoil(sim-a.evade,1.35,6),hurt=recoil(sim-a.flinch,1.1,4.2)
 let x=(720-dir*326)+dir*(hit*132-dodge*104-hurt*24)*(1-fall)
 const footprint=(a.model[0].modelScale||1)*([1,.97,.96,1.09,.93,1.14,1.04,1.04,1.08,1.13,.88,.9,.95,.95,.83,1.15][a.model[0].species]||1)
 const shade=(w,h,c)=>ellipse(g,x,574,w*footprint,h*sqrt(footprint),c)
 if(dead&&a.release){let phase=endAge-soulTime(i),f=1-ease((phase-1.32)/.8),width=156-56*ease((endAge-.86)/1.2)+56*ease(phase/.84);if(f>0)shade(width*f,14*f,"#713d197f")}
 else if(dead&&a.floating){let shrink=1-ease((endAge-.5)/3.8);if(shrink>0)shade(165*shrink,15*shrink,"#713d1985")}
 else shade(182-57*sin(PI*fall),dead?19-13*ease((endAge-.86)/.22):19,'#713d19a8')
 if(hit||dodge)for(let j=0;j<6;j++){let f=1-max(hit,dodge),xx=x-dir*(150+f*81+j*12);ellipse(g,xx,575-55*f*sin(j+1)**2,6+18*(1-f),6+13*(1-f),'#fff0cba8')}
 if(!dead&&a.reviveAt!=null&&sim-a.reviveAt<15){
  const u=ease((sim-a.reviveAt)/15)
  g.save();g.globalAlpha=1-u
  for(let k=0;k<7;k++){
   const px=x+(k-3)*36,py=544-210*u-32*(k%3)
   g.fillStyle='#65ff86';g.fillRect(px-10,py-3,20,6);g.fillRect(px-3,py-10,6,20)
  }
  g.restore()
 }
 a.beamTargetX=x
 if(a.entrance){
  const scale=1+.13*sin(PI*ease((1-a.entrance)/.83))
  g.save();g.translate(x,574);g.scale(scale,scale);g.translate(-x,-574)
  sprite(a,i,x,0)
  g.restore()
 }else if(!dead||!a.floating||endAge<5.46)sprite(a,i,x,dancing?2:state==='ready'?0:1)
 if(!dead&&a.enraged&&sim>=a.enragedAt&&sim-a.enragedAt<12){
  const age=sim-a.enragedAt
  g.save()
  if(!shoeMotion?.matches&&age<6){
   const glow=g.createRadialGradient(x,470,10,x,470,220)
   glow.addColorStop(0,'#ff263498');glow.addColorStop(1,'#ff123000')
   g.globalAlpha=1-age/6;g.fillStyle=glow;g.fillRect(x-220,250,440,440)
  }
  g.restore()
 }
 if(dead&&fall>0){if(!a.floating)sand(x);else if(a.release)sand(x,soulTime(i)+.84,true);scatter(a,i,x)}
 if(dead&&(!a.floating||a.release)&&endAge>soulTime(i)&&endAge<soulTime(i)+2.23)sprite(a,i,x,0,true)
 if(!done&&a.poison.length)for(let j=0;j<7;j++)ellipse(g,x+sin(j*9)*110,546-(clock*108+j*48)%192,8,8,'#b760ffbc')
}
function drawBarrage(a,target){
 const age=sim-a.barrageAt
 if(age<0||age>=6)return
 const start=a.beamTargetX??1046,end=target.beamTargetX??394
 for(let j=0;j<3;j++){
  const u=(age-j)/4
  if(u<0||u>=1)continue
  g.save()
  g.translate(start+(end-start)*u,465+(j-1)*108*sin(PI*u))
  if(!shoeMotion?.matches)g.rotate(2*PI*u+j*.6)
  g.lineJoin='round'
  const bone=new Path2D('M-20 -7L-24 -15L-33 -16L-39 -9L-35 0L-39 9L-33 16L-24 15L-20 7L20 7L24 15L33 16L39 9L35 0L39 -9L33 -16L24 -15L20 -7Z')
  g.strokeStyle=navy;g.lineWidth=8;g.stroke(bone)
  g.fillStyle='#fff5d7';g.fill(bone);g.clip(bone)
  g.fillStyle='#c9996b';g.fill(new Path2D('M-41 1L-25 9L-20 2L22 2L29 9L41 1V18H-41Z'))
  g.fillStyle='white';g.fill(new Path2D('M-37 -8L-31 -15L-24 -12L-29 -6ZM-19 -6H20L-8 -2Z'))
  g.restore()
 }
}
function impact(){
 if(pair[1]?.barrageAt!=null)drawBarrage(pair[1],pair[0])
 for(const [i,cyclops] of pair.entries()){
 if(cyclops?.laserOrigin&&sim>=cyclops.laserAt&&sim-cyclops.laserAt<4.6){
  const [x,y]=cyclops.laserOrigin,u=(sim-cyclops.laserAt)/4.6
  const target=pair[1-i].evade===cyclops.laserAt?542:488
  g.save()
  const m=g.getTransform(),start=new DOMPoint(x,y).matrixTransform(m.inverse())
  g.globalAlpha=1-u*u;g.lineCap='round'
  for(const [width,color] of [[67,'#fe13693d'],[40,'#f80250'],[24,'#ff8036'],[12,'#fffde2']]){
   g.beginPath();g.moveTo(start.x,start.y);g.lineTo(pair[1-i].beamTargetX??(i?394:1046),target)
   g.strokeStyle=color;g.lineWidth=width*(1-.73*u);g.stroke()
  }
  ellipse(g,start.x,start.y,22,22,'#fff9b4')
  g.restore()
 }
 }
 for(let f of fx){
 let age=(sim-f.start)/10;if(age<0||age>1)continue 
 let side=f.i?1:-1,x=720+side*(125+f.slot*128),y=344-151*age+f.slot*44
 g.save();g.globalAlpha=min(1,(1-age)*3)
 if(f.tidal&&age<.65){
  const u=age/.65
  g.save();g.translate(720+side*(620*u-310),440);g.scale(side,1)
  g.globalAlpha=1-u*u;g.lineJoin='round'
  for(let j=2;j>=0;j--){
   g.save();g.translate(-j*63,j*9);g.scale(1-j*.19,1-j*.19)
   g.beginPath();g.moveTo(-135,36);g.bezierCurveTo(-35,18,-34,-147,64,-70)
   g.bezierCurveTo(10,-77,16,3,82,34);g.closePath()
   g.fillStyle=j?'#196de2':'#11cde9';g.fill()
   g.lineWidth=7;g.strokeStyle='#c5ffff';g.stroke();g.restore()
  }
  g.restore()
 }
 if(f.msg.startsWith('-')&&age<.42){
 let u=age/.42
 for(let j=0;j<11;j++){let a=j*2.4,r=u*(88+14*(j%5));g.fillStyle=j%2?cream:gold;g.fillRect(x+cos(a)*r,414+sin(a)*r,14*(1-u),14*(1-u))}
 if(u<.48){let pts=[];for(let j=0;j<20;j++){let r=(j%2?42:104)*(1-u);pts.push([x+r*cos(j*PI/10),415+r*sin(j*PI/10)])}poly(g,'white',...pts)}
 }
 let z=f.msg.length>4?36:f.crit?106:79
 g.translate(x,y);g.rotate(-.1*side)
 if(/^[-+]?[0-9]+!?$/.test(f.msg))punchText(f.msg,f.crit?112:87,f.msg.startsWith('+')?'green':f.crit?'gold':({'#ff9933':'orange','#b760ff':'purple','#ef1932':'red'})[f.color]||'white')
 else {
 const msg=f.msg.toUpperCase().replace(/ +/g,' ')
 const size=min(54,495/max(1,msg.length))
 punchText(msg,size,(msg==='MISS'||msg==='DODGE'||msg==='BLOCK')?'miss':/REVIVED|HP/.test(msg)?'green':msg==='RESOLVE'?'resolve':/BLOCK/.test(msg)?'gold':msg.includes('RIPOSTE')?'orange':'white')
 }
 g.restore()
 }
}
