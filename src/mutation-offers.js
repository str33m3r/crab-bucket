// Roll the tier first, then choose uniformly within it. No origin bonuses.
const mutationWeights={Common:54,Rare:32,Epic:11,Legendary:2.5,Mythic:.5}
function mutationDraw(remaining,seed){
 const tiers=Object.entries(mutationWeights).map(([name,w])=>({w,rows:remaining.filter(m=>m.Rarity===name)})).filter(t=>t.rows.length)
 const pool=[]
 function random(){seed=appearanceMix(seed+0x9e3779b9);return (seed>>>0)/4294967296}
 while(tiers.length&&pool.length<3){
  let ticket=random()*tiers.reduce((sum,t)=>sum+t.w,0)
  const tier=tiers.find(t=>(ticket-=t.w)<0)||tiers.at(-1)
  pool.push(...tier.rows.splice(Math.floor(random()*tier.rows.length),1))
  if(!tier.rows.length)tiers.splice(tiers.indexOf(tier),1)
 }
 return pool
}
function offerMutation(){
 const pool=mutationDraw(rewardMutations(),journey.lootSeed^Math.imul(journey.floor,0x726bd1))
 if(!pool.length){if(journey.clam==='room')return finishTreasure();journey.clam=false;checkpoint();showRoute();return}
 panelLoot(journey.clam==='room'?'Darwin’s Clam':'Milestone · Free Mutation','Choose one permanent mutation. It stays active for this run.',
 '<div class="rewardBody"><div><div class="lootGrid">'+pool.map(m=>'<button class="lootCard" data-evolve="'+m.ID+'">'+mutationLogo(m.ID)+'<b>'+displayName(m.Name)+'</b><strong>'+rarityTag(m.Rarity)+'</strong><span>'+m.Description+'</span></button>').join('')+'</div>'+(journey.clam==='room'?'<button class="skipLoot" data-pass-clam>Skip</button>':'')+'</div>'+inspectInventory()+'</div>')
}
