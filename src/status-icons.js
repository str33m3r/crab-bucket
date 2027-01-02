function effectArt(type,g){
 const ink='#06152c',gold='#ffcf23',white='#fffbd8'
 g.save();g.lineJoin=g.lineCap='round'
 function path(d,c,w=0){const p=new Path2D(d);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}}
 function shape(d,c){path(d,c);path(d,ink,4)}
 if(type==='High Tide'){
  shape('M-18 5L-17 -11L-10 -5L-3 -22L6 -12L9 -4L16 -13L19 4L13 15L0 21L-13 15Z','#ed223b')
  path('M-12 9L-5 1L0 -12L8 2L13 10L0 18Z','#ff9025')
  shape('M-13 0L-3 5L-5 10L-11 8Z',white)
  shape('M13 0L3 5L5 10L11 8Z',white)
 }else if(type==='Chill'){
  const dot=(x,y,r,color)=>ellipse(g,x,y,r,r,color)
  dot(-2,2,18.9,ink)
  dot(-2,2,15.3,'#7ee7ff')
  dot(-3.3,.4,13.2,'#f5ffff')
  g.translate(-2,0);g.scale(1.3,1.3)
  dot(-5,-2,2.3,ink);dot(5,-2,2.3,ink)
  const carrot='M-1 0L12 4L-2 6Z'
  path(carrot,'#ff8521');path(carrot,ink,1.7)
 }else{
  const silver=type==='Invulnerable'
  shape('M0 -22L7 -8L22 -6L11 5L14 20L0 13L-14 20L-11 5L-22 -6L-7 -8Z',silver?'#c0d6f5':gold)
 path('M0 -17V2L-17 -5L-6 -6Z',silver?'#ffffff':white)
 path('M0 2L17 -5L9 4L11 15L0 11Z',silver?'#6b89ad':'#ff9025');
 }
 g.restore()
}
function drawLivingFossil(g){
 const ink='#06152c',bone='#ffedc3'
 g.save();g.lineCap=g.lineJoin='round'
 function path(d,c,w=0){let p=new Path2D(d);if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}}
 function shape(d,c){path(d,c);path(d,ink,4)}
 const sand='#e0aa69',ridge='#aa6736',lit='#fffef4'

 shape('M-21 18L-15 5C-21 -10 -9 -22 4 -21C19 -20 25 -5 19 8Q12 22 -5 19Z',bone)
 path('M-18 16L-14 7Q-1 15 13 6L18 -3Q18 15 0 17Z',sand)
 path('M-15 5C-5 14 12 10 12 -2C12 -14 -6 -15 -7 -4C-8 4 3 6 3 -2',ink,4)
 path('M-10 -11Q-5 -17 3 -17',lit,3)
 path('M-10 11L-13 16M-3 12L-4 17M5 11L7 15M12 6L15 9M14 -2L18 -3M12 -8L16 -11M7 -13L9 -18M0 -13L-1 -19M-7 -10L-11 -14M-9 -4L-15 -5M-7 2L-13 5',ridge,2.35)
 path('M-2 5L-3 8M4 4L7 6M6 -2L10 -3M1 -5L0 -9',ridge,1.8)
 g.restore()
}
function statusArt(type,g=screenCanvas.getContext('2d')){
 if(type==='Living Fossil')return drawLivingFossil(g)
 g.save()
 const outline=4
 if(type==='High Tide'||type==='Chill'||type==='Invulnerable'||type==='Invincible'){
  effectArt(type,g)
 }else if(type==='Dodge'){
  const arrow=new Path2D('M-20 19Q-20 -12 2 -12V-21L22 -6L2 9V0Q-10 -1 -15 19Z')
  g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#06152c';g.fillStyle='#21e9be';g.fill(arrow);g.stroke(arrow)
  poly(g,'#aaffea',[4,-17],[17,-6],[4,-6])
  poly(g,'#0eb693',[4,-5],[17,-6],[4,5])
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
 function downArrow(){
  shape('#ff474c',[5,-7],[17,-7],[17,4],[23,4],[11,20],[-2,4],[5,4])
 }
 if(type==='Resolve'){
  shape('#45dfff',[-19,-15],[0,-21],[19,-15],[16,6],[0,21],[-16,6])
  poly(g,'#e5ffff',[-12,-10],[0,-14],[0,13],[-10,3])
 }else if(type==='Haste'){
  shape('#ffcf13',[0,-21],[15,-21],[3,-5],[13,-5],[-14,22],[-4,4],[-14,4])
  poly(g,'#fff495',[0,-19],[11,-19],[-3,-4],[-10,2])
  poly(g,'#ff9700',[-9,15],[2,-3],[9,-3])
 }else if(type==='Barrier'){
  shape('#c0d6f5',[0,-21],[18,-14],[15,5],[10,13],[0,21],[-10,13],[-15,5],[-18,-14])
  poly(g,'#6b89ad',[0,-17],[14,-12],[11,5],[0,16])
  poly(g,'#fff',[-14,-12],[0,-17],[0,-11],[-10,-7],[-10,3])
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
  g.save();g.translate(-5,-1);g.rotate(.65)
  shape('#b7cde2',[-5,7],[-5,-14],[0,-24],[5,-14],[5,7])
  poly(g,'#f6fcff',[-3,6],[-3,-14],[0,-20],[0,6])
  shape('#ffbf18',[-11,5],[11,5],[11,11],[4,11],[4,21],[-4,21],[-4,11],[-11,11])
  poly(g,'#fff18a',[-9,7],[8,7],[-9,9])
  g.restore()
  downArrow()
 }else if(type==='Armor Break'){
  shape('#c0d6f5',[-4,-20],[14,-14],[11,3],[-4,19],[-18,6],[-22,-13])
  poly(g,'#6b89ad',[-4,-15],[10,-11],[8,3],[-4,14])
  poly(g,'#fff',[-18,-11],[-7,-15],[-14,-7],[-14,2])
  downArrow()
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
function drawStatus(x,type,value,g=screenCanvas.getContext("2d"),percent=false){
 g.save();g.translate(x,252);statusArt(type,g);g.restore()
 if(type==='Living Fossil')return
 const text=value===Infinity?'∞':(type==='Bleed'?'X':'')+value+(type==='Chill'||percent?'%':'')
 g.save()
 g.translate(x+13,270)
 g.font='1000 21px "Arial Black",Impact,system-ui,sans-serif'
 g.textBaseline='alphabetic';g.textAlign='center'
 const metrics=g.measureText(text),height=metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent
 const factor=value===Infinity?Math.min(1.72,16/(height||10)):percent?Math.min(1,43/metrics.width):1
 g.scale(factor,factor)
 g.lineJoin='round';g.lineWidth=5/factor;g.strokeStyle='#030a19';g.fillStyle=cream
 const center=((metrics.actualBoundingBoxAscent||0)-(metrics.actualBoundingBoxDescent||0))/2
 g.strokeText(text,0,center);g.fillText(text,0,center);g.restore()
}
