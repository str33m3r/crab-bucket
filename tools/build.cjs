// Build both distributions from one template and one versioned catalog.
const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
const assert = require('node:assert/strict')
process.chdir(path.join(__dirname, '..'))
const read = file => fs.readFileSync(file, 'utf8')
const version = read('VERSION').trim()
assert.match(version, /^\d+\.\d+\.\d+$/)
const catalog = JSON.parse(read('data/catalog.json'))
const order = read('src/order.txt').trim().split(/\s+/)
assert.deepEqual([...order].sort(), fs.readdirSync('src').filter(f => f.endsWith('.js')).sort(),
  'List every script in src/order.txt exactly once')

// Keep the shipped 0.33.73 whitespace so the cleanup can be verified byte for byte.
const gaps = {'models.js':2,'renderer.js':2,'combat.js':4,'hud.js':4,'rewards.js':3,'input.js':3}
const scripts = order.map((file,i) => {
  const gap = i ? (gaps[file] ?? 1) : 0
  return '\n'.repeat(gap) + read('src/'+file).replaceAll('\r\n','\n')
}).join('')
const code = 'const master=' + JSON.stringify(catalog) + ';\n' + scripts
new Function(code)
const template = read('src/index.html')
const css = '\n' + read('src/style.css') + '\n'.repeat(23)
const offline = template.replace('{{VERSION}}',version)
  .replace('{{CSS}}',()=>css).replace('{{JS}}',()=>'\n'+code+'\n')
assert(offline.includes('<html lang=en>') && offline.includes('id="gameVersion">'+version+'<'))
assert(!/\{\{(CSS|JS|VERSION)\}\}/.test(offline))
const online = offline.replace('<html lang=en>', '<html lang=en data-accounts>')
const worker = ['server.mjs','pages-auth.mjs'].map(file =>
  read('cloud43/'+file).replace('export function accountServer','function accountServer')
).join('\n')

const outputs = {
  site: {'index.html':online, '_worker.js':worker,
    'field-guide.html':read('cloud43/static/field-guide.html'),
    'attack-bars.html':read('cloud43/static/attack-bars.html')},
  friends: {'Crab Bucket.html':offline, 'How to Play.txt':read('docs/friends.txt').replace('{{VERSION}}',version)}
}
for(const [folder,files] of Object.entries(outputs)){
  const dir = 'dist/'+folder
  fs.mkdirSync(dir,{recursive:true})
  for(const name of fs.readdirSync(dir)){
    assert(Object.hasOwn(files,name) && fs.lstatSync(path.join(dir,name)).isFile(),
      'Unexpected output path. Move it aside before building: '+dir+'/'+name)
  }
  for(const [name,contents] of Object.entries(files)){
    const file = path.join(dir,name)
    fs.writeFileSync(file,contents)
    // Give ZIP entries a stable timestamp.
    fs.utimesSync(file,946684800,946684800)
  }
}
const archive = 'Crab-Bucket-Friends-v'+version+'.zip'
const cwd = path.resolve('dist/friends')
const options = {cwd,env:{...process.env,TZ:'UTC'},stdio:'inherit'}
const tmp = fs.mkdtempSync(path.resolve('dist/.pack-'))
try{
  const target = path.join(tmp,archive)
  if(process.platform==='win32'){
    execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',
      "$ErrorActionPreference='Stop'; Compress-Archive -LiteralPath 'Crab Bucket.html','How to Play.txt' -DestinationPath $env:CB_ARCHIVE"],
      {...options,env:{...options.env,CB_ARCHIVE:target}})
  }else{
    execFileSync('zip',['-Xq',target,...Object.keys(outputs.friends)],options)
  }
  fs.renameSync(target,path.resolve('dist',archive))
}finally{
  fs.rmSync(tmp,{recursive:true,force:true})
}
console.log('Built dist/site and dist/'+archive)
