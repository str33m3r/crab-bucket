// The player slips over the rim. Track the torso through the dive and dig-out.
function dropIn(){
 const modal=$('plunge')
 if(!modal.showModal||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return
 const c=$('dropScene').getContext('2d'),model=build(journey.k,journey.bag,null,runLook(journey))
 const tile=layer(600,600),ctx=tile.getContext('2d'),img=ctx.createImageData(600,600),z=new Float32Array(600*600)
 const rim=climber
 const scale=model[0].modelScale,bodyY=model[1].p[1]/scale
 let elapsedMs=0,previous=performance.now(),closed=false,raf
 const frame=rim?.frame||{dx:0,dy:0,t:max(0,beachTime/1000),base:-34,zoom:1.1}
 const startPhase=frame.t
 const arms=model.map(n=>n.name.startsWith('Claw_')?n:{...n,faces:[]})
 const originY=(frame.base+frame.dy+142.8)*8/9
 const originZoom=420/8.65*frame.zoom*8/9
 function finish(){if(closed)return;closed=true;cancelAnimationFrame(raf);modal.close()}
 $('skipDrop').onclick=finish
 modal.oncancel=e=>{e.preventDefault();finish()}
 modal.showModal()
 function face(col,...pts){
  c.beginPath();for(const [x,y] of pts)c.lineTo(x,y)
  c.closePath();c.fillStyle=c.strokeStyle=col;c.lineWidth=1.3;c.fill();c.stroke()
 }
 function drawFrame(now){
  if(closed||!modal.open)return
  if(!document.hidden)elapsedMs+=max(0,min(42,now-previous))
  previous=now
  const t=elapsedMs/1000
  if(t>=6.9)return finish()
  const rise=ease((t-.12)/1.98),dive=ease((t-1.85)/2.68),land=t-4.53
  const surge=ease((t-2.54)/2),pull=ease((land-.88)/.67)
  const drop=ease((t-.23)/1.67),turn=ease((t-.59)/3.91)
  const shake=land>0?13*Math.exp(-land*9)*sin(land*53):0
  const camera=rimView(rise,dive)

  c.save();c.translate(0,shake)
  if(land<0){
   shoreCamera(c,startPhase+t,rise,dive)
  }else c.drawImage(plainShore,0,0,1280,720)
  const burrow=ease(land/.16),stuck=burrow*(1-pull),hop=sin(PI*pull)
  const flail=stuck*sin(land*25)
  const letGo=ease((t-.12)/.55),release={weight:1-letGo,time:startPhase+t}
  const x=640+frame.dx*8/9*(1-letGo)+sin(turn*PI*2)*64+10*flail
  const y=originY+(121-originY)*letGo-9*sin(PI*letGo)+drop*196+surge*51+ease((t-4.14)/.39)*44+(bodyY*104-9)*stuck-54*hop+4*flail
  const zoom=land<0?(originZoom+(106-originZoom)*rise)*(1-.99*ease((t-3.24)/1.11)):104
  const floorY=412+bodyY*104
  if(land>=0)ellipse(c,x,floorY,119*(1-.42*stuck),22*(1-.38*stuck),'#6f341759')
  const mode=4
  const pitch=-turn*PI*2+.14*drop+.09*flail
  function paintDive(parts,mask){
   render(parts,600,600,img.data,z,.33*sin(turn*PI*2)+.13*pull,pitch,zoom*8.65/(600*scale),t,mode,bodyY*scale,release)
   ctx.putImageData(img,0,0)
   c.save()
   if(mask){
    // Follow the front of the rim as the camera rises over it.
    const depth=camera.zoom*338,edge=camera.cy
    c.beginPath();c.moveTo(0,-100);c.lineTo(1280,-100)
    for(let j=0;j<=16;j++){
     const q=j*PI/16
     c.lineTo(640+depth*cos(q),edge+depth*sin(camera.pitch)*sin(q))
    }
    c.closePath();c.clip()
   }
   c.translate(x,y);c.rotate(.32*sin(turn*PI*3)+.10*flail)
   c.drawImage(tile,-300,-306);c.restore()
  }
  paintDive(model,t<2.1)
  if(letGo<1){c.save();c.globalAlpha=1-letGo;paintDive(arms,false);c.restore()}
  if(land>=0){
   // Clip the submerged body with a moving bank of sand and two sprays.
   const surface=floorY-8-27*stuck
   if(stuck>0){
    c.save()
    c.beginPath()
    for(let dx=-360;dx<=360;dx+=12)c.lineTo(640+dx,surface+stuck*(4*sin(dx*.058)+3*cos(dx*.11)+dx*dx*.00048))
    c.lineTo(1000,755);c.lineTo(280,755);c.closePath();c.clip()
    c.drawImage(plainShore,0,0,1280,720)
    c.restore()
   }
   for(let j=-5;j<=5;j++){
    const r=(31+9*cos(j*5))*burrow*(1-.96*pull)
    const u=640+j*(32+18*pull),v=surface+4+4*sin(j*5)+10*pull
    face('#e5b572',[u-r,v],[u-r*.6,v-r*.48],[u+r*.48,v-r*.37],[u+r,v],[u,v+r*.3])
    face('#ffe3a5',[u-r*.6,v-r*.48],[u,v-r*.65],[u+r*.48,v-r*.37],[u,v-r*.16])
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
  const flash=ease((t-3.96)/.37)*(1-ease((land-.04)/.48))
  if(flash){c.globalAlpha=flash;c.fillStyle='#e0ffff';c.fillRect(0,0,1280,720)}
  c.restore()
  raf=requestAnimationFrame(drawFrame)
 }
 drawFrame(previous)
}

let lastOcean=-1
function titleWater(time){
 if(time>0&&time-lastOcean<.041)return
 lastOcean=time
 if(!sandKey)beach()
 shoreCamera($('tideScene').getContext('2d'),time,0,0)
}
function rimView(rise,dive){
 const approach=ease(rise/.57),over=ease((rise-.37)/.63)
 const pitch=.065+.19*approach+1.31*over
 const zoom=1+1.16*approach+3.6*dive
 return {pitch,zoom,cy:91+170*approach+99*over-522*cos(pitch)*zoom*dive}
}
function shoreCamera(c,time,rise,dive,beachOnly=false,nightSand=null){
 const {pitch,zoom,cy}=rimView(rise,dive),scale=cos(pitch)
 const project=(x,y,z)=>[640+x*zoom,cy+(y*scale+z*sin(pitch))*zoom]
 function facet(color,...v){poly(c,color,...v);c.closePath();c.lineWidth=1.1;c.strokeStyle=color;c.stroke()}
 const tint=(triplet,k)=>'rgb('+triplet.map(x=>Math.round(x*k)).join(',')+')'
 const ring=(i,r,y)=>project(cos(PI*i/16)*r,y,sin(PI*i/16)*r)
 const sky=grad(c,0,410,'#298de9','#5ed6ff','#defaff')
 if(!nightSand){c.fillStyle=sky;c.fillRect(0,0,1280,720)}
 if(rise<1||dive<.19){
  c.save()
  if(!nightSand)for(let j=0;j<6;j++){
   const x=(time*(6+j%3*3)+[120,349,918,1145,651,1441][j])%1660-70
   const y=[116,233,76,176,260,268][j]+6*sin(time*.57+j),size=[1,.66,.69,1.12,.8,.5][j]
   for(const [dx,dy,r] of [[-68,12,44],[64,4,56],[0,-18,78],[-27,17,49]]){
    const center=[x+size*dx,y+size*dy]
    const cloud=(angle,lat)=>{
     const vx=cos(angle)*cos(lat),vy=sin(lat),vz=sin(angle)*cos(lat)
     return [center[0]+size*r*vx,center[1]+size*r*(.68*vy-.16*vz)]
    }
    for(let i=0;i<6;i++)for(let n=-2;n<2;n++){
     const a=i*PI/6,b=(i+1)*PI/6,h=n*PI/4,k=h+PI/4
     const light=.5-.43*sin(h+.39)+.12*cos(a)
     facet(tint([209,232,252],.93+.28*light),cloud(a,h),cloud(b,h),cloud(b,k),cloud(a,k))
    }
   }
  }
  let prev
  for(let j=0;j<=9;j++){
   const row=Array.from({length:21},(_,i)=>{
    const depth=1200/(1+j*j*.043),perspective=1200/depth,x=640+((i-10)*76+14*sin(j*14+i*3+time*.4))*(1+j*.014),z=(perspective-1)*76.74,h=(sin(time*1.6+i*.93+j*2)+sin(i*7-j*3+time*.81))*j*.84
    return [x,322+z-h*perspective*.38,h]
   })
   if(prev)for(let i=1;i<row.length;i++){
    const k=1+row[i][2]*.011
    const blue=nightSand?[15+j*1.44,57+j*6,121+j*2.4]:[15+j*3,124+j*13,202+j*4]
    facet(tint(blue,k),prev[i-1],prev[i],row[i])
    facet(tint(blue,k*.94),prev[i-1],row[i],row[i-1])
    if(row[i][2]>j*1.23)facet(nightSand?'#657698':'#c1ffff',row[i-1],row[i],[row[i][0]-30,row[i][1]+3])
   }
   prev=row
  }
  const edge=Array.from({length:34},(_,i)=>[i*42-36,480+10*sin(i*.66+time*.83)+6*sin(i*1.43-time)])
  facet(nightSand?'#7a7699':'#edffff',...edge,[1320,744],[-50,744])
  c.save();c.beginPath();edge.forEach(([x,y])=>c.lineTo(x,y+9+3*cos(x)));c.lineTo(1320,744);c.lineTo(-50,744);c.clip()
  c.drawImage(nightSand||plainShore,0,0,1280,720);c.restore()
  if(beachOnly){c.restore();return}
  ellipse(c,668,652,324,48,'#9e591d66')
  c.restore()
 }
 // Frustum, rolled lip and inside wall share a camera through the dive.
 const inner=252
 facet('#121037',...Array.from({length:32},(_,i)=>ring(i,inner,522)))
 for(let i=0;i<32;i++){
  const k=.76-.2*cos(i*PI/16)
  facet(tint([85,113,146],k),ring(i,340,0),ring(i+1,340,0),ring(i+1,inner,522),ring(i,inner,522))
 }
 if(rise>0){
  c.save();c.translate(640,cy+522*scale*zoom);c.scale(zoom,sin(pitch)*zoom)
  c.globalAlpha=ease((rise-.36)/.31)
  const halo=c.createRadialGradient(0,0,5,0,0,253)
  ;['#fff','#a2faff','#4457f4','#7127bc','#171039'].forEach((tone,i)=>halo.addColorStop(i/4,tone))
  ellipse(c,0,0,253,253,halo)
  for(let j=0;j<8;j++){
   const at=(i,b)=>{const r=12+i*7.2,a=j*PI/4+time*2-i*.109+b*sin(i*PI/32);return [r*cos(a),r*sin(a)]}
   for(let i=0;i<32;i++)poly(c,j%2?'#84feff77':'#fff9',at(i,0),at(i+1,0),at(i+1,.28),at(i,.28))
  }
  for(let j=0;j<68;j++){let a=j*7+time,r=16+(j*47-time*68%223+223)%223;ellipse(c,r*cos(a),r*sin(a),1.7,1.7,'#fff')}
  c.restore()
 }
 for(let pass=0;pass<6;pass++)for(let i=0;i<32;i++){
  const front=i<16,k=.93-.19*cos((i+.5)*PI/16)+.07*sin(i*PI/8)
  function band(r,y,R,Y,col){facet(tint(col,k),ring(i,r,y),ring(i+1,r,y),ring(i+1,R,Y),ring(i,R,Y))}
  if(front&&rise<1){
   c.globalAlpha=1-ease((rise-.74)/.24)
   if(pass===0)band(342,13,252,555,[157,179,201])
   if(pass===1)band(254,543,253,559,[85,112,141])
   if(pass===2)band(253,543,256,549,[210,231,243])
   if(pass===3)band(349,7,348,32,[75,97,125])
   if(pass===4)band(353,0,352,23,[180,202,219])
  }
  c.globalAlpha=1
  if(pass===5)band(338,0,354,0,[224,246,255])
 }
}

