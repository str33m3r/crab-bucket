require('./tools/zone-one.cjs')(function checkWeapons(){
 const check=require('node:assert/strict')
 const bag=Array(22).fill(null)
 journey={fresh:true,k:0,visual:0,seed:42,lootSeed:123,speciesRun:true,bag,stats:{},mutations:[],cash:0,floor:1,path:[]}
 grantStarter(journey)
 const base=stats(0,bag)
 bag[3]='reef_rake'
 const rake=stats(0,bag)
 check.equal(rake.atk[0],base.atk[0]+23)
 check.equal(rake.d[0],base.d[0]/1.04)
 check.equal(rake.support[1],true)
 bag[3]='lunch_tray'
 const shield=stats(0,bag)
 check.equal(shield.maxHP,base.maxHP+20)
 check.equal(shield.shields[0],true)
 check.equal(shield.blocks[0].amount,12)
 check.equal(shield.blocks[0].chance,35)
 check(shield.abilities.some(p=>p.Effect==='Stun'&&p.Chance===25))
 pair=[makeActor(0,bag,shield,runLook(journey)),makeActor(0,[],base,runLook(journey))]
 t=0;fx=[];rng=42;muted=true
 trigger(0,'Block',new Set(),4)
 check.equal(pair[1].h,base.maxHP)
 trigger(0,'Block',new Set(),3)
 check.equal(pair[1].h,base.maxHP)
 console.log('Rake cadence, support claw, shield stats and no counter damage passed.')
})
