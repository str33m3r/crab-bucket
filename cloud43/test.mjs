import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {accountServer} from './server.mjs'
const sqlite=new DatabaseSync(':memory:')
sqlite.exec(readFileSync(new URL('./migrations/0001_profiles.sql',import.meta.url),'utf8'))
const DB={prepare(sql){const p=sqlite.prepare(sql);return{bind(...args){return{first:()=>p.get(...args),run:()=>p.run(...args)}}}},batch:ops=>ops.map(x=>x.run())}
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
assert.deepEqual((await call('profile',next)).result.player.stats,{runs:1,escapes:1,wins:35,barons:5,best:50})
sqlite.exec('UPDATE sessions SET expires=0')
assert.equal((await call('profile',next)).result.player,null)
console.log('SQLite account tests passed with simulated Google identity')
