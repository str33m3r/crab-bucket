// Public playtests and offline downloads are guest-only until hosted with the account Worker.
const playerProfile=(()=>{
 const hosted=location.protocol==='https:'&&document.documentElement.hasAttribute('data-accounts')
 const key='crab-bucket-personal-v1',button=$('profileOpen'),modal=$('playerProfile')
 let account=null,setup=null,status='',memory={},volatile=false,loading=false
 const empty=()=>({runs:0,escapes:0,best:0,wins:0,miniBarons:0,barons:0})
 const read=()=>{try{return volatile?memory:JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{return memory}}
 const write=v=>{memory=v;try{localStorage.setItem(key,JSON.stringify(v))}catch{volatile=true}}
 const api=async(path,body)=>{
  const r=await fetch('/api/'+path,{method:body?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(9500)})
  if(!r.ok){const err=(await r.json().catch(()=>null))?.error;throw Object.assign(Error(),{reason:r.status+(/^[a-z]{1,20}$/.test(err)?' '+err:'')})}
  return r.json()
 }
 function reportBounty(run,won,claimed=false){
  const node=run?.path.at(-1),ticket=node?.guest?.ticket
  if(!run?.profileOwner||!node?.playerCrab||!ticket||node.floor!==run.floor)return
  const state=read(),jobs=state.jobs??=[],id='hunt:'+ticket+(claimed?':item':'')
  if(jobs.some(j=>j.owner===run.profileOwner&&j.row.id===id))return
  jobs.push({owner:run.profileOwner,bounty:true,row:{id,ticket,won,claimed}})
  write(state)
  if(hosted){
   if(loading)syncAgain=true
   else refresh()
  }
 }
 function record(run,escaped,crab){
  if(!run.profileOwner||!run.speciesRun||!run.escapeId)return
  const state=read(),id=String(run.escapeId)
  const cleared=escaped?run.path:run.path.slice(0,-1)
  const row={id,escaped,floor:Math.min(50,run.floor),wins:cleared.filter(n=>!n.room).length,barons:cleared.filter(n=>n.baron||n.floor%10===0).length}
  if(crab)row.crab={...crab,statBonuses:{...run.stats},sandDollars:run.cash??0,wins:row.wins,miniBarons:cleared.filter(n=>n.elite&&!n.baron&&!n.room&&n.floor%10!==0).length,barons:row.barons}
  const jobs=state.jobs??=[]
  if(!jobs.some(j=>j.owner===run.profileOwner&&j.row.id===id))jobs.push({owner:run.profileOwner,row})
  write(state)
  if(hosted){
   if(loading)syncAgain=true
   else refresh()
  }
 }
 let syncAgain=false,disposeCard,cardKey,signingOut=false,loginRequested=false
 function draw(){
  if(!modal.open)return
  const state=read(),pending=state.jobs?.some(j=>j.owner===account?.id)
  const note=$('profileNote')
  note.textContent=status||(volatile?'Storage unavailable. Results last for this session only.':pending?'Results waiting to sync.':loading&&!setup?'Checking account…':'')
  $('logoutPlayer').hidden=!account
  $('logoutPlayer').disabled=loading||signingOut
  $('profileRetry').hidden=!hosted||loading||signingOut||!(pending||status)
  if(account)loginRequested=false
  $('googleSlot').hidden=!loginRequested||!setup?.clientId||loading||signingOut
  $('loginPlayer').hidden=!!account||!$('googleSlot').hidden
  $('loginPlayer').disabled=loading||signingOut
  const next=JSON.stringify([account?.id,account?.username,account?.stats])
  if(next!==cardKey){
   disposeCard?.()
   cardKey=next
   renderCard()
  }
 }
 async function refresh(){
  if(!hosted||loading)return
  loading=true;status='';draw()
  try{
   setup=await api('profile')
   account=setup.player
   if(!journey&&saveOwner!==(account?.id||null))selectCheckpoint(account?.id||null)
   if(account){
    for(const job of (read().jobs||[]).filter(j=>j.owner===account.id)){
     try{
      const result=await api(job.bounty?'bounty-result':'runs',{owner:job.owner,...job.row})
     if(job.row.crab&&!result.archived){status='Crab waiting to sync.';continue}
      account.stats=result.stats
      const state=read();state.jobs=(state.jobs||[]).filter(j=>j.owner!==job.owner||j.row.id!==job.row.id);write(state)
     }catch(err){
      if(job.bounty&&err.reason?.startsWith('409')){
       const state=read();state.jobs=state.jobs.filter(j=>j.owner!==job.owner||j.row.id!==job.row.id);write(state);continue
      }
      status='Results waiting to sync.';if(!err.reason?.startsWith('400'))break}
    }
   }else if(read().jobs?.length)status='Sign in to the original account to sync pending runs.'
  }catch{status='Cloud unavailable. Check your connection and retry.'}
  finally{
   loading=false;draw();if(modal.open)offerLogin()
   if(syncAgain){syncAgain=false;refresh()}
  }
 }
 let initialized
 async function offerLogin(){
  if(!loginRequested||!setup?.clientId||account||loading||!modal.open)return
  const slot=$('googleSlot')
  if(!window.google?.accounts?.id){
   if($('googleSdk'))return
   const js=document.createElement('script');js.id='googleSdk';js.src='https://accounts.google.com/gsi/client'
   js.onload=offerLogin;js.onerror=()=>{js.remove();status='Google sign-in unavailable. You can still play as a guest.';draw()}
   document.head.appendChild(js);return
  }
  if(initialized===setup.nonce&&slot.childElementCount)return
  slot.replaceChildren()
  if(initialized!==setup.nonce){initialized=setup.nonce;google.accounts.id.initialize({client_id:setup.clientId,nonce:setup.nonce,auto_select:false,callback:async({credential})=>{
   try{await api('login',{credential});await refresh()}catch(e){status='Sign-in failed ('+(e.reason||'connection')+'). Please retry.';draw()}
  }})}
  // Google swaps a temporary button for an iframe. Wait for that swap before revealing it.
  slot.dataset.pending=''
  const nonce=setup.nonce,deadline=performance.now()+2500
  function reveal(){
   if(initialized!==nonce)return
   const frame=slot.querySelector('iframe')?.getBoundingClientRect()
   const box=slot.getBoundingClientRect()
   const centered=frame?.width&&Math.abs(frame.top+frame.height/2-box.top-box.height/2)<1
   // Keep Google's fallback usable if the frame never loads.
   if(centered||performance.now()>=deadline)delete slot.dataset.pending
   else requestAnimationFrame(reveal)
  }
  requestAnimationFrame(reveal)
  google.accounts.id.renderButton(slot,{type:'standard',theme:'outline',size:'medium',shape:'pill',width:slot.clientWidth})
 }
 button.onclick=()=>{
  loginRequested=false
  modal.showModal()
  draw()
  if(hosted)refresh()
 }
 modal.onkeydown=e=>e.stopPropagation()
 modal.onclose=()=>{
  disposeCard?.();disposeCard=null;cardKey=null
  $('cardHost').replaceChildren()
  modal.classList.remove('editing')
 }
 $('profileRetry').onclick=refresh
 $('loginPlayer').onclick=()=>{
  if(!hosted){status='Log in at crabbucket.gg to sync your runs.';draw();return}
  loginRequested=true
  if(!setup?.clientId)return refresh()
  draw();offerLogin()
 }
 $('logoutPlayer').onclick=async()=>{
  if(loading||signingOut)return
  signingOut=true;draw()
  try{await api('logout',{});account=null;setup=null;selectCheckpoint(null);signingOut=false;window.google?.accounts?.id?.disableAutoSelect?.();await refresh()}
  catch{signingOut=false;status='Could not log out. Please retry.';draw()}
 }
 function renderCard(){
  const owner=account?.id,displayName=account?(account.username||'Choose name'):'Guest'
  const current=account?.card||{}
  const numbers=account?.stats||empty()
  const badges=[]
  if(owner)badges.push('<span>'+badge(crabArt(0))+'Founding Crab</span>')
  if(numbers.escapes)badges.push('<span>'+icon('star_pearl')+'First Escape</span>')
  if(numbers.barons>=25)badges.push('<span>'+badge(crabArt(4))+'Baron Slayer</span>')
  async function persist(card,name){
   if(!owner)return
   if(account?.id!==owner)throw Error('Account changed')
   if(name!==account.username){
    const result=await api('username',{owner,username:name})
    account.username=result.username
   }
   await api('card',{owner,card})
   account.card=card
  }
  showCard()
  function showCard(){
   const host=document.createElement('div')
   const dialog=modal
   $('cardHost').replaceChildren(host)
   modal.classList.remove('editing')
   host.style='display:grid;place-items:center'
   const root=host.attachShadow({mode:'open'})
   root.innerHTML=`<style>
   *{box-sizing:border-box}article{text-transform:uppercase;width:730px;background:#fff1c7;border:5px solid #08173a;box-shadow:0 0 0 4px ivory,0 10px 0 4px #071636;border-radius:28px;overflow:hidden;color:#08173a;font:900 16px system-ui;text-align:left}
   header,footer,section,aside{display:flex;align-items:center;justify-content:space-between}header{background:#091b44;padding:5px 20px;color:#ffdc32;letter-spacing:2px}header svg{height:61px}button{border:3px solid #091b44;background:#ffdf22;border-radius:14px;font:1000 15px system-ui;padding:7px 12px;color:#091b44;cursor:pointer;box-shadow:0 3px #091b44}header button{border-color:white;border-radius:50%;width:38px;height:38px;padding:0;font-size:22px}section{padding:20px;gap:22px}figure{margin:0;border-radius:20px;overflow:hidden;background:linear-gradient(#52cffa,#bdfaff 51%,#24caca 51%,#21b9cf 64%,#ffe598 64%,#f9c676);border:4px solid;position:relative;width:254px;height:244px;text-align:center}canvas{width:100%;display:block;position:relative}figure:before{content:'';position:absolute;width:65%;height:20px;background:#a7763d70;border-radius:100%;top:148px;left:17%}figure button{margin:0 3px}
   main{flex:1}strong{text-transform:none;font-size:33px;font-weight:1000}aside{margin-bottom:16px}aside button{background:white;font-size:13px}summary{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}div{grid-column:span 2;background:#10254f;border-radius:13px;color:white;text-align:center;padding:10px 0;font-size:12px}div:nth-child(n+4){grid-column:span 3}b{display:block;color:#ffdf25;font-size:26px}footer{margin:0 20px;padding:14px 0;border-top:3px dashed #d3b575;font-size:14px}span{display:flex;align-items:center;gap:7px}span svg{width:49px;height:49px;background:#ffdb50;border:3px solid #12234a;border-radius:50%;padding:3px}small{letter-spacing:2px;color:#80521d}
   header svg{max-width:470px}header{height:89px;padding:10px 18px}header nav{display:flex;align-items:center;gap:16px}header nav .editCard{width:auto;border:none;font-size:13px;border-radius:12px;padding:0 12px;height:32px}
   figure{background:#071738}figure:before{display:none}canvas:active{cursor:grabbing}canvas:focus-visible{outline:2px solid gold;outline-offset:-5px}canvas{touch-action:none;cursor:grab;user-select:none;height:193px;object-fit:contain}figure button{font-size:13px;padding:6px 17px}
   aside{letter-spacing:2px;font-size:15px}aside button{font-size:12px}
   article.winter{background:linear-gradient(125deg,#fff,#dcf4ff);border-color:#073939;box-shadow:0 0 0 4px #ffecb1,0 10px 0 4px #083d34}
   .winter header{background:repeating-linear-gradient(120deg,#ae1635 0 18px,#be203c 18px 36px);position:relative;border-bottom:4px solid #ffcf60}
   .winter header:after{content:'';position:absolute;bottom:-17px;left:0;width:100%;height:21px;background:radial-gradient(circle at 16px 8px,#fff7a8 2px,#ffb719 3px 5px,#673218 5px 6px,transparent 7px),radial-gradient(circle at 48px 8px,#ffada0 2px,#ed2743 3px 5px,#673218 5px 6px,transparent 7px),radial-gradient(ellipse at 16px 1px,#128265 0 55%,#07553f 56% 69%,transparent 70%);background-size:64px 21px,64px 21px,32px 16px;background-repeat:repeat-x}
   .winter section{padding-top:26px}.winter div{background:#084e45}.winter footer{border-color:#64a596}.winter small{color:#ae1635}.winter span svg{background:#fff5cd;border-color:#ad1834}
   figure.beach{background:linear-gradient(#52cffa,#bdfaff 51%,#24caca 51%,#21b9cf 64%,#ffe598 64%,#f9c676)}
   figure.frost{background:radial-gradient(circle at 15px 13px,white 1.5px,transparent 2px) 0 0/45px 52px,radial-gradient(circle at 9px 33px,#fff 1px,transparent 2px) 0 0/32px 44px,linear-gradient(#153873,#55bacf 62%,#ecffff 63%)}
   menu{margin:0 20px 14px;padding:12px 0 0;border-top:2px dashed #b6a77a}label{display:inline-block;width:33%;font-size:12px;padding:5px}select{display:block;width:100%;font:700 14px system-ui;border:2px solid #091b44;border-radius:8px;padding:6px;margin-top:4px}p{font-size:12px;text-transform:none;margin:5px}
   #profileClose{display:grid;place-items:center;width:42px;height:42px;background:#102c50;border:3px solid #ffda23;color:white;border-radius:9px;box-shadow:none}#profileClose svg{width:55%;height:55%}#profileClose:hover{background:#205180;border-color:white}
   article{height:460px;position:relative}header{border-bottom:4px solid transparent}section,.winter section{height:282px;padding:19px 20px}figure{flex:none;display:grid;place-items:center}canvas{height:auto;width:100%}summary{grid-template-columns:repeat(3,1fr)}summary div:nth-child(n){grid-column:span 1;font-size:11px;padding:16px 0}aside{margin-bottom:14px}
   header nav .editCard{display:grid;place-items:center;height:42px;width:auto;border-radius:9px;padding:0 17px;font-size:19px;box-shadow:none}output{display:flex;align-items:center}
   menu{margin:0;padding:0;width:100%;text-align:left;border:none}menu label{display:inline-block;width:50%;padding:3px 5px;font-size:11px}select,input{margin-top:2px;font:700 14px system-ui;padding:5px 7px;height:32px;border:2px solid #091b44;background:white;color:#091b44;border-radius:8px;width:100%;display:block;text-transform:none}
   menu[hidden],article.editing summary,article.editing aside,article.editing footer{display:none}article.editing main{display:flex;align-items:center;height:244px}
   address{position:absolute;bottom:0;left:20px;right:20px;height:79px;border-top:3px dashed #d3b575;display:flex;align-items:center;justify-content:flex-end;gap:12px;font-style:normal}address button{box-shadow:none}address button:first-child{background:white}
   menu select{appearance:none;padding-right:30px;background:white url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M2 2l4 4 4-4' fill='none' stroke='%23091744' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") no-repeat right 10px center / 12px 8px}menu>label{padding:2px 5px;line-height:13px}menu select,menu input{height:29px;padding-top:3px;padding-bottom:3px}menu>label:last-of-type{position:absolute;bottom:15px;left:20px;width:254px;z-index:1;padding:0}address{font-style:normal}
   aside{gap:8px}aside button{flex:1;box-shadow:none;border-radius:10px}aside button[aria-pressed=true]{background:#ffdf22}
   </style><article><header><output>${crabFont(displayName)}</output><nav><button class="editCard" title="Edit Crab Card" aria-label="Edit Crab Card">EDIT</button><button id="profileClose" aria-label="Close profile"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4L16 16M16 4L4 16" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg></button></nav></header>
   <section><figure><canvas tabindex="0" aria-label="Rotate crab by dragging or using left and right arrows" title="Drag to rotate" width="400" height="305"></canvas></figure><main><aside>PLAYTEST STATS</aside>
   <summary>${['RUNS','ESCAPES','ESCAPE RATE','FIGHTS WON','MINI-BARONS','BARONS'].map((v,i)=>'<div><b>'+[numbers.runs,numbers.escapes,(numbers.runs?Math.round(numbers.escapes*100/numbers.runs):0)+'%',numbers.wins,numbers.miniBarons??0,numbers.barons][i]+'</b>'+v+'</div>').join('')}</summary></main></section>
   <footer><small>BADGES</small>${badges.join('')||'<span>Sign in to earn Founding Crab</span>'}</footer></article>`
   const c=root.querySelector('canvas'),pen=c.getContext('2d'),buttons=root.querySelectorAll('button')
   const article=root.querySelector('article'),menu=document.createElement('menu')
   if(!owner){
    buttons[0].remove()
    root.querySelector('aside').textContent='Guest play'
    const summary=root.querySelector('summary')
    summary.style='display:block;font-size:18px;line-height:1.4;text-transform:none'
    summary.textContent='Log in before starting a run to save your stats, equipment and crabs.'
   }
   if(owner){
    const bar=root.querySelector('aside'),summary=root.querySelector('summary'),normal=summary.innerHTML
    bar.innerHTML='<button aria-pressed="true">RUN STATS</button><button aria-pressed="false">BOUNTIES</button>'
    const wins=numbers.bountyWins??0,deaths=numbers.bountyDeaths??0,count=wins+deaths
    const cells=[['HUNTS',count],['BOUNTIES WON',wins],['WIN RATE',count?Math.round(100*wins/count)+'%':'—'],['DEATHS',deaths],['ITEMS CLAIMED',numbers.bountyItems??0],['FALLEN CRAB WINS',numbers.fallenWins??0]]
    for(const [i,b] of [...bar.children].entries())b.onclick=()=>{
     for(const t of bar.children)t.setAttribute('aria-pressed',String(t===b))
     summary.innerHTML=i?cells.map(([label,value])=>'<div><b>'+value+'</b>'+label+'</div>').join(''):normal
    }
   }
   root.querySelector("main").append(menu);menu.hidden=true
   const slots=['Head','Shell','Legs','Claw','Claw','Accessory','Accessory']
   const options=slots.map(slot=>[null,...Object.keys(definitions).filter(id=>definitions[id].Slot===slot&&definitions[id].Grip!=='Colossal')])
   const choices=[bodies.map(x=>x[0]),...options,['Navy','Shoreline','Snowfall']]
   const vals=[current.species||0,...options.map((list,i)=>Math.max(0,list.indexOf(current.gear?.[i]))),current.bg||0]
   menu.innerHTML=choices.map((list,i)=>'<label>'+['Species','Head','Shell','Legs','Left claw','Right claw','Accessory 1','Accessory 2','Background'][i]+'<select>'+list.map((id,j)=>'<option '+(i>0&&i<8&&id&&!canTest(id)&&!current.gear?.includes(id)?'disabled':'')+'>'+ (id===null?'None':definitions[id]?.Name||id)+(i>0&&i<8&&id&&!canTest(id)&&!current.gear?.includes(id)?' · Locked':'')+'</option>').join('')+'</select></label>').join('')
   const picks=[...menu.querySelectorAll('select')]
   picks.forEach((el,i)=>{
    el.selectedIndex=vals[i]
    el.onchange=()=>{
     vals[i]=el.selectedIndex
     const gear=choices.slice(1,8).map((a,j)=>a[vals[j+1]])
     if(!gripPlan(gear,{index:vals[0],key:27})){
      const other=i===4?5:i===5?4:definitions[gear[3]]?.Grip==='Two'?5:4
      picks[other].selectedIndex=vals[other]=0
     }
     draw()
    }
   })
   let angle=0,drag=null,mesh,frame=0,returnFrame=0
   const im=pen.createImageData(400,305),depth=new Float32Array(400*305)
   function paintAvatar(){
    frame=0
    const zoom=1.26/mesh[0].modelScale
    const pivot=mesh[1].p[1]-.01*305/(400/8.65*zoom*Math.cos(.12))
    render(mesh,400,305,im.data,depth,angle,.12,zoom,0,3,pivot)
    pen.putImageData(im,0,0)
   }
   function faceForward(){
    if(drag)return
    cancelAnimationFrame(returnFrame)
    const start=performance.now(),from=Math.atan2(Math.sin(angle),Math.cos(angle))
    function settle(now){
     const t=Math.min(1,Math.max(0,(now-start)/300))
     angle=from*(1-t)**3
     if(!frame)frame=requestAnimationFrame(paintAvatar)
     if(t<1)returnFrame=requestAnimationFrame(settle)
    }
    returnFrame=requestAnimationFrame(settle)
   }
   function turnBy(amount){
    angle=(angle+amount)%(2*Math.PI)
    if(!frame)frame=requestAnimationFrame(paintAvatar)
   }
   c.onpointerdown=e=>{
    if(drag||e.button!==0)return
    cancelAnimationFrame(returnFrame)
    c.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX}
   }
   c.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    turnBy((e.clientX-drag.x)*.018)
    drag.x=e.clientX
   }
   c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{if(drag?.id===e.pointerId){drag=null;faceForward()}}
   c.onblur=faceForward
   c.onkeyup=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))faceForward()}
   c.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();e.stopPropagation()
    cancelAnimationFrame(returnFrame)
    turnBy((e.key==='ArrowLeft'?-1:1)*Math.PI/12)
   }
   function draw(){
   const k=vals[0],gear=choices.slice(1,8).map((a,i)=>a[vals[i+1]])
   root.querySelector('figure').className=['','beach','frost'][vals[8]]
   mesh=build(0,gear,null,{index:k,key:27,stage:1})
   if(!frame)paintAvatar()
   }
   menu.insertAdjacentHTML('afterbegin','<label>Username<input maxlength="20" pattern="[A-Za-z0-9_]{1,20}" required autocomplete="off"></label><label>Card skin<select><option>Basic</option><option>Wintertide</option></select></label>')
   menu.insertAdjacentHTML('beforeend','<address><button>CANCEL</button><button>SAVE</button></address>')
   const username=menu.querySelector('input'),skin=menu.querySelector('select'),fields=[...menu.querySelectorAll('select')],output=root.querySelector('output')
   username.value=owner?account.username||'':displayName
   username.placeholder='Choose a username'
   username.title='1–20 letters, numbers or underscores'
   username.readOnly=!owner
   skin.selectedIndex=current.skin||0
   skin.onchange=()=>article.classList.toggle('winter',skin.selectedIndex===1)
   skin.onchange()
   let saved,saving=false
   function updateTitle(){username.setCustomValidity('');if(username.validity.valid)output.innerHTML=crabFont(username.value)}
   username.oninput=updateTitle
   skin.onchange=()=>article.classList.toggle('winter',skin.selectedIndex===1)
   function editCard(active){
    if(active)saved=[username.value,...fields.map(f=>f.selectedIndex)]
    modal.classList.toggle('editing',active);menu.hidden=!active;article.classList.toggle('editing',active)
   }
   const [cancel,save]=menu.querySelectorAll('button')
   cancel.onclick=()=>{
    if(owner&&!account.username){dialog.close();return}
    username.value=saved[0];updateTitle()
    fields.forEach((f,i)=>{f.selectedIndex=saved[i+1];if(i)vals[i-1]=f.selectedIndex})
    skin.onchange();draw();editCard(false)
   }
   save.onclick=async()=>{
    if(saving||!username.reportValidity())return
    const card={species:vals[0],gear:options.map((list,i)=>list[vals[i+1]]),bg:vals[8],skin:skin.selectedIndex}
    saving=true
    const controls=[...root.querySelectorAll('button,select,input')]
    controls.forEach(el=>el.disabled=true)
    save.textContent='SAVING…'
    try{
     await persist(card,username.value)
     editCard(false)
    }catch(err){
     username.setCustomValidity(err.reason==='409 taken'?'Username taken. Try another.':'Could not save. Check your connection and retry.')
    }finally{
     controls.forEach(el=>el.disabled=false)
     saving=false;save.textContent='SAVE'
     if(!username.validity.valid){username.reportValidity();username.setCustomValidity('')}
    }
   }
   dialog.oncancel=e=>{if(saving)e.preventDefault()}
   buttons[0].onclick=()=>menu.hidden?editCard(true):cancel.click()
   buttons[1].onclick=()=>dialog.close()
   function fitCard(){
    const scale=Math.min(1,(modal.clientWidth-24)/730,(modal.clientHeight-100)/article.offsetHeight)
    article.style.transform='scale('+scale+')'
    modal.style.setProperty('--cardHeight',article.offsetHeight*scale+'px')
   }
   window.addEventListener('resize',fitCard)
   disposeCard=()=>{
    window.removeEventListener('resize',fitCard)
    cancelAnimationFrame(returnFrame);cancelAnimationFrame(frame)
   }
   fitCard()
   draw()
   if(owner&&!account.username){editCard(true);username.focus()}
   
  }
 }
 if(hosted){
  $('newRun').disabled=true
  refresh().finally(()=>{$('newRun').disabled=false})
  window.addEventListener('online',()=>{if(read().jobs?.length)refresh()})
 }
 async function history(escaped,before){
  if(!hosted)return null
  while(loading)await new Promise(resolve=>setTimeout(resolve,40))
  if(!account&&!setup)await refresh()
  if(!account&&!setup)throw Error('Account unavailable')
  if(!account)return null
  return api('history',{owner:account.id,escaped,before})
 }
 return {reportBounty,bounty:(owner,floors,skip,run)=>api("bounty",{owner,floors,skip,run}),record,history,unverified:()=>hosted&&!setup&&!account,owner:()=>account?.id||null}
})()
