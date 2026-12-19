const namedMeshes=new Set(['dock_mallet','ship_anchor','gigantism',"hat","glove","spoon","fork","shell","boot","pearl","pot_lid","bottle_cap","rubber_bands","sea_glass","cork_float","cocktail_pick","soup_ladle","rusty_fork","lunch_tray","tin_can","sardine_tin","pull_tab","hot_pepper","golden_slipper","heal","ice","ink","bubble_wrap","old_sardine","hot_sauce","jawbreaker","lobster_roll","royal_jelly","sticky_taffy","sour_lemon","vinegar","pocket_sand","kelp_juice","sea_urchin"])
const specialGear=new Set('dock_mallet ship_anchor bottle_cap tin_can sardine_tin pot_lid golden_slipper rubber_bands hot_pepper sea_glass cork_float pull_tab lunch_tray cocktail_pick rusty_fork soup_ladle'.split(' '))
function meshCenter(faces){
 const pts=faces.flatMap(f=>f.slice(0,3))
 return [0,1,2].map(i=>{const v=pts.map(p=>p[i]);return (min(...v)+max(...v))/2})
}
function gearShape(id,{box,sweep,rod,pincer,tri}){
 const steel='b5cede',rim='f9ffff',gold='ffbf12',red='ef2935',navy='233952',green='50c532'
 const round=!id.startsWith('map')&&!['ice','sea_glass'].includes(id)
 // Rounded rectangle, with a small bevel along the front and back edges.
 function panel([x,y,z],w,h,d,color){
  const radius=Math.min(w,h)*.28,b=Math.min(d*.48,radius*.38)
  let last
  for(const [depth,inset] of [[-d,b],[b-d,0],[d-b,0],[d,b]]){
   const edge=[]
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const t=(i+j/3)*PI/2
    edge.push([x+(i===0||i===3?1:-1)*(w-radius)+(radius-inset)*cos(t),y+(i<2?1:-1)*(h-radius)+(radius-inset)*sin(t),z+depth])
   }
   for(let i=0;i<16;i++){
    const k=(i+1)%16
    if(last){tri(last[i],last[k],edge[i],color);tri(edge[i],last[k],edge[k],color)}
    else tri([x,y,z+depth],edge[k],edge[i],color)
    if(depth===d)tri([x,y,z+depth],edge[i],edge[k],color)
   }
   last=edge
  }
 }
 const can=(y,t,r,c,n=round?28:10)=>sweep([0,y,0],[0,t,0],[[0,r],[1,r]],n,c)
 const gem=(x,y,z,r,h,c)=>sweep([x,y-h,z],[x,y+h,z],round?Array.from({length:10},(_,i)=>[(1-cos(i*PI/9))/2,r*Math.max(.01,sin(i*PI/9))]):[[0,.3*r],[.36,r],[.72,.86*r],[1,.27*r]],round?16:7,c)
 const ring=(x,y,z,w,h,r,c)=>{const n=round?36:10,pt=i=>[x+w*cos(i*2*PI/n),y+h*sin(i*2*PI/n),z];for(let i=0;i<n;i++)rod(pt(i),pt(i+1),r,r,c)}
 switch(id){
 case 'dock_mallet':
  can(-.76,1.51,.134,'844021',8)
  for(let j=0;j<5;j++)can(-.57+j*.18,-.49+j*.18,.149,'fea928',8)
  sweep([-.82,1.41,0],[.82,1.41,0],[[0,.39],[.08,.48,.48,'d2edfc'],[.18,.48,.48,'6c4537'],[.82,.48,.48,'bb6838'],[.92,.48,.48,'d2edfc'],[1,.39]],16,steel)
  box([0,1.41,.46],.2,.2,.055,gold)
  break
 case 'ship_anchor':
  can(-.85,1.76,.19,navy,8)
  ring(0,-1.12,0,.32,.32,.105,gold)
  box([0,-.51,0],.75,.092,.11,gold)
  for(const side of [-1,1]){
   const p=[side*.85,1.52,0],q=[side*1.13,1.02,0]
   rod([0,1.68,0],p,.24,.22,navy);rod(p,q,.22,.135,steel)
   sweep(q,[side*1.25,.52,0],[[0,.34],[1,.012]],4,gold)
  }
  gem(0,1.65,.17,.22,.24,gold)
  break
 case 'gigantism':
  pincer(1,false,{claw:'ee3522',tip:'ff8426'},(d,e,z)=>[2.25*(.96*e+.398*z),2.25*(1.3632*z-.28*e),-2.25*d])
  break
 case 'toxic_touch':case 'venom_gland':case 'paper_cut':case 'razor_tips':case 'deadeye':case 'tide_pool':case 'spiteful_shell':case 'buying_power':case 'feeding_frenzy':
 case 'over_shell':case 'steady_shell':case 'big_pincers':case 'snack_tank':case 'sand_skater':case 'shell_cement':case 'lucky_snap':case 'side_hustle':case 'double_stuffed':{
  const bun='ffad3a',aqua='24d6db',coral='ff463a',berry='b667ef'
  if(id==='toxic_touch'||id==='venom_gland'){
   gem(0,-.14,0,.83,.74,id==='toxic_touch'?green:'ad51ec')
   if(id==='toxic_touch')for(const x of [-1,1])rod([x*.23,.15,0],[x*.55,.94,0],.3,.02,green)
   else {
    can(.34,.69,.26,green);can(.66,.82,.36,rim)
    for(const x of [-1,1])rod([x*.26,-.33,.8],[-x*.26,.07,.8],.072,.072,rim)
   }
  }else if(id==='paper_cut'||id==='razor_tips'){
   if(id==='paper_cut')box([0,0,0],.7,.8,.09,rim)
   else for(const x of [-1,0,1])rod([x*.48,-.6,0],[x*.66,1,0],.34,.02,steel)
   sweep([0,-.86,.28],[0,.52,.28],[[0,.09],[.06,.31],[.18,.46],[.32,.51],[.46,.47],[.7,.27],[1,.015]],20,red)
  }else if(id==='deadeye'){
   sweep([0,0,.2],[0,0,.71],[[0,.76],[.18,.84],[.88,.84],[1,.79]],36,rim)
   ring(0,0,.73,.59,.59,.074,red)
   sweep([0,0,.71],[0,0,.8],[[0,.2],[1,.2]],24,red)
   for(const x of [-1,1]){box([x*.66,0,.83],.24,.05,.06,red);box([0,x*.66,.83],.05,.24,.06,red)}
  }else if(id==='tide_pool'||id==='spiteful_shell'){
   can(-.56,-.07,.92,id==='tide_pool'?aqua:navy)
   if(id==='tide_pool'){box([0,.4,0],.15,.47,.12,green);box([0,.4,0],.47,.15,.12,green)}
   else for(const x of [-1,0,1])rod([x*.49,-.1,0],[x*.81,.83,0],.29,.01,coral)
  }else if(id==='buying_power'){
   for(let j=0;j<3;j++)can(j*.25-.92,j*.25-.69,.77,j%2?gold:'ffdc42')
   sweep([0,.17,.41],[0,.17,.68],[[0,.63],[1,.63]],32,gold)
   ring(0,.17,.69,.53,.53,.045,'ffe480')
   for(let j=0;j<5;j++){
    const t=j*2*PI/5
    rod([.09*sin(t),.17+.09*cos(t),.7],[.39*sin(t),.17+.39*cos(t),.7],.082,.022,'a05417')
   }
  }else if(id==='feeding_frenzy'){
   sweep([-.69,-.69,0],[.23,.23,0],[[0,.13],[1,.17]],12,'ffecc2')
   for(const x of [-1,1])gem(-.71+x*.11,-.71-x*.11,0,.17,.17,rim)
   sweep([-.32,-.32,0],[.82,.82,0],[[0,.16],[.15,.32],[.46,.55],[.65,.59],[.82,.5],[.95,.29],[1,.04]],16,'d95121')
   for(const y of [-1,0,1])rod([-1.24+.16*Math.abs(y),.44+y*.24,0],[-.32+.1*y,.44+y*.24,0],.025,.085,gold)
  }else if(id==='over_shell'){
   for(let j=-4;j<=4;j++){
    const t=j*.317
    sweep([.06*j,-.71,0],[1.08*sin(t),1.45*cos(t)-.54,0],[[0,.09],[.5,.21,.19],[.85,.236,.16],[.95,.17,.11],[1,.07,.04]],9,j%2?'dd76ce':'ffa6e7')
   }
   panel([0,-.72,.04],.46,.126,.12,'e37ad5')
   box([0,-.02,.24],.135,.46,.065,rim);box([0,-.02,.24],.46,.135,.066,rim)
  }else if(id==='steady_shell'){
   const outline=[[0,1],[-.84,.7],[-.79,-.1],[-.59,-.53],[0,-1],[.59,-.53],[.79,-.1],[.84,.7]]
   let last
   for(const [r,z,c] of [[1,-.18,gold],[1,.07,'dc8420'],[.93,.17,'ffda44'],[.81,.17,gold],[.77,.12,'b97211']]){
    const edge=outline.map(([x,y])=>[x*r,y*r,z])
    if(last)for(let i=0;i<8;i++){
     const j=(i+1)%8
     tri(last[i],last[j],edge[i],c);tri(edge[i],last[j],edge[j],c)
    }
    last=edge
   }
   for(let i=0;i<8;i++)tri(last[i],last[(i+1)%8],[0,.08,.34],i<4?'308dfa':'225ad8')
  }else if(id==='big_pincers'){
   // Rotate the crab's open claws so the gap between the tips reads at icon size.
   for(const side of [-1,1])pincer(side,false,{claw:'ee3522',tip:'ff8426'},
    (d,e,z)=>[side*(.49+e*.985+z*.175),1.399*z-.123*e,-d])
  }else if(id==='snack_tank'){
   box([0,0,0],.68,.67,.38,coral);box([0,0,.39],.69,.34,.034,'ffb429')
   for(const s of [-1,1])box([0,s*.68,0],.78,.093,.4,'ffcb34')
   for(let i=-1;i<=1;i++)gem(i*.36,.76,0,.26,.32-.11*abs(i),'ffe694')

     box([0,0,.46],.07,.24,.045,rim);box([0,0,.46],.24,.07,.045,rim)
  }else if(id==='sand_skater'){
   panel([-.32,.32,0],.39,.49,.29,'1755cd')
   panel([-.32,.74,0],.45,.105,.32,aqua)
   panel([.045,-.08,0],.79,.275,.32,'229eff')
   gem(.63,-.12,0,.32,.24,aqua)
   for(let j=0;j<3;j++)panel([-.13+j*.069,.44-j*.171,.322],.18,.039,.038,rim)
   panel([.06,-.364,0],.88,.091,.35,rim)
   for(const x of [-.45,.54]){
    sweep([x,-.655,-.29],[x,-.655,.35],[[0,.214],[.1,.255],[.91,.255],[1,.217]],20,'ff4c70')
    sweep([x,-.655,.35],[x,-.655,.38],[[0,.106],[1,.106]],16,gold)
   }
   for(let i=0;i<2;i++)rod([-1.27,.35-i*.31,0],[-.77,.35-i*.31,0],.014,.075,gold)
  }else if(id==='shell_cement'){
   panel([0,-.21,0],.885,.49,.26,'e4eaff')
   for(let j=0;j<3;j++){
    const n=j===1?3:2
    for(let i=0;i<n;i++){
     const x=n===2?(i-.5)*.94:(i-1)*.72
     panel([x,j*.41-.63,0],n===3?(i===1?.44:.206):.438,.174,.327,(i+j)%2?'7389ad':'94aaca')
    }
   }
   can(.32,.44,1,gold)
   sweep([0,.43,0],[0,1,0],[[0,.785],[.55,.685],[.91,.44],[1,.23]],18,'ffa50c')
   panel([0,.734,.51],.096,.29,.157,'ffdc36')
  }else if(id==='lucky_snap'){
   panel([0,0,0],.69,.69,.67,'21bd65')
   for(const [x,y] of [[0,0],[-.38,-.38],[.38,.38],[.38,-.38],[-.38,.38]])
    sweep([x,y,.667],[x,y,.69],[[0,.119],[1,.119]],16,rim)
   sweep([0,.685,0],[0,.708,0],[[0,.12],[1,.12]],16,rim)
   for(const y of [-.32,0,.32])sweep([.685,y,y],[.711,y,y],[[0,.116],[1,.116]],16,rim)
  }else if(id==='side_hustle'){
   for(let j=0;j<2;j++){
    const x=j*.77-.64,c=j?'ba74ff':'743de6'
    for(const side of [-1,1])sweep([x,side*.74,0],[x+.61,0,0],[[0,.192],[1,.222]],8,c)
    gem(x+.61,0,0,.215,.217,c)
   }
   for(let j=-1;j<=1;j++)rod([-1.22+abs(j)*.14,j*.26,0],[-.36-.2*abs(j),j*.26,0],.021,.087,aqua)
  }else{
   can(-.8,-.59,.84,bun)
   for(let i=0;i<2;i++){
    const y=-.59+i*.39
    can(y,y+.23,.86,'812e15');box([0,y+.24,0],.69,.053,.69,gold);can(y+.28,y+.37,.88,green)
   }
   sweep([0,.15,0],[0,.75,0],[[0,.88],[.41,.848],[.83,.59],[1,.31]],24,bun)
  }
  break
 }


 case 'heal':case 'old_sardine':{
  const fresh=id==='heal',skin=fresh?'42a7ed':'93ad4c'
  sweep([-1,0,0],[.65,0,0],[[0,.08],[.24,.43,.39,rim],[.55,.55,.43,skin],[1,.18,.18,skin]],8,skin)
  for(let s of [-1,1]){
   sweep([.47,0,0],[1.06,s*.51,0],[[0,.15],[1,.22,.08]],5,skin)
   gem(-.58,.115,s*.377,.099,.108,navy)
  }
  rod([0,.34,0],[.29,.72,0],.22,.01,skin)
  rod([-.21,.02,.39],[.3,-.22,.42],.15,.018,fresh?'206ab6':'576936');break
 }
 case 'ice':
  for(let j=-1;j<=1;j++)sweep([0,-.65,0],[j*.92,j?.43:1.18,0],[[0,.29],[.72,.44,.4,j?'48cffa':'92f6ff'],[1,.014,.01,'eaffff']],6,'57dbfc')
  for(let j=-1;j<=1;j++)gem(j*.54,-.58,.28,.42,.26,'7ee7ff')
  break
 case 'ink':
  can(-.66,.49,.68,'ffe6be');can(.49,.55,.69,rim);can(.55,.56,.59,'713617')
  ring(.69,-.04,0,.36,.4,.104,'ffefcb')
  for(let j=-1;j<=1;j++){rod([j*.3,.68,0],[j*.3-.09,.94,0],.055,.071,rim);rod([j*.3-.09,.94,0],[j*.3+.04,1.2,0],.071,.018,rim)}
  break
 case 'bubble_wrap':
  panel([0,0,0],.84,.84,.06,'8ed9fa')
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++){gem(x*.53,y*.53,.07,.242,.23,'c7f8ff');gem(x*.53-.06,y*.53+.09,.26,.058,.056,rim)}
  break
 case 'jawbreaker':
  sweep([0,-.81,0],[0,.81,0],[[0,.14],[.16,.59,.59,'42c4ff'],[.34,.77,.77,'fff15e'],[.56,.82,.82,'fb4485'],[.77,.68,.68,'9a62ed'],[.93,.42,.42,'53efef'],[1,.15,.15,rim]],24,red);break
 case 'lobster_roll':
  for(let j of [-1,1])sweep([-1,0,.32*j],[1,0,.32*j],[[0,.19],[.14,.38],[.86,.38],[1,.17]],16,'f4a941')
  for(let j=-2;j<=2;j++){gem(j*.35,.31,0,.29,.26,j%2?'ff623e':'f53d27');gem(j*.35,.49,.14,.14,.105,'fff3cc')}
  break
 case 'sticky_taffy':
  gem(0,0,0,.66,.58,'f667ae')
  for(let s of [-1,1]){rod([.42*s,0,0],[1.07*s,0,0],.11,.55,'bc6ffc');can(-.08,.08,.65,'ffe3fc')}
  break
 case 'sour_lemon':
  sweep([-1,0,0],[1,0,0],[[0,.04],[.16,.46],[.48,.7],[.8,.5],[1,.04]],18,'ffde13')
  rod([.48,.42,0],[.04,.91,0],.21,.012,green);break
 case 'sea_urchin':
  gem(0,0,0,.59,.56,'562a92')
  for(let j=0;j<28;j++){const t=j*2.4,h=(j-13.5)/14,r=sqrt(1-h*h);rod([0,0,0],[r*cos(t),h,r*sin(t)],.19,.01,j%2?'9227d3':'40226f')}
  for(let j of [-1,1]){gem(j*.18,.04,.54,.125,.14,rim);gem(j*.18,.04,.65,.062,.07,navy)}
  break
 case 'pocket_sand':
  sweep([0,-.76,0],[0,.93,0],[[0,.59],[.29,.86],[.69,.53],[.78,.31],[1,.59]],16,'c87c33')
  can(.48,.6,.42,'ffdc72');can(.93,.96,.5,'ffce62')
  for(let j=-1;j<=1;j++)gem(.36*j,1.1+.12*j,0,.09,.08,gold)
  break
 case 'hot_sauce':case 'vinegar':case 'kelp_juice':case 'royal_jelly':{
  const tone=({hot_sauce:'f52b16',vinegar:'b84829',kelp_juice:'16b168',royal_jelly:'ffae13'})[id],r=id==='hot_sauce'?.45:id==='royal_jelly'?.83:.65
  sweep([0,-.89,0],[0,.76,0],[[0,r*.8],[.08,r],[.57,r],[.65,r*.94],[.8,.31,.31,'c7f5ff'],[1,.31]],20,tone)
  can(.77,1.02,.35,id==='hot_sauce'?red:'92532b')
  if(id==='royal_jelly')for(let i=-1;i<=1;i++)rod([i*.24,.88,0],[i*.4,1.37-.12*abs(i),0],.18,.034,gold)
  can(-.52,-.02,r+.025,'ffedc6')
  gem(0,-.26,r+.04,.185,.2,tone)
  if(id==='kelp_juice')for(let j of [-1,1])rod([0,.5,0],[j*.73,.98,0],.22,.01,green)
  break
 }
 case 'pearl':gem(0,0,0,.76,.76,'bbf0ff');gem(-.24,.29,.56,.18,.18,rim);break
 case 'shell':for(let j=-3;j<=3;j++)sweep([0,-.65,0],[.32*j,.72-.067*j*j,0],[[0,.12],[.86,.256],[1,.16]],6,j%2?'fba4e3':'d865bd');break
 case 'hat':can(-.52,.25,.87,'203efa');gem(0,.24,0,.89,.61,'2439de');panel([0,-.21,.69],.69,.34,.22,navy)
  for(const side of [-1,1]){
   const stripe=(i,w)=>{const t=PI*i/24;return [side*.155+w,.24+.617*sin(t),.891*cos(t)]}
   for(let i=0;i<24;i++){
    const a=stripe(i,-.065),b=stripe(i,.065),c=stripe(i+1,.065),d=stripe(i+1,-.065)
    tri(a,b,c,rim);tri(a,c,d,rim)
   }
  }break
 case 'boot':panel([0,-.44,0],.7,.31,.46,'cf742b');panel([.22,.16,0],.47,.62,.46,'b55c28');panel([0,-.76,0],.75,.11,.49,navy)
  for(let j=0;j<3;j++)panel([-.06,j*.24,.46],.26,.055,.05,gold);break
 case 'fork':case 'spoon':{
  const p=(x,y)=>[x+.42*y,y-.42*x,0]
  rod(p(0,-1),p(0,.48),.099,.095,steel);rod(p(0,-1),p(0,-.35),.155,.156,gold)
  if(id==='fork'){rod(p(-.32,.36),p(.32,.36),.143,.143,steel);for(let j=-1;j<=1;j++)rod(p(j*.28,.36),p(j*.28,1.01),.09,.068,rim)}
  else {gem(.32,.77,0,.45,.57,steel);gem(.32,.77,.13,.37,.45,rim)}
  break
 }


 case 'mapMystery':
  for(const [x,y,w,h] of [[0,.87,.48,.16],[-.45,.65,.17,.23],[.45,.57,.17,.32],[.23,.29,.29,.16],[0,.03,.17,.25],[0,-.65,.18,.18]])box([x,y,0],w,h,.19,'bd68ff')
  break
 case 'mapChest':
 case 'mapLock':{
  const wood='964217'
  box([0,-.16,0],1,.5,.64,wood)
  sweep([-1,.31,0],[1,.31,0],[[0,.64],[1,.64]],10,wood)
  for(const x of [-.79,.79]){
   box([x,-.15,0],.09,.5,.69,steel)
   sweep([x-.1,.31,0],[x+.1,.31,0],[[0,.7],[1,.7]],10,steel)
  }
  box([0,.25,.65],1,.07,.06,steel)
  if(id==='mapLock'){box([0,-.06,.87],.35,.33,.15,gold);box([0,-.03,1.03],.07,.15,.02,navy)}
   if(id==='mapLock')ring(0,.36,.76,.18,.26,.064,rim)
  box([0,.1,.76],.26,.24,.09,rim);box([0,.1,.86],.055,.11,.02,navy)
  break
 }
 case 'mapBlade':
  sweep([-.55,-.76,0],[.52,.67,0],[[0,.125],[.28,.136,.11,gold],[.34,.266,.132,gold],[1,.254,.13]],4,steel)
  sweep([.52,.67,0],[.76,.99,0],[[0,.254,.13],[1,.006]],4,rim)
  rod([-.49,-.67,0],[-.28,-.38,0],.124,.124,gold)
  rod([-.66,-.16,0],[.09,-.67,0],.126,.126,gold);gem(-.55,-.76,0,.15,.14,gold);break
 case 'mapHeart':
  for(let s of [-1,1])sweep([0,-.62,0],[s*.586,.61,0],[[0,.026],[.58,.61,.43],[.79,.57,.41],[.96,.404,.24],[1,.264,.19]],8,'fb1831')
  break
 case 'mapClam':
  sweep([0,-.55,0],[0,-.18,0],[[0,.43],[1,1,.79]],9,'aa47df')
  for(let j=-3;j<=3;j++)rod([0,-.22,-.4],[.29*j,.93-.065*j*j,-.55],.15,.21,j%2?'b557fc':'ed99ff')
  gem(0,.06,.17,.4,.4,'fffbe1');break
 case 'mapBaron':
  case 'mapSkull':
   if(id==='mapBaron'){
    for(let j=-1;j<=1;j++)sweep([j*.46,.86,0],[j*.65,1.61-.23*abs(j),0],[[0,.29],[1,.035]],5,gold)
    box([0,.92,.03],.84,.15,.54,gold);gem(0,.98,.62,.15,.15,red)
   }
  sweep([0,-.35,0],[0,1.08,0],[[0,.74,.65],[.28,1,.75],[.7,.99,.72],[1,.64,.46]],9,'ffdfac')
  for(let s of [-1,1]){
   sweep([s*.42,.3,.49],[s*.42,.29,.82],[[0,.34],[1,.284]],6,'3a2117')
   box([s*.46,-.47,.33],.19,.31,.25,'ffefc3')
  }
  box([0,-.47,.37],.16,.28,.27,'fff0c7');gem(0,-.14,.7,.135,.175,'452518');break
 case 'bottle_cap':
  can(.03,.33,1.18,red,16);can(.32,.39,1.1,'ff5942',16)
  for(let j=0;j<20;j++){let x=1.15*cos(j*PI/10),z=1.15*sin(j*PI/10);rod([x*1.06,-.07,z*1.06],[x,.28,z],.12,.082,'cb152a')}
  can(.39,.44,.8,rim);can(.44,.46,.57,'11a8cb');break
 case 'tin_can':
  can(0,1.32,.93,steel);can(.19,1.15,.95,'ff5140');can(.48,.8,.96,'ffefac')
  for(let y of [.01,.14,1.22,1.34])can(y,y+.07,1,rim)
  can(1.41,1.42,.83,navy);ring(.3,1.59,0,.29,.25,.08,steel);break
 case 'sardine_tin':
  panel([0,0,0],.96,.38,.13,steel);panel([0,0,.14],.89,.31,.04,'087e99')
  gem(0,0,.19,.34,.18,gold);panel([.19,.06,.48],.045,.045,.032,navy)
  rod([-.21,0,.25],[-.48,0,.25],.04,.19,gold)
  sweep([.79,-.35,.22],[.79,.35,.22],[[0,.105],[1,.105]],7,rim);break
 case 'pot_lid':
  sweep([0,0,-.1],[0,0,.27],[[0,1.03,.52],[.2,1.07,.56],[.31,1,.51,rim],[1,.48,.22,steel]],24,'708394')
  panel([0,0,.34],.21,.12,.11,navy);break
 case 'golden_slipper':
  panel([0,.08,.07],.16,.09,.24,'f38902');gem(0,.16,.08,.23,.14,gold)
  rod([0,.1,.2],[.04,.25,.41],.16,.055,'fff26b');break
 case 'rubber_bands':
  for(let j=0;j<3;j++)sweep([-.02*j,.16+j*.085,0],[-.02*j,.23+j*.085,0],[[0,.14],[1,.14]],16,[gold,'ff4184','40ffd0'][j]);break
 case 'hot_pepper':
  rod([0,.12,0],[.1,.37,0],.08,.035,green);gem(0,.08,0,.16,.13,green)
  sweep([0,.07,0],[.02,-.29,0],[[0,.11],[.18,.165],[.48,.17],[.87,.14],[1,.118]],16,red)
  gem(.025,-.26,0,.133,.131,red)
  sweep([.024,-.263,0],[.28,-.49,0],[[0,.127],[.4,.099],[.75,.049],[1,.007]],14,red);break
 case 'sea_glass':gem(0,0,0,.27,.34,'23efc7');break
 case 'cork_float':can(-.26,.26,.21,'bf7735',18);can(-.11,.12,.224,'ffdf85',18);can(.26,.31,.2,'f6c589');break
 case 'pull_tab':ring(0,0,0,.18,.28,.075,steel);box([0,-.06,0],.18,.05,.055,rim);break
 case 'lunch_tray':
  panel([.13,.13,.14],.77,.94,.11,steel)
  for(let [x,y,w,h] of [[.13,-.22,.67,.49],[-.22,.65,.3,.27],[.48,.65,.3,.27]]){
   panel([x,y,.27],w,h,.04,rim);panel([x,y,.32],w-.065,h-.06,.025,'718aa1')
  }
  gem(.47,.66,.39,.15,.16,'68c834');break
 default:{
  const pick=id==='cocktail_pick',rust=id==='rusty_fork'
  const Q=(x,y,z=0)=>[x-.37*y,y+.37*x,z]
  rod(Q(0,-1),Q(0,pick?2.05:1.16),pick?.065:.14,pick?.008:.105,pick?'ffcf76':rust?'ae5425':steel)
  if(pick){gem(-.5,1.37,0,.33,.35,'98bb26');gem(-.5,1.37,.27,.12,.12,red)}
  else if(rust){
   rod(Q(-.41,1.16),Q(.41,1.16),.21,.21,'9f4627')
   for(let x of [-.32,0,.32])rod(Q(x,1.16),Q(x*1.19,x===0?1.81:2.25),.15,.044,'d67834')
  }else{
   sweep(Q(0,1.73,-.5),Q(0,1.73,.35),[[0,.18],[.42,.55],[1,.72]],10,steel)
   sweep(Q(0,1.73,.35),Q(0,1.73,.39),[[0,.69],[1,.6]],10,rim)
   sweep(Q(0,1.73,.39),Q(0,1.73,.4),[[0,.57],[1,.57]],10,'ed821f')
  }
 }
 }
}

const propCache=new Map()
function miniature(id,model){
 if(!model&&propCache.has(id))return propCache.get(id)
 const canvas=layer(192,192)
 if(!canvas.toDataURL)return ''
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(192,192)
 render(model||build(0,[],id),192,192,img.data,new Float32Array(192**2),model?.31:id==='deadeye'?-.07:id==='mapHeart'?0:id?.startsWith('map')?-.105:-.28,model?.29:id==='deadeye'?.05:id==='mapHeart'?.045:.23,model?1.13/model[0].modelScale:id?.startsWith('map')?.95:.94,0,3,model?1.84*model[0].modelScale:1.98)
 ctx.putImageData(img,0,0)
 const svg='<svg viewBox="0 0 192 192" aria-hidden="true"><image width="192" height="192" href="'+canvas.toDataURL()+'"/></svg>'
 if(!model)propCache.set(id,svg)
 return svg
}

