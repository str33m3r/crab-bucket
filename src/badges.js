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
 return master.Mutations.some(m=>m.ID===id)?miniature(id):badge(artPath('#ffdb37','M50 3L90 44 50 86 10 44Z'))
}
function statIcon(key){
 const p=pathArt
 const shapes={
 Attack:p('#ff503d','M14 65L18 35 50 6 48 32 85 11 89 41 70 64 43 65 34 83 12 78Z')+p('#ffad68','M21 54L23 36 43 16 37 41Z','none')+p('#ab1931','M37 59L83 32 70 54Z','none'),
 HP:p('#ff395c','M50 82L9 43 8 24 23 10 40 12 50 23 62 10 81 12 93 26 89 46Z')+p('#ff9cab','M15 30L25 17 37 18 26 29 22 42Z','none')+p('#fff9db','M44 31H56V43H68V55H56V67H44V55H32V43H44Z','none'),
 Defense:p('#49c8ff','M50 4L87 17 82 54 69 71 50 86 28 72 17 51 13 17Z')+p('#1e67c6','M50 12L80 22 75 51 50 77Z','none')+p('#c7ffff','M21 23L46 14 45 23 28 31 26 47Z','none'),
 Speed:p('#ffdf1c','M44 5H84L57 36 82 35 23 86 38 51 14 52Z')+p('#fff9ba','M48 10H70L26 46Z','none'),
 Dodge:p('#67edc2','M13 31L46 9 41 31 68 27 88 44 85 72 67 79 68 51 54 46 37 49 42 68Z')+'<path stroke="#a1ffe5" d="M11 57H23M17 67H28M24 77H39"/>',
 Crit:p('#ff7231','M48 3L59 26 88 10 75 38 97 48 70 57 83 81 53 67 35 86 30 63 4 70 21 46 5 27 35 31Z')+p('#ffe74a','M49 20L55 39 75 44 55 51 46 66 43 50 25 44 42 40Z','none')}
 return badge(shapes[key])
}

