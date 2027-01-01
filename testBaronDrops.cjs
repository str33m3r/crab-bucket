// Use the same source slices as the balance runner, without starting a simulation.
require('./tools/zone-one.cjs')(function(){
 const assert=require('node:assert/strict')
 const all=Object.keys(signatureDrops)
 assert.equal(all.length,13)
 const owners=new Set(all.map(id=>definitions[id].baron))
 assert.equal(owners.size,11)
 for(const id of all)assert.equal(definitions[id].Rarity,'Legendary')
 const bag=Array(22).fill(null)
 journey={floor:10,bag,stats:{},mutations:[],speciesRun:true,visual:0,k:0,cash:0,shop:{roll:0},path:[]}
 for(const owner of owners){
  const node={floor:10,elite:owner?encounterName({snail:owner}):'Haymaker',snail:owner,baron:true}
  journey.path=[node]
  const found=new Set()
  const preview=baronDrops(node)
  assert.equal(baronDropChance(node),.30)
  assert.equal(baronDropChance({...node,baron:false}),.10)
  assert.deepEqual(baronDrops(node,true),preview.filter(r=>r.Slot==='Claw'))
  for(let j=0;j<100;j++){
   journey.lootSeed=appearanceMix(231+j)
   const offer=floorOffer()
   assert.equal(definitions[offer.gear].baron,undefined)
   if(offer.drop){
    found.add(offer.drop)
    assert.equal(definitions[offer.drop].baron,owner)
    assert.deepEqual(offer.huntKeys,['drop'])
    assert.equal(offer.drop,floorOffer().drop)
   }
   node.baron=false
   const mini=floorOffer()
   assert.equal(offer.gear,mini.gear)
   assert.equal(offer.pay,mini.pay)
   if(mini.drop)assert.equal(mini.drop,offer.drop)
   node.baron=true
   journey.visual=15
   const oct=floorOffer()
   if(oct.drop)assert.equal(definitions[oct.drop].Slot,'Claw')
   journey.visual=0
   assert(!floorOffer(true).drop)
  }
  assert.deepEqual(found,new Set(preview.map(r=>r.ID)))
  assert.deepEqual(found,new Set(all.filter(id=>definitions[id].baron===owner)))
 }
 assert(!shopStock().flat().some(id=>all.includes(id)))
 assert.equal(victoryPay(10,['cod_fedora'],()=>1).pay,13)
 bag[5]='cod_chain'
 const cap=Math.floor(stats(0,bag).maxHP*.2)
 bankChainBarrier(1);bankChainBarrier(500)
 assert.equal(journey.preFight.barrier,cap)
 bag.fill(null);bag[3]='loan_case'
 assert.equal(stats(0,bag,true,{},null,300).atk[0]-stats(0,bag,true,{},null,0).atk[0],20)
 console.log('All 11 Baron pools, 13 drops, Mini-Barons, Octopus, shops, cash and Barrier passed')
})
