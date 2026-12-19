process.chdir(require('path').resolve(__dirname,'..'))
const version=require('fs').readFileSync('VERSION','utf8').trim()
const fs=require('fs'),zip=require('jszip')
;(async()=>{
 const play=new zip(),src=new zip()
 play.file('Crab Bucket.html',fs.readFileSync('dist/Crab-Bucket-v'+version+'.html'))
 play.file('How to Play.txt',`CRAB BUCKET    /    PLAYTEST ${version}

Extract the ZIP and open Crab Bucket.html in Chrome or Edge. Keep using
the same browser and file location to continue a run.

Choose PLAY and select a glowing node. Right-click gear to equip it.
Attacks are automatic. Use your three supplies when you need them.

Visit the sand dollar node on floor 6 of each zone. Select an item, then confirm BUY or SELL.

ESC   Run menu
F     Start fight
S     Sack before combat
M     Map before combat
1-3   Combat supplies
SPACE Skip when offered, otherwise start or pause combat
Tap the name on the map to rename. Play in landscape on mobile.
Use Graveyard to export a fallen crab or import a friend’s crab.

Try Rusty Fork with Sea Glass and Lucky Pearl. Poison can restore HP.
Restoring HP can grant a barrier. Hover over gear for odds and cooldowns.
`)
 for(const path of ['README.md','CHANGELOG.md','VERSION','dist/Crab-Bucket-v'+version+'.html','dist/Crab-Bucket-Fresh-v'+version+'.html','dist/Crab-Bucket-v0.3.8.html',...['src','tools','generated','references','data','tests'].flatMap(folder=>fs.readdirSync(folder).filter(f=>!f.endsWith('.b64')&&!f.startsWith('~')).map(f=>folder+'/'+f))]){
 if(fs.statSync(path).isFile())src.file(path,fs.readFileSync(path))
 }
 for(const [name,z] of [['Playtest',play],['Source',src]]){
 const bytes=await z.generateAsync({type:'nodebuffer',compression:'DEFLATE'})
 await zip.loadAsync(bytes,{checkCRC32:true})
 fs.writeFileSync('Crab-Bucket-v'+version+'-'+name+'.zip',bytes)
 console.log(name,bytes.length)
 }
})()