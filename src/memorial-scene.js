// Faceted granite with inset front, chamfered shoulders and a wider foot.
function graveStone(ctx,x,y,width,yaw){
 const {node,face,strip,box}=shopMesh()
 const outline=[[-1,-.74],[-1,.35],[-.86,.6],[-.54,.78],[-.19,.85],[.28,.84],[.63,.74],[.9,.52],[1,.29],[1,-.74]]
 const ring=(k,z)=>outline.map(([a,b])=>[a*k,b*k,z])
 const rear=ring(.99,-.34),rim=ring(1,.19),front=ring(.9,.32)
 for(let i=0;i<outline.length;i++){
  const j=(i+1)%outline.length
  strip(rear[i],rear[j],rim[j],rim[i],'424969')
  strip(rim[i],rim[j],front[j],front[i],['7383aa','a8bad1','bbc9df','dae3f6','c3d7ed','b0c6df','8191b3','69779b','566481','556482'][i])
  face(front[i],front[j],[0,.01,.345],i%3===0?'92a3bb':'9aaac4')
 }
 box(0,-.71,0,1.07,.093,.4,'647498')
 box(0,-.84,0,1.14,.06,.45,'4c5979')
 face([-.63,.66,.357],[-.43,.48,.357],[-.48,.47,.357],'56678c')
 face([-.48,.49,.36],[-.43,.48,.36],[-.54,.37,.36],'56678c')
 face([.88,-.31,.357],[.88,-.22,.357],[.64,-.42,.357],'657698')
 const tile=layer(540,424)
 shopCanvas(tile)([node],3.5,yaw,.12,0)
 ellipse(ctx,x,y+width*.27,width*.45,width*.05,'#08163288')
 ctx.drawImage(tile,x-width/2,y-width*.393,width,width*.786)
 if(width<200){
  ctx.save();ctx.translate(x+Math.sin(yaw)*width*.1,y)
  ctx.scale(Math.cos(yaw),1);ctx.font='1000 '+width*.153+'px system-ui';ctx.textAlign='center'
  ctx.fillStyle='#c4d2e6';ctx.fillText('RIP',0,width*.065)
  ctx.fillStyle='#364363';ctx.fillText('RIP',0,width*.051);ctx.restore()
 }
 for(const d of [-1,1]){
  const point=(u,v)=>[x+d*u*width,y+(v+.055)*width]
  poly(ctx,'#71657a',point(.22,.28),point(.41,.236),point(.51,.28))
  poly(ctx,'#968591',point(.22,.28),point(.41,.236),point(.34,.28))
 }
}
// Build a celestial layer large enough to turn around the center of the horizon.
function graveSky(){
 const sky=layer(1480,1480),ctx=sky.getContext('2d')
 ctx.translate(740,740)
 let seed=752
 const random=()=>{seed=appearanceMix(seed+1);return (seed>>>0)/4294967296}
 for(let i=0;i<810;i++){
  const x=random()*1480-740,y=random()*740-740,r=.65+random()*1.5
  poly(ctx,i%3?'#d6ebffaf':'#fffde9',[x-r,y],[x,y-r],[x+r,y],[x,y+r])
  if(i%18===0)poly(ctx,'#e6faff',[x-5,y],[x-1,y-1],[x,y-6],[x+1,y-1],[x+5,y],[x+1,y+1],[x,y+6],[x-1,y+1])
 }
 ctx.translate(210,-144)
 const halo=ctx.createRadialGradient(0,0,43,0,0,142)
 halo.addColorStop(0,'#9cdcff75');halo.addColorStop(1,'#7badff00')
 ctx.fillStyle=halo;ctx.fillRect(-142,-142,284,284)
 // Triangulated lunar surface with a cool shaded limb.
 const ring=(r,n,phase)=>Array.from({length:n},(_,j)=>{
  const a=j*2*PI/n+phase
  return [cos(a)*r,sin(a)*r]
 })
 const edge=ring(49,14,.11),mid=ring(33,14,.26),core=ring(15,14,.04)
 const facet=(a,b,c)=>{
  const shade=(a[0]+b[0]+c[0]+a[1]+b[1]+c[1])/180
  const tone=['#fffde5','#fff6cf','#ffefbc','#f6dfad','#ded6bb','#c1c6c9'][Math.min(5,Math.max(0,Math.floor(1.45+shade*2.7+random()*1.6)))]
  poly(ctx,tone,a,b,c);ctx.closePath();ctx.strokeStyle=tone;ctx.lineWidth=.8;ctx.stroke()
 }
 for(let j=0;j<14;j++){
  const k=(j+1)%14
  for(const [outer,inner] of [[edge,mid],[mid,core]]){
   facet(outer[j],outer[k],inner[j]);facet(inner[j],inner[k],outer[k])
  }
  facet(core[j],core[k],[0,0])
 }
 for(const [x,y,r] of [[-20,-10,9],[-9,2,4],[18,16,7],[14,-25,5]]){
  poly(ctx,'#b5a88366',...ring(r,6,.3).map(([u,v])=>[x+u,y+.84*v]))
  poly(ctx,'#fffce788',[x-r,y],[x,y+r],[x+r,y],[x,y+r*.45])
 }
 return sky
}
function moonlitShore(ctx,sky){
 ctx.fillStyle=grad(ctx,0,322,'#030928','#182254','#655a9c')
 ctx.fillRect(0,0,1280,322)
 ctx.drawImage(sky,-100,-418)
 // Tint the sand once and reuse the daytime wave geometry at a slower pace.
 const sand=layer(1280,720),pen=sand.getContext('2d')
 pen.drawImage(plainShore,0,0,1280,720)
 const surface=pen.getImageData(0,450,1280,270),p=surface.data
 for(let i=0;i<p.length;i+=4){
  p[i]*=.35;p[i+1]*=.4;p[i+2]=66+p[i+2]*.51
 }
 pen.putImageData(surface,0,450)
 return time=>shoreCamera(ctx,time,0,0,true,sand)
}
// The reflection follows the rotating moon rather than the scrolling sand.
function lunarPath(ctx,turn,time=0){
 const angle=(1-turn)*PI
 const height=144*cos(angle)-210*sin(angle)
 if(height<=0)return
 ctx.save()
 ctx.globalAlpha=ease(height/85)
 ctx.translate(210*cos(angle)+144*sin(angle)-210,0)
 for(let i=0;i<32;i++){
  const y=325+i*4.7,x=850+sin(i*7.6+time*.8)*(12+i*1.55),w=12+13*cos(i*3.5+time)+i*.76
  poly(ctx,i%3?'#87d9ff80':'#fff8ccbc',[x-w,y],[x+w,y-1],[x+w*.38,y+2+i*.05])
 }
 ctx.restore()
}
// Move one beach-width along the shoreline. Scrubbing the same timeline
// backwards keeps the shore, sunset and stones aligned on the return trip.
function beachPan(page,sky,waves){
 const scene=page.querySelector('.scene'),stones=page.querySelector('.stones')
 const slide=layer(1280,720),c=slide.getContext('2d')
 const shore=layer(1280,720);shore.getContext('2d').drawImage(scene,0,0)
 slide.className='shorePan';slide.setAttribute('aria-hidden','true')
 page.prepend(slide)
 const extension=layer(1280,720),day=extension.getContext('2d')
 const clouds=layer(1280,322),bucket=layer(1280,720)
 let position=0,frame=0,back=false,last
 let waveTime=6
 function tide(now){
  if(!page.open||back||reduced.matches)return
  if(now-last>=50){
   waveTime+=Math.min(now-last,100)*.00032
   last=now
   waves(waveTime)
   lunarPath(scene.getContext('2d'),1,waveTime-6)
  }
  frame=requestAnimationFrame(tide)
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function prepare(){
  // Separate the bucket and clouds once per trip using the same camera and time.
  shoreCamera(day,lastOcean,0,0,true)
  const clear=clouds.getContext('2d'),front=bucket.getContext('2d')
  clear.fillStyle=grad(clear,0,410,'#298de9','#5ed6ff','#defaff')
  clear.fillRect(0,0,1280,322)
  const base=clear.getImageData(0,0,1280,322).data
  const air=day.getImageData(0,0,1280,720),fg=$('tideScene').getContext('2d').getImageData(0,0,1280,720)
  for(let i=0;i<fg.data.length;i+=4){
   if(fg.data[i]===air.data[i]&&fg.data[i+1]===air.data[i+1]&&fg.data[i+2]===air.data[i+2])fg.data[i+3]=0
   if(i<base.length&&Math.abs(air.data[i]-base[i])<4)air.data[i+3]=0
  }
  clear.putImageData(air,0,0);front.putImageData(fg,0,0)
 }
 function paint(t){
  const u=ease((t-.1)/.76),x=Math.round(1280*u)
  if(!sky){
   c.drawImage($('tideScene'),x,0)
   c.drawImage($('walkers'),x,0,1280,720)
   c.drawImage(scene,x-1280,0)
   c.drawImage(stones,x-1280,0)
   // Keep the moving scene opaque throughout the handoff.
   page.style.setProperty('--arrival',ease((t-.86)/.14))
   return
  }
  const turn=ease((t-.15)/.72),night=ease((u-.47)/.52),dusk=Math.sin(PI*turn)
  c.drawImage($('tideScene'),-x,0)
  c.save();c.translate(2560-x,0);c.scale(-1,1);c.drawImage(extension,0,0);c.restore()
  c.globalAlpha=.38*dusk;c.fillStyle='#f89965';c.fillRect(0,322,1280,398)
  c.globalAlpha=night
  c.drawImage(shore,0,322,1280,398,1280-x,322,1280,398)
  if(x<1280){
   c.save();c.scale(-1,1)
   c.drawImage(shore,0,322,1280-x,398,x-1280,322,1280-x,398);c.restore()
  }
  c.save();c.beginPath();c.rect(0,0,1280,322);c.clip()
  c.globalAlpha=1
  c.fillStyle=grad(c,0,410,'#298de9','#5ed6ff','#defaff');c.fillRect(0,0,1280,322)
  c.globalAlpha=dusk;c.fillStyle=grad(c,0,322,'#47266e','#dc6889','#ffbc65');c.fillRect(0,0,1280,322)
  c.globalAlpha=ease((turn-.37)/.63);c.fillStyle=grad(c,0,322,'#030928','#182254','#655a9c');c.fillRect(0,0,1280,322)
  c.translate(640,322);c.rotate(-PI*turn)
  c.globalAlpha=1-ease(turn/.62);c.drawImage(clouds,-640,-322)
  c.globalAlpha=ease(turn/.42);c.rotate(PI);c.drawImage(sky,-740,-740)
  c.restore()
  c.globalAlpha=1;lunarPath(c,turn,waveTime-6);c.drawImage(bucket,-x,0)
  c.drawImage($('walkers'),-x,0,1280,720)
  c.drawImage(stones,1280-x,0)
  slide.style.opacity=String(ease(t/.1))
  page.style.setProperty('--arrival',ease((t-.86)/.14))
 }
 function finish(){
  if(back){page.close();return}
  if(sky){
   lunarPath(scene.getContext('2d'),1)
   last=performance.now()
   if(!reduced.matches)frame=requestAnimationFrame(tide)
  }
  slide.hidden=true;page.classList.remove('panning')
  page.style.removeProperty('--arrival')
 }
 function tick(now){
  if(!page.open)return
  const dt=last==null?0:Math.min(34,now-last)
  last=now
  position=Math.min(1,Math.max(0,position+(back?-1:1)*dt/1550))
  if(reduced.matches||position===(back?0:1))return finish()
  paint(position)
  frame=requestAnimationFrame(tick)
 }
 function start(){
  if(reduced.matches)return finish()
  if(sky)prepare()
  else slide.style.opacity='1'
  page.classList.add('panning');slide.hidden=false
  last=null;paint(position);frame=requestAnimationFrame(tick)
 }
 function leave(){
  if(back)return
  if(sky&&position===1){
   waves(waveTime)
   shore.getContext('2d').drawImage(scene,0,0)
  }
  back=true;cancelAnimationFrame(frame);start()
 }
 page.oncancel=e=>{e.preventDefault();leave()}
 page.querySelector('.graveBack').onclick=leave
 page.addEventListener('close',()=>cancelAnimationFrame(frame),{once:true})
 if(reduced.matches)position=1
 start()
}
