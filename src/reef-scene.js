// Reverse an interrupted dive, or circle the bucket after a full dive.
function diveToReef(dialog){
 const c=dialog.querySelector('.scene').getContext('2d')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const back=dialog.querySelector('.back')
 let progress=0,leaving=false,last,painted=-Infinity,frame,time=0
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 const reef=layer(1280,720),g=reef.getContext('2d')
 // Project and depth-sort the reef geometry once, then reuse it during the dive.
 function solid(rings,colors){
  const faces=[]
  for(let j=1;j<rings.length;j++)for(let i=0;i<rings[j].length;i++){
   const k=(i+1)%rings[j].length
   const points=[rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i]]
   const z=points.reduce((sum,p)=>sum+p[2],0)/4
   faces.push({z,points,color:colors[Math.floor((.5+.49*cos((i+.5)*2*PI/rings[j].length+1.1))*colors.length)]})
  }
  for(const f of faces.sort((a,b)=>a.z-b.z)){
   poly(g,f.color,...f.points.map(([x,y,z])=>[640+(x-640)*1200/(1200-z),360+(y-360)*1200/(1200-z)]))
   g.strokeStyle=f.color;g.lineWidth=.7;g.stroke()
  }
 }
 function rock(x,y,r,h,colors){
  solid([[1,0],[.85,.6],[.44,.88],[0,1]].map(([w,t])=>Array.from({length:8},(_,i)=>{
   const a=i*PI/4+.13*t
   return [x+r*(w*cos(a)-.15*t),y-h*(t+w*.08*sin(3*a)),w*r*.58*sin(a)]
  })),colors)
 }
 function branch(x,y,a,len,w,palette,n){
  const X=x+len*sin(a),Y=y-len*cos(a)
  solid([[x,y,w],[X,Y,.74*w],[X+w*.5*sin(a),Y-w*.5*cos(a),0]].map(([u,v,r])=>Array.from({length:7},(_,i)=>{
   const t=i*2*PI/7
   return [u+r*cos(t)*cos(a),v+r*cos(t)*sin(a),r*sin(t)]
  })),palette)
  if(n){
   branch(X,Y,a*.62+.49,len*.72,w*.72,palette,n-1)
   branch(X,Y,a*.65-.62,len*.79,w*.67,palette,n-1)
  }
 }
 const rose=['#dd365e','#ff6777','#ffba8b'],purple=['#784bc6','#ae75ed','#ebb1ff'],orange=['#e75e32','#ffa33e','#ffe07b']
 function bed(){
  g.fillStyle=grad(g,0,720,'#079cc1','#086495','#103664','#102950')
  g.fillRect(0,0,1280,720)
  for(let i=0;i<24;i++){
   const x=i*58-35
   rock(x,660,130,125+145*(.5+.5*cos(i*.73)),['#114975','#10416a','#16547e'])
  }
  for(let j=0;j<3;j++){
   const edge=Array.from({length:19},(_,i)=>[i*76-25,589+48*j+20*sin(i*.68+j)])
   poly(g,['#47afae','#86ccc0','#c2dfbd'][j],...edge,[1320,730],[-10,730])
   for(let i=1;i<edge.length;i++)poly(g,'#f6ffcc28',edge[i-1],edge[i],[edge[i][0]-140,edge[i][1]+77])
  }
  for(const s of [1,-1]){
   g.save()
   if(s===-1){g.translate(1280,0);g.scale(-1,1)}
   const k=s===1?0:36
   for(let i=0;i<7;i++)rock(i*46,674,113,172-i*17+39*sin(i+s),['#155578','#14648a','#0a3c68','#197695'])
   rock(46,665,86,133,['#17456c','#155578','#0a365a'])
   branch(52,563,.03,94-k*.53,17,s===1?rose:purple,3)
   branch(228,613,-.1,56,12,orange,3)
   branch(331,642,.34,38,8,s===1?purple:rose,2)
   for(let i=0;i<8;i++)rock(i*39,717,82,112-9*i+27*cos(i+k),['#14325a','#194975','#0a2649','#236289'])
   for(let i=0;i<5;i++){
    const x=22+i*31,y=612+34*sin(i*2+s)
    poly(g,'#8039a4',[x-14,y],[x+14,y],[x+11,715],[x-5,715])
    poly(g,'#c260de',[x-14,y],[x,y],[x+3,715],[x-5,715])
    ellipse(g,x,y,15,8,'#ed9dff');ellipse(g,x,y,10,5,'#552667')
   }
   branch(179,728,.22,55,10,s===1?purple:rose,3)
   g.restore()
  }
 }
 bed()
 function underwater(t,depth,waterline){
  c.save()
  const z=1+.09*depth
  // Keep the top of the reef behind the highest wave, including when surfacing.
  const offset=Math.min((1-depth)*(orbit?85:402),Math.max(0,waterline-30))
  c.translate(640,360+offset);c.scale(z,z);c.translate(-640,-360)
  c.drawImage(reef,0,0)
  for(let i=-2;i<15;i++){
   const x=i*108+20*sin(t*.36+i*4),w=15+65*(.5+.5*sin(i*31))
   const glow=grad(c,-20,560,'#bcffff40','#74fffe12','#85fff900')
   poly(c,glow,[x,-500],[x+w,-500],[x+w-80,660],[x-240,660])
  }
  for(let i=0;i<18;i++){
   const x=i*81-40,y=10+9*sin(i*1.74+t)
   poly(c,'#93fff74a',[x-88,-5],[x+72,-5],[x+12,y+11],[x-65,y])
  }
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
   const x=((t*(30+j*8)+j*490+i*45+260)%1680)-200
   const y=99+j*118+sin(i*9+j)*26+sin(t*1.7+i)*5
   c.save();c.translate(j===1?1280-x:x,y);c.scale(j===1?-1:1,1)
   const w=15+5*sin(i*2+j),tail=-w*(1.4+.21*sin(t*6+i))
   poly(c,'#073e65',[-w*.58,0],[tail,-w*.46],[tail,w*.46])
   poly(c,'#07446d',[-w,0],[0,-w*.5],[w,0],[0,w*.51])
   poly(c,'#197196',[-w,0],[0,-w*.5],[w,0])
   c.restore()
  }
  for(const s of [1,-1])for(let i=0;i<9;i++){
   const x=(s===1?0:1280)+s*(3+i*47),h=85+112*(.5+.5*cos(i*4+s))
   let prev=[x,731]
   for(let j=1;j<=7;j++){
    const a=j/7,p=[x+21*a*sin(t*1.4+i+a*4),731-h*a]
    poly(c,j%2?'#159987':'#127f7e',prev,[prev[0]+(8-j)*2,prev[1]],[p[0]+(7-j)*2,p[1]],p)
    prev=p
   }
  }
  c.restore()
  for(let i=0;i<50;i++){
   const y=750-((i*181+t*(18+i%5*7)+depth*433)%840),x=(i*337)%1280+11*sin(i+t)
   const r=2+(i%6)*1.1
   c.strokeStyle='#c8ffff65';c.lineWidth=1.3;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()
   ellipse(c,x-r*.32,y-r*.46,r*.24,r*.17,'#eaffffae')
  }
 }
 const layerWater=layer(1280,155)
 let orbit=false
 // Surface on the ocean side of the bucket and swing around its rim.
 function surface(p){
  // Ease velocity and acceleration to zero before revealing the live menu.
  const t=Math.min(1,Math.max(0,(.49-p)/.355))
  const u=t*t*t*(10+t*(6*t-15)),angle=PI*(1-u),swing=sin(angle)
  const x=640-170*swing,y=91+112*(1-u),scale=.63+.37*u
  shoreCamera(c,lastOcean,0,0,true)
  c.save()
  c.globalAlpha=1-smooth((u-.78)/.22)
  const water=layerWater.getContext('2d')
  water.drawImage(c.canvas,0,322,1280,155,0,0,1280,155)
  c.drawImage(layerWater,0,322,1280,398)
  const shore=Array.from({length:44},(_,i)=>{
   const t=i/43
   return [1280*t,334+146*u+sin(11*t+time)*6]
  })
  c.beginPath()
  for(const [X,Y] of shore)c.lineTo(X,Y)
  c.lineTo(1280,720);c.lineTo(0,720);c.closePath();c.clip()
  c.drawImage(plainShore,-160*swing,0,1440,810)
  c.restore()
  const surf=674-175*swing+442*smooth(u/.76)
  if(surf<735){
   const lip=Array.from({length:42},(_,i)=>[i*32,surf+i*32*swing*.58+8*sin(i*.76+time*3)])
   c.save();c.beginPath();for(const pt of lip)c.lineTo(...pt)
   c.lineTo(1320,720);c.lineTo(-10,720);c.closePath();c.clip()
   c.fillStyle='#eaffff';c.fillRect(0,0,1280,720)
   c.save();c.translate(0,surf+9);c.transform(1,swing*.58,0,1,0,0)
   c.drawImage(layerWater,0,0,1280,620);c.restore();c.restore()
  }
  c.save();c.translate(x,y);c.scale(scale,scale)
  const pitch=.065+.09*(1-u)
  const ring=(i,r,h)=>[r*cos(i*PI/16),h*cos(pitch)+r*sin(i*PI/16)*sin(pitch)]
  ellipse(c,28,561,324,48,'#9e591d66')
  // Match the shaded inside wall and rim of the Tidal Screen.
  for(let i=0;i<32;i++){
   const k=.76-.2*cos(i*PI/16-angle)
   const fill='rgb('+[85,113,146].map(n=>Math.round(n*k)).join(',')+')'
   poly(c,fill,ring(i,340,0),ring(i+1,340,0),ring(i+1,252,522),ring(i,252,522))
   c.strokeStyle=fill;c.lineWidth=1.1;c.stroke()
  }
  for(const [r,h,R,H,col] of [[342,13,252,555,[157,179,201]],[254,543,253,559,[85,112,141]],[253,543,256,549,[210,231,243]],[349,7,348,32,[75,97,125]],[353,0,352,23,[180,202,219]],[338,0,354,0,[224,246,255]]]){
   for(let i=0;i<(h?16:32);i++){
    const a=(i+.5)*PI/16,k=.93-.19*cos(a-angle)+.07*sin(a*2+angle*2-PI/16)
    const fill='rgb('+col.map(n=>Math.round(n*k)).join(',')+')'
    poly(c,fill,ring(i,r,h),ring(i+1,r,h),ring(i+1,R,H),ring(i,R,H))
    c.strokeStyle=fill;c.lineWidth=1.1;c.stroke()
   }
  }
  if(u>.72){
   c.globalAlpha=smooth((u-.72)/.27)
   c.drawImage($('walkers'),-640,-91,1280,720)
  }
  c.restore()
 }
 function draw(p){
  const depth=smooth((p-.39)/.48)
  if(orbit&&p<=.145){
   // Reveal the live beach once, then fade only its controls on the same clock.
   dialog.querySelector('.scene').hidden=true
   $('home').style.setProperty('--menuArrival',smooth(1-p/.145))
   return
  }
  else if(orbit&&p<.59)surface(p)
  else if(p<.59){
   const u=smooth((p-.05)/.59),z=1+5*u*u
   c.save()
   c.translate(640,360);c.scale(z,z)
   c.translate(-640+635*(1-1/z),-360-51*u)
   c.drawImage($('tideScene'),0,0)
   c.drawImage($('walkers'),0,0,1280,720)
   c.restore()
  }
  if(p>.36){
   const y=orbit?790-870*smooth((p-.36)/.23)**1.65:790-870*smooth((p-.36)/.23)
   const wave=Array.from({length:35},(_,i)=>[i*40-40,y+16*sin(i*.62+time*5)+7*cos(i*1.7+time*7)+(orbit?145*Math.exp(-(((i-17)/6)**2))*smooth((y+80)/90):0)])
   c.save()
   if(p<.59){
    poly(c,'#b7fffa',...wave,[1320,740],[-40,740])
    c.beginPath();for(const [x,h] of wave)c.lineTo(x,h+10+5*sin(x))
    c.lineTo(1320,740);c.lineTo(-40,740);c.clip()
   }
   underwater(time,depth,y)
   c.restore()
  }
  dialog.style.setProperty('--arrival',smooth((p-.79)/.21))
  dialog.classList.toggle('diving',p<1)
  dialog.classList.toggle('submerged',p===1)
  dialog.querySelector('.scene').style.opacity=orbit?1:smooth(p/.07)
 }
 function reefFrame(now){
  if(!dialog.open)return
  const delta=last==null?0:Math.max(0,Math.min(34,now-last));last=now
  time+=delta/1000
  const moving=leaving||progress<1
  progress=reduced.matches?(leaving?0:1):Math.max(0,Math.min(1,progress+delta*(leaving?(orbit?-1/3050:-1/1750):1/2050)))
  if(leaving&&!progress){
   $('home').style.removeProperty('--menuArrival')
   dialog.close()
   return
  }
  if(moving||now-painted>=50){draw(progress);painted=now}
  if(!reduced.matches)frame=requestAnimationFrame(reefFrame)
 }
 function leave(){
  if(leaving)return
  orbit=progress>=.59
  leaving=true;last=null;cancelAnimationFrame(frame);reefFrame(performance.now())
 }
 dialog.oncancel=e=>{e.preventDefault();leave()}
 back.onclick=leave
 dialog.addEventListener('close',()=>{cancelAnimationFrame(frame);$('home').style.removeProperty('--menuArrival')},{once:true})
 reefFrame(performance.now())
}
