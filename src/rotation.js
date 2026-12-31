// All drag previews return to their own starting pose along the shortest arc.
function previewReturn(surface,read,write,home=()=>0){
 let frame=0,timer=0
 const pointers=new Set()
 function cancel(){
  cancelAnimationFrame(frame)
  clearTimeout(timer)
 }
 function settle(){
  cancel()
  if(pointers.size)return
  const target=home(),delta=read()-target
  const from=Math.atan2(Math.sin(delta),Math.cos(delta))
  if(!delta)return
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){write(target);return}
  const start=performance.now()
  function tick(now){
   if(!surface.isConnected)return
   const t=Math.max(0,Math.min(1,(now-start)/300))
   write(target+from*(1-t)**3)
   if(t<1)frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
 surface.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  cancel();pointers.add(e.pointerId)
 },true)
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
  surface.addEventListener(type,e=>{if(pointers.delete(e.pointerId))settle()})
 }
 const arrow=e=>['ArrowLeft','ArrowRight'].includes(e.key)
 surface.addEventListener('keydown',e=>{if(arrow(e))cancel()},true)
 surface.addEventListener('keyup',e=>{if(arrow(e))settle()})
 surface.addEventListener('blur',settle)
 return {cancel,settle,delay(){cancel();timer=setTimeout(settle,350)}}
}
