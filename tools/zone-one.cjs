const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8')
const html=read('dist/site/index.html'),master=JSON.parse(html.split('const master=')[1].split(';\n')[0])
function part(file,a,b){
 const s=read('src/'+file+'.js'),i=s.indexOf(a),j=b===undefined?s.length:s.indexOf(b,i)
 if(i<0||j<i)throw Error(a)
 return s.slice(i,j)
}
const localStorage={getItem:()=>null},$=()=>({})
let sim=0,recovery=null
const swing=()=>0,beep=()=>{},cue=()=>{},build=()=>{},deadModel=build,spirit=build,ui=build,checkpoint=build,healingPalette=()=>['','','#55eeee']
// Use complete rule files wherever possible. Skip DOM and audio setup in the simulator.
const source=[
 part('models','const {sin','function build('),
 read('src/species.js'),
 part('items','let seed=42','function swap('),
 part('comparison','function damageRate','function movesFor'),
 read('src/statuses.js'),
 read('src/routes.js'),
 read('src/combat.js'),
 part('battle-setup','let clock=','function startAudio'),
 part('battle-setup','function makeActor','var recovery=null'),
 part('battle-setup','function roll()'),
 read('src/battle-tick.js')
].join('\n')
const historyFrames=[],captureFight=()=>{}
const rewards=[
 part('clamazon','function shopStock','function tradeItem'),
 part('journey','const runStats','function displayRun'),
 part('rewards','function victoryPay','function finishFloor'),
 part('mutation-offers','const mutationWeights','function offerMutation')
].join('\n')
function simulate(){
 const N=Number(process.argv[2]||500)
 const upgrade=process.argv.includes('--upgrade')
 const full=process.argv.includes('--full'),limit=full?50:10
 const flatTrials=['flat','flatScale','heart50','heart50Scale']
 const trial=process.argv.find(x=>x.startsWith('--trial='))?.slice(8)
 if(trial&&(!full||!upgrade||![...flatTrials,'upgrade','heal','scale','turtle','noRegen','both','bothNoRegen'].includes(trial)))throw Error('Invalid experiment')
 const heal=['heal','both','bothNoRegen'].includes(trial)
 const scale=['flatScale','heart50Scale','scale','both','bothNoRegen'].includes(trial)
 const before=process.argv.includes('--before')
 if(before||trial)regularEnemyFactor=()=>1
 // Disable an effect while keeping its place in the mutation draw.
 const omit=process.argv.find(x=>x.startsWith('--omit-effect='))?.slice(14)
 if(omit&&(!full||!upgrade||before||trial||!master.MutationEffects.some(r=>r['Mutation ID']===omit)))throw Error('Invalid effect test')
 const logs=[]
 for(const old of (full?[false]:[true,false])){
  if(old){master.Turtle[0].ATK=5;master.Combat[10].HP=55}
  else Object.assign(master,JSON.parse(html.split('const master=')[1].split(';\n')[0]))
  if(omit)master.MutationEffects=master.MutationEffects.filter(r=>r['Mutation ID']!==omit)
  if(before||old||trial&&trial!=='turtle')master.Combat[14].HP=master.Turtle[0].HP=70
  if(['noRegen','bothNoRegen'].includes(trial))master.MutationEffects=master.MutationEffects.filter(x=>x['Mutation ID']!=='tide_pool')
  for(const i of (trial==='turtle'?[14]:old?[10,14]:Array.from({length:16},(_,i)=>i))){
   const reached=Array(limit+1).fill(0)
   for(let j=0;j<N;j++){
    seed=appearanceMix(97007+j)>>>0
    const bag=Array(i===15?28:22).fill(null)
    journey={mysteryVersion:5,fresh:true,visual:i,k:0,seed,appearanceSeed:seed,speciesRun:true,lootSeed:appearanceMix(seed^0x5be19021),bag,stats:{},cash:0,mutations:[],floor:1,path:[]}
    grantStarter(journey)
    if(i===8)bag.splice(0,7,...royalGear(seed))
    const player=()=>stats(0,bag)
    journey.hp=player().maxHP
    const heals=[],consumed=[]
    function takeHeal(id){
     if(!upgrade||!['Heal','Coffee','Regen'].includes(definitions[id]?.Effect)||heals.length>=3)return false
     heals.push(id)
     return true
    }
    function equip(id){
     if(!definitions[id]?.Slot)return false
     let slot=equipTargets(id).find(k=>!bag[k]&&canPlace(bag,id,k))
     if(upgrade){
      const score=s=>damageRate(s)*s.maxHP*(100+s.def)/Math.max(.15,1-s.dodge)
      let best=score(player())
      slot=undefined
      for(const k of equipTargets(id)){
       if(!canPlace(bag,id,k))continue
       const next=bag.slice();next[k]=id
       const value=score(stats(0,next))
       if(value>best){slot=k;best=value}
      }
     }
     if(slot==null)return false
     const before=player().maxHP
     bag[slot]=id
     journey.hp=Math.max(1,journey.hp+player().maxHP-before)
     return true
    }
    function evolve(f){
       const m=mutationDraw(rewardMutations(),journey.lootSeed^Math.imul(f,0x726bd1))[0]
       if(m){
        const before=player().maxHP
        journey.mutations.push(m.ID)
        journey.hp+=player().maxHP-before
       }
    }
    const fights=[]
    for(let f=1;f<=limit;f++){
     reached[f-1]++
     const priorMax=player().maxHP
     journey.floor=f
     if(f>1&&f%10===1){
      if(journey.mutations.includes('starter_adaptive_evolution'))journey.hp+=player().maxHP-priorMax
      evolve(f)
     }
     journey.routePicked=false
     const priority=n=>n.mystery?-1:n.clam?5:n.recover?4:n.room==='shop'?-2:n.room?3:n.elite?0:1
     const node=floorNodes(f).filter(availableNode).sort((a,b)=>priority(b)-priority(a))[0]
     journey.path.push(node);journey.routePicked=true
     if(node.room){
      // This strategy avoids mysteries and declines optional trades.
      if(['witch','pearl','casino','smith','wreck','idol','buried'].includes(node.room))continue
      if(node.clam){
       evolve(f)
      }else if(node.room!=='shop'&&journey.cash>=node.price){
       journey.cash-=node.price
       const o=floorOffer(node.room==='locked')
       const gear=node.room!=='find'||(((journey.lootSeed>>>5)^f)&1)
       const taken=gear&&equip(o.gear)
       if(node.room==='locked'||!taken&&(node.room!=='find'||!gear))takeHeal(o.supply)
       if(o.bonus&&!equip(o.bonus))takeHeal(o.bonus)
      }
      continue
     }
     const rival=enemyBag(node.k,node)
     pair=[makeActor(0,bag,player(),runLook(journey)),makeActor(node.k,rival,foeStats(node.k,f),runLook(journey,true))]
     // Reduce regular enemy HP and attack by 5 percentage points per zone after the first.
     if(scale&&!node.elite&&f>10){
      const factor=1-.05*zoneIndex(),enemy=pair[1]
      enemy.h=enemy.maxHP=Math.max(1,Math.round(enemy.maxHP*factor))
      enemy.atk=enemy.atk.map(x=>x?Math.max(1,Math.round(x*factor)):0)
     }
     pair[0].h=Math.min(journey.hp,pair[0].maxHP)
     pair[0].barrier=journey.preFight?.barrier||0
     const startHP=pair[0].h
     t=0;state='live';rng=(seed+31337*f)>>>0;fx=[];used=[];recovery=null
     for(let step=0;state==='live'&&step<1810;step++){
      if(heals.length&&!recovery&&!pair[0].silence&&pair[0].maxHP-pair[0].h>=Math.min(22,pair[0].maxHP*.35)){
       const id=heals.shift(),chain=new Set()
       consumed.push(id)
       applyPower(0,definitions[id],chain);trigger(0,'Item',chain)
      }
      tick()
      if(recovery?.rider)releaseRider()
      else if(recovery){pair.forEach(restoreFossil);recovery=null;finishTick()}
     }
     if(state!=='done')throw Error('timeout')
     if(full){
      const role=node.baron?'Baron':node.elite?'Mini-Baron':'Regular'
      fights.push([f,role,encounterName(node),startHP,pair[0].maxHP,pair[0].h])
      if(pair[0].h<=0||f===limit)logs.push({species:bodies[i][0],seed,fights,consumed,equipment:wornItems(bag).filter(Boolean),mutations:journey.mutations,stats:journey.stats})
     }
     if(pair[0].h<=0)break
     if(f===limit){if(!node.baron)throw Error('Missing Baron');reached[limit]++;break}
     if(!node.baron||!trial||trial.startsWith('heart50'))awardHeart()
     saveVictoryHealth()
     // Historical comparison trials predate victory barrier carryover.
     if(trial)delete journey.preFight
     if(node.baron&&(heal||trial?.startsWith('flat'))){
      const amount=heal?Math.round(pair[0].maxHP*.25):50
      journey.hp=Math.min(pair[0].maxHP,pair[0].h+amount)
     }
     const o=floorOffer()
     if(o.drop)equip(o.drop)
     if(!(journey.hp<player().maxHP*.75&&takeHeal(o.supply))&&!equip(o.gear)){
      for(const [key,gain] of [[o.stat,o.gain],[o.extra,1]])if(key){
       journey.stats[key]=(journey.stats[key]||0)+gain
       if(key==='HP')journey.hp+=gain
      }
     }
     journey.cash+=o.pay
     bankChainBarrier(o.pay)
    }
   }
   console.log(old?'Prior':'Local',bodies[i][0],reached.filter((_,k)=>!full||k%10===0).join(' '))
  }
 }
 if(full){
  if(logs.length!==(trial==='turtle'?1:16)*N)throw Error('Incomplete results')
  fs.writeFileSync(omit?'dist/crab-without-'+omit+'.json':before?'dist/crab-before.json':trial?'dist/crab-'+trial+'.json':upgrade?'dist/crab-current.json':'dist/crab-full.json',JSON.stringify(logs))
 }
}
function runSimulation(fn){
 eval(source+'\n'+rewards+'\n('+fn.toString()+')()')
}
if(require.main===module)runSimulation(simulate)
module.exports=runSimulation
