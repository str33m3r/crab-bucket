import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {accountServer} from './server.mjs'
const sqlite=new DatabaseSync(':memory:')
sqlite.exec(readFileSync(new URL('./migrations/0001_profiles.sql',import.meta.url),'utf8'))
const DB={prepare(sql){const p=sqlite.prepare(sql);return{bind(...args){return{first:()=>p.get(...args),all:()=>({results:p.all(...args)}),run:()=>p.run(...args)}}}},batch:ops=>ops.map(x=>x.run())}
const origin='https://unit.test'
let nonce
const srv=accountServer(async credential=>({sub:credential,nonce,email_verified:true}))
async function call(path,cookie='',data,expected=200,source=origin){
 const body=JSON.stringify(data)
 const r=await srv.fetch(new Request(origin+'/api/'+path,{method:body?'POST':'GET',headers:{cookie,origin:source,'content-type':'application/json','content-length':String(body?.length||0)},body}),{DB,GOOGLE_CLIENT_ID:'test'})
 assert.equal(r.status,expected,path)
 return {result:await r.json(),cookie:r.headers.getSetCookie().at(-1)?.split(';')[0]}
}
async function sign(credential){
 const challenge=await call('profile')
 nonce='wrong';await call('login',challenge.cookie,{credential},401)
 nonce=challenge.result.nonce
 return (await call('login',challenge.cookie,{credential})).cookie
}
const a=await sign('A'),b=await sign('B')
const owner=(await call('profile',a)).result.player.id
const card={species:0,gear:['pirate_hat',null,null,'spoon',null,null,null],bg:0,skin:1}
await call('card',b,{owner,card},403)
await call('card',a,{owner,card:{...card,species:999}},400)
await call('card',a,{owner,card})
assert.deepEqual((await call('profile',a)).result.player.card,card)
assert.equal((await call('profile',b)).result.player.card,null)
const row={owner,id:'run1',escaped:true,wins:35,barons:5,floor:50}
await call('runs','',row,403)
await call('runs',b,row,403)
await call('runs',a,row,403,'https://other.test')
await call('runs',a,{...row,floor:52},400)
await call('runs',a,row)
await call('runs',a,row)
assert.equal((await call('profile',b)).result.player.stats.runs,0)
await call('logout',a,{})
assert.equal((await call('profile',a)).result.player,null)
const next=await sign('A')
assert.deepEqual((await call('profile',next)).result.player.stats,{runs:1,escapes:1,wins:35,barons:5,best:50,miniBarons:0,bountyWins:0,bountyDeaths:0,fallenWins:0,bountyItems:0})
const crab={name:'Clawdia',date:Date.now(),cause:'Poison',killer:'Ham',visual:0,key:19,giant:false,mutations:['starter_frenzy'],gear:card.gear}
await call('history',b,{owner},403)
await call('history','',{owner},403)
await call('runs',next,{...row,crab:{...crab,name:'<bad>'}},400)
for(let i=0;i<33;i++)await call('runs',next,{...row,id:'loss'+i,escaped:false,floor:39,barons:3,crab})
await call('runs',next,{...row,id:'loss0',escaped:false,floor:39,barons:3,crab})
assert.equal((await call('runs',next,{...row,id:'win2',crab})).result.archived,true)
const page=(await call('history',next,{owner})).result
assert.equal(page.rows.length,30);assert.equal(page.totals.total,33)
assert.deepEqual(page.rows[0],{...crab,floor:39})
assert.equal((await call('history',next,{owner,before:page.next})).result.rows.length,3)
assert.equal((await call('history',next,{owner,escaped:true})).result.rows.length,1)
assert.equal((await call('history',b,{owner:(await call('profile',b)).result.player.id})).result.rows.length,0)
const miniRun={...row,id:'mini-run',crab:{...crab,statBonuses:{Attack:4,Speed:2.5},sandDollars:35,miniBarons:4}}
await call('runs',next,{...miniRun,crab:{...crab,miniBarons:11}},400)
await call('runs',next,{...miniRun,crab:{...miniRun.crab,statBonuses:{Attack:-1}}},400)
await call('runs',next,miniRun)
assert.deepEqual((await call('history',next,{owner,escaped:true})).result.rows[0],{...miniRun.crab,floor:50})
await call('runs',next,miniRun)
assert.equal((await call('profile',next)).result.player.stats.miniBarons,4)
const hunter=(await call('profile',b)).result.player.id
const request={owner:hunter,floors:[37,38]}
await call('bounty','',request,403)
await call('bounty',next,request,403)
await call('bounty',b,{...request,floors:[39,41]},400)
await call('username',next,{owner,username:'CaptainKelp'})
assert.equal((await call('bounty',b,request)).result.match,null)
const fallen={...crab,format:'Crab Bucket 1',bounty:true,gearSeed:42,statBonuses:{HP:23},sandDollars:11}
await call('runs',next,{...row,id:'bounty-win',crab:fallen})
assert.equal((await call('bounty',b,{owner:hunter,floors:[48]})).result.match,null)
await call('runs',next,{...row,id:'bounty-loss',floor:39,barons:3,escaped:false,crab:fallen})
assert.equal((await call('bounty',next,{...request,owner})).result.match,null)
assert.equal((await call('bounty',b,{owner:hunter,floors:[36]})).result.match,null)
const match=(await call('bounty',b,request)).result.match
assert.equal(match.username,'CaptainKelp')
assert.equal(match.floor,39)
assert.deepEqual(match.statBonuses,{HP:23})
assert.deepEqual(match.gear,fallen.gear)
for(const field of ['owner','id','date','killer','cause','google_sub','email'])assert(!Object.hasOwn(match,field))
await call('username',next,{owner,username:'NewKelp'})
assert.equal((await call('bounty',b,{...request,skip:[match.rivalKey]})).result.match,null)
console.log('Bounty identity, floor, duplicate, loss and privacy checks passed')
const fight=async run=>(await call('bounty',b,{...request,run})).result.match
const first=await fight('first')
assert(first.ticket)
assert.equal(await fight('first'),null)
const record={owner:hunter,ticket:first.ticket,won:true,claimed:false}
await call('bounty-result',next,{...record,owner},409)
await call('bounty-result',b,record)
await call('bounty-result',b,{...record,claimed:true})
await call('bounty-result',b,{...record,claimed:true})
await call('bounty-result',b,record)
await call('bounty-result',b,{...record,won:false},409)
await call('bounty-result',b,{...record,ticket:(await fight('second')).ticket})
for(let i=0;i<5;i++){
 const {ticket}=await fight('loss'+i)
 await call('bounty-result',b,{...record,ticket,won:false})
}
const mine=(await call('profile',b)).result.player.stats
assert.deepEqual([mine.bountyWins,mine.bountyDeaths,mine.bountyItems,mine.fallenWins],[2,5,1,0])
assert.equal((await call('profile',next)).result.player.stats.fallenWins,5)
const grave=(await call('history',next,{owner})).result.rows
assert.deepEqual(grave[0].defense,{encounters:7,victories:5,rewards:1})
assert(!grave[1].defense)
console.log('Two accounts, seven fights, reward skip, replay, account separation and Most Wanted passed')
sqlite.exec('UPDATE sessions SET expires=0')
assert.equal((await call('profile',next)).result.player,null)
console.log('SQLite account tests passed with simulated Google identity')
