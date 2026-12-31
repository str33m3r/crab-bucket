require('./tools/zone-one.cjs')(function checkMutations(){
 const check=require('node:assert/strict'),bag=Array(22).fill(null)
 journey={fresh:true,k:0,visual:0,seed:42,lootSeed:123,speciesRun:true,bag,stats:{},mutations:[],cash:0,floor:1,path:[{}]}
 grantStarter(journey)
 const base=stats(0,bag),withTraits=(...ids)=>stats(0,bag,true,{},runLook(journey),0,ids)
 check.equal(rewardMutations().find(m=>m.ID==='starter_bruiser').Rarity,'Epic')
 check.equal(withTraits('double_stuffed').maxHP,base.maxHP+20)
 check.equal(withTraits('sand_skater').speedBonus,10)
 check.deepEqual(withTraits('pinch_hitter').atk,base.atk.map(x=>x+3))
 check.equal(withTraits('side_hustle').dodge,base.dodge+.05)
 check.equal(withTraits('lucky_snap').crit,base.crit+.05)
 const deadeye=withTraits('deadeye')
 check.equal(deadeye.crit,base.crit)
 for(const [st,mult] of [[base,2],[deadeye,2.5]]){
  pair=[st,base].map(s=>makeActor(0,bag,s,runLook(journey)))
  pair[0].crit=1;pair[1].def=pair[1].dodge=0;pair[1].next=[100,100]
  t=0;state='live';rng=42;fx=[];recovery=null
  check.equal(damageRate(pair[0]),20/3*mult)
  tick()
  check.equal(pair[1].h,base.maxHP-10*mult)
 }
 const snack=withTraits('snack_tank','over_shell')
 check.equal(snack.maxHP,base.maxHP)
 for(const [node,amount] of [[{},5],[{recover:true},30],[{baron:true},55]]){
  journey.path=[node]
  pair=[makeActor(0,bag,snack,runLook(journey)),{h:0}]
  pair[0].h=base.maxHP-3
  awardHeart();awardHeart();saveVictoryHealth()
  check.equal(journey.hp,base.maxHP)
  check.equal(journey.preFight.barrier,amount-3)
 }
 pair=[makeActor(0,bag,withTraits('snack_tank','starter_resilience'),runLook(journey)),{h:0}]
 pair[0].h=10;pair[0].gear[0]='chef_hat'
 awardHeart()
 check.equal(pair[0].h,10+Math.round(55*1.25*1.3))
 console.log('Mutation stats, critical damage, DPS, rarity and victory healing passed.')
})
