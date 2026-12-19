const fs=require('fs'),check=require('node:assert/strict')
const mock=fs.readFileSync('tests/simulation.txt','utf8').split('// GAME CODE')[0]
const game=fs.readFileSync('dist/Crab-Bucket-v'+fs.readFileSync('VERSION','utf8').trim()+'.html','utf8').split('<script>')[1].split('</script>')[0]
new Function('check',mock+`
const keys=[]
window.addEventListener=(name,fn,capture)=>{if(name==='keydown')capture?keys.unshift(fn):keys.push(fn)}
`+game+`
const press=(key,options={})=>{
 let stopped=false
 for(const f of keys){
  f({key,code:key===' '?'Space':'',target:{},preventDefault:stub,stopImmediatePropagation(){stopped=true},...options})
  if(stopped)break
 }
}
for(const id of ['route','runMenu']){
 const el=$(id)
 el.showModal=()=>el.open=true
 el.close=()=>el.open=false
}
$('runResume').focus=stub
$('mapBack').onclick=()=>$('route').close()
$('gearTab').setAttribute=$('mutTab').setAttribute=stub
showRoute=()=>$('route').showModal()
startJourney(true,42)
press('s');check.ok(!$('route').open&&bagOpen)
press('f');check.equal(state,'ready')
journey.routePicked=true
journey.path.push(floorNodes(1)[0])
journey.bag.splice(19,3,'heal','ice','ink')
press('m');check.ok($('route').open)
check.ok(!floorNodes(1).some(availableNode))
press('s')
journey.bag.fill(null,7,19)
pair[0].h=80
press('1');check.ok(pair[0].h>80);check.equal(journey.bag[19],null)
press('2');check.equal(journey.bag[20],'ice')
closePack()
press('3');check.ok(pair[0].caffeine>0);check.equal(journey.bag[21],null)
journey.bag[19]='bubble_wrap';ui();$(buttons[0]).click();check.ok(pair[0].barrier>0)
journey.bag.splice(19,3,'heal','ice','ink');ui()
press('f',{ctrlKey:true});check.equal(state,'ready')
press('F');check.equal(state,'live')
press('Escape');check.ok($('runMenu').open)
press('1');check.ok(!used[0])
press('Escape')
press('s');press('m');check.ok(!bagOpen&&!$('route').open)
for(const k of ['1','2','3'])press(k)
check.deepEqual(used,[true,true,true])
for(const action of ['click','space']){
 state='done';pair[1].h=0;pair[0].h=10;ui();captureFight();startReplay()
 check.ok(replay&&!$('go').disabled&&!$('go').hidden)
 if(action==='click')$('go').click();else press(' ')
 check.ok(!replay&&state==='done'&&pair[1].h===0)
}
`)(check)
console.log('Hotkeys and replay skip passed')
