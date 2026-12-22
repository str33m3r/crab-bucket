let fossilArt
function statusArt(type,g=screenCanvas.getContext('2d')){
 if(type==='Living Fossil'){
  if(!fossilArt){
   const data=miniature('starter_living_fossil').split('href="')[1]?.split('"')[0]
   if(!data||typeof Image==='undefined')return
   fossilArt=new Image();fossilArt.src=data
  }
  if(fossilArt.naturalWidth)g.drawImage(fossilArt,-27,-27,54,54)
  return
 }
 g.save()
 const outline=4
 if(type==='Moonwalk'){
  g.beginPath();g.arc(0,0,20,-1.35,1.18,true);g.bezierCurveTo(-8,14,-12,-10,4,-20)
  g.closePath();g.fillStyle='#ffe66a';g.strokeStyle='#102044';g.lineWidth=4;g.fill();g.stroke()
  g.fillStyle='#a0ffff';g.fillRect(9,-8,6,15);g.fillRect(5,-4,14,6)
 }else if(type==='Freeze'){
 g.lineCap='round'
 for(let width of [4+outline*2,4]){
 g.lineWidth=width;g.strokeStyle=width>4?'#06152c':'#9ff5ff'
 for(let j=0;j<6;j++){
 g.beginPath();g.moveTo(0,0);g.lineTo(0,-18);g.moveTo(-6,-14);g.lineTo(0,-9);g.lineTo(6,-14);g.stroke();g.rotate(PI/3)}
 }
 }else if(type==='Poison'){
 const dark='#06152c',lime='#b760ff'
 g.translate(-2,-3);g.lineCap='round';g.lineJoin='round'
 for(let [width,col] of [[3.8+2*outline,dark],[3.8,lime]]){
 g.strokeStyle=col;g.lineWidth=width
 for(let s of [-1,1]){
 g.beginPath();g.moveTo(-13,15+s*5);g.lineTo(13,15-s*5);g.stroke()
 for(let x of [-1,1])for(let y of [-1,1])ellipse(g,x*13,15-s*x*5+y*1.6,width*.56,width*.56,col)
 }}
 g.beginPath();g.moveTo(-8,5);g.lineTo(-8,1);g.bezierCurveTo(-22,-3,-19,-22,0,-22);g.bezierCurveTo(19,-22,22,-3,8,1);g.lineTo(8,6);g.lineTo(-8,6);g.closePath()
 g.fillStyle=grad(g,-22,28,'#edc1ff','#b760ff','#812ed5');g.fill();g.strokeStyle=dark;g.lineWidth=outline;g.stroke()
 for(let s of [-1,1]){ellipse(g,7*s,-8,4.5,5,dark);g.fillStyle=dark;g.fillRect(3*s-1,2,2,5)}
 poly(g,dark,[0,-6],[-2.5,-1],[2.5,-1])
 }else{
 const dark='#06152c'
 g.lineJoin='round';g.lineWidth=outline;g.strokeStyle=dark
 function shape(color,...points){poly(g,color,...points);g.stroke()}
 if(type==='Resolve'){
  shape('#45dfff',[-19,-15],[0,-21],[19,-15],[16,6],[0,21],[-16,6])
  poly(g,'#e5ffff',[-12,-10],[0,-14],[0,13],[-10,3])
 }else if(type==='Haste'){
  shape('#ffcf13',[0,-21],[15,-21],[3,-5],[13,-5],[-14,22],[-4,4],[-14,4])
  poly(g,'#fff495',[0,-19],[11,-19],[-3,-4],[-10,2])
  poly(g,'#ff9700',[-9,15],[2,-3],[9,-3])
 }else if(type==='Barrier'){
  shape('#30caff',[0,-21],[18,-14],[15,5],[10,13],[0,21],[-10,13],[-15,5],[-18,-14])
  poly(g,'#217ae0',[0,-17],[14,-12],[11,5],[0,16])
  poly(g,'#afffff',[-14,-12],[0,-17],[0,-11],[-10,-7],[-10,3])
 }else if(type==='Burn'){
  shape('#ff6120',[-18,5],[-12,-11],[-8,-3],[1,-23],[10,-7],[14,-12],[18,5],[11,16],[0,20],[-12,16])
  poly(g,'#ffe344',[-9,9],[1,-8],[10,9],[4,16],[-4,16])
 }else if(type==='Bleed'){
  shape('#ef2046',[0,-22],[13,-2],[16,7],[11,16],[0,20],[-11,16],[-16,7],[-13,-2])
  ellipse(g,-7,5,3,5,'#ffc6c8')
 }else if(type==='Stun'){
  g.lineCap='round'
  for(const [width,color] of [[6+2*outline,dark],[6,'#ffdc16']]){
   g.lineWidth=width;g.strokeStyle=color;g.beginPath()
   for(let i=0;i<=96;i++){const angle=i*.115+0.5,r=1.8+i*.17;g.lineTo(r*Math.cos(angle),r*.9*Math.sin(angle))}
   g.stroke()
  }
 }else if(type==='Silence'){
  shape('#f4faff',[-20,-8],[-11,-8],[2,-19],[2,19],[-11,8],[-20,8])
  poly(g,'#83a5bc',[-10,6],[0,14],[0,-11])
  for(const w of [4.6+2*outline,4.6]){
   g.strokeStyle=w>4.6?dark:'#ff3434';g.lineWidth=w;g.lineCap='round'
   g.beginPath();g.moveTo(9,-6);g.lineTo(20,6);g.moveTo(20,-6);g.lineTo(9,6);g.stroke()
  }
 }else if(type==='Slow'){
  g.lineCap='round'
  for(let s of [-1,1]){
   const x=14+s*6,y=s===1?-15:-18
   g.beginPath();g.moveTo(14+s*3,0);g.lineTo(x,y);g.stroke()
   ellipse(g,x,y,5,5,dark);ellipse(g,x,y,3.2,3.2,'#fffce1');ellipse(g,x+1,y,1.8,2.2,dark)
  }
  shape('#a2e84b',[-23,15],[-11,7],[6,6],[8,-5],[18,-6],[22,-2],[21,5],[16,8],[13,16],[-9,18])
  poly(g,'#46b957',[-17,14],[8,12],[15,8],[11,14],[-9,16])
  ellipse(g,-7,-2,16,16,dark);ellipse(g,-7,-2,12,12,'#ffaa33')
  g.strokeStyle='#913f21';g.lineWidth=3;g.beginPath()
  for(let j=0;j<=65;j++){let a=j*.134,r=1+j*.134;g.lineTo(-7+r*Math.cos(a),-2+r*Math.sin(a))}g.stroke()
  ellipse(g,-13,-9,2.8,1.7,'#fff9ac')
 }else if(type==='Weakness'){
  shape('#ffb37b',[-21,9],[-15,-9],[-10,-16],[-1,-16],[2,-9],[-4,-5],[-7,-8],[-10,1],[-4,-1],[5,2],[9,11],[-3,16],[-15,14])
  poly(g,'#dc6653',[-16,7],[-3,11],[6,6],[6,10],[-3,14])
  shape('#ff4147',[9,-18],[19,-18],[19,-6],[24,-6],[14,6],[4,-6],[9,-6])
 }else if(type==='Armor Break'){
  shape('#c0d6f5',[-4,-20],[14,-14],[11,3],[-4,19],[-18,6],[-22,-13])
  poly(g,'#6b89ad',[-4,-15],[10,-11],[8,3],[-4,14])
  poly(g,'#fff',[-18,-11],[-7,-15],[-14,-7],[-14,2])
  shape('#ff474c',[5,-7],[17,-7],[17,4],[23,4],[11,20],[-2,4],[5,4])
 }else if(type==='Blind'){
  shape('#fff9ee',[-22,0],[-12,-11],[0,-14],[12,-11],[22,0],[12,11],[0,14],[-12,11])
  ellipse(g,0,0,10,11,'#78b1ef');ellipse(g,0,0,6,7,dark)
  shape('#ff535b',[-21,14],[15,-21],[21,-15],[-15,21])
 }else if(type==='Regen'){
  shape(healingPalette()[2],[-7,-19],[7,-19],[7,-7],[19,-7],[19,7],[7,7],[7,19],[-7,19],[-7,7],[-19,7],[-19,-7],[-7,-7])
  poly(g,healingPalette()[1],[-5,-17],[5,-17],[5,-12],[-1,-12],[-1,-1],[-17,-1],[-17,-5],[-5,-5])
  poly(g,healingPalette()[3],[5,17],[-5,17],[-5,12],[1,12],[1,1],[17,1],[17,5],[5,5])
 }else if(type==='Thorns'){
  shape('#69d046',[-20,18],[-15,5],[-21,-7],[-9,-4],[-2,-12],[15,-19],[4,-5],[1,2],[15,1],[7,12],[-3,11],[-12,21])
  poly(g,'#c2fa52',[-15,14],[-4,-8],[8,-14],[-6,8])
  shape('#e25aff',[-17,6],[-22,-10],[-8,-3])
  shape('#dd52ff',[-2,4],[20,-4],[8,12])
  poly(g,'#ffc5ff',[2,5],[15,0],[7,6])
 }
 }
 g.restore()
}
function drawStatus(x,type,value,g=screenCanvas.getContext("2d")){
 g.save();g.translate(x,252);statusArt(type==='Chill'?'Slow':type,g);g.restore()
 if(type==='Living Fossil')return
 const text=value===Infinity?'∞':(type==='Bleed'?'x':'')+value+(type==='Chill'?'%':'')
 g.save()
 g.translate(x+13,270)
 g.font='1000 21px "Arial Black",Impact,system-ui,sans-serif'
 g.textBaseline='alphabetic';g.textAlign='center'
 const metrics=g.measureText(text),height=metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent
 const factor=value===Infinity?Math.min(1.72,16/(height||10)):1
 g.scale(factor,factor)
 g.lineJoin='round';g.lineWidth=5/factor;g.strokeStyle='#030a19';g.fillStyle=cream
 const center=((metrics.actualBoundingBoxAscent||0)-(metrics.actualBoundingBoxDescent||0))/2
 g.strokeText(text,0,center);g.fillText(text,0,center);g.restore()
}



