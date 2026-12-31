for(let i of [0,1]){$('s'+i).innerHTML=names.map(n=>'<option>'+n+'</option>').join('');$('s'+i).selectedIndex=i}
let clock=0,endAge=0,shake=0,cam=1
let pair,t,state,rng,rate=1,fx,used,ctx,muted=false,elapsed=0
function startAudio(){
 if(muted||!window.AudioContext)return
 ctx??=new AudioContext()
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
 if(ctx.state==='running')for(const event of audioEvents)window.removeEventListener(event,startAudio,true)
}
const audioEvents=['pointerdown','pointerup','keydown','click']
for(const event of audioEvents)window.addEventListener(event,startAudio,true)
function makeActor(k,b,st,look){const d=st.d;return {k,timed:{},h:st.maxHP,barrier:0,stun:0,silence:0,quiet:0,silentTime:0,resolve:0,immune:0,bleed:0,burn:[],...st,gear:wornItems(b),look,model:build(k,b,null,look),corpse:deadModel(k,look),soul:spirit(k,look),flinch:-20,evade:-20,period:d.slice(),next:attackStarts(d,st.shared),hit:d.map(()=>-20),cold:0,caffeine:0,poison:[]}}
function releaseRider(){
 const node={...journey.path.at(-1),snail:9,k:0}
 const st=foeStats(0,journey.floor,node)
 const rider=makeActor(0,enemyBag(0,node),st,{...pair[1].look,snail:9})
 rider.next=rider.d.map(period=>t+period)
 pair[1]=rider
 historyFrames.length=0
 recovery=null
 elapsed=0
 finishTick()
 captureFight()
 $('notice').textContent='SEA URCHIN'
}
var recovery=null;
function reset(){recovery=null;
 stopCall();replay=null;historyFrames.length=0
 restoreSpent()
 cam=1;clock=endAge=shake=t=elapsed=0;state='ready';rng=seed;fx=[];used=[]
 pair=[0,1].map(i=>{let s=$('s'+i);s.disabled=false;let k=s.selectedIndex,b=i?enemyBag(k):bagFor(k),st=i&&journey?foeStats(k,journey.floor):stats(k,b,!i),d=st.d,look=runLook(journey,!!i);return makeActor(k,b,st,look)})
 if(journey){
  pair[0].h=Math.min(pair[0].maxHP,journey.hp)
  rng=(journey.seed+journey.floor*31337)>>>0
 }
 $('go').textContent='Fight';$('notice').textContent='Ready';ui()
}
function roll(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296}
