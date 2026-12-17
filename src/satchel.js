// Bevelled rings in model space, rasterized once, behind the interactive inventory.
let satchelReady=false
function paintSatchel(){
 const canvas=$('satchel')
 if(satchelReady||!canvas.width)return
 const c=canvas.getContext('2d'),w=1500,h=930,s=w/8.65,faces=[]
 function point(x,y,z){return [(x-w/2)/s,1.98+(h*.51-y)/s,z/s]}
 function tri(a,b,c,color){faces.push([a,c,b,color])}
 // Fluted mouth, cinched neck and bulging canvas sides.
 let prev
 for(const [y,r,d,fold] of [[6,530,60,32],[58,455,62,19],[103,372,65,18],[147,558,104,24],[207,637,137,21],[330,685,166,16],[535,722,190,27],[730,747,185,16],[842,730,156,21],[902,660,92,11],[924,560,36,0]]){
  const row=[]
  for(let j=0;j<=24;j++){
   const a=(j-12)*Math.PI/24
   const pleat=(j%2?1:-.58)*fold
   row.push(point(750+(r+pleat*.38)*Math.sin(a),y+(y<10?13:4)*Math.cos(j*2.46),d*Math.cos(a)+pleat))
   if(prev&&j){
    const tint=['096b70','0f8785','23a8a2','107979','50beb0'][j%5]
    tri(prev[j-1],prev[j],row[j-1],tint)
    tri(prev[j],row[j],row[j-1],tint)
   }
  }
  prev=row
 }
 // Intertwined strands and dangling ends.
 function cord(x,y,u,v,r,z){
  const n=Math.ceil(Math.hypot(u-x,v-y)/14),a=Math.atan2(v-y,u-x)
  let last
  for(let j=0;j<=n;j++){
   const t=j/n,b=[]
   for(let k=0;k<=4;k++){
    const p=Math.PI*k/4,off=-r*Math.cos(p)
    b.push(point(x+(u-x)*t-Math.sin(a)*off,y+(v-y)*t+Math.cos(a)*off,z+r*Math.sin(p)+(j%2?3:0)))
    if(last&&k){
     tri(last[k-1],b[k-1],last[k],'ffde89')
     tri(b[k-1],b[k],last[k],j%2?'e9ac51':'ffedac')
    }
   }
   last=b
  }
 }
 for(let j=0;j<2;j++)cord(317,79+j*26,1183,88+j*26,15,184)
 for(let side of [-1,1]){
  const x=i=>750+side*i
  cord(x(409),90,x(562),147,14,209)
  cord(x(562),147,x(641),253,14,208)
  cord(x(641),253,x(669),390,14,209)
  cord(x(668),378,x(678),410,22,213)
  cord(x(387),62,x(427),121,24,237)
 }
 const frame=c.createImageData(w,h)
 render([{name:'Pack',parent:-1,p:[0,0,0],faces}],w,h,frame.data,new Float32Array(w*h),0,0,1,0,3)
 c.putImageData(frame,0,0);satchelReady=true
}
