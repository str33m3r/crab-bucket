function draw(){
 const start=performance.now()
 g.drawImage(bg,0,0);g.save()
 g.translate(720,411);g.translate(-720,-411)
 pair.forEach(fighter);impact();g.restore();hud()
 tuneBattle(performance.now()-start)
}
// Keep the current dialog and run intact while a handheld device is upright.
let pausedFrame=false,last=0,rotationBlocked=false
if(matchMedia('(pointer: coarse)').matches||navigator.userAgentData?.mobile||(navigator.maxTouchPoints>0&&/Android|iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent))){
 const portrait=matchMedia('(orientation: portrait)')
 let gate
 function updateOrientation(){
  rotationBlocked=portrait.matches
  last=performance.now()
  if(!rotationBlocked){gate?.close();return}
  if(!gate){
   gate=document.createElement('dialog')
   gate.id='rotateDevice'
   gate.setAttribute('aria-labelledby','rotateHeading')
   gate.setAttribute('aria-describedby','rotateHelp')
   gate.innerHTML='<div class="rotateLogo">'+crabFont('Crab Bucket')+'</div><div class="rotatePhone">'+miniature(null,build(0,[],null,{index:0,key:27,stage:1}),true)+'</div><h2 id="rotateHeading">ROTATE YOUR DEVICE</h2><p id="rotateHelp">PLAY IN LANDSCAPE MODE</p>'
   gate.oncancel=e=>e.preventDefault()
   document.body.append(gate)
   // A delayed reward or account dialog may open during rotation.
   new MutationObserver(changes=>{
    if(rotationBlocked&&changes.some(({target})=>target!==gate&&target.matches('dialog[open]'))){
     gate.close();gate.showModal()
    }
   }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']})
  }
  stopCarry()
  if(!gate.open)gate.showModal()
 }
 window.addEventListener('keydown',e=>{
  if(rotationBlocked){e.stopImmediatePropagation();if(!e.metaKey&&!e.ctrlKey)e.preventDefault()}
 },true)
 window.addEventListener('DOMContentLoaded',()=>{
  portrait.addEventListener('change',updateOrientation)
  updateOrientation()
 },{once:true})
}
function frame(ms){
 requestAnimationFrame(frame)
 if(rotationBlocked){last=ms;return}
 if($('home').open){walkBeach(ms);last=ms;return}
 if($('plunge').open){last=ms;return}
 if($('runMenu').open){last=ms;return}
 const hideMenu=bagOpen||state==='done'
 if($('arenaMenu').hidden!==hideMenu)$('arenaMenu').hidden=hideMenu
 if(bagOpen){if(!$('route').open&&!$('loot').open&&!$('gearPane').hidden)previewFrame(ms);last=ms;return}if(ms-last<8)return
 let dt=min(120,ms-last);last=ms
 if(state==='paused'){if(!pausedFrame){draw();pausedFrame=true}return}pausedFrame=false
 if(replay){playReplay(dt);return}
 if(recovery){
  recovery.age+=dt/1000
  if(recovery.rider){
   pair[1].drop=min(1,recovery.age/1.12)
   if(pair[1].drop>=1)releaseRider()
   draw();return
  }
  if(!recovery.chimed&&recovery.age>=.87&&pair.some(a=>a.rise!=null)){recovery.chimed=true;cue('Revive')}
  for(const a of pair)if(a.rise!=null)a.rise=recovery.age
  if(recovery.age<2.14){draw();return}
  pair.forEach(restoreFossil);recovery=null;finishTick();if(!recovery)captureFight()
  if(state==='done')startReplay()
  draw();return
 }
 clock+=dt/1000
 let wasDone=state==='done'
 if(state==='live'){
 // Keep the entrance independent of fight speed and out of the replay buffer.
 if(pair[1].entrance){
  pair[1].entrance=max(0,pair[1].entrance-dt/1050)
  draw();return
 }
 elapsed+=dt*rate
 while(elapsed>=100&&state==='live'&&!recovery){elapsed-=100;tick();if(recovery){draw();return}captureFight();fx=fx.filter(f=>t-f.start<12)}
 }
 if(!wasDone&&state==='done'){startReplay();if(replay){playReplay(0);return}}
 if(wasDone){
 let before=endAge;endAge+=dt/1000
 if(before<2.05&&endAge>=2.05)awardHeart()
 if(before<1.35&&endAge>=1.35&&!pair.every(a=>a.h<=0))announce(pair[0].h>0?'Victory':'Defeat')
 if(before<.86&&endAge>=.86&&pair.some(a=>a.h<=0&&!a.floating)){shake=7;chime(152,.21,true)}
 pair.forEach((a,i)=>{if(a.release&&before<soulTime(i)+.84&&endAge>=soulTime(i)+.84){shake=3;chime(119,.16,true)}if(a.h<=0&&before<soulTime(i)&&endAge>=soulTime(i))chime(554,1.34)})
 }
 sim=state==='ready'?0:t-1+(state==='done'?endAge*9:elapsed/100)
 shake*=Math.exp(-dt/82)
 draw()
 if(journey&&state==="done"&&!replay&&endAge>3.75&&!$("loot").open)finishFloor()
}
requestAnimationFrame(frame)
