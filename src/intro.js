// The player slips over the rim. Track the torso through the dive and dig-out.
function dropIn(){
 const modal=$('plunge')
 if(!modal.showModal||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return
 const c=$('dropScene').getContext('2d'),model=build(journey.k,journey.bag,null,runLook(journey))
 const tile=layer(600,600),ctx=tile.getContext('2d'),img=ctx.createImageData(600,600),z=new Float32Array(600*600)
 const rim=climber
 const scale=model[0].modelScale,bodyY=model[1].p[1]/scale
 let elapsedMs=0,previous=performance.now(),closed=false,raf
 const startPhase=max(0,beachTime/1000)
 function finish(){if(closed)return;closed=true;cancelAnimationFrame(raf);modal.close()}
 $('skipDrop').onclick=finish
 modal.oncancel=e=>{e.preventDefault();finish()}
 modal.showModal()
 const sky=c.createLinearGradient(0,0,0,620)
 sky.addColorStop(0,'#1b77fd');sky.addColorStop(1,'#64ddff')
 const sand=c.createLinearGradient(0,140,0,720)
 sand.addColorStop(0,'#df8524');sand.addColorStop(.64,'#ffc455');sand.addColorStop(1,'#ffe089')
 function face(col,...pts){
  c.beginPath();for(const [x,y] of pts)c.lineTo(x,y)
  c.closePath();c.fillStyle=c.strokeStyle=col;c.lineWidth=1.3;c.fill();c.stroke()
 }
 function drawFrame(now){
  if(closed||!modal.open)return
  if(!document.hidden)elapsedMs+=max(0,min(80,now-previous))
  previous=now
  const t=elapsedMs/1000
  if(t>=6.9)return finish()
  const rise=ease((t-.28)/1.4),dive=ease((t-1.42)/3.11),land=t-4.53
  const surge=ease((t-2.54)/2),pull=ease((land-.88)/.67)
  const drop=ease((t-.56)/.97),turn=ease((t-.59)/3.91)
  const shake=land>0?13*Math.exp(-land*9)*sin(land*53):0
  const cx=640-64*sin(PI*turn),cy=124+216*rise+150*surge
  const outer=392+505*rise+1320*dive,inner=outer*(.14+.26*surge)
  const squeeze=.02+.68*rise-.31*surge
  const point=(r,i,dy=0)=>[cx+r*cos(i*PI/24),cy+r*squeeze*sin(i*PI/24)+dy]
  c.save();c.translate(0,shake)
  c.fillStyle=sky;c.fillRect(0,-24,1280,770)
  if(rise<.92){
   for(const side of [-1,1]){
    const x=640+side*(454+rise*470)
    face('#f2f7ff',[x-111,178],[x-49,141],[x-13,93],[x+64,119],[x+91,151],[x+124,175],[x,202])
    face('#c8d8ff',[x-111,178],[x+19,157],[x+124,175],[x,202])
   }
   c.fillStyle='#17cbd7';c.fillRect(0,422+400*rise,1280,310)
   c.fillStyle='#ffcd45';c.fillRect(0,568+180*rise,1280,210)
  }
  // Inside walls taper down to a sand floor. Passing rings accelerate toward camera.
  for(let j=0;j<48;j++){
   face(['#546578','#647789','#4a5b6a','#5c7185'][j%4],point(outer,j),point(outer,j+1),point(inner,j+1),point(inner,j))
   face('#d9e7f4',point(outer,j),point(outer,j+1),point(outer+28,j+1,-8),point(outer+28,j,-8))
  }
  for(let j=0;j<5;j++){
   const p=(t-1.1-j*.56)/1.35
   if(p<0||p>1)continue
   const r=inner+(outer-inner)*p*p
   c.globalAlpha=.36*sin(PI*p)
   c.strokeStyle='#b2c3d1';c.lineWidth=2+p*13
   c.beginPath();c.ellipse(cx,cy,r,r*squeeze,0,0,2*PI);c.stroke()
  }
  c.globalAlpha=1
  const floor=Array.from({length:48},(_,j)=>point(inner,j))
  face(sand,...floor)
  for(let j=0;j<210;j++){
   let [x,y]=point(inner*(.068+(j*57%89)/100),j*7.64)
   let h=inner*(.001+(j%9)*.00086)
   face(j%3?'#eea548':'#ffe088',[x-h,y],[x,y-h*.7],[x+h,y],[x,y+h*.55])
  }
  if(surge>.5)for(const [x,y,r] of [[150,550,45],[1057,449,31],[1147,641,47],[258,319,24],[859,262,19]]){
   let px=640+(x-640)*surge,py=cy+(y-466)*surge
   ellipse(c,px,py,r*1.28,r*.24,'#c67a2b')
   face('#bd8371',[px-r,py],[px-r*.54,py-r*.65],[px+r*.43,py-r*.8],[px+r,py],[px,py+r*.1])
   face('#ebbaa1',[px-r*.54,py-r*.65],[px,py-r],[px+r*.43,py-r*.8],[px,py-r*.37])
  }
  const burrow=ease(land/.16),stuck=burrow*(1-pull),hop=sin(PI*pull)
  const flail=stuck*sin(land*25)
  const x=640+sin(turn*PI*2)*64+10*flail
  const y=121+drop*196+surge*51+ease((t-4.14)/.39)*44+(bodyY*104+12)*stuck-68*hop+5*flail
  const zoom=66+40*rise-42*dive+40*surge
  const floorY=412+bodyY*104
  if(t>1){
   const sh=inner*.105
   ellipse(c,cx+(x-cx)*surge,cy+(floorY-cy)*surge,sh,sh*(.42-.26*surge),'#6f341759')
  }
  const mode=t<.56&&rim?6:4
  const pitch=-turn*PI*2+.14*drop+.09*flail
  render(mode===6?rim.model:model,600,600,img.data,z,.33*sin(turn*PI*2)+.13*pull,pitch,zoom*8.65/(600*scale),mode===6?startPhase+t:t,mode,bodyY*scale)
  ctx.putImageData(img,0,0)
  c.save();c.translate(x,y);c.rotate(.32*sin(turn*PI*3)+.10*flail)
  c.drawImage(tile,-300,-306);c.restore()
  if(rise<1){
   for(let j=0;j<24;j++){
    const h=822,top=point(outer,j),end=point(outer,j+1)
    face(j%2?'#8a9eaf':'#91a6bc',top,end,[cx+(end[0]-cx)*.71,h],[cx+(top[0]-cx)*.71,h])
    face('#526a80',top,end,point(outer,j+1,42),point(outer,j,42))
    face('#b6c9d9',top,end,point(outer,j+1,27),point(outer,j,27))
    face('#edf9ff',top,end,point(outer,j+1,6),point(outer,j,6))
   }
  }
  if(mode===6){
   render(rim.arms,600,600,img.data,z,0,0,zoom*8.65/(600*scale),startPhase+t,6,bodyY*scale)
   ctx.putImageData(img,0,0)
   c.drawImage(tile,x-300,y-306)
  }
  if(land>=0){
   // Clip the submerged body with a moving bank of sand and two sprays.
   const surface=floorY-12-42*stuck
   if(stuck>0){
    c.save()
    c.beginPath();c.rect(310,surface,660,490);c.clip()
    c.fillStyle=sand;c.fillRect(310,surface,660,490)
    c.restore()
   }
   for(let j=-5;j<=5;j++){
    const r=(37+10*cos(j*5))*burrow*(1-.62*pull)
    const u=640+j*36,v=surface+14+6*sin(j*5)+(pull?16*pull:0)
    face('#e99a39',[u-r,v],[u-r*.6,v-r*.48],[u+r*.48,v-r*.37],[u+r,v],[u,v+r*.3])
    face('#ffda75',[u-r*.6,v-r*.48],[u,v-r*.65],[u+r*.48,v-r*.37],[u,v-r*.16])
   }
   for(const start of [0,1.16])for(let j=0;j<35;j++){
    const p=(land-start)/( .49+.22*abs(sin(j*3)))
    if(p<0||p>1)continue
    const dir=j%2?-1:1,dx=640+dir*(76+p*(100+abs(sin(j*7))*206))
    const dy=surface-4*p*(1-p)*(44+142*abs(cos(j*4)))+p*54
    const r=(4+j%12)*(1-p*p)
    face(j%3?'#ffeaab':'#f1a43a',[dx-r,dy],[dx,dy-r],[dx+r,dy],[dx,dy+r])
   }
  }
  c.restore()
  raf=requestAnimationFrame(drawFrame)
 }
 drawFrame(previous)
}
