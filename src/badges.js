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
 if(master.Mutations.some(m=>m.ID===id))return miniature(id)
 const p=pathArt
 const mascots={
  snack_tank:p('#ffbc42','M21 17H75L83 77H14Z')+p('#fc5441','M19 38H79L81 65H16Z')+'<path d="M18 12H78M17 78H82" stroke-width="8"/>',
  sand_skater:p('#59d5ff','M28 14L59 11 67 45 92 56 85 70 19 68Z')+'<path d="M11 55H2M18 37H6M22 73H87"/><circle fill="#ff9053" cx="32" cy="79" r="8"/><circle fill="#ff9053" cx="74" cy="79" r="8"/>',
  shell_cement:p('#a2a7bd','M12 66L20 26 46 10 76 18 92 68Z')+p('#ffd531','M7 32L19 12 51 4 79 14 95 32Z'),
  lucky_snap:p('#ffdf29','M50 4L64 27 97 34 74 53 78 84 50 70 20 84 26 53 4 31 36 27Z'),
  side_hustle:p('#cb83ff','M19 37L36 16 74 18 94 36 77 71 36 65Z')+'<path d="M18 27H7M14 43H1M22 56H9" stroke="#fff"/>',
  pinch_hitter:p('#ff5239','M21 70L9 30 30 8 50 30 69 9 89 35 76 77Z')+p('#fff5d8','M20 63H79L75 82H28Z'),
  double_stuffed:p('#ffad44','M11 33L22 13 55 7 79 15 90 33V76H11Z')+p('#793418','M7 34H93V48H7ZM7 57H93V69H7Z')+p('#89e749','M5 48H95L76 61 36 56 7 60Z')
 }
 if(mascots[id])return badge(mascots[id]+cartoonEyes(51,41,-6)+'<path d="M44 56Q50 66 59 56" fill="none"/>')
 if(id==='over_shell')return badge(p('#49d6fa','M50 4L88 17 81 60 50 87 18 64 10 16Z')+p('#316fd3','M50 9L82 21 77 56 50 81Z','none')+p('#ff515e','M49 64L23 39Q17 15 49 27Q80 13 77 40Z')+cartoonEyes(48,34,-7)+'<path fill="white" stroke="none" d="M74 5h8v9h9v8h-9v9h-8v-9h-9v-8h9Z"/>')
 if(id==='steady_shell')return badge(p('#82e569','M8 55L18 26 47 14 76 25 93 58 81 71 17 72Z')+p('#2d9954','M6 59L93 54 96 66 81 76 19 78 4 69Z')+p('#ffce1e','M15 26L44 5 70 12 87 32 59 23 28 36Z')+cartoonEyes(49,43,6)+'<path d="M39 61H61M10 23L3 8M87 16L94 8" stroke="#fff5cf"/>')
 return badge(crabArt(0)+p('#fa362a','M47 57L48 27 67 6 71 28 94 15 96 47 83 64 61 70Z')+p('#ff9160','M51 48L53 28 64 15 62 38Z','none')+p('#fff1cf','M47 59L64 68 58 79 39 68Z'))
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

