const navy='#06163b',cream='#fff7e2',gold='#ffdf14'
function layer(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function poly(c,color,...pts){c.fillStyle=color;c.beginPath();for(let p of pts)c.lineTo(...p);c.closePath();c.fill()}
function ellipse(c,x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
function grad(c,y,h,...colors){let d=c.createLinearGradient(0,y,0,y+h);colors.forEach((s,i)=>d.addColorStop(i/(colors.length-1),s));return d}
function box(x,y,w,h,r,col,stroke='',line=4){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=col;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=line;g.stroke()}}
function label(txt,x,y,size,color=cream,outline=navy,width=6){
 txt=String(txt).toUpperCase()
 g.textBaseline='middle';g.textAlign='center';g.lineJoin='round';g.font='1000 '+size+'px "Arial Black",Impact,system-ui,sans-serif'
 if(outline){g.lineWidth=width;g.strokeStyle=outline;g.strokeText(txt,x,y)}
 g.fillStyle=color;g.fillText(txt,x,y)
}
const bg=layer(1440,810),plainShore=layer(1440,810)
let sandKey='',sandURI=''
function beach(zone=0,style=1){
 const key=zone+'-'+style
 if(key===sandKey)return
 sandKey=key
 const c=bg.getContext('2d')
 let seed=3821+zone*81+style*119
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const base=[[255,189,81],[255,215,141],[227,139,75]][style]
 const tint=(rgb,k)=>'rgb('+rgb.map(v=>Math.round(v*k)).join(',')+')'
 const ridge=(x,y)=>sin(x*.009+sin(y*.022)*1.1+zone)*sin(y*.019+style)
 const vertex=(i,j)=>{
  const x=(i+rnd()*.72)*85,y=(j+rnd()*.69)*51
  return [x,y,(ridge(x,y)*24+18*rnd())*(.39+abs(x-720)/660)]
 }
 function face(a,b,d,rgb,relief){
  const n=unit(cross(sub(b,a),sub(d,a)))
  const k=(.86+.17*a[1]/810+.055*style)*(1+relief*(n[0]*.26+n[1]*.33))
  const col=tint(rgb,k)
  poly(c,col,...[a,b,d].map(([x,y,z])=>[x,y-z*.37]))
  c.strokeStyle=col;c.lineWidth=1.4;c.stroke()
 }
 c.fillStyle=tint(base,1);c.fillRect(0,0,1440,810)
 let prev
 for(let j=-2;j<20;j++){
  const row=Array.from({length:22},(_,i)=>vertex(i-2,j))
  if(prev)for(let i=1;i<row.length;i++){
   face(prev[i-1],prev[i],row[i],base,.64)
   face(prev[i-1],row[i],row[i-1],base,.64)
  }
  prev=row
 }
 if(zone===0&&style===1)plainShore.getContext("2d").drawImage(bg,0,0)
 for(let i=0;i<1450;i++){
  const x=rnd()*1440,y=rnd()*810,r=1+3*rnd()
  poly(c,i%3?'#90471719':'#fffad844',[x,y],[x+r,y-1.6],[x+2*r,y+.4])
 }
 function rock(x,y,r,col){
  ellipse(c,x+r*.26,y,r*1.14,r*.36,'#69300942')
  const row=(k,h)=>Array.from({length:7},(_,j)=>[x+r*k*cos(j*.898),y+r*.44*k*sin(j*.898),h*r])
  const a=row(1,0),b=row(.63,1.18)
  for(let j=0;j<7;j++){
   const k=(j+1)%7
   face(b[j],b[k],[x-r*.12,y,1.41*r],col,.8)
   if(j<4){face(a[j],a[k],b[j],col,1);face(a[k],b[k],b[j],col,1)}
  }
 }
 function star(x,y,r){
  ellipse(c,x+6,y+5,r*.77,r*.47,'#8d441744')
  const p=i=>[x+r*cos(i*PI/5)*(i%2?.42:1),y+r*.71*sin(i*PI/5)*(i%2?.42:1),0]
  for(let i=0;i<10;i++)face(p(i),p(i+1),[x,y,r*.97],i%2?[252,104,41]:[255,148,61],.55)
 }
 for(let i=0;i<38;i++){
  const x=i%2?20+rnd()*218:1140+rnd()*186,y=155+rnd()*640
  rock(x,y,6+rnd()*15,style===1?[111,179,158]:[202,146,108])
 }
 for(const [x,y,r] of [[18,405,86],[102,418,39],[1328,247,73],[1267,270,23],[1191,729,46],[1240,734,26],[64,775,36]]){
  rock(x,y,r,[[193,121,71],[79,151,155],[154,71,52]][style])
 }
 star(172,612,style===1?78:54);star(1196,493,43)
 if(style===1){
  for(const [x,y,r] of [[91,334,74],[1246,656,83],[1143,247,47],[234,747,45]]){
   ellipse(c,x+9,y,r*.8,r*.24,'#92551f57')
   const ridge=j=>[x+r*sin(j*.216),y-r*.66*cos(j*.216),r*(j%2?.43:.57)*cos(j*.216)]
   for(let j=-5;j<5;j++)face([x,y,0],ridge(j),ridge(j+1),j%2?[247,146,163]:[255,199,191],.38)
  }
 }
 if(style===2){
  for(const [x,y,r] of [[50,342,170],[1390,594,195],[29,758,158],[1190,112,94]]){
   for(let j=0;j<4;j++)rock(x-6*j,y-j*r*.32,r*(1-j*.145),[[149,69,52],[206,97,53],[221,129,74],[245,169,96]][j])
  }
 }
 sandURI=bg.toDataURL?.()||''
 if(sandURI)$('pack').style.background='center / cover url('+sandURI+')'
}
beach()


// A single slanted, extruded lettering treatment for results and hits.
// Polygon outlines on an 8 by 12 grid. Inner paths cut counters out of the face.
const arcadeGlyphs={
 ' ':'',B:'0060828465868a6c0c 33535535 37575939',G:'20808333393959574744848c2c0a02',H:'003035555050808c5c58383c0c',K:'003035508047658c5c383c0c',L:'003039898c0c',M:'00204460808c5c5648363c0c',P:'0060828668383c0c 33535535',S:'208083333585878a6c0c095957270502',W:'003036485650808c6c483c0c',
 0:'2060828a6c2c0a02 33535939',1:'0320606c2c2506',2:'206082856739898c0c0726545333340402',3:'0060828465868a6c0c0959572724555303',4:'0030355550808c5c5808',5:'008083333565878a6c0c0959570700',6:'20608083333565868a6c2c0a02 37575939',7:'0080844c1c5303',8:'2060828465868a6c2c0a06250402 32525434 37575a3a',9:'2060828a6c0c095957270602 33535535',
 V:'00304750806c2c',I:'0070735359797c0c09292303',C:'2080833339898c2c0a02',T:'008083535c2c2303',O:'2060828a6c2c0a02 33535939',R:'00608285678c5c373c0c 33535535',Y:'003044508085575c2c2705',
 D:'0060828a6c0c 33535939',E:'008083333575773739898c0c',F:'00808333357577373c0c',A:'2060828c5c58383c0c02 33535535',
 '!':'1070682800 29696c2c','-':'04747707','+':'2050548487575a2a27070424'
}
function cutLettering(str,size){
 if(typeof Path2D==='undefined')return
 const path=new Path2D(),u=size*.019
 const letters=[...str].map(k=>{
  let d=k===' '?'M0 0Z':crabLetters[k]
  if(!d&&arcadeGlyphs[k])d=arcadeGlyphs[k].split(' ').map(piece=>{
   let v=''
   for(let j=0;j<piece.length;j+=2)v+=(j?'L':'M')+parseInt(piece[j],16)*3.75+' '+parseInt(piece[j+1],16)*3.33
   return v+'Z'
  }).join('')
  return {d,width:k==='C'?53:k==='!'?17:k===' '?20:35}
 })
 if(letters.some(l=>!l.d))return
 const w=(letters.reduce((n,v)=>n+v.width,0)-4)*u
 let x=-w/2
 letters.forEach(({d,width},i)=>{
  const m=new DOMMatrix().translate(x+width*u/2,0).rotate((i%2?1:-1)*3).scale(u).translate(-width/2,-20)
  path.addPath(new Path2D(d),m);x+=width*u
 })
 return {path,w}
}
const outcomeTiles=new Map()
function healingPalette(){return ['#fffdda','#baff54','#55ed6b','#12c294','#065558']}
// Cache the replay title using the arena SVG's glyph coordinates and paint layers.
let camTitle
function drawCamTitle(){
 if(!camTitle){
  camTitle=layer(800,180)
  const pen=camTitle.getContext('2d')
  pen.translate(400,90);pen.scale(2.36,2.36);pen.translate(-123,-20)
  pen.lineJoin='round';pen.lineWidth=5
  const letters=[...'CRABCAM'].map((ch,i)=>({
   path:new Path2D(crabLetters[ch]),x:[0,42.77,71.89,102.83,142,184.77,215.71][i],claw:ch==='C'
  }))
  const stops=['#ff8c28','#ff581e','#ff7231','#ffac60','#ffda94','#fff1c2']
  for(const [dy,color] of [[7,'#080913'],[3,'#080913'],[0,'#080913'],[7,'#82132a'],[5,'#ad1920'],[3,'#cb311b'],[1,'#ea481b'],[0,null]]){
   for(const {path,x,claw} of letters){
    pen.save();pen.translate(x,dy);pen.scale(claw ? .81 : .9,.91)
    if(color){
     pen.fillStyle=pen.strokeStyle=color
     if(color==='#080913')pen.stroke(path)
     pen.fill(path,'evenodd')
    }else{
     const w=claw?51:33,grad=pen.createLinearGradient(.36*w,claw?-8:0,.45*w,41)
     stops.forEach((c,i)=>grad.addColorStop([0,.27,.43,.62,.82,1][i],c))
     pen.fillStyle=grad;pen.fill(path,'evenodd');pen.clip(path,'evenodd')
     const facet=(c,d)=>{pen.fillStyle=c;pen.fill(new Path2D(d))}
     if(claw){
      facet('#ffed9682','M0 21L10 1L30 -8V1L17 7L11 21Z')
      facet('#ffd65780','M30 -8L51 0L47 5L30 1Z')
      facet('#c32a1257','M0 21H11L14 36L7 41Z M29 41L39 25L46 34Z')
      facet('#ffffff38','M11 21L22 20L29 41L14 36Z')
     }else{
      facet('#ffed9675','M-1 0H35L28 6L10 4L0 10Z')
      facet('#ffffff30','M0 0L6 6L3 36L0 41Z M2 24L30 15L15 24Z')
      facet('#b3200930','M33 0L25 9L29 24L18 42H34Z M0 40L12 33L27 40Z')
     }
    }
    pen.restore()
   }
  }
 }
 g.drawImage(camTitle,480,0,480,108)
}
function punchText(text,size,tone){
 if(size!==174&&size!==85)return paintLettering(g,text,size,tone)
 const key=text+'-'+tone
 if(!outcomeTiles.has(key)){
  const tile=layer(1400,320),pen=tile.getContext('2d')
  pen.translate(700,160);paintLettering(pen,text,size,tone);outcomeTiles.set(key,tile)
 }
 g.drawImage(outcomeTiles.get(key),-700,-160)
}
function paintLettering(g,text,size,tone){
 text=String(text).toUpperCase()
 const palette=Array.isArray(tone)?tone:{crab:['#ff912f','#ff5920','#ff8849','#fff0b9','#97202b'],resolve:['#c1f8ff','#64e4ff','#64e4ff','#64e4ff','#247ca9'],miss:['#fff','#e2e8f0','#c4cfdd','#98a6bc','#344367'],white:['#ffffff','#ffffff','#f1f7ff','#c2d2e4','#344367'],yellow:['#fffedd','#fffa56','#ffe114','#f6b500','#905105'],orange:['#fff0a4','#ffac27','#ff7410','#f04606','#842016'],purple:['#feeaff','#da99ff','#b760ff','#8728e5','#46146f'],gold:['#fffcd1','#ffe348','#ff9d09','#ff5505','#912009'],red:['#fff4bb','#ff9c66','#ff412d','#e51447','#700d33'],green:healingPalette()}[tone]
 g.save()
 g.transform(1,0,-.025,1,0,0)
 g.font='1000 '+size+'px Impact, "Arial Black", system-ui'
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='bevel'
 g.letterSpacing=size*.074+'px'
 const cut=cutLettering(String(text),size),w=cut?.w||g.measureText(text).width
 g.scale(min(1,1080/w),1)
 const ink=(y,width,col)=>{
  g.save();g.translate(0,y*size);g.lineWidth=width*size;g.strokeStyle=col
  if(cut)g.stroke(cut.path);else g.strokeText(text,0,0)
  g.restore()
 }
 const paint=()=>cut?g.fill(cut.path,'evenodd'):g.fillText(text,0,0)
 ink(.129,.18,'#000000');ink(0,.18,'#000000')
 for(let i=10;i>0;i--)ink(.012*i,.094,i>4?palette[4]:palette[3])
 ink(0,.065,'#080913')
 const facet=(col,...v)=>{
  g.save();g.beginPath();for(const [x,y] of v)g.lineTo(x*w,y*size)
  g.closePath();g.clip();g.fillStyle=col;paint();g.restore()
 }
 if(tone==='crab'){
  // Match the six stops of the arena title, with the cream edge at the bottom.
  const grad=g.createLinearGradient(-.045*size,-.5*size,.045*size,.5*size)
  ;['#ff8c28','#ff581e','#ff7231','#ffac60','#ffda94','#fff1c2'].forEach((c,i)=>grad.addColorStop([0,.27,.43,.62,.82,1][i],c))
  g.fillStyle=grad;paint()
 }else{
 g.fillStyle=palette[1];paint()
 facet(palette[2],[-.6,-.08],[.6,.03],[.6,.55],[-.6,.55])
 facet(palette[0],[-.6,-.6],[.6,-.6],[.6,-.3],[-.6,-.21])
 facet(palette[3],[-.6,.31],[.6,.12],[.6,.55],[-.6,.55])
 }
 for(let i=0;i<text.length;i++){
  const x=i/text.length-.5,d=1/text.length
  facet('#ffffff47',[x,-.42],[x+d*.66,-.42],[x+d*.3,.08])
  facet('#60142e28',[x+d*.84,-.3],[x+d,.38],[x+d*.39,.38])
 }
 g.restore()
}
