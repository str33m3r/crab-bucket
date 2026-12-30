const cookieName='__Host-crab',challenge='__Host-crab-login'
const cookie=(name,value,age)=>name+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+age
const random=()=>crypto.randomUUID()+crypto.randomUUID()
const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('')
async function ensureBounties(db){
 await db.prepare(`CREATE TABLE IF NOT EXISTS bounty_fights (
  ticket TEXT PRIMARY KEY, hunter TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  run TEXT NOT NULL, zone INTEGER NOT NULL, crab INTEGER NOT NULL REFERENCES crab_history(seq) ON DELETE CASCADE,
  defender TEXT NOT NULL, won INTEGER, claimed INTEGER NOT NULL DEFAULT 0,
  UNIQUE(hunter,run,zone), UNIQUE(hunter,run,defender))`).bind().run()
 await db.prepare('CREATE INDEX IF NOT EXISTS bounty_crab_results ON bounty_fights(crab,won,claimed)').bind().run()
 await db.prepare('CREATE INDEX IF NOT EXISTS bounty_defense ON bounty_fights(defender,won)').bind().run()
}
async function stats(db,owner){
 await ensureHistory(db);await ensureBounties(db)
 return db.prepare(`SELECT COUNT(*) runs, COALESCE(SUM(escaped),0) escapes, COALESCE(MAX(floor),0) best, COALESCE(SUM(wins),0) wins, COALESCE(SUM(barons),0) barons,
  (SELECT COALESCE(SUM(json_extract(data,'$.miniBarons')),0) FROM crab_history WHERE owner=?) miniBarons,
  (SELECT COUNT(*) FROM bounty_fights WHERE hunter=? AND won=1) bountyWins,
  (SELECT COUNT(*) FROM bounty_fights WHERE hunter=? AND won=0) bountyDeaths,
  (SELECT COUNT(*) FROM bounty_fights WHERE defender=? AND won=0) fallenWins,
  (SELECT COUNT(*) FROM bounty_fights WHERE hunter=? AND claimed=1) bountyItems
  FROM runs WHERE owner=?`).bind(owner,owner,owner,owner,owner,owner).first()
}
async function ensureHistory(db){
 await db.prepare('CREATE TABLE IF NOT EXISTS crab_history (seq INTEGER PRIMARY KEY, owner TEXT NOT NULL, id TEXT NOT NULL, escaped INTEGER NOT NULL, floor INTEGER NOT NULL, data TEXT NOT NULL, UNIQUE(owner,id), FOREIGN KEY(owner,id) REFERENCES runs(owner,id) ON DELETE CASCADE)').bind().run()
 await db.prepare('CREATE INDEX IF NOT EXISTS crab_history_page ON crab_history(owner,escaped,seq)').bind().run()
}
function validHistory(c){
 if(c?.sandDollars!==undefined&&(!Number.isSafeInteger(c.sandDollars)||c.sandDollars<0))return false
 const bonuses=c?.statBonuses
 if(bonuses!==undefined&&(!bonuses||typeof bonuses!=='object'||Array.isArray(bonuses)||Object.entries(bonuses).some(([k,v])=>!['Attack','Defense','HP','Speed','Dodge','Crit'].includes(k)||!Number.isFinite(v)||v<0)))return false
 const text=x=>typeof x==='string'&&x.length<=80&&!/[<>&"\x00-\x1f]/.test(x)
 const key=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)
 return c&&text(c.name)&&text(c.killer)&&text(c.cause)&&Number.isInteger(c.visual)&&c.visual>=0&&c.visual<16&&Number.isInteger(c.key)&&typeof c.giant==='boolean'&&Number.isSafeInteger(c.date)&&c.date>0&&c.date<8640000000000000&&Array.isArray(c.gear)&&c.gear.length===(c.visual===15?28:7)&&c.gear.every(x=>x===null||key(x))&&Array.isArray(c.mutations)&&c.mutations.length<=128&&c.mutations.every(key)
}
const ensureCards=db=>db.prepare('CREATE TABLE IF NOT EXISTS player_cards (owner TEXT PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE, data TEXT NOT NULL)').bind().run()
const ensureNames=db=>db.prepare('CREATE TABLE IF NOT EXISTS player_names (owner TEXT PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE, username TEXT NOT NULL UNIQUE COLLATE NOCASE)').bind().run()
function accountServer(verify){
 return {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname
 if(!path.startsWith('/api/'))return env.ASSETS.fetch(req)
 const db=env.DB,clientId=env.GOOGLE_CLIENT_ID||null,now=Date.now()
 const headers=new Headers({'cache-control':'private, no-store','x-content-type-options':'nosniff'})
 const reply=(data,status=200)=>Response.json(data,{status,headers})
 const fail=(status,error='request')=>reply({error},status)
 const get=name=>(req.headers.get('Cookie')||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(name+'='))?.slice(name.length+1)
 if(url.protocol!=='https:'||req.headers.get('Sec-Fetch-Site')==='cross-site')return fail(403)
 try{
 const session=get(cookieName),hash=session?await digest(session):null
 const owner=hash?(await db.prepare('SELECT owner FROM sessions WHERE digest=? AND expires>?').bind(hash,now).first())?.owner:null
 if(path==='/api/profile'&&req.method==='GET'){
  if(owner){
   await ensureNames(db)
   const name=await db.prepare('SELECT username FROM player_names WHERE owner=?').bind(owner).first()
   await ensureCards(db)
   const card=await db.prepare('SELECT data FROM player_cards WHERE owner=?').bind(owner).first()
   return reply({player:{id:owner,card:card?JSON.parse(card.data):null,username:name?.username??null,stats:await stats(db,owner)}})
  }
  if(!clientId)return reply({player:null})
  const old=get(challenge),nonce=/^[a-f0-9-]{72}$/.test(old||'')?old:random()
  headers.append('Set-Cookie',cookie(challenge,nonce,600))
  return reply({player:null,clientId,nonce})
 }
 if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||req.headers.get('Content-Type')!=='application/json')return fail(403)
 if(!['/api/login','/api/logout','/api/runs','/api/history','/api/bounty','/api/bounty-result','/api/card','/api/username'].includes(path))return fail(404)
 if(path==='/api/logout'){
  if(hash)await db.prepare('DELETE FROM sessions WHERE digest=?').bind(hash).run()
  headers.append('Set-Cookie',cookie(cookieName,'',0))
  return reply({ok:true})
 }
 const length=Number(req.headers.get('Content-Length'))
 if(length>8192)return fail(413)
 let raw='',count=0
 const decoder=new TextDecoder()
 if(req.body)for await(const part of req.body){
  count+=part.byteLength;if(count>8192)return fail(413)
  raw+=decoder.decode(part,{stream:true})
 }
 let body;try{body=JSON.parse(raw+decoder.decode())}catch{return fail(400)}
 if(!body)return fail(400)
 if(path==='/api/login'){
  const nonce=get(challenge)
  if(!clientId||!nonce||typeof body.credential!=='string')return fail(400,'cookie')
  let claims
  try{claims=await verify(body.credential,clientId)}catch(e){return fail(401,e.stage||'validation')}
  if(!claims.sub||claims.nonce!==nonce||claims.email_verified!==true||claims.azp&&claims.azp!==clientId)return fail(401,claims.nonce!==nonce?'expired':'account')
  const token=random(),expires=now+14*86400000
  const ops=[db.prepare('INSERT INTO players(id,google_sub) VALUES (?,?) ON CONFLICT(google_sub) DO NOTHING').bind(crypto.randomUUID(),claims.sub),
    db.prepare('DELETE FROM sessions WHERE expires<=? OR digest=?').bind(now,hash||''),
    db.prepare('INSERT INTO sessions(digest,owner,expires) SELECT ?,id,? FROM players WHERE google_sub=?').bind(await digest(token),expires,claims.sub)]
  try{await db.batch(ops)}catch{return fail(503,'database')}
  headers.append('Set-Cookie',cookie(challenge,'',0))
  headers.append('Set-Cookie',cookie(cookieName,token,14*86400))
  return reply({ok:true})
 }
 if(!owner||body.owner!==owner)return fail(403)
 if(path==='/api/bounty-result'){
  const {ticket,won,claimed}=body
  if(typeof ticket!=='string'||!/^[a-f0-9-]{36}$/.test(ticket)||typeof won!=='boolean'||typeof claimed!=='boolean'||claimed&&!won)return fail(400)
  await ensureHistory(db);await ensureBounties(db)
  // A retry may confirm loot later, but cannot reverse a settled battle.
  const saved=await db.prepare(`UPDATE bounty_fights SET won=?,claimed=max(claimed,?)
   WHERE ticket=? AND hunter=? AND defender<>? AND (won IS NULL OR won=?) RETURNING won`)
   .bind(+won,+claimed,ticket,owner,owner,+won).first()
  if(!saved)return fail(409,'conflict')
  return reply({stats:await stats(db,owner)})
 }
 if(path==='/api/bounty'){
  const {floors,skip=[],run}=body
  if(run!==undefined&&(typeof run!=='string'||!/^[a-zA-Z0-9_.-]{1,90}$/.test(run)))return fail(400)
  if(!Array.isArray(floors)||!floors.length||floors.length>9||floors.some(f=>!Number.isInteger(f)||f<1||f>49||f%10===0||Math.floor((f-1)/10)!==Math.floor((floors[0]-1)/10))||!Array.isArray(skip)||skip.length>4||skip.some(v=>typeof v!=='string'||!/^[a-f0-9]{64}$/.test(v)))return fail(400)
  await ensureHistory(db);await ensureNames(db)
  await db.prepare('CREATE INDEX IF NOT EXISTS bounty_floors ON crab_history(escaped,floor)').bind().run()
  const {results}=await db.prepare(`SELECT h.seq,h.owner,h.data,h.floor,n.username FROM crab_history h JOIN player_names n ON h.owner=n.owner
   WHERE h.escaped=0 AND h.owner<>? AND h.floor BETWEEN ? AND ? AND json_extract(h.data,'$.bounty')=1
   ORDER BY random() LIMIT 20`).bind(owner,Math.min(...floors)-2,Math.max(...floors)+2).all()
  for(const row of results){
   // A viewer-specific key keeps renames from repeating a rival without disclosing account IDs.
   const rivalKey=await digest(owner+':'+row.owner)
   if(skip.includes(rivalKey))continue
   const c=JSON.parse(row.data)
   if(!floors.some(f=>Math.abs(row.floor-f)<=2)||!validHistory(c)||c.bounty!==true||!c.gear.some(Boolean)||!c.statBonuses||!Number.isSafeInteger(c.gearSeed)||c.mutations.length>40||Object.values(c.statBonuses).some(v=>v>row.floor*30)||!Number.isSafeInteger(c.sandDollars)||c.sandDollars>10000)continue
   const {name,visual,key,gear,giant,mutations,statBonuses,sandDollars,gearSeed}=c
   let ticket
   if(run){
    await ensureBounties(db)
    const zone=Math.floor((floors[0]-1)/10)
    const issued=await db.prepare('INSERT INTO bounty_fights(ticket,hunter,run,zone,crab,defender) VALUES (?,?,?,?,?,?) ON CONFLICT DO NOTHING RETURNING ticket').bind(crypto.randomUUID(),owner,run,zone,row.seq,row.owner).first()
    if(!issued)continue
    ticket=issued.ticket
   }
   return reply({match:{ticket,rivalKey,format:'Crab Bucket 1',username:row.username,floor:row.floor,name,visual,key,gear,giant,mutations,statBonuses,sandDollars,gearSeed}})
  }
  return reply({match:null})
 }
 if(path==='/api/history'){
  const {before=Number.MAX_SAFE_INTEGER,escaped=false}=body
  if(!Number.isSafeInteger(before)||before<1||typeof escaped!=='boolean')return fail(400)
  await ensureHistory(db)
  await ensureBounties(db)
  const totals=await db.prepare('SELECT COUNT(*) total,MAX(floor) best,AVG(floor) average FROM crab_history WHERE owner=? AND escaped=?').bind(owner,+escaped).first()
  const {results}=await db.prepare(`SELECT seq,floor,data,
   (SELECT COUNT(*) FROM bounty_fights WHERE crab=h.seq AND won IS NOT NULL) encounters,
   (SELECT COUNT(*) FROM bounty_fights WHERE crab=h.seq AND won=0) victories,
   (SELECT COUNT(*) FROM bounty_fights WHERE crab=h.seq AND claimed=1) rewards
   FROM crab_history h WHERE owner=? AND escaped=? AND seq<? ORDER BY seq DESC LIMIT 31`).bind(owner,+escaped,before).all()
  const rows=results.slice(0,30).map(r=>({...JSON.parse(r.data),floor:r.floor,...(r.encounters?{defense:{encounters:r.encounters,victories:r.victories,rewards:r.rewards}}:{})}))
  return reply({rows,totals,next:results.length>30?results[29].seq:null})
 }
 if(path==='/api/card'){
  const {species,gear,bg,skin}=body.card||{}
  if(!Number.isInteger(species)||species<0||species>=16||![0,1,2].includes(bg)||![0,1].includes(skin)||!Array.isArray(gear)||gear.length!==7||gear.some(id=>id!==null&&(typeof id!=='string'||!/^[a-z0-9_]{1,60}$/.test(id))))return fail(400)
  await ensureCards(db)
  await db.prepare('INSERT INTO player_cards(owner,data) VALUES (?,?) ON CONFLICT(owner) DO UPDATE SET data=excluded.data').bind(owner,JSON.stringify({species,gear,bg,skin})).run()
  return reply({ok:true})
 }
 if(path==='/api/username'){
  const {username}=body
  if(typeof username!=='string'||!/^[A-Za-z0-9_]{1,20}$/.test(username))return fail(400,'invalid')
  await ensureNames(db)
  const saved=await db.prepare('INSERT INTO player_names(owner,username) SELECT ?,? WHERE NOT EXISTS (SELECT 1 FROM player_names WHERE username=? AND owner<>?) ON CONFLICT(owner) DO UPDATE SET username=excluded.username RETURNING username').bind(owner,username,username,owner).first()
  return saved?reply(saved):fail(409,'taken')
 }
 const {id,escaped,floor,wins,barons}=body
 if(typeof id!=='string'||!/^[0-9a-zA-Z_.-]{1,90}$/.test(id)||typeof escaped!=='boolean'||![wins,barons,floor].every(Number.isInteger)||floor<1||floor>50||escaped&&floor!==50||wins<0||wins>floor-(escaped?0:1)||barons<0||barons>Math.min(wins,Math.floor(floor/10)))return fail(400)
 // Browser results belong to personal profiles only. Never feed these records to ranked play.
 const insert=db.prepare('INSERT INTO runs(owner,id,escaped,floor,wins,barons) VALUES (?,?,?,?,?,?) ON CONFLICT(owner,id) DO NOTHING').bind(owner,id,+escaped,floor,wins,barons)
 if(body.crab!==undefined){
  if(!validHistory(body.crab))return fail(400)
  const {miniBarons=0}=body.crab
  if(!Number.isInteger(miniBarons)||miniBarons<0||miniBarons>Math.min(10,wins-barons))return fail(400)
  await ensureHistory(db)
  const snapshot=db.prepare('INSERT INTO crab_history(owner,id,escaped,floor,data) SELECT owner,id,escaped,floor,? FROM runs WHERE owner=? AND id=? AND escaped=? AND floor=? ON CONFLICT(owner,id) DO NOTHING').bind(JSON.stringify(body.crab),owner,id,+escaped,floor)
  const verifySave=db.prepare('SELECT 1 AS saved FROM crab_history WHERE owner=? AND id=? AND escaped=? AND floor=?').bind(owner,id,+escaped,floor)
  await db.batch([insert,snapshot])
  if(!(await verifySave.first())?.saved)return fail(409,'conflict')
 }else await insert.run()
 return reply({stats:await stats(db,owner),archived:body.crab!==undefined})
 }catch{return fail(503)}
 }}
}

let cached
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0))
const jsonPart=s=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes(s)))
async function verifyGoogle(token,audience){
 let stage='format';try{
 const [head,payload,sig,extra]=token.split('.')
 if(extra!==undefined||!sig)throw Error()
 const h=jsonPart(head)
 if(h.alg!=='RS256'||typeof h.kid!=='string'||h.crit||h.b64!==undefined)throw Error()
 stage='certificates'
 if(!cached||cached.until<Date.now()){
  const r=await fetch('https://www.googleapis.com/oauth2/v3/certs',{redirect:'manual'})
  if(!r.ok)throw Error()
  const keys=(await r.json()).keys
  const seconds=Number(r.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1]||60)
  cached={keys,until:Date.now()+1000*Math.min(600,seconds)}
 }
 const jwk=cached.keys.find(k=>k.kid===h.kid&&k.alg==='RS256'&&k.use==='sig'&&k.kty==='RSA')
 if(!jwk)throw Error()
 stage='import'
 const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify'])
 stage='signature'
 if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,bytes(sig),new TextEncoder().encode(head+'.'+payload)))throw Error()
 const c=jsonPart(payload),now=Date.now()/1000
 stage=c.aud!==audience?'client':c.nbf>now?'early':c.iat>now+30||c.iat<now-600?'clock':'claims'
 if(!['accounts.google.com','https://accounts.google.com'].includes(c.iss)||c.aud!==audience||typeof c.sub!=='string'||!Number.isInteger(c.exp)||!Number.isInteger(c.iat)||c.exp<=now||c.iat>now+30||c.iat<now-600||c.nbf!==undefined&&(!Number.isInteger(c.nbf)||c.nbf>now))throw Error()
 return c
 }catch{throw {stage}}
}
export default accountServer(verifyGoogle)
