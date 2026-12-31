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
const third=await sign('C'),other=(await call('profile',third)).result.player.id
const friends=async(cookie,owner,action='list',fields={},code=200)=>(await call('friends',cookie,{owner,action,...fields},code)).result
const alice=(...args)=>friends(next,owner,...args),bob=(...args)=>friends(b,hunter,...args)
await bob('list',{},409)
await call('username',b,{owner:hunter,username:'Pinchy'})
await call('username',third,{owner:other,username:'Shelby'})
await friends('',owner,'list',{},403)
await friends(b,owner,'list',{},403)
await alice('search',{username:'pin'},404)
await alice('request',{username:'newkelp'},409)
assert.deepEqual(await bob('search',{username:'nEwKELP'}),{username:'NewKelp',state:'new'})
const invite=async()=> (await alice('request',{username:'pinchy'})).people[0]
let pending=await invite()
assert.equal(pending.state,'sent')
assert.equal((await bob()).people[0].state,'received')
await call('presence',b,{owner},403)
await call('presence',next,{owner})
assert.equal((await bob()).people[0].online,undefined)
const online=async()=> (await call('presence',b,{owner:hunter,list:true})).result.online
assert.deepEqual(await online(),[])
assert.equal((await call('profile',b)).result.player.incoming,1)
await alice('request',{username:'Pinchy'},409)
await bob('request',{username:'NewKelp'},409)
await alice('accept',pending,409)
await call('chat',b,{owner:hunter,link:pending.link},403)
await bob('card',pending,403)
await friends(third,other,'accept',pending,409)
await bob('decline',pending)
assert.deepEqual((await alice()).people,[])
await alice('cancel',await invite())
pending=await invite()
assert.equal((await bob('accept',pending)).people[0].state,'friend')
assert.deepEqual(await online(),[pending.link])
assert.equal((await bob()).people[0].online,true)
assert.deepEqual((await call('presence',third,{owner:other,list:true})).result.online,[])
sqlite.exec('UPDATE presence SET seen=seen-61000')
assert.deepEqual(await online(),[])
assert.equal((await bob()).people[0].online,false)
await call('presence',next,{owner})
assert.deepEqual(await online(),[pending.link])
assert.equal((await call('profile',b)).result.player.incoming,0)
await friends(third,other,'card',pending,403)
await friends(third,other,'remove',pending,409)
await alice('cancel',pending,409)
await call('username',next,{owner,username:'CrabKing'})
const view=await bob('card',pending)
assert.deepEqual(Object.keys(view).sort(),['card','stats','username'])
assert.deepEqual(view.card,card);assert.equal(view.username,'CrabKing')
assert.equal(view.stats.fallenWins,5)
assert.equal((await bob()).people[0].username,'CrabKing')
const chat=async(cookie,id,extra={},code=200)=>(await call('chat',cookie,{owner:id,link:pending.link,...extra},code)).result.messages
const hello={text:'Hey, want to play?',nonce:crypto.randomUUID()}
await chat(third,other,{},403)
await chat(third,other,hello,403)
await chat(next,owner,{...hello,text:'   '},400)
await chat(next,owner,{...hello,text:'x'.repeat(301)},400)
assert.equal((await chat(next,owner,hello)).length,1)
assert.equal((await chat(next,owner,hello)).length,1)
assert.equal((await bob()).people[0].unread,true)
assert.deepEqual((await call('presence',b,{owner:hunter})).result.unread,[pending.link])
const received=await chat(b,hunter)
assert.equal(received[0].mine,0)
assert.equal(received[0].content,hello.text)
assert.equal((await bob()).people[0].unread,false)
const replyText='Ready! 🦀'
const answer=await chat(b,hunter,{text:replyText,nonce:crypto.randomUUID(),after:received[0].seq})
assert.equal(answer.length,1);assert.equal(answer[0].mine,1)
assert.equal((await chat(next,owner,{after:received[0].seq}))[0].content,replyText)
for(let i=0;i<7;i++)await chat(b,hunter,{text:'hello',nonce:crypto.randomUUID()})
await chat(b,hunter,{text:'too fast',nonce:crypto.randomUUID()},429)
const ranks=async(metric,extra={})=>(await call('leaderboard',next,{owner,metric,...extra})).result
await call('leaderboard','',{owner,metric:'wins'},403)
await call('leaderboard',b,{owner,metric:'wins'},403)
for(const data of [{metric:'constructor'},{metric:'wins',offset:-1},{metric:'wins',friends:'false'}])await call('leaderboard',next,{owner,...data},400)
await call('runs',next,{...row,wins:34},409)
const totals=(await call('profile',next)).result.player.stats
for(const [metric,value] of Object.entries({escapes:totals.escapes,rate:+(100*totals.escapes/totals.runs).toFixed(1),wins:totals.wins,barons:totals.barons,miniBarons:4,fallen:5,bounties:2,wanted:5})){
 for(const friends of [true,false]){
  const {rows}=await ranks(metric,{friends})
  assert.equal(rows[0].score,value,metric)
  assert.equal(rows[0].position,1)
  assert.equal(rows[0].username,metric==='bounties'?'Pinchy':'CrabKing')
  if(metric==='wanted')assert.equal(rows[0].crab,fallen.name)
  assert(!JSON.stringify(rows).includes(owner))
  assert(!JSON.stringify(rows).includes(hunter))
 }
}
const publicCard=await ranks('wins',{player:'CrabKing'})
assert.deepEqual(publicCard.card,card)
assert.deepEqual(Object.keys(publicCard).sort(),['card','stats','username'])
assert.equal((await ranks('wins',{offset:30})).rows.length,0)
console.log('Eight leaderboard metrics, public cards, authentication and friends passed')
await bob('remove',pending)
assert.deepEqual((await ranks('bounties',{friends:true})).rows,[])
await call('leaderboard',next,{owner,metric:'bounties',friends:true,player:'Pinchy'},404)
await chat(b,hunter,{},403)
await chat(next,owner,hello,403)
assert.equal(sqlite.prepare('SELECT count(*) AS n FROM friend_messages').get().n,0)
assert.deepEqual(await online(),[])
await bob('card',pending,403)
assert.deepEqual((await alice()).people,[])
console.log('Friends search, access, requests, rename and removal passed')
for(let i=0;i<19;i++)await call('runs',b,{...row,owner:hunter,id:'rate'+i})
assert.equal((await ranks('rate')).rows.length,1)
await call('runs',b,{...row,owner:hunter,id:'rate19'})
assert.equal((await ranks('rate')).rows[0].score,100)
await call('username',third,{owner:other,username:'SameScore'})
for(let i=0;i<20;i++)await call('runs',third,{...row,owner:other,id:'tie'+i})
assert.deepEqual((await ranks('rate')).rows.map(x=>x.position),[1,1,3])
assert.equal((await ranks('rate',{friends:true})).rows.length,1)
// Equal scores straddle a page boundary. Alphabetical order is deterministic.
for(let i=0;i<32;i++){
 const key='standing'+i
 sqlite.prepare('INSERT INTO players(id,google_sub) VALUES (?,?)').run(key,key)
 sqlite.prepare('INSERT INTO player_names(owner,username) VALUES (?,?)').run(key,key)
 sqlite.prepare('INSERT INTO runs(owner,id,escaped,floor,wins,barons) VALUES (?, ?, 1,50,35,5)').run(key,'run')
}
const firstRanks=await ranks('escapes'),moreRanks=await ranks('escapes',{offset:firstRanks.next})
assert.equal(firstRanks.next,30)
assert.equal(moreRanks.next,null)
assert.equal(firstRanks.rows.at(-1).position,moreRanks.rows[0].position)
assert.equal(new Set([...firstRanks.rows,...moreRanks.rows].map(x=>x.username)).size,35)
assert.equal((await ranks('escapes',{friends:true})).rows.length,1)
console.log('Leaderboard pagination, cross-page ties and removed friends passed')
sqlite.exec('UPDATE sessions SET expires=0')
assert.equal((await call('profile',next)).result.player,null)
console.log('SQLite account tests passed with simulated Google identity')
