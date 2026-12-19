// Lightweight vector art shared by the inventory, route nodes and reward cards.
function badge(body){
 return '<svg viewBox="0 0 100 90" aria-hidden="true" stroke="#04142c" stroke-linejoin="round" stroke-linecap="round" stroke-width="4">'+body+'</svg>'
}
function artPath(color,d,stroke='#04142c'){return '<path fill="'+color+'" stroke="'+stroke+'" d="'+d+'"/>'}
const pathArt=artPath
function cartoonEyes(x,y,angle=0){
 return '<g transform="translate('+x+' '+y+') rotate('+angle+')"><path fill="white" d="M-18 -10H-2V9H-18Z M2 -10H18V9H2Z"/><path fill="#05172e" stroke="none" d="M-11 -4h7v9h-7zM5 -4h7v9H5z"/></g>'
}
function crabArt(k){
 const c=['#ff5235','#fb9b26','#e0d6ff','#3aaaff','#fb3435','#ffd51e'][k]||'#ff5347'
 return '<g>'+pathArt(c,'M24 45L8 39 4 17 14 27 20 13 28 34 21 36 31 41M75 45L93 39 96 17 86 27 80 13 72 34 79 36 69 41')+
 '<path fill="none" stroke="'+c+'" stroke-width="6" d="M35 54L14 61 9 74M41 61L27 70 26 80M65 54L86 61 91 74M59 61L73 70 74 80M42 46V22M58 46V22"/>'+
 pathArt(c,'M18 52L30 36 65 33 82 47 74 62 47 70 24 63Z')+pathArt('#ffffff60','M24 51L32 39 62 36 40 45Z','none')+cartoonEyes(50,24,5)+
 '<path fill="none" d="M43 53Q50 61 57 52"/>'+(k===4?pathArt('#3272ff','M25 20Q31 -6 62 6L75 18Z'):k===1?pathArt('#ff8620','M72 42L62 15 80 22 91 5 98 37 86 50Z'):'')+'</g>'
}
function mutationLogo(id){
 if(id==='starter_knockout'){
  const art=key=>miniature(key).split('href="')[1]?.split('"')[0]||''
  const star=art(id)
  return '<svg viewBox="0 0 192 192" aria-hidden="true"><image x="12" y="30" width="168" height="168" href="'+art('glove')+'"/>'+
   [0,1,2].map(i=>'<image class="koStar" style="animation-delay:-'+(i*.6)+'s" x="-25" y="-25" width="50" height="50" href="'+star+'"/>').join('')+'</svg>'
 }
 return id.startsWith('starter_')||master.Mutations.some(m=>m.ID===id)?miniature(id):badge(artPath('#ffdb37','M50 3L90 44 50 86 10 44Z'))
}
function statIcon(key){return miniature(key==='HP'?'mapHeart':'stat'+key)}
