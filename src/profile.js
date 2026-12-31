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
   account=setup.player;friendCount(account?.incoming);presence()
   if(!journey&&saveOwner!==(account?.id||null))selectCheckpoint(account?.id||null)
   if(account){
    for(const job of (read().jobs||[]).filter(j=>j.owner===account.id)){
     try{
      const result=await api(job.bounty?'bounty-result':'runs',{owner:job.owner,...job.row})
     if(job.row.crab&&!result.archived){status='Crab waiting to sync.';continue}
      account.stats=result.stats
      const state=read();state.jobs=(state.jobs||[]).filter(j=>j.owner!==job.owner||j.row.id!==job.row.id);write(state)
     }catch(err){
      if(err.reason==='409 conflict'){status='A different result was already saved for this run.';continue}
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
  try{await api('logout',{});account=null;lastPing=0;friendCount(0);setup=null;selectCheckpoint(null);signingOut=false;window.google?.accounts?.id?.disableAutoSelect?.();await refresh()}
  catch{signingOut=false;status='Could not log out. Please retry.';draw()}
 }
 let lastPing=0,pinging=false
 async function presence(force=false){
  if(!hosted||!account||signingOut||document.hidden||pinging||(!force&&Date.now()-lastPing<24000))return
  const owner=account.id,crew=$('crew')
  pinging=true
  try{
   const result=await api('presence',{owner,list:!!crew?.open})
   if(account?.id!==owner)return
   lastPing=Date.now()
   if(result.unread){
    account.unread=result.unread;friendCount(account.incoming)
    if(crew?.open)crew.dispatchEvent(new CustomEvent('chatUnread',{detail:result.unread}))
   }
   if(crew?.open&&result.online){
    const online=new Set(result.online)
    for(const dot of crew.querySelectorAll('.crewOnline'))dot.hidden=!online.has(dot.dataset.link)
   }
  }catch{
   if(crew?.open)for(const dot of crew.querySelectorAll('.crewOnline'))dot.hidden=true
  }finally{pinging=false}
 }
 function friendCount(n){
  const btn=$('friends')
  if(!btn?.dataset)return
  n=(n||0)+(account?.unread?.length||0)
  if(n)btn.dataset.requests=n>99?'99+':String(n)
  else delete btn.dataset.requests
  btn.setAttribute('aria-label',n?'Friends, '+n+' notifications':'Friends')
 }
 const closeArt='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4L16 16M16 4L4 16" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>'
 function openFriends(){
  const d=document.createElement('dialog')
  d.id='crew';d.setAttribute('aria-label','Friends')
  d.innerHTML='<div class="crewTop">'+crabFont('Friends')+'<button class="crewClose" aria-label="Close Friends">'+closeArt+'</button></div><div class="crewNav"></div><div class="crewBody"></div><div class="crewNote" role="status"></div>'
  const q=s=>d.querySelector(s),nav=q('.crewNav'),body=q('.crewBody'),note=q('.crewNote')
  let people=[],tab='Friends',busy=false,owner=null
  const el=(p,tag,text='',cls='')=>{
   const b=document.createElement(tag);b.className=cls;b.textContent=text;p.append(b);return b
  }
  function action(p,label,fn,cls=''){
   const btn=el(p,'button',label,cls)
   btn.onclick=()=>{if(!busy)fn()}
   return btn
  }
  function login(){
   nav.replaceChildren();body.replaceChildren();note.textContent=''
   const box=el(body,'div','','crewEmpty')
   box.innerHTML=miniature(null,build(0,[],null,{index:0,key:27,stage:1}),true)
   el(box,'p',account?'Choose a username to add friends.':'Log in to add friends and view their Crab Cards.')
   action(box,account?'Profile':'Log in',()=>{d.close();button.click();if(!account)$('loginPlayer').click()},'gold')
  }
  async function send(action,extra={}){
   if(busy||!d.open||!owner)return
   busy=true;note.textContent='Loading…';d.setAttribute('aria-busy','true')
   try{
    const result=await api('friends',{owner,action,...extra})
    if(!d.open||account?.id!==owner)return
    note.textContent=''
    if(result.people){
     people=result.people
     account.unread=people.filter(p=>p.unread).map(p=>p.link)
     account.incoming=people.filter(p=>p.state==='received').length
     friendCount(account.incoming)
    }
    return result
   }catch(e){
    const messages={'404 missing':'No player found. Check the full username.','409 self':'That’s your username.','409 pending':'Request unavailable. Refresh your list to check pending requests.','409 changed':'This request has changed. Refresh your list.','403':'Session or friendship changed. Reopen Friends to refresh.'}
    note.textContent=messages[e.reason]||'Could not connect. Please try again.'
   }finally{busy=false;d.removeAttribute('aria-busy')}
  }
  async function update(person,kind){
   const result=await send(kind,{link:person.link,username:person.username})
   if(!result)return
   if(kind==='card'){
    showPublicCard(result)
    return
   }
   if(kind==='accept')tab='Friends'
   if(kind==='request')tab='Requests'
   drawList()
   note.textContent=({accept:'Friend added',request:'Request sent',decline:'Request declined',cancel:'Request canceled',remove:'Friend removed'})[kind]
  }
  let thread=null
  function leaveChat(){
   if(thread)clearInterval(thread.timer)
   thread=null
   d.classList.remove('chatting')
  }
  function openChat(person){
   leaveChat()
   const chat=thread={after:0}
   d.classList.add('chatting')
   nav.replaceChildren();body.replaceChildren();note.textContent=''
   const back=action(nav,'',drawList)
   el(back,'span','BACK')
   el(nav,'b',person.username,'crewName')
   el(nav,'span','Private chat')
   const log=el(body,'div','','chatLog')
   log.setAttribute('role','log');log.setAttribute('aria-label','Messages')
   const form=el(body,'form'),input=el(form,'input')
   input.placeholder='Write a message…';input.maxLength=300;input.autocomplete='off'
   input.setAttribute('aria-label','Message '+person.username)
   const submit=el(form,'button','Send','gold')
   const active=()=>thread===chat&&d.open&&owner===account?.id
   let reading=false,sending=false,retry=null
   function display(messages){
    const end=log.scrollHeight-log.scrollTop-log.clientHeight<32
    for(const m of messages){
     if(m.seq<=chat.after)continue
     if(!chat.after)log.replaceChildren()
     chat.after=m.seq
     const bubble=el(log,'div','','chatBubble'+(m.mine?' myBubble':''))
     el(bubble,'p',m.content)
     const stamp=new Date(m.sent)
     el(bubble,'time',stamp.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})).title=stamp.toLocaleString().toUpperCase()
     if(log.childElementCount>100)log.firstChild.remove()
    }
    if(!chat.after&&!log.childElementCount){
     const prompt=el(log,'p','Start a conversation with ','chatEmpty')
     el(prompt,'span',person.username,'playerHandle');prompt.append('.')
    }
    if(end||sending)log.scrollTop=log.scrollHeight
    person.unread=false
    if(account.unread)account.unread=account.unread.filter(x=>x!==person.link)
    friendCount(account.incoming)
   }
   function error(e){
    if(!active())return
    if(e.reason==='403'){
     clearInterval(chat.timer);log.replaceChildren();form.hidden=true
     note.textContent='Chat unavailable. Reopen Friends to refresh.'
    }else note.textContent=e.reason==='429 slow'?'Please wait a few seconds before sending again.':e.reason==='400'?'Use up to 300 characters without control characters.':'Connection interrupted. Try again.'
   }
   async function poll(){
    if(!active()||document.hidden||reading||sending||form.hidden)return
    reading=true
    try{
     const data=await api('chat',{owner,link:person.link,after:chat.after})
     if(active()){display(data.messages);if(!retry)note.textContent='FRIENDS ONLY · LATEST 100 MESSAGES'}
    }catch(e){error(e)}finally{reading=false}
   }
   form.onsubmit=async e=>{
    e.preventDefault()
    const text=input.value.trim()
    if(!text||sending||!active())return
    sending=true;submit.disabled=true;note.textContent='Sending…'
    try{
     if(retry?.text!==text)retry={text,nonce:crypto.randomUUID()}
     const data=await api('chat',{owner,link:person.link,after:chat.after,...retry})
     if(!active())return
     display(data.messages);retry=null;note.textContent=''
     if(input.value.trim()===text)input.value=''
     input.focus()
    }catch(e){error(e)}finally{sending=false;submit.disabled=false}
   }
   chat.timer=setInterval(poll,5000)
   poll()
  }
  function row(p){
   const r=el(body,'div','','crewRow')
   const icon=el(r,'div','','crewAvatar')
   const card=p.card
   const gear=(card?.gear||[]).map(id=>Object.hasOwn(definitions,id)?id:null)
   icon.innerHTML=miniature(null,build(0,gear,null,{index:card?.species||0,key:27,stage:1}),true)
   el(r,'b',p.username,'crewName')
   if(p.state==='friend'){
    const dot=el(icon,'span','','crewOnline')
    dot.dataset.link=p.link;dot.hidden=!p.online;dot.title='ONLINE'
    dot.setAttribute('role','img');dot.setAttribute('aria-label','Online')
    action(r,'Crab Card',()=>update(p,'card'),'gold')
    const message=action(r,'Message',()=>openChat(p),'messageFriend')
    message.dataset.link=p.link;message.toggleAttribute('data-unread',!!p.unread)
    const remove=action(r,'',()=>{
     r.replaceChildren()
     const prompt=el(r,'b','REMOVE ','crewName')
     el(prompt,'span',p.username,'playerHandle');prompt.append(' AND DELETE CHAT FOR BOTH OF YOU?')
     action(r,'Cancel',drawList)
     action(r,'Remove',()=>update(p,'remove'),'danger')
    },'removeFriend')
    remove.innerHTML=closeArt
    remove.setAttribute('aria-label','Remove '+p.username)
    remove.title='REMOVE FRIEND'
   }else if(p.state==='received'){
    action(r,'Accept',()=>update(p,'accept'),'gold')
    action(r,'Decline',()=>update(p,'decline'))
   }else if(p.state==='sent')action(r,'Cancel',()=>update(p,'cancel'))
   else action(r,'Add friend',()=>update(p,'request'),'gold')
  }
  function drawList(){
   leaveChat()
   note.textContent='';nav.replaceChildren();body.replaceChildren();body.scrollTop=0
   for(const name of ['Friends','Requests','Add friend']){
    const count=name==='Friends'?people.filter(p=>p.state==='friend').length:name==='Requests'?people.filter(p=>p.state==='received').length:0
    const b=action(nav,name+(count?' · '+count:''),async()=>{
     if(name!=='Add friend'&&!await send('list'))return
     tab=name;drawList()
    })
    b.setAttribute('aria-pressed',String(tab===name))
   }
   if(tab==='Add friend'){
    const f=el(body,'form'),input=el(f,'input')
    input.placeholder='Exact username';input.maxLength=20;input.autocomplete='off';input.autocapitalize='none';input.spellcheck=false;input.required=true;input.setAttribute('aria-label','Exact username')
    el(f,'button','Search','gold')
    f.onsubmit=async e=>{
     e.preventDefault();if(busy)return
     const username=input.value.trim()
     while(f.nextSibling)f.nextSibling.remove()
     if(!/^[a-zA-Z0-9_]{1,20}$/.test(username)){note.textContent='Use letters, numbers and underscores.';return}
     const p=await send('search',{username})
     if(!p||input.value.trim()!==username)return
     if(p.state==='new')row(p)
     else note.textContent={friend:'Already friends.',sent:'You already sent a request.',received:'You have a request from this player.'}[p.state]
    }
    input.oninput=()=>{while(f.nextSibling)f.nextSibling.remove();note.textContent=''}
    input.focus()
    note.textContent='Friends and players viewing your rankings can open your Crab Card.'
    return
   }
   for(const state of tab==='Friends'?['friend']:['received','sent']){
    const rows=people.filter(p=>p.state===state)
    if(rows.length&&state!=='friend')el(body,'h3',state==='received'?'Received':'Sent')
    rows.forEach(row)
   }
   if(!body.childElementCount){
    const empty=el(body,'div','','crewEmpty')
    empty.innerHTML=miniature(null,build(0,[],null,{index:0,key:27,stage:1}),true)
    el(empty,'p',tab==='Friends'?'Find your first friend by username.':'No pending requests.')
    if(tab==='Friends')action(empty,'Add friend',()=>{tab='Add friend';drawList()},'gold')
   }
  }
  async function start(){
   note.textContent='Loading…'
   while(loading&&d.open)await new Promise(resolve=>setTimeout(resolve,40))
   if(!d.open)return
   if(!account?.username)return login()
   owner=account.id
   if(await send('list'))drawList()
   else if(d.open){body.replaceChildren();action(body,'Retry',start,'gold')}
  }
  d.addEventListener('chatUnread',e=>{
   for(const p of people)p.unread=e.detail.includes(p.link)
   for(const btn of d.querySelectorAll('.messageFriend'))btn.toggleAttribute('data-unread',e.detail.includes(btn.dataset.link))
  })
  q('.crewClose').onclick=()=>d.close()
  d.onkeydown=e=>e.stopPropagation()
  d.onclose=()=>{leaveChat();d.remove()}
  document.body.append(d);d.showModal();start()
 }
 function showPublicCard(result){
  const view=document.createElement('dialog')
  view.className='friendCard';view.setAttribute('aria-label',result.username+' Crab Card')
  document.body.append(view);view.showModal();view.onkeydown=e=>e.stopPropagation()
  renderCard(result,view)
 }
 function renderCard(friend=null,view=null){
  const owner=friend?true:account?.id,displayName=friend?friend.username:account?(account.username||'Choose name'):'Guest'
  const current=(friend||account)?.card||{}
  const numbers=(friend||account)?.stats||empty()
  const badges=[]
  if(owner)badges.push('<span>'+badge(crabArt(0))+'Founding Crab</span>')
  if(numbers.escapes)badges.push('<span>'+icon('star_pearl')+'First Escape</span>')
  if(numbers.barons>=25)badges.push('<span>'+badge(crabArt(4))+'Baron Slayer</span>')
  async function persist(card,name){
   if(!owner||friend)return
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
   const dialog=view||modal
   const mount=view||$('cardHost')
   mount.replaceChildren(host)
   dialog.classList.remove('editing')
   host.style='display:grid;place-items:center'
   const root=host.attachShadow({mode:'open'})
   root.innerHTML=`<style>
   *{box-sizing:border-box}article{text-transform:uppercase;width:730px;background:#fff1c7;border:5px solid #08173a;box-shadow:0 0 0 4px ivory,0 10px 0 4px #071636;border-radius:28px;overflow:hidden;color:#08173a;font:900 16px system-ui;text-align:left}
   header,footer,section,aside{display:flex;align-items:center;justify-content:space-between}header{background:#091b44;padding:5px 20px;color:#ffdc32;letter-spacing:2px}header svg{height:61px}button{border:3px solid #091b44;background:#ffdf22;border-radius:14px;font:1000 15px system-ui;padding:7px 12px;color:#091b44;cursor:pointer;box-shadow:0 3px #091b44}header button{border-color:white;border-radius:50%;width:38px;height:38px;padding:0;font-size:22px}section{padding:20px;gap:22px}figure{margin:0;border-radius:20px;overflow:hidden;background:linear-gradient(#52cffa,#bdfaff 51%,#24caca 51%,#21b9cf 64%,#ffe598 64%,#f9c676);border:4px solid;position:relative;width:254px;height:244px;text-align:center}canvas{width:100%;display:block;position:relative}figure:before{content:'';position:absolute;width:65%;height:20px;background:#a7763d70;border-radius:100%;top:148px;left:17%}figure button{margin:0 3px}
   main{flex:1}strong{text-transform:uppercase;font-size:33px;font-weight:1000}aside{margin-bottom:16px}aside button{background:white;font-size:13px}summary{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}div{grid-column:span 2;background:#10254f;border-radius:13px;color:white;text-align:center;padding:10px 0;font-size:12px}div:nth-child(n+4){grid-column:span 3}b{display:block;color:#ffdf25;font-size:26px}footer{margin:0 20px;padding:14px 0;border-top:3px dashed #d3b575;font-size:14px}span{display:flex;align-items:center;gap:7px}span svg{width:49px;height:49px;background:#ffdb50;border:3px solid #12234a;border-radius:50%;padding:3px}small{letter-spacing:2px;color:#80521d}
   header svg{max-width:470px}header{height:89px;padding:10px 18px}header nav{display:flex;align-items:center;gap:16px}header nav .editCard{width:auto;border:none;font-size:13px;border-radius:12px;padding:0 12px;height:32px}
   figure{background:#071738}figure:before{display:none}canvas:active{cursor:grabbing}canvas:focus-visible{outline:2px solid gold;outline-offset:-5px}canvas{touch-action:none;cursor:grab;user-select:none;height:193px;object-fit:contain}figure button{font-size:13px;padding:6px 17px}
   aside{letter-spacing:2px;font-size:15px}aside button{font-size:12px}
   article.winter{background:linear-gradient(125deg,#fff,#dcf4ff);border-color:#073939;box-shadow:0 0 0 4px #ffecb1,0 10px 0 4px #083d34}
   .winter header{background:repeating-linear-gradient(120deg,#ae1635 0 18px,#be203c 18px 36px);position:relative;border-bottom:4px solid #ffcf60}
   .winter header:after{content:'';position:absolute;bottom:-17px;left:0;width:100%;height:21px;background:radial-gradient(circle at 16px 8px,#fff7a8 2px,#ffb719 3px 5px,#673218 5px 6px,transparent 7px),radial-gradient(circle at 48px 8px,#ffada0 2px,#ed2743 3px 5px,#673218 5px 6px,transparent 7px),radial-gradient(ellipse at 16px 1px,#128265 0 55%,#07553f 56% 69%,transparent 70%);background-size:64px 21px,64px 21px,32px 16px;background-repeat:repeat-x}
   .winter section{padding-top:26px}.winter div{background:#084e45}.winter footer{border-color:#64a596}.winter small{color:#ae1635}.winter span svg{background:#fff5cd;border-color:#ad1834}
   figure.beach{background:linear-gradient(#52cffa,#bdfaff 51%,#24caca 51%,#21b9cf 64%,#ffe598 64%,#f9c676)}
   figure.frost{background:radial-gradient(circle at 15px 13px,white 1.5px,transparent 2px) 0 0/45px 52px,radial-gradient(circle at 9px 33px,#fff 1px,transparent 2px) 0 0/32px 44px,linear-gradient(#153873,#55bacf 62%,#ecffff 63%)}
   menu{margin:0 20px 14px;padding:12px 0 0;border-top:2px dashed #b6a77a}label{display:inline-block;width:33%;font-size:12px;padding:5px}select{display:block;width:100%;font:700 14px system-ui;border:2px solid #091b44;border-radius:8px;padding:6px;margin-top:4px}p{font-size:12px;text-transform:uppercase;margin:5px}
   #profileClose{display:grid;place-items:center;width:42px;height:42px;background:#102c50;border:3px solid #ffda23;color:white;border-radius:9px;box-shadow:none}#profileClose svg{width:55%;height:55%}#profileClose:hover{background:#205180;border-color:white}
   article{height:460px;position:relative}header{border-bottom:4px solid transparent}section,.winter section{height:282px;padding:19px 20px}figure{flex:none;display:grid;place-items:center}canvas{height:auto;width:100%}summary{grid-template-columns:repeat(3,1fr)}summary div:nth-child(n){grid-column:span 1;font-size:11px;padding:16px 0}aside{margin-bottom:14px}
   header nav .editCard{display:grid;place-items:center;height:42px;width:auto;border-radius:9px;padding:0 17px;font-size:19px;box-shadow:none}output{display:flex;align-items:center}
   menu{margin:0;padding:0;width:100%;text-align:left;border:none}menu label{display:inline-block;width:50%;padding:3px 5px;font-size:11px}select,input{margin-top:2px;font:700 14px system-ui;padding:5px 7px;height:32px;border:2px solid #091b44;background:white;color:#091b44;border-radius:8px;width:100%;display:block;text-transform:uppercase}
   menu[hidden],article.editing summary,article.editing aside,article.editing footer{display:none}article.editing main{display:flex;align-items:center;height:244px}
   address{position:absolute;bottom:0;left:20px;right:20px;height:79px;border-top:3px dashed #d3b575;display:flex;align-items:center;justify-content:flex-end;gap:12px;font-style:normal}address button{box-shadow:none}address button:first-child{background:white}
   menu select{appearance:none;padding-right:30px;background:white url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M2 2l4 4 4-4' fill='none' stroke='%23091744' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") no-repeat right 10px center / 12px 8px}menu>label{padding:2px 5px;line-height:13px}menu select,menu input{height:29px;padding-top:3px;padding-bottom:3px}menu>label:last-of-type{position:absolute;bottom:15px;left:20px;width:254px;z-index:1;padding:0}address{font-style:normal}
   aside{gap:8px}aside button{flex:1;box-shadow:none;border-radius:10px;background:#102950;color:ivory}aside button[aria-pressed=true]{background:#ffdf08;color:#081737}
   button,select,option,input::placeholder{text-transform:uppercase}input{text-transform:none}
   </style><article><header><output>${crabFont(displayName)}</output><nav><button class="editCard" title="EDIT CRAB CARD" aria-label="Edit Crab Card">EDIT</button><button id="profileClose" aria-label="Close profile">${closeArt}</button></nav></header>
   <section><figure><canvas tabindex="0" aria-label="Rotate crab by dragging or using left and right arrows" title="DRAG TO ROTATE" width="400" height="305"></canvas></figure><main><aside>PLAYTEST STATS</aside>
   <summary>${['RUNS','ESCAPES','ESCAPE RATE','FIGHTS WON','MINI-BARONS','BARONS'].map((v,i)=>'<div><b>'+[numbers.runs,numbers.escapes,(numbers.runs?Math.round(numbers.escapes*100/numbers.runs):0)+'%',numbers.wins,numbers.miniBarons??0,numbers.barons][i]+'</b>'+v+'</div>').join('')}</summary></main></section>
   <footer><small>BADGES</small>${badges.join('')||'<span>Sign in to earn Founding Crab</span>'}</footer></article>`
   const c=root.querySelector('canvas'),pen=c.getContext('2d'),buttons=root.querySelectorAll('button')
   const article=root.querySelector('article'),menu=document.createElement('menu')
   if(friend)buttons[0].remove()
   if(!owner){
    buttons[0].remove()
    root.querySelector('aside').textContent='Guest play'
    const summary=root.querySelector('summary')
    summary.style='display:block;font-size:18px;line-height:1.4;text-transform:uppercase'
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
   username.value=friend?friend.username:owner?account.username||'':displayName
   username.placeholder='Choose a username'
   username.title='1–20 LETTERS, NUMBERS OR UNDERSCORES'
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
    const scale=Math.min(1,(dialog.clientWidth-24)/730,(dialog.clientHeight-100)/article.offsetHeight)
    article.style.transform='scale('+scale+')'
    dialog.style.setProperty('--cardHeight',article.offsetHeight*scale+'px')
   }
   window.addEventListener('resize',fitCard)
   const dispose=()=>{
    window.removeEventListener('resize',fitCard)
    cancelAnimationFrame(returnFrame);cancelAnimationFrame(frame)
   }
   if(view)view.onclose=()=>{dispose();view.remove()}
   else disposeCard=dispose
   fitCard()
   draw()
   if(!friend&&owner&&!account.username){editCard(true);username.focus()}
   
  }
 }
 if(hosted){
  setInterval(()=>presence(true),25000)
  document.addEventListener('visibilitychange',()=>presence(true))
  window.addEventListener('online',()=>presence(true))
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
 function showBoard(){
  const metrics={escapes:'Escapes',rate:'Escape Rate',wins:'Fights Won',miniBarons:'Mini-Barons Defeated',barons:'Barons Defeated',fallen:'Fallen Crab Wins',bounties:'Bounties Won',wanted:'Most Wanted'}
  const d=document.createElement('dialog')
  d.id='ranks';d.setAttribute('aria-label','All-time leaderboards')
  d.innerHTML='<div class="rankHead">'+crabFont('Leaderboards')+'<button class="crewClose" aria-label="Close leaderboards">'+closeArt+'</button></div><div class="scope"><button>Global</button><button>Friends</button></div><select aria-label="Ranking category"></select><div class="board"><div class="stage"></div><div class="ladder"><div class="columns"><span>Rank</span><span>Player</span><span></span></div><div class="players" tabindex="0" role="region" aria-label="Rankings"></div></div><div class="rankNote" role="status"></div></div>'
  const q=s=>d.querySelector(s),select=q('select'),rows=q('.players'),stage=q('.stage'),note=q('.rankNote')
  const tabs=[...q('.scope').children],avatars=new Map()
  let friends=false,generation=0,next=null,busy=false
  for(const [key,label] of Object.entries(metrics))select.add(new Option(label.toUpperCase(),key))
  function notice(text,label,action){
   note.textContent=text
   if(label){
    const b=document.createElement('button')
    b.textContent=label;b.onclick=action;note.append(b)
   }
   q('.board').classList.toggle('empty',!!text)
  }
  function avatar(card){
   const index=card?.species??0,gear=(card?.gear||[]).map(id=>Object.hasOwn(definitions,id)?id:null)
   const key=JSON.stringify([index,gear])
   if(!avatars.has(key)){
    if(avatars.size>=90)avatars.delete(avatars.keys().next().value)
    avatars.set(key,miniature(null,build(0,gear,null,{index,key:27,stage:1}),true))
   }
   return avatars.get(key)
  }
  function entry(p,slot,request,token){
   const b=document.createElement('button'),wanted=request.metric==='wanted'
   b.className='entry place'+slot+(p.me?' self':'')
   b.innerHTML='<b></b><span>'+avatar(p.card)+'<span class="identity"></span></span><strong></strong>'
   b.firstChild.textContent=p.position
   const name=b.querySelector('.identity')
   name.textContent=wanted?p.crab:p.username
   if(!wanted)name.classList.add('playerHandle')
   if(wanted){
    const small=document.createElement('small');small.className='playerHandle';small.textContent='@'+p.username;name.append(small)
   }
   if(p.me&&wanted)name.querySelector('small').textContent+=' · YOU'
   if(p.me&&!wanted){const tag=document.createElement('em');tag.textContent=' YOU';name.append(tag)}
   b.lastChild.textContent=request.metric==='rate'?p.score.toFixed(1)+'%':p.score.toLocaleString('en-US')
   b.title=(wanted?p.crab.toUpperCase()+' · ':'')+p.username+' · '+metrics[request.metric].toUpperCase()
   b.onclick=async()=>{
    if(b.disabled)return
    b.disabled=true
    try{
     const result=await api('leaderboard',{...request,player:p.username})
     if(!d.open||generation!==token)return
     showPublicCard(result)
    }catch{
     if(d.open&&generation===token)notice('Crab Card unavailable.','Back',reload)
    }finally{b.disabled=false}
   }
   return b
  }
  async function loadPage(offset,token){
   const request={owner:account.id,metric:select.value,friends}
   busy=true
   try{
    const data=await api('leaderboard',{...request,offset})
    if(!d.open||token!==generation)return
    if(!data.rows.length&&!offset){
     notice(request.metric==='rate'?'Escape Rate requires 20 completed runs.':friends?'No scores among you and your friends yet.':'No scores yet.')
     return
    }
    notice('')
    data.rows.forEach((p,i)=>{
     const slot=offset+i+1
     const parent=slot<=3?stage:rows
     parent.append(entry(p,slot,request,token))
    })
    next=data.next
   }catch(err){
    if(d.open&&token===generation)notice(err.reason==='403'?'Sign in again to view rankings.':'Could not load rankings.','Retry',reload)
   }finally{if(token===generation)busy=false}
  }
  function reload(){
   const token=++generation
   next=null;busy=false
   tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(!!i===friends)))
   stage.replaceChildren();rows.replaceChildren();rows.scrollTop=0
   q('.columns').children[1].textContent=select.value==='wanted'?'Crab · Player':'Player'
   q('.columns').lastChild.textContent=select.value==='wanted'?'Hunters beaten':metrics[select.value]
   if(loading){notice('Checking account…');setTimeout(()=>{if(d.open&&token===generation)reload()},150);return}
   if(!account){
    notice('Log in to see the leaderboards.','Log in',()=>{d.close();button.click();$('loginPlayer').click()})
    return
   }
   notice('Loading rankings…')
   loadPage(0,token)
  }
  tabs.forEach((tab,i)=>tab.onclick=()=>{friends=!!i;reload()})
  select.onchange=reload
  rows.onscroll=()=>{if(!busy&&next!==null&&rows.scrollHeight-rows.clientHeight-rows.scrollTop<rows.clientHeight)loadPage(next,generation)}
  q('.crewClose').onclick=()=>d.close()
  d.onkeydown=e=>e.stopPropagation()
  d.onclose=()=>{generation++;d.remove()}
  document.body.append(d);d.showModal();reload()
 }
 return {showBoard,openFriends,reportBounty,bounty:(owner,floors,skip,run)=>api("bounty",{owner,floors,skip,run}),record,history,unverified:()=>hosted&&!setup&&!account,owner:()=>account?.id||null}
})()
