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
