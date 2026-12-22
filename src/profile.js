// Public playtests and offline downloads are guest-only until hosted with the account Worker.
const playerProfile=(()=>{
 const hosted=location.protocol==='https:'&&document.documentElement.hasAttribute('data-accounts')
 const key='crab-bucket-personal-v1',button=$('profileOpen'),modal=$('playerProfile')
 let account=null,setup=null,status='',memory={},volatile=false,loading=false
 const empty=()=>({runs:0,escapes:0,best:0,wins:0,barons:0})
 const read=()=>{try{return volatile?memory:JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{return memory}}
 const write=v=>{memory=v;try{localStorage.setItem(key,JSON.stringify(v))}catch{volatile=true}}
 const api=async(path,body)=>{
  const r=await fetch('/api/'+path,{method:body?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(9500)})
  if(!r.ok){const err=(await r.json().catch(()=>null))?.error;throw Object.assign(Error(),{reason:r.status+(/^[a-z]{1,20}$/.test(err)?' '+err:'')})}
  return r.json()
 }
 function record(run,escaped){
  if(!run.speciesRun||!run.escapeId)return
  const state=read(),id=String(run.escapeId)
  const cleared=escaped?run.path:run.path.slice(0,-1)
  const row={id,escaped,floor:Math.min(50,run.floor),wins:cleared.filter(n=>!n.room).length,barons:cleared.filter(n=>n.baron||n.floor%10===0).length}
  if(run.profileOwner){
   const jobs=state.jobs??=[]
   if(!jobs.some(j=>j.row.id===id))jobs.push({owner:run.profileOwner,row})
  }else{
   const stats=state.guest??=empty()
   if(stats.last===id)return
   stats.last=id;stats.runs++;stats.escapes+=Number(escaped);stats.best=Math.max(stats.best,row.floor)
   stats.wins+=row.wins;stats.barons+=row.barons
  }
  write(state)
  if(hosted&&run.profileOwner)refresh()
 }
 function draw(){
  const s=read(),numbers=account?.stats||s.guest||empty()
  const pending=(s.jobs||[]).filter(j=>j.owner===account?.id).length
  button.textContent=account?(account.username?'MY STATS':'SET NAME'):'PROFILE'
  $('profileUsernameForm').hidden=!account
  $('playerName').readOnly=loading
  updateSave()
  $('profileTitle').textContent=account?'MY STATS':'GUEST STATS'
  $('profileScope').textContent=account?'GOOGLE ACCOUNT · PERSONAL RECORD':'ON THIS DEVICE'
  $('profileNumbers').innerHTML=[['RUNS',numbers.runs],['ESCAPES',numbers.escapes],['BEST FLOOR',numbers.best],['FIGHTS WON',numbers.wins],['BARONS BEATEN',numbers.barons],['ESCAPE RATE',(numbers.runs?Math.round(numbers.escapes*100/numbers.runs):0)+'%']].map(([label,value])=>'<div><strong>'+Number.parseInt(value||0,10)+(label==='ESCAPE RATE'?'%':'')+'</strong>'+label+'</div>').join('')
  $('profileNote').textContent=volatile?'Storage unavailable. Results last for this session only.':loading?'Checking account…':status||(pending?'Results waiting to sync.':account?'Completed runs sync here. Continue stays on this device.':'Only completed runs count. Abandoned runs are excluded.')
  $('logoutPlayer').hidden=!account||loading
  $('profileRetry').hidden=!hosted||loading||!(pending||status&&status!=='Username saved.'&&status!=='Username taken. Try another.')
  $('googleSlot').hidden=!!account||loading||!setup?.clientId
 }
 async function refresh(){
  if(!hosted||loading)return
  loading=true;status='';draw()
  try{
   setup=await api('profile')
   if(account?.id!==setup.player?.id||$('playerName').value===(account?.username||''))$('playerName').value=setup.player?.username||''
   account=setup.player
   if(account){
    for(const job of (read().jobs||[]).filter(j=>j.owner===account.id)){
     const result=await api('runs',{owner:job.owner,...job.row})
     account.stats=result.stats
     const state=read();state.jobs=(state.jobs||[]).filter(j=>j.owner!==job.owner||j.row.id!==job.row.id);write(state)
    }
   }else if(read().jobs?.length)status='Sign in to the original account to sync pending runs.'
  }catch{status='Cloud unavailable. Check your connection and retry.'}
  finally{loading=false;draw();if(modal.open)offerLogin()}
 }
 let initialized
 async function offerLogin(){
  if(!setup?.clientId||account||loading||!modal.open)return
  const slot=$('googleSlot');slot.replaceChildren()
  if(!window.google?.accounts?.id){
   if($('googleSdk'))return
   const js=document.createElement('script');js.id='googleSdk';js.src='https://accounts.google.com/gsi/client'
   js.onload=offerLogin;js.onerror=()=>{js.remove();status='Google sign-in unavailable. You can still play as a guest.';draw()}
   document.head.appendChild(js);return
  }
  if(initialized!==setup.nonce){initialized=setup.nonce;google.accounts.id.initialize({client_id:setup.clientId,nonce:setup.nonce,auto_select:false,callback:async({credential})=>{
   try{await api('login',{credential});await refresh()}catch(e){status='Sign-in failed ('+(e.reason||'connection')+'). Please retry.';draw()}
  }})}
  google.accounts.id.renderButton(slot,{type:'standard',theme:'outline',size:'medium',shape:'pill'})
 }
 function updateSave(){
  const value=$('playerName').value
  $('saveName').disabled=loading||!account||!value||value===account.username
 }
 $('playerName').oninput=updateSave
 $('profileUsernameForm').onsubmit=async e=>{
  e.preventDefault()
  if(!account||loading)return
  const username=$('playerName').value
  loading=true;draw()
  try{
   const saved=await api('username',{owner:account.id,username})
   account.username=saved.username
   $('playerName').value=saved.username
   status='Username saved.'
  }catch(err){
   status=err.reason==='409 taken'?'Username taken. Try another.':'Could not save. Check your connection and sign-in.'
  }finally{loading=false;draw()}
 }
 button.onclick=()=>{$('playerName').value=account?.username||'';draw();modal.showModal();if(hosted)refresh()}
 $('profileClose').onclick=()=>modal.close()
 $('profileRetry').onclick=refresh
 $('logoutPlayer').onclick=async()=>{
  try{await api('logout',{});account=null;setup=null;window.google?.accounts?.id?.disableAutoSelect();await refresh()}
  catch{status='Could not sign out. Please retry.';draw()}
 }
 if(hosted)refresh()
 return {record,owner:()=>account?.id||null}
})()