function icon(id){
 if(id==='star_pearl')return '<svg viewBox="-30 -30 60 60"><circle r="25" fill="#9867ef" stroke="#111936" stroke-width="3"/><circle cx="-3" cy="-3" r="21" fill="#c9adff"/><path d="M0 -21L6 -7L21 -6L11 5L13 19L0 12L-13 19L-11 5L-21 -6L-6 -7Z" fill="#ffce22" stroke="#583427" stroke-width="2"/><path d="M0 -17V2L-16 -5L-5 -6Z" fill="#fff9cc"/></svg>'
 if(definitions[id]&&namedMeshes.has(id))return miniature(id)
 const effect=definitions[id]?.Effect
 if(effect&&timedTypes.includes(effect)){
  const [base,light]=({Slow:['#db65cb','#ffb8f9'],Weakness:['#f6ad13','#fff667'],'Armor Break':['#6887dc','#aceaff'],Blind:['#ca7038','#ffe797'],Regen:['#0cb266','#93fa50'],Thorns:['#9a40d2','#ea96ff']})[effect]
  return '<svg viewBox="0 0 100 80"><g transform="rotate(14 50 40)"><path fill="#a67a50" d="M40 3H60V17H40Z"/><path fill="#def7ff" stroke="#12213c" stroke-width="3" d="M36 12H64V21H60V27L79 47 72 69 50 77 28 69 21 47 40 27V21H36Z"/><path fill="'+base+'" d="M31 41H69L75 49 68 66 50 73 32 66 25 49Z"/><path fill="'+light+'" d="M31 41H58L44 69 33 64 26 49Z"/><path fill="#fff" d="M29 48L40 36 43 40 33 55Z"/></g></svg>'
 }
 if(id==='old_sardine')return '<svg viewBox="0 0 100 76"><path fill="#8da053" stroke="#182537" stroke-width="3" d="M4 43L24 21 54 14 73 25 94 10 90 33 98 53 72 44 49 61 19 56Z"/><path fill="#d7df9f" d="M5 43L24 22 35 34 35 58 18 55Z"/><path fill="#44573a" d="M35 41L68 31 54 46Z"/><path stroke="#081531" stroke-width="4" d="M17 34L27 44M27 34L17 44"/><path fill="none" stroke="#a8eb51" stroke-width="4" d="M42 15L38 9 43 2M57 13L53 8 58 2"/></svg>'
 if(id==='hot_sauce')return '<svg viewBox="0 0 100 76"><g transform="rotate(22 50 38)"><path fill="#ee3521" stroke="#240e22" stroke-width="3" d="M42 12H58V24L69 33V69H31V33L42 24Z"/><path fill="#6adb35" d="M39 3H61V15H39Z"/><path fill="#fff2c2" d="M32 37H68V61H32Z"/><path fill="#ff5714" d="M40 52L51 39 59 52 52 59H45Z"/></g></svg>'
 if(specialGear.has(id))return miniature(id)
 id=skin(id)
 if(['heal','ink','ice','venom','flame'].includes(id))return supplyArt[id]
 let art={
hat:'<path fill="#050813" d="M18 52L41 16 83 22 94 47 64 48 53 69 20 73Z"/><path fill="#1740f3" d="M12 55L15 27 37 8 66 4 87 16 96 37 67 32 45 43 50 69 23 75Z"/><path fill="#416cff" d="M15 27L37 8 66 4 45 43Z"/><path fill="white" d="M43 7L52 6 79 33 70 33ZM59 5L68 4 91 36 84 35Z"/><circle cx="30" cy="55" r="8" fill="#dbdcec"/>',
glove:'<g transform="rotate(-25 50 40)"><path fill="#cc1010" d="M6 28H35L52 10 79 11 97 31 89 58 66 70 33 55H6Z"/><path fill="#f53223" d="M34 29L52 10 79 11 97 31 61 44 37 39Z"/><path fill="#911121" d="M36 40L61 44 89 58 66 70 33 55Z"/><path fill="white" d="M18 28H26V55H18Z"/></g>',
shell:'<path fill="#da7fca" d="M29 70L5 41 10 21 29 10 50 5 72 10 90 21 95 41 68 70Z"/><path fill="#ffb1eb" d="M10 21L29 10 45 64ZM50 5L69 10 50 64ZM90 21L95 41 51 64Z"/><path fill="#ad52a9" d="M5 41L45 64 29 70ZM29 10L45 9 49 64ZM72 10L90 21 50 64ZM30 70L49 61 69 70Z"/>',
boot:'<path fill="#b15a2b" d="M44 7H86L81 64 12 70 8 51 27 39 43 38Z"/><path fill="#783413" d="M70 12L86 7 81 64 54 65 51 49Z"/><path fill="#d77a39" d="M8 51L27 39 43 38 54 52Z"/><path stroke="#ffce22" stroke-width="5" d="M43 15L63 18M42 25L62 28M41 35L61 38"/><path fill="#393441" d="M6 61L54 62 85 54 85 68 51 76 6 73Z"/>',
pearl:'<circle cx="50" cy="40" r="31" fill="#81bdde"/><path fill="#bef9ff" d="M22 27L47 9 70 17 76 40 60 57 34 57 20 42Z"/><circle cx="39" cy="26" r="10" fill="white"/>',
base:'<path fill="#e52319" d="M4 35L28 14 65 11 97 37 78 62 36 69 9 54Z"/><path fill="#ff5441" d="M4 35L28 14 65 11 97 37 44 44Z"/><path fill="#b51410" d="M44 44L97 37 78 62 36 69Z"/>',
pinch:'<path fill="#fc291a" d="M5 47L28 16 61 9 92 20 47 34 43 46 90 47 56 68 20 64Z"/><path fill="#a30e1b" d="M5 47L43 46 90 47 56 68 20 64Z"/>',
feet:'<path stroke="#f32b16" stroke-width="8" fill="none" d="M6 58L14 24 49 16 86 24 94 58M26 63L33 34 49 16 67 34 74 63"/>'
 }
 if(id==='fork'||id==='spoon')art[id]='<g transform="rotate(43 50 40)"><path stroke="#d6d9df" stroke-width="7" d="M50 29V72"/><rect x="43" y="54" width="14" height="35" rx="3" fill="#ffcb11"/>'+(id==='fork'?'<path fill="none" stroke="#dfe3ed" stroke-width="6" d="M36 -2V25L50 31 64 25V-2M50 -2V30"/>':'<ellipse cx="50" cy="13" rx="18" ry="22" fill="#aea6a4" stroke="#f6f5f5" stroke-width="4"/><path fill="#eae6eb" d="M34 14L47 21 66 12 58 30 43 32Z"/>')+'</g>'
 return art[id]?'<svg viewBox="0 0 100 80">'+art[id]+'</svg>':''
}
