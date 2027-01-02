// Six faces per reel. The machine and its three joints share the same
// normalization as the other models in Corallection.
function casinoDrum(index,center,scale){
 const {node,strip}=shopMesh()
 node.parent=0
 node.p=mul(sub([index*.48-.1,.07,.64],center),scale)
 for(let k=0;k<6;k++){
  const turn=rotation([k*PI/3,0,0])
  const point=(x,y,z)=>turn(mul([x,y,z],scale))
  const panel=(x,y,w,h,z,color,slant=0)=>strip(
   point(x-w-slant,y-h,z),point(x+w-slant,y-h,z),
   point(x+w+slant,y+h,z),point(x-w+slant,y+h,z),color)
  panel(0,0,.213,.21,.364,'fff4d9')
  if(k%3===0){
   panel(0,.106,.134,.038,.369,'ed2442')
   panel(.017,-.032,.046,.11,.37,'ed2442',.073)
  }else if(k%3===1){
   strip(point(-.14,0,.37),point(0,.16,.37),point(.14,0,.37),point(0,-.16,.37),'009eae')
  }else{
   for(const y of [-.066,.066])panel(0,y,.142,.042,.37,'7735bc')
  }
 }
 return node
}
function animateDeal(c,spin){
 const panel=$('loot').querySelector('.mysteryDeal'),canvas=panel.querySelector('canvas')
 const model=build(0,[],mysteryModels[c.kind]),draw=shopCanvas(canvas)
 const casino=c.kind==='casino',still=shoeMotion?.matches
 const start=performance.now()
 let last=-100,rolling=spin&&!still
 function spinning(on){
  panel.classList.toggle('rolling',on)
  panel.querySelector('.dealActions').inert=on
 }
 if(rolling)spinning(true)
 function frame(now){
  if(!canvas.isConnected||!$('loot').open)return
  if(!still)requestAnimationFrame(frame)
  if(now-last<(rolling?30:65))return
  last=now
  const ms=now-start,t=still?0:ms/1000
  if(casino){
   for(let i=0;i<3;i++){
    const stop=c.round&&!c.pot?(i-1)*PI/3:0
    const u=rolling?Math.min(1,ms/(650+175*i)):1
    model[i+1].pitch=(stop+PI*2*(3+i))*(1-(1-u)**2)
   }
   if(rolling&&ms>=1000){rolling=false;spinning(false)}
  }
  draw(model,c.kind==='pearl'?1.02:.94,-.21+.105*sin(t*1.55),c.kind==='pearl'?.34:casino?.1:.16,1.98+.12*sin(t*2))
 }
 frame(start)
}
