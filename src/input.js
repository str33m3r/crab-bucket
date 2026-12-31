let dragging=null,scrollRaf=0,discardClick=false
const slotAt=(x,y)=>document.elementFromPoint(x,y)?.closest('[data-idx]')
// The browser must not start a native image drag inside the Sack.
$('cols').addEventListener('dragstart',e=>{if(e.target.closest('[data-idx]'))e.preventDefault()})
function lookAt(x,y){
 const svg=$('peek'),matrix=svg.getScreenCTM()
 if(!matrix)return
 let p=new DOMPoint(x,y).matrixTransform(matrix.inverse())
 ;[[120,16,-8],[204,21,11]].forEach(([a,b,angle],i)=>{
 let dx=p.x-a,dy=p.y-b,scale=5.5/max(40,Math.hypot(dx,dy)),r=angle*PI/180
 $('pupil'+i).setAttribute('transform','translate('+scale*(dx*cos(r)+dy*sin(r))+' '+scale*(dy*cos(r)-dx*sin(r))+')')
 })
}
function markDrop(d){
 let over=slotAt(d.x,d.y),b=currentBag(),j=over?Number(over.dataset.idx):-1
 if(d.over!==over)d.over?.classList.remove('over')
 d.over=over
 if(over&&j!==d.index&&swap(b.slice(),d.index,j))over.classList.add('over')
}
function scrollPack(){
 let d=dragging
 if(!d?.ghost)return
 let edge=Math.min(innerHeight*.14,90),step=d.y<edge?-12:d.y>innerHeight-edge?12:0
 if(step){window.scrollBy(0,step);markDrop(d)}
 scrollRaf=requestAnimationFrame(scrollPack)
}
function stopCarry(e,commit=false){
 let d=dragging
 if(!d||(e&&d.pointer!==e.pointerId))return
 dragging=null
 if(!commit||d.ghost)tappedSlot=null
 if(!d.ghost)return
 cancelAnimationFrame(scrollRaf)
 d.ghost.remove()
 let target=commit?slotAt(e.clientX,e.clientY):null,index=target?Number(target.dataset.idx):-1
 let ok=index>=0&&index!==d.index&&swap(currentBag(),d.index,index)
 choice=-1;repaint(ok?'Loadout updated':target&&index!==d.index?'That item does not fit there.':'Drag an item or tap to select.')
 discardClick=true;setTimeout(()=>discardClick=false,0)
}
window.addEventListener('pointerdown',e=>{
 if(!bagOpen||dragging||e.button!==0||!e.isPrimary)return
 let tile=e.target.closest('#cols [data-idx]')
 if(!tile||!currentBag()[tile.dataset.idx])return
 dragging={pointer:e.pointerId,index:Number(tile.dataset.idx),tile,x:e.clientX,y:e.clientY}
})
window.addEventListener('pointermove',e=>{
 if(!bagOpen||!e.isPrimary)return
 if(e.pointerType==='mouse')lookAt(e.clientX,e.clientY)
 let d=dragging
 if(!d||e.pointerId!==d.pointer)return
 if(!d.ghost){
 if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<(e.pointerType==='touch'?11:6))return
 let b=currentBag(),id=b[d.index],w=d.tile.getBoundingClientRect().width
 $('tip').hidden=true
 $('compare').hidden=true
 if(!d.tile.isConnected){stopCarry();return}
 if(!d.tile.hasPointerCapture(e.pointerId))d.tile.setPointerCapture(e.pointerId)
 d.ghost=document.createElement('div');d.ghost.id='carry';d.ghost.innerHTML=icon(id)
 d.ghost.style.width=max(48,min(116,w))+'px';d.ghost.style.height=max(44,min(94,w*.84))+'px'
 document.body.append(d.ghost)
 for(let el of $('cols').querySelectorAll('[data-idx]')){
 let j=Number(el.dataset.idx)
 el.classList.toggle('origin',j===d.index)
 el.classList.toggle('match',j!==d.index&&swap(b.slice(),d.index,j))
 }
 $('hint').textContent=catalog[id][0]+' · Drop on a highlighted slot'
 scrollRaf=requestAnimationFrame(scrollPack)
 }
 d.x=e.clientX;d.y=e.clientY
 d.ghost.style.left=d.x+'px';d.ghost.style.top=(d.y-(e.pointerType==='touch'?42:0))+'px'
 markDrop(d)
})
window.addEventListener('pointerup',e=>stopCarry(e,true))
window.addEventListener('pointercancel',e=>stopCarry(e))
window.addEventListener('blur',()=>stopCarry())
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCarry()})
window.addEventListener('click',e=>{if(discardClick){e.stopImmediatePropagation();e.preventDefault()}},true)

openPack()
if(document.documentElement?.hasAttribute?.('data-fresh')){
 resumeJourney()
 if(!journey)startJourney(true)
 else openPack()
}else showHome()

 document.documentElement?.classList?.add("ready")
