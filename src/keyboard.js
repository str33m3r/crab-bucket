;(()=>{
 let pick=null,stack=[]
 const clear=()=>{pick?.classList.remove('keyPick');pick=null}
 document.addEventListener('pointerdown',clear,true)
 const tracker=new MutationObserver(records=>{
  for(const {target:d} of records){
   stack=stack.filter(x=>x!==d)
   if(d.open)stack.push(d)
  }
 })
 document.querySelectorAll('dialog').forEach(d=>{
  if(d.open)stack.push(d)
  tracker.observe(d,{attributes:true,attributeFilter:['open']})
 })
 const midpoint=b=>{const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
 function mark(btn){
  clear();pick=btn;btn.classList.add('keyPick')
  btn.focus({preventScroll:true});if(btn.matches('[data-node]'))$('route').onfocusin({target:btn})
  else if(btn.closest('#traits,.rewardTraits,#shelfItems,#titlePanel,#roster'))btn.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 window.addEventListener('keydown',e=>{
  const dir={ArrowDown:[0,1],ArrowUp:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
  if((!dir&&e.key!=='Enter')||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.isComposing||e.target.isContentEditable||e.target.matches?.('input,textarea,select,canvas'))return
  const root=stack.filter(d=>d.open).at(-1)||document.querySelector('#quick:not([hidden])')||document.querySelector('#pack:not([hidden]),main:not([hidden])')
  if(!root)return
  const buttons=[...root.querySelectorAll('button:not(:disabled):not([aria-disabled=true]),[role=button][tabindex],.rewardTraits article')].filter(b=>b.getClientRects().length&&getComputedStyle(b).visibility==='visible'&&!b.closest('[hidden],[inert]'))
  if(!buttons.length)return
  e.preventDefault();e.stopImmediatePropagation()
  const active=document.activeElement,cur=buttons.includes(active)&&active===pick?active:null
  const nodes=buttons.filter(b=>b.hasAttribute('data-node')).sort((a,b)=>midpoint(a)[0]-midpoint(b)[0])
  const first=nodes[0]||buttons.find(b=>b.matches('#newRun,#runResume,.lootCard,[data-stock],#go,#gearTab'))||buttons[0]
  if(e.key==='Enter'){
   if(e.repeat)return
   const target=cur||(buttons.includes(active)&&active.matches(':focus-visible')?active:first)
   mark(target);target.click();return
  }
  if(!cur){mark(first);return}
  const [x,y]=midpoint(cur),[dx,dy]=dir
  let best=null,score=Infinity
  for(const b of buttons){
   if(b===cur)continue
   const [u,v]=midpoint(b),along=(u-x)*dx+(v-y)*dy,across=Math.abs((v-y)*dx-(u-x)*dy)
   if(along<3)continue
   let cost=along+across*2.8
   if(nodes.includes(cur)&&nodes.includes(b)&&dx)cost*=.2
   if(cost<score){score=cost;best=b}
  }
  if(best)mark(best)
 },true)
})()

;(()=>{
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.defaultPrevented||e.target.isContentEditable||e.target.matches?.('input,select,textarea'))return
  const delta=e.key==='+'||e.key==='='||e.code==='NumpadAdd'?1:e.key==='-'||e.code==='NumpadSubtract'?-1:0
  if(!delta||document.querySelector('dialog[open]')||document.querySelector('main').hidden)return
  e.preventDefault()
  if(!e.repeat)$('rates').children[Math.max(0,Math.min(2,rate-1+delta))].click()
 })
 Array.from($('rates').children).forEach(b=>b.title='− / +  CHANGE BATTLE SPEED')
 const observed=new WeakSet()
 function fit(frame){
  if(!frame.isConnected||!frame.offsetWidth)return
  if(frame.id==='shopDetail'){
   frame.style.transformOrigin='bottom center'
   frame.style.transform='scale('+Math.min(1,frame.parentElement.clientHeight*.66/frame.offsetHeight)+')'
   return
  }
  const root=frame.parentElement
  const ratio=Math.min(1,(root.clientHeight-4)/Math.max(frame.offsetHeight,frame.scrollHeight),(root.clientWidth-4)/Math.max(frame.offsetWidth,frame.scrollWidth))
  frame.style.setProperty('--fit',String(Math.max(0,ratio)))
 }
 const resize=new ResizeObserver(entries=>{for(const e of entries)fit(e.target)})
 function refresh(){
  for(const el of document.querySelectorAll('.fitContents,#shopDetail')){
   if(!observed.has(el)){observed.add(el);resize.observe(el)}
   fit(el)
  }
 }
 const update=new MutationObserver(refresh)
 for(const id of ['loot','pack'])update.observe($(id),{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open']})
 window.addEventListener('resize',refresh)
 document.fonts?.ready.then(refresh)
 refresh()
})()

