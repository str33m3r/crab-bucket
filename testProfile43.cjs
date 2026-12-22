const assert=require('node:assert/strict'),fs=require('fs')
const elements={},$=id=>elements[id]??={},location={protocol:'file:'},db={},localStorage={getItem:k=>db[k],setItem:(k,v)=>db[k]=v}
const api=eval(fs.readFileSync('src/profile.js','utf8')+'\nplayerProfile')
let run={speciesRun:true,escapeId:'abc',floor:3,path:[{},{room:'shop'},{}]}
api.record(run,false);api.record(run,false)
api.record({...run,escapeId:'next',floor:50,path:[{baron:true}]},true)
api.record({...run,escapeId:'offline',profileOwner:'A'},false)
let data=JSON.parse(Object.values(db)[0])
assert.deepEqual(data.guest,{runs:2,escapes:1,best:50,wins:2,barons:1,last:'next'})
assert.equal(data.jobs[0].owner,'A')
console.log('Guest totals, duplicate, prior account separation and offline queue passed')
