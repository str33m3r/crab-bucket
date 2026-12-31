import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {accountServer} from './server.mjs'
const sqlite=new DatabaseSync(':memory:')
sqlite.exec(readFileSync(new URL('./migrations/0001_profiles.sql',import.meta.url),'utf8'))
const DB={prepare(sql){const p=sqlite.prepare(sql);return{bind(...args){return{first:()=>p.get(...args),all:()=>({results:p.all(...args)}),run:()=>p.run(...args)}}}},batch:ops=>ops.map(x=>x.run())}
const origin='https://unit.test'
let nonce
const srv=(await import('../dist/site/_worker.js')).default
const {generateKeyPairSync,sign:signTest}=await import('node:crypto')
const {publicKey,privateKey}=generateKeyPairSync('rsa',{modulusLength:2048})
globalThis.fetch=async()=>Response.json({keys:[{...publicKey.export({format:'jwk'}),kid:'sample',alg:'RS256',use:'sig'}]})
const encode=obj=>Buffer.from(JSON.stringify(obj)).toString('base64url')
function testId(sub){
 const iat=Math.floor(Date.now()/1000)
 const msg=encode({kid:'sample',alg:'RS256'})+'.'+encode({sub,nonce,iat,exp:iat+3600,iss:'accounts.google.com',aud:'test',email_verified:true})
 return msg+'.'+signTest('RSA-SHA256',Buffer.from(msg),privateKey).toString('base64url')
}
async function call(path,cookie='',data,expected=200,source=origin){
 const body=JSON.stringify(data)
 const r=await srv.fetch(new Request(origin+'/api/'+path,{method:body?'POST':'GET',headers:{cookie,origin:source,'content-type':'application/json'},body}),{DB,GOOGLE_CLIENT_ID:'test'})
 assert.equal(r.status,expected,path)
 return {result:await r.json(),cookie:r.headers.getSetCookie().at(-1)?.split(';')[0]}
}
async function sign(credential){
 const challenge=await call('profile')
 assert.equal((await call('profile',challenge.cookie)).result.nonce,challenge.result.nonce);nonce='wrong';await call('login',challenge.cookie,{credential:testId(credential)},401)
 nonce=challenge.result.nonce
 return (await call('login',challenge.cookie,{credential:testId(credential)})).cookie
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
const other=(await call('profile',b)).result.player.id
const rename=(cookie,owner,username,status=200)=>call('username',cookie,{owner,username},status)
await rename(b,owner,'Fake',403)
await rename(a,owner,'bad name',400)
await rename(a,owner,'Crab_King1')
await rename(b,other,'CRAB_KING1',409)
await rename(b,other,'Lobster')
await rename(a,owner,'lobster',409)
await rename(a,owner,'Crab_Queen2')
await rename(b,other,'crab_king1')
await call('logout',a,{})
assert.equal((await call('profile',a)).result.player,null)
const next=await sign('A')
assert.equal((await call('profile',next)).result.player.username,'Crab_Queen2')
assert.deepEqual((await call('profile',next)).result.player.stats,{runs:1,escapes:1,wins:35,barons:5,best:50,miniBarons:0,bountyWins:0,bountyDeaths:0,fallenWins:0,bountyItems:0})
assert.equal((await call('leaderboard',next,{owner,metric:'escapes'})).result.rows[0].username,'Crab_Queen2')
const invite=(await call('friends',next,{owner,action:'request',username:'Crab_King1'})).result.people[0]
assert.equal(invite.state,'sent')
const pending={owner:other,link:invite.link}
await call('friends',b,{...pending,action:'card'},403)
assert.equal((await call('friends',b,{...pending,action:'accept'})).result.people[0].state,'friend')
assert.equal((await call('friends',b,{...pending,action:'card'})).result.username,'Crab_Queen2')
await call('friends',b,{...pending,action:'remove'})
await call('friends',b,{...pending,action:'card'},403)
const viewed=async()=> (await call('profile',next)).result.player.seenBadges.sort()
assert.deepEqual(await viewed(),[])
await call('badges-seen',b,{owner,badges:['founder']},403)
await call('badges-seen',next,{owner,badges:['hunter']},400)
for(const badges of [['founder'],['escape'],['founder']])await call('badges-seen',next,{owner,badges})
assert.deepEqual(await viewed(),['escape','founder'])
assert.deepEqual((await call('profile',b)).result.player.seenBadges,[])
const pins=['escape','founder']
await call('showcase',b,{owner,badges:pins},403)
for(const badges of [['hunter'],['unknown'],['founder','founder'],['escape','founder','mini','fights'],['constructor']])await call('showcase',next,{owner,badges},400)
assert.deepEqual((await call('showcase',next,{owner,badges:pins})).result.card,{...card,badges:pins})
await call('card',next,{owner,card:{...card,bg:2,badges:['hunter']}})
assert.deepEqual((await call('profile',next)).result.player.card,{...card,bg:2,badges:pins})
assert.deepEqual((await call('showcase',next,{owner,badges:[]})).result.card.badges,[])
console.log('Showcase access, unlocks, duplicate prevention, avatar edits and clearing passed')
sqlite.exec('UPDATE sessions SET expires=0')
assert.equal((await call('profile',next)).result.player,null)
console.log('SQLite account tests passed with simulated Google identity')
