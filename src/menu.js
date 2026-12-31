let parkedRun=null,guestCheckpoint=null,saveOwner=null
function selectCheckpoint(owner){
 loadEscapees(owner)
 saveOwner=owner
 parkedRun=owner?null:guestCheckpoint
 try{
  if(owner){
   const key=runKey+'-'+owner
   parkedRun=localStorage.getItem(key)
   const legacy=localStorage.getItem(runKey)
   if(!parkedRun&&legacy&&JSON.parse(legacy).profileOwner===owner){
    localStorage.setItem(key,legacy)
    parkedRun=legacy
    localStorage.removeItem(runKey)
   }
  }
 }catch{runSaved=false}
 $('continueRun').disabled=!parkedRun
}
function clearCheckpoint(){
 parkedRun=null
 if(!saveOwner){guestCheckpoint=null;return}
 try{localStorage.removeItem(runKey+'-'+saveOwner)}catch{runSaved=false}
}
function showHome(){
 document.title='CRAB BUCKET · TIDAL SCREEN'
 if(!$('home').showModal)return
 $('menuAudio').textContent=$('sound').textContent;hideQuick();$('tip').hidden=true
 $('continueRun').disabled=!parkedRun
 $('collectionInfo').textContent=Object.keys(catalog).filter(canTest).length+' items · '+allMutations().filter(m=>knownMutation(m.ID)).length+' mutations unlocked'+(parkedRun?' · New discoveries unlock when the run ends':'')+(progressSaved?'':' · Session only')
 $('home').showModal();openBeach()
}
$('home').addEventListener('close',()=>{document.title='CRAB BUCKET'})
$('home').oncancel=e=>e.preventDefault()
function savePrep(){
 if(!journey)return
 const {h,caffeine,barrier,timed}=pair[0]
 journey.hp=h;journey.preFight={caffeine,barrier,timed}
 checkpoint()
}
$('homeButton').onclick=()=>{
 if(journey)return openRunMenu()
 else restoreSpent()
 showHome()
}
$('newRun').onclick=()=>{
 const offline=playerProfile.unverified()
 if(!parkedRun&&!offline)return beginFreshRun()
 const prompt=document.createElement('dialog')
 prompt.id='replaceRun'
 prompt.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();(document.activeElement===cancel?start:cancel).focus()}e.stopPropagation()}
 prompt.setAttribute('aria-labelledby','replaceTitle')
 prompt.setAttribute('aria-describedby','replaceNote')
 prompt.innerHTML='<h2 id="replaceTitle">'+crabFont('New Run?')+'</h2><p id="replaceNote">Starting over ends your saved run. Your discoveries will unlock in Corallection.</p><div><button autofocus>Cancel</button><button>Start Over</button></div>'
 if(offline&&!parkedRun){
  prompt.querySelector('p').textContent='Could not check your account. Guest runs won’t save stats or crabs. Retry from Profile or play as a guest.'
  prompt.querySelector('button:last-child').textContent='Play as guest'
 }
 document.body.append(prompt)
 const [cancel,start]=prompt.querySelectorAll('button')
 cancel.onclick=()=>prompt.close()
 start.onclick=()=>{start.disabled=true;prompt.close();beginFreshRun()}
 prompt.onclose=()=>prompt.remove()
 prompt.showModal()
}
function beginFreshRun(){
 if(parkedRun)bankDiscoveries(JSON.parse(parkedRun))
 $('home').close()
 journey=null;spentBag.length=0
 $('s0').selectedIndex=0;$('s1').selectedIndex=1;reset();openPack();startJourney(true,rimSeed);dropIn()
}
$('continueRun').onclick=()=>{
 $('home').close();restoreSpent();resumeJourney()
 if(!journey){parkedRun=null;showHome();return}
 openPack();switchTab(false)
}
$('menuAudio').onclick=()=>{$('sound').click();$('menuAudio').textContent=$('sound').textContent}

$('backHome').onclick=()=>$('titlePanel').close()
$('home').onclick=e=>{
 const name=e.target.closest('button')?.dataset.panel
 if(!name)return
 if(name==='Achievements')return playerProfile.showAchievements()
 if(name==='Leaderboards')return playerProfile.showBoard()
 if(name==='Friends')return playerProfile.openFriends()
 if(name==='Corallection')return openCorallection()
 if(name==='The Beach')return showGraves(true)
 $('panelName').textContent=name.replace(/^The /,'')
 $('collectionInfo').hidden=name!=='Corallection'
 $('menuAudio').hidden=name!=='Settings'
 $('clearedCount').hidden=name!=='The Beach'
 $('panelContent').textContent=({
 'Settings':'Game audio',
 'Corallection':'Your discoveries'
 })[name]||'Coming soon'
 if(name==='The Graveyard')return showGraves()
 $('titlePanel').showModal()
}
function editName(){
 if(!journey||confirmingExit)return
 $('nameForm').hidden=false;$('renameCrab').hidden=true
 $('crabName').value=journey.crabName;$('crabName').select()
}
$('renameCrab').onclick=editName
$('cancelName').onclick=()=>runMenuView(false)
$('nameForm').onsubmit=e=>{
 e.preventDefault()
 const name=cleanName($('crabName').value)
 if(!journey||!name)return
 journey.crabName=name;checkpoint()
 if($('route').open)$('mapName').textContent=name+' ✎'
 pausedFrame=false;runMenuView(false);$('runMenu').close()
}
let confirmingExit=false
function runMenuView(confirming){
 confirmingExit=confirming
 $('renameArea').hidden=confirming||!journey?.speciesRun;$('nameForm').hidden=true;$('renameCrab').hidden=false
 $('renameCrab').textContent='RENAME · '+(journey?.crabName||'CRAB')
 $('runHeading').textContent=confirming?'FORFEIT RUN?':'RUN PAUSED'
 $('runWarning').textContent=confirming?'THIS ERASES YOUR RUN. YOUR DISCOVERIES WILL UNLOCK IN CORALLECTION.':'ARROWS MOVE · ENTER SELECTS · F FIGHT · S SACK · M MAP · 1–3 ITEMS · ESC RESUME'
 $('runResume').textContent=confirming?'KEEP PLAYING':'RESUME'
 $('sound').hidden=confirming;$('forfeit').hidden=!journey;
 $('runSave').textContent=journey?.profileOwner?'Save & Exit':'Pause & Exit · This tab only'
 $('runSave').hidden=!journey||confirming||['live','paused'].includes(state)
 $('forfeit').textContent=confirming?'YES, FORFEIT':'FORFEIT RUN'
}
function openRunMenu(){
 if((!journey&&bagOpen)||$('home').open||$('plunge').open||$('runMenu').open||state==='done'&&!journey?.offer&&!journey?.clam&&!journey?.chest)return
 hideQuick();$('tip').hidden=true;runMenuView(false);$('runMenu').showModal();$('runResume').focus()
}
window.addEventListener('click',e=>{if(e.target.closest('[data-run-menu]'))openRunMenu()})
window.addEventListener('keydown',e=>{
 if($('bountyPreview')?.open)return
 if(e.key!=='Escape'||(!journey&&bagOpen)||$('home').open||$('plunge').open||$('workshop').open)return
 e.stopImmediatePropagation();e.preventDefault()
 if(!$('runMenu').open&&$('loot').open&&$('shopSack')?.getAttribute('aria-expanded')==='true'){if(!e.repeat)$('shopSack').click();return}
 if($('runMenu').open&&!$('nameForm').hidden){runMenuView(false);return}
 if(!e.repeat)$('runMenu').open?$('runMenu').close():openRunMenu()
},true)
$('runResume').onclick=()=>$('runMenu').close()
function closeRunLayers(){
 for(const id of ['runMenu','route','loot'])if($(id).open)$(id).close()
 $('arenaMenu').hidden=true
}
$('forfeit').onclick=()=>{
 if(!confirmingExit){runMenuView(true);$('runResume').focus();return}
 closeRunLayers();replay=null;leaveJourney()
}
$('runSave').onclick=()=>{
 if(state==='ready'&&!$('loot').open&&!journey.offer&&!journey.clam&&!journey.chest)savePrep()
 else checkpoint()
 closeRunLayers();spentBag.length=0;journey=null;openPack();showHome()
}
