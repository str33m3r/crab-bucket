const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
let reduced=false,angle=-.31,clock=0,sequence=0
const frames=new Map()
const surface=new EventTarget()
surface.isConnected=true
const context=vm.createContext({
 performance:{now:()=>clock},matchMedia:()=>({matches:reduced}),
 requestAnimationFrame:fn=>{frames.set(++sequence,fn);return sequence},
 cancelAnimationFrame:id=>frames.delete(id),setTimeout,clearTimeout
})
vm.runInContext(fs.readFileSync('src/rotation.js','utf8'),context)
context.previewReturn(surface,()=>angle,v=>angle=v,()=>-.31)
const fire=(type,pointerId=1)=>surface.dispatchEvent(Object.assign(new Event(type),{button:0,pointerId,key:'ArrowRight'}))
function step(ms){
 clock+=ms
 for(const [id,f] of [...frames]){frames.delete(id);f(clock)}
}
fire('pointerdown')
angle+=2*Math.PI+.8
fire('pointerup')
step(150)
assert(Math.abs(angle-(-.31+.1))<1e-8)
fire('pointerdown')
const interrupted=angle
step(400)
assert.equal(angle,interrupted)
fire('pointerdown',2)
fire('pointercancel')
step(300)
assert.equal(angle,interrupted)
fire('lostpointercapture',2)
step(300)
assert.equal(angle,-.31)
reduced=true
angle=2
fire('keyup')
assert.equal(angle,-.31)
console.log('Rotation return, interruption, multitouch and reduced motion passed')
