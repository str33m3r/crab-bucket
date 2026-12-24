const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const html=fs.readFileSync('cloud43/pages/index.html','utf8')
const effects=fs.readFileSync('src/effects.js','utf8').trim()
assert.ok(html.includes(effects))
const env={
 innerWidth:844,innerHeight:390,min:Math.min,max:Math.max,
 window:{addEventListener(event,fn){if(event==='resize')env.resize=fn}},
 layer(width,height){
  const pen={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
   putImageData(img){this.snapshot=img.data.slice()}}
  return {width,height,getContext:()=>pen}
 },
 render(model,w,h,data,depth){data.fill(model.color);depth.fill(model.color)},
 g:{save(){},restore(){},translate(){},rotate(){},scale(){},drawImage(canvas){env.lastCanvas=canvas}},
 swing:()=>0,recoil:()=>0,clock:0,sim:0,fall:0,actor:null,spooky:false,state:'ready'
}
vm.runInNewContext(effects.slice(0,effects.indexOf('const lootCanvas')),env)
const player={model:{color:17},h:1},enemy={model:{color:55},h:1}
function check(){
 env.sprite(player,0,394,0)
 const left=env.lastCanvas
 env.sprite(enemy,1,1046,0)
 assert.notEqual(left,env.lastCanvas)
 assert.equal(left.getContext().snapshot[0],17)
 assert.equal(env.lastCanvas.getContext().snapshot[0],55)
 assert.equal(new Set([0,1,2,3].map(i=>env.battleLayer(i).surface)).size,4)
 return left.width
}
const initial=check()
for(let i=0;i<16;i++)env.tuneBattle(22)
assert.ok(check()<initial)
for(let i=0;i<240;i++)env.tuneBattle(4)
assert.equal(check(),initial)
env.innerWidth=1440;env.innerHeight=810;env.resize()
assert.equal(check(),830)
console.log('Independent player, opponent and ghost layers passed at adaptive and full resolution')
