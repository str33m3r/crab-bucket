// Exercise the production actors and combat loop with deterministic damage.
require('./tools/zone-one.cjs')(function(){
 const assert=require('node:assert/strict')
 function fight(snail,floor=40,baron=true){
  const bag=Array(22).fill(null)
  const node={snail,baron,floor,k:0,visual:snail?0:11,elite:snail?encounterName({snail}):'Haymaker'}
  journey={floor,bag,stats:{},mutations:[],speciesRun:true,visual:0,k:0,cash:30,path:[node],fresh:true,lootSeed:23}
  pair=[makeActor(0,bag,stats(0,bag),runLook(journey)),makeActor(0,enemyBag(0,node),foeStats(0,floor),runLook(journey,true))]
  fx=[];t=1;state='live'
  const [p,a]=pair
  p.h=p.maxHP=1000;p.dodge=0;p.next.fill(500)
  a.h=a.maxHP=100
  return a
 }
 for(const snail of [0,7,8,10,11,12,14,15,16,17,18,19]){
  for(const floor of [10,20,30,40,50]){
   for(const baron of [true,false]){
    const a=fight(snail,floor,baron),at=baron&&floor>20?(floor/10-2)*25:0
    assert.equal(a.enrageAt||0,at)
    a.barrier=1
    hurt(1,100-at)
    assert(!a.enraged)
    hurt(1,1,'',true)
    assert.equal(!!a.enraged,!!at)
   }
  }
  const a=fight(snail)
  hurt(1,100)
  assert(!a.enraged)
 }
 for(const snail of [7,8]){
  const a=fight(snail)
  hurt(1,50);shoreHit(0,new Set(),0)
  const p=pair[0]
  assert.equal(p.h,1000)
  p.def=0;p.blocks=[];a.atk[0]=30
  for(let j=1;j<=3;j++){
   a.next[0]=t;tick()
   assert.equal(a.barrageCharge,j%3)
  }
  assert.equal(a.barrageAt,3)
  p.def=100
  const prior=p.h
  while(t<=9)tick()
  assert.equal(p.h,prior-15)
 }
 let a=fight(10,50)
 shoreHit(0,new Set(),0);assert.equal(pair[0].h,999)
 hurt(1,25);assert(!a.inflated);assert.equal(thornDamage(a),2)
 shoreHit(0,new Set(),0);assert.equal(pair[0].h,997)
 hurt(1,25);assert(a.inflated);assert.equal(thornDamage(a),2)
 a=fight(10,50,false);hurt(1,50);assert(a.inflated);assert.equal(thornDamage(a),1)
 for(const snail of [0,11]){
  a=fight(snail)
  const periods=a.period.slice()
  hurt(1,50)
  assert.equal(a.period.length,snail?5:2)
  periods.forEach((n,j)=>assert(Math.abs(a.period[j]-n/(snail?1.30:1.25))<1e-6))
 }
 for(const snail of [12,18]){
  a=fight(snail);hurt(1,50)
  a.next[0]=t;tick()
  assert(!pair[0].stun&&!a.laserAt)
  a.next[0]=t;tick()
  assert(snail===12?pair[0].stun:a.laserAt)
 }
 for(const snail of [14,16]){
  a=fight(snail);t=0;hurt(1,50)
  const active=()=>snail===14?a.barrier:strength(pair[0],'Blind')
  t=snail===14?49:39;oceanPulse(a,1);assert(!active())
  t++;oceanPulse(a,1);assert(active())
 }
 a=fight(15)
 const atk=a.atk[0]
 hurt(1,50);assert.equal(a.bonus,60);assert.equal(a.atk[0],Math.round(atk*160/130))
 a=fight(17);a.def=10;hurt(1,50);hurt(1,1);assert.equal(a.def,50)
 fight(19);applyPower(1,{Effect:'Burn',Power:1,Seconds:3});hurt(1,50)
 t=11;locked(0);assert.equal(pair[0].h,980)
 console.log('High Tide thresholds, exclusions and all 11 Baron powers passed')
})
