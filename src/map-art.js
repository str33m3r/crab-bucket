function sandBackdrop(){
 return '<image width="1120" height="710" preserveAspectRatio="none" href="'+sandURI+'"/>'
}
// Cache one strip per shell. Rotate the upper shell about its rear edge
// and tuck the pearl or sand dollar inside as the lid comes down.
const shellStrips=new Map()
function shellStrip(id){
 if(shellStrips.has(id))return shellStrips.get(id)
 const shop=id==='mapShop',base=shop?'51aff5':'52c979',lining='ffc9de'
 const lid=new Set([shop?'52b0f6':'53ca7a','ffc9df'])
 const model=build(0,[],id),faces=model[0].faces
 const basePoints=faces.filter(f=>f[3]===base).flatMap(f=>f.slice(0,3))
 const y=max(...basePoints.map(p=>p[1])),z=min(...basePoints.map(p=>p[2]))-.104
 const size=144,hover=shop?0:8,strip=layer((9+hover)*size,size),pen=strip.getContext('2d')
 const img=pen.createImageData(size,size),depth=new Float32Array(size*size)
 for(let j=0;j<=8+hover;j++){
  const lift=j<hover?.36*sin(PI*j/hover)**2:0
  const t=max(0,j-hover)/8,turn=rotation([t*1.48,0,0])
  const fold=([x,v,w])=>add([0,y,z],turn([x,v-y,w-z]))
  const tuck=([x,v,w])=>[x*(1-.5*t),y+(v-y)*(1-t)-.58*t+lift,w*(1-t)]
  model[0].faces=faces.map(f=>f[3]===base||f[3]===lining?f:f.slice(0,3).map(lid.has(f[3])?fold:tuck).concat(f[3]))
  render(model,size,size,img.data,depth,-.2,.23,.95,0,3)
  pen.putImageData(img,j*size,0)
 }
 const glint=!shop?'':'<g transform="translate('+(shop?'104 96':'103 99')+')"><path class="shellFlash" fill="white" stroke="'+(shop?'#ffed89':'#a8ecff')+'" stroke-width="2" d="M0 -21L4 -4 18 0 4 4 0 21 -4 4 -18 0 -4 -4Z"/></g>'
 const svg='<svg class="meshIcon" viewBox="0 0 192 192" overflow="hidden" aria-hidden="true"><image class="shellStrip'+(shop?'':' dnaStrip')+'" width="'+(9+hover)*192+'" height="192" href="'+strip.toDataURL()+'"/>'+glint+'</svg>'
 shellStrips.set(id,svg)
 return svg
}
function trailArt(n){
 if(n.playerCrab&&!n.mystery)return miniature('mapWanted'+n.visual)
 const id=n.mystery?'mapMystery':mysteryModels[n.room]|| (n.floor%10===0?'mapBaron':n.room==='shop'?'mapShop':n.clam?'mapClam':n.room==='find'?'mapBarrel':n.room?(n.price?'mapLock':'mapChest'):n.recover?'mapHeart':n.elite?'mapSkull':'mapBlade')
 if(id==='mapShop'||id==='mapClam')return shellStrip(id)
 let art=miniature(id)
 if(id==='mapBaron'||id==='mapBlade')art=art.replace('</svg>','<path class="'+(id==='mapBaron'?'crownFlash':'bladeFlash')+'" fill="#fff" stroke="#ffe88c" stroke-width="3" d="M0 -30L6 -6 26 0 6 6 0 30 -6 6 -26 0 -6 -6Z"/></svg>')
 if(id==='mapBaron'||id==='mapSkull'){
  const eyes=id==='mapBaron'?[[60,119],[109,119]]:[[48,96],[114,97]]
  art=art.replace('</svg>','<g class="bossEyes">'+eyes.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="12" fill="#ff1624"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="#ffdc94"/>').join('')+'</g></svg>')
 }
 return art
}
function sandBoard(nodes,start,visited){
 let lines='',tiles='',rail=''
 const at=n=>[551+(n.lane-1)*299,584-(n.floor-start)*56]
 const line=([x,y],[u,v],col)=>'<path d="M'+x+' '+y+'C'+x+' '+(y-30)+' '+u+' '+(v+30)+' '+u+' '+v+'" stroke="'+col+'" fill="none" stroke-width="5.2" stroke-dasharray="6 5"/>'
 for(const [j,n] of nodes.entries()){
  const [x,y]=at(n)
  if(n.floor===start)lines+=line([551,646],[x,y],'#fff9cf')
  for(const dest of nodes.filter(v=>linked(n,v)))lines+=line([x,y],at(dest),visited(n)&&visited(dest)?'#13525d':'#fffbe4')
  const st=foeStats(n.k,n.floor,n),ready=availableNode(n),done=visited(n)
  if(done)continue
  const info=n.mystery?'Floor '+n.floor+' · Mystery event':n.room?roomInfo(n):'Floor '+n.floor+' · '+encounterName(n)+' · '+st.maxHP+' HP · '+damageRate(st).toFixed(1)+' DPS · You '+damageRate(stats(journey.k,journey.bag)).toFixed(1)+' DPS'+(n.recover?' · +'+(healingPower(pair[0],25))+' HP on victory':'')
  const motion=n.mystery||n.playerCrab?'tilt':n.floor%10===0||n.elite?'boss':n.room==='shop'||n.clam?'shell':n.room?'hop':n.recover?'beat':'blade'
  tiles+='<button data-motion="'+motion+'" class="node '+(n.floor%10===0?'finalNode ':'')+(ready?'available':'')+'" style="left:'+x/11.2+'%;top:'+y/7.1+'%;--phase:-'+(j*1379%4900)+'ms" data-node="'+j+'" data-info="'+info+'" aria-disabled="'+!ready+'" aria-label="'+info+'">'+trailArt(n)+(!n.mystery&&n.price?'<span class="nodePrice">'+currency(n.price)+'</span>':'')+'<b>'+(n.mystery?'Mystery':n.room?roomNames[n.room]:encounterName(n))+'</b>'+(!n.mystery&&n.recover?'<i>+</i>':'')+'</button>'
 }
 for(let i=9;i>=0;i--)rail+='<b class="'+(journey.floor===start+i?'here':'')+'">'+(start+i)+'</b>'
 const pos=journey.path.filter(n=>n.floor>=start).at(-1)
 const [x,y]=pos?at(pos):[551,646]
 return '<div class="sandFrame"><div class="sandBoard"><button data-run-menu id="mapMenu">MENU</button><button id="mapName" aria-label="Rename crab">'+journey.crabName+' ✎</button><svg preserveAspectRatio="none" viewBox="0 0 1120 710">'+sandBackdrop()+lines+'</svg>'+tiles+'<div class="mapPlayer" style="left:'+x/11.2+'%;top:'+y/7.1+'%">'+miniature(null,build(journey.k,journey.bag,null,runLook(journey)))+'</div><div class="sandTitle">'+crabFont(bucketBiome().name,'sand')+'<small>Floor '+journey.floor+' / '+(master.Zones.length*10)+'</small></div><div class="floorRail">'+rail+'</div></div></div>'
}

