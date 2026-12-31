// One command for contributors and CI. Never deploys or connects to production.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {execFileSync} = require('node:child_process')
const {createHash} = require('node:crypto')
const os = require('node:os')
process.chdir(path.join(__dirname,'..'))
const run = (...args) => execFileSync(process.execPath,args,{stdio:'inherit'})
const read = file => fs.readFileSync(file,'utf8')
const version = read('VERSION').trim()
run('tools/build.cjs')
assert.equal(read('README.md').split('\n')[0],'# Crab Bucket v'+version)
assert(read('CHANGELOG.md').split('\n').find(line=>line.startsWith('## '))?.startsWith('## '+version+' '))
const offline = read('dist/friends/Crab Bucket.html')
const web = read('dist/site/index.html')
assert.equal(web.replace('<html lang=en data-accounts>','<html lang=en>'),offline)
assert(!offline.includes('<html lang=en data-accounts>'))
const markup = offline.split('<script>')[0]
assert(!/<(?:script|img|link)\b[^>]*\s(?:src|href)=(?!["']?data:)/i.test(markup),
  'Offline HTML must embed its assets')
const zip = path.resolve('dist/Crab-Bucket-Friends-v'+version+'.zip')
const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'crab-zip-test-'))
try{
  if(process.platform==='win32'){
    execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',
      "$ErrorActionPreference='Stop'; Expand-Archive -LiteralPath $env:CB_ARCHIVE -DestinationPath $env:CB_EXTRACT"],
      {env:{...process.env,CB_ARCHIVE:zip,CB_EXTRACT:tmp}})
  }else execFileSync('unzip',['-q',zip,'-d',tmp])
  assert.deepEqual(fs.readdirSync(tmp).sort(),['Crab Bucket.html','How to Play.txt'])
  for(const file of fs.readdirSync(tmp)){
    assert(fs.readFileSync(path.join(tmp,file)).equals(fs.readFileSync('dist/friends/'+file)),file)
  }
}finally{
  fs.rmSync(tmp,{recursive:true,force:true})
}
// Pin the verified milestone without preventing intentionally versioned changes.
const snapshot='tests/milestone-'+version+'.json'
if(fs.existsSync(snapshot)){
  const manifest=JSON.parse(read(snapshot))
  assert.deepEqual(fs.readdirSync('dist/site').sort(),Object.keys(manifest).sort())
  for(const [file,expected] of Object.entries(manifest)){
    const actual=createHash('sha256').update(fs.readFileSync('dist/site/'+file)).digest('hex')
    assert.equal(actual,expected,'Unexpected release drift in '+file)
  }
}
console.log('Website, offline HTML and extracted Friends archive verified')
const checks=fs.readdirSync('.').filter(n=>/^test.*\.cjs$/.test(n)).sort()
for(const file of [...checks,'cloud43/test.mjs','cloud43/verify44.mjs']){
  console.log('Testing '+file)
  run(file)
}
console.log('All '+(checks.length+2)+' suites passed')
run('tools/balance.cjs')
