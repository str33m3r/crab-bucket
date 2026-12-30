const assert=require('node:assert/strict'),fs=require('fs')
const elements={},$=id=>elements[id]??={},location={protocol:'file:'},db={},localStorage={getItem:k=>db[k],setItem:(k,v)=>db[k]=v}
const api=eval(fs.readFileSync('src/profile.js','utf8')+'\nplayerProfile')
const run={stats:{Speed:2.5,HP:10},cash:23,speciesRun:true,escapeId:'abc',floor:3,path:[{},{room:'shop'},{}]}
const crab={name:'Sandy',gear:['hat'],mutations:['starter_frenzy']}
api.record(run,false,crab)
api.record({...run,escapeId:'next',floor:50,path:[{baron:true}]},true,crab)
assert.deepEqual(db,{})
for(const profileOwner of ['A','A','B'])api.record({...run,profileOwner},false,crab)
const data=JSON.parse(Object.values(db)[0])
assert.equal(data.guest,undefined)
assert.deepEqual(data.jobs.map(j=>j.owner),['A','B'])
assert.deepEqual(data.jobs[0].row.crab,{...crab,statBonuses:run.stats,sandDollars:23,wins:1,barons:0,miniBarons:0})
console.log('Guest exclusion, account separation, duplicate and offline history queue passed')

api.record({...run,profileOwner:'A',escapeId:'minis',floor:15,path:[{floor:5,elite:'Ham'},{floor:10,elite:'Ham',baron:true},{floor:15,elite:'Ham'}]},false,crab)
const lastRow=JSON.parse(Object.values(db)[0]).jobs.at(-1).row.crab
assert.deepEqual([lastRow.wins,lastRow.miniBarons,lastRow.barons],[2,1,1])
const battle={profileOwner:'A',floor:5,path:[{floor:5,playerCrab:true,guest:{ticket:'demo'}}]}
api.reportBounty({...battle,profileOwner:null},true)
api.reportBounty({...battle,floor:6},false)
api.reportBounty(battle,true)
api.reportBounty(battle,true)
api.reportBounty(battle,true,true)
const queued=JSON.parse(Object.values(db)[0]).jobs.filter(j=>j.bounty)
assert.deepEqual(queued.map(j=>[j.owner,j.row.won,j.row.claimed]),[['A',true,false],['A',true,true]])
console.log('Bounty outcome and item sync queue passed')
