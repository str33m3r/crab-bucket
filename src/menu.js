let parkedRun=null
try{parkedRun=localStorage.getItem(runKey)}catch{}
function showHome(){
 if(!$('home').showModal)return
 $('menuAudio').textContent=$('sound').textContent;hideQuick();$('tip').hidden=true
 $('continueRun').disabled=!parkedRun
 $('collectionInfo').textContent=Object.keys(catalog).filter(canTest).length+' items · '+allMutations().filter(m=>knownMutation(m.ID)).length+' mutations unlocked'+(parkedRun?' · New discoveries unlock when the run ends':'')+(progressSaved?'':' · Session only')
 $('home').showModal();openBeach()
}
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
 if(parkedRun&&!confirm(('End the saved run and start over? Its discoveries will unlock in Battle Room.').toUpperCase()))return
 if(parkedRun)bankDiscoveries(JSON.parse(parkedRun))
 $('home').close()
 inRoom=false;journey=null;spentBag.length=0
 $('s0').selectedIndex=0;$('s1').selectedIndex=5;reset();openPack();startJourney(true,rimSeed);dropIn()
}
$('continueRun').onclick=()=>{
 $('home').close();restoreSpent();resumeJourney()
 if(!journey){parkedRun=null;showHome();return}
 openPack();switchTab(false)
}
$('battleRoom').onclick=()=>{
 $('titlePanel').close()
 beach(0);$('home').close();inRoom=true;journey=null
 $('s0').selectedIndex=0;$('s1').selectedIndex=5
 $('pickRival').innerHTML=$('s1').innerHTML
 reset();openPack();switchTab(false)
}
$('pickRival').onchange=()=>{
 $('s1').selectedIndex=$('pickRival').selectedIndex
 const player=pair[0]
 reset();pair[0]=player;repaint()
}
$('menuAudio').onclick=()=>{$('sound').click();$('menuAudio').textContent=$('sound').textContent}

$('backHome').onclick=()=>$('titlePanel').close()
$('home').onclick=e=>{
 const name=e.target.closest('button')?.dataset.panel
 if(!name)return
 $('panelName').textContent=name.replace(/^The /,'')
 $('battleRoom').hidden=$('collectionInfo').hidden=name!=='Crabinet'
 $('menuAudio').hidden=name!=='Settings'
 $('clearedCount').hidden=name!=='The Beach'
 $('panelContent').textContent=({
 'The Beach':escapees.length?'Your escaped crabs are walking on the beach.':'Clear the bucket to bring your first crab home.',
 'Settings':'Game audio',
 'Crabinet':'Try your discoveries in the Battle Room.'
 })[name]||'Coming soon'
 if(name==='The Graveyard')showGraves()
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
 $('runWarning').textContent=confirming?'THIS ERASES YOUR RUN. YOUR DISCOVERIES WILL UNLOCK IN BATTLE ROOM.':'ARROWS MOVE · ENTER SELECTS · F FIGHT · S SACK · M MAP · 1–3 ITEMS · ESC RESUME'
 $('runResume').textContent=confirming?'KEEP PLAYING':'RESUME'
 $('sound').hidden=confirming;$('forfeit').hidden=!journey;
 $('runSave').hidden=!journey||confirming||['live','paused'].includes(state)
 $('forfeit').textContent=confirming?'YES, FORFEIT':'FORFEIT RUN'
}
function openRunMenu(){
 if((!journey&&bagOpen)||$('home').open||$('plunge').open||$('runMenu').open||state==='done'&&!journey?.offer&&!journey?.clam&&!journey?.chest)return
 hideQuick();$('tip').hidden=true;runMenuView(false);$('runMenu').showModal();$('runResume').focus()
}
window.addEventListener('click',e=>{if(e.target.closest('[data-run-menu]'))openRunMenu()})
window.addEventListener('keydown',e=>{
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
