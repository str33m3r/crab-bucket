function attachStats(modal){
 const frame=modal.querySelector('.fitContents')||modal,bar=document.createElement('div')
 bar.className='previewNumbers'
 frame.appendChild(bar)
 const {k,bag,mutations,offer:o}=journey,base=stats(k,bag)
 function cells(st){
  const hand=j=>st.support[j]?['2H',0]:[statDisplay(st.atk[j])+' / '+statDisplay(st.d[j]/10)+'s',st.atk[j]/st.d[j]]
  return [['HP',Math.max(1,journey.hp+st.maxHP-base.maxHP)+' / '+st.maxHP,st.maxHP],['DPS',damageRate(st).toFixed(1),damageRate(st)],['Defense',st.def,st.def],['L · ATK / SPD',...hand(0)],['R · ATK / SPD',...hand(1)],['Crit',Math.round(100*st.crit)+'%',st.crit],['Dodge',Math.round(100*st.dodge)+'%',st.dodge],['Block',blockPercent(st)+'%',blockPercent(st)]]
 }
 const initial=cells(base)
 const starter=frame.querySelector('[data-claim="gear"]')
 const canCompare=starter&&definitions[o?.gear]?.Slot&&previewFits(o.gear).length>1
 function draw(btn,trade,offset=0){
  let options=trade?.options||[]
  function fitFor(id,cash){
   options=previewFits(id,cash).sort((a,b)=>damageRate(b.after)-damageRate(a.after))
   return options[(offset+Number(alternateFit))%options.length]
  }
  const {claim,evolve}=btn?.dataset||{}
  let after=base,note='Current stats'
  if(trade?.after){after=trade.after;note=trade.note}else if(trade){
   const {id,index,selling,price}=trade
   const cash=journey.cash+(selling?price:-price),items=bag.slice()
   if(selling)items[index]=null
   after=stats(k,items,true,journey.stats,undefined,Math.max(0,cash))
   if(!selling&&definitions[id].Slot){
    const fit=fitFor(id,Math.max(0,cash))
    if(fit)after=fit.after
   }
  }else if(evolve){
   const traits=mutations.concat(evolve)
   after=stats(k,bag,true,journey.stats,journey.speciesRun?runLook({...journey,mutations:traits}):null,journey.cash,traits)
   note='With mutation'
  }else if(o&&claim){
   const cash=journey.cash+(o.huntKeys?.length?0:o.pay||0)*(claim==='skip'?2:1)
   const bonus={...journey.stats}
   if(claim==='stat'){
    bonus[o.stat]=(bonus[o.stat]||0)+o.gain
    if(o.extra)bonus[o.extra]=(bonus[o.extra]||0)+1
   }
   after=stats(k,bag,true,bonus,undefined,cash)
   note='After reward'
   if(definitions[o[claim]]?.Slot){
    const fit=fitFor(o[claim],cash)
    if(fit){after=fit.after;note='Preview · '+fit.slots.map(slotLabel).join(' + ')}
    else note='No compatible slot'
   }
  }
  bar.innerHTML='<strong></strong>'+cells(after).map(([name,value,n],j)=>{
   const diff=n-initial[j][2]
   return '<div><small>'+name+'</small><b class="'+(diff>0?'better':diff<0?'worse':'')+'">'+(diff>0?'▲ ':diff<0?'▼ ':'')+value+'</b></div>'
  }).join('')
  const header=bar.querySelector('strong')
  header.textContent=note
  if(options.length>1){
   header.textContent=''
   fitControl(bar,header,options,offset,n=>{
    const next=trade?.options?{...options[(n+Number(alternateFit))%options.length],options}:trade
    draw(btn,next,n)
   })
   if(starter&&btn===starter){
    const reset=document.createElement('button')
    reset.type='button';reset.className='cycleFit resetFit';reset.textContent='Current stats'
    reset.onclick=e=>{e.stopPropagation();draw(null)}
    reset.onkeydown=e=>{if(e.key===' ')e.stopPropagation()}
    header.append(reset)
   }
  }else{
   bar.switchFit=null
   if(!btn&&!trade&&canCompare){
    const compare=document.createElement('button')
    compare.type='button';compare.className='cycleFit';compare.textContent='Compare '+definitions[o.gear].Name
    compare.onkeydown=e=>{if(e.key===' ')e.stopPropagation()}
    compare.onclick=e=>{e.stopPropagation();draw(starter)}
    header.append('  ',compare)
   }
  }
 }
 frame.querySelectorAll('[data-inspect]').forEach(btn=>{
  const hover=()=>{
   const index=Number(btn.dataset.inspect),next=gearForecast(k,bag,index)
   draw(null,next)
  }
  btn.addEventListener('pointerenter',hover);btn.addEventListener('focus',hover)
  btn.addEventListener('pointerleave',()=>draw(null));btn.addEventListener('blur',()=>draw(null))
 })
 frame.querySelectorAll('[data-evolve],[data-claim]').forEach(btn=>{
  btn.addEventListener('pointerenter',()=>draw(btn))
  btn.addEventListener('focus',()=>draw(btn))
  btn.addEventListener('pointerleave',()=>draw(null))
  btn.addEventListener('blur',()=>draw(null))
 })
 draw(null)
 return trade=>draw(null,trade)
}
