const namedMeshes=new Set(["brass_dome", "ballast", "depth_gauge", "rescue_ring", "star_shard", "reef_rake", "wreck_axe",'dock_mallet','ship_anchor','gigantism',"hat","glove","spoon","fork","shell","boot","pearl","pot_lid","bottle_cap","rubber_bands","sea_glass","cork_float","cocktail_pick","soup_ladle","rusty_fork","lunch_tray","tin_can","sardine_tin","pull_tab","hot_pepper","golden_slipper","heal","ice","ink","bubble_wrap","old_sardine","hot_sauce","jawbreaker","lobster_roll","royal_jelly","sticky_taffy","sour_lemon","vinegar","pocket_sand","kelp_juice","sea_urchin"])
const specialGear=new Set('brass_dome ballast depth_gauge rescue_ring star_shard reef_rake wreck_axe dock_mallet ship_anchor bottle_cap tin_can sardine_tin pot_lid golden_slipper rubber_bands hot_pepper sea_glass cork_float pull_tab lunch_tray cocktail_pick rusty_fork soup_ladle'.split(' '))
function meshCenter(faces){
 const pts=faces.flatMap(f=>f.slice(0,3))
 return [0,1,2].map(i=>{const v=pts.map(p=>p[i]);return (min(...v)+max(...v))/2})
}
function gearShape(id,{box,sweep,rod,pincer,tri}){
 const healing=healingPalette()[2].slice(1)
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
 function eye(x,y,z,r,side=1){
  box([x,y,z],r,r,r*.46,rim)
  box([x,y,z+side*r*.49],r*.49,r*.49,r*.07,'090d1a')
 }
 function hoop(x,y,z,r,h,w,c){
  let last
  for(let i=0;i<=24;i++){
   const a=i*PI/12
   const row=[[r,-h],[r,h],[r-w,h],[r-w,-h]].map(([d,t])=>[x+d*cos(a),y+t,z+d*sin(a)])
   if(last)for(let j=0;j<4;j++){
    const k=(j+1)%4
    tri(last[j],last[k],row[j],c);tri(row[j],last[k],row[k],c)
   }
   last=row
  }
 }
 switch(id){
 case 'starter_jack_of_all_trades':
  for(let s of [-1,1]){
   panel([s*.44,.44,0],.38,.38,.13,s<0?'ff6352':'2da2ff')
   panel([s*.44,-.44,0],.38,.38,.13,s<0?'23d999':gold)
  }
  panel([0,0,.18],.12,.55,.08,rim);panel([0,0,.18],.55,.12,.08,rim);break
 case 'starter_heavy_handed':
  pincer(1,false,{claw:'ff8020',tip:'ffcb46'},(d,e,z)=>[2.25*(.96*e+.398*z),2.25*(1.3632*z-.28*e),-2.25*d]);break
 case 'starter_boo':
  gem(0,.3,0,.75,.7,'ffffff');can(-.51,.32,.75,'ffffff',16)
  for(let j=-1;j<=1;j++)gem(j*.49,-.49,0,.26,.3,'ffffff')
  for(let s of [-1,1])gem(.26*s,.21,.7,.105,.22,navy)
  break
 case 'starter_frenzy':{
  // Single extruded profile with a sharp outer point and inset notch.
  const outline=[[-.34,.63],[.02,.63],[.44,0],[.02,-.63],[-.34,-.63],[.08,0]]
  for(let j=-1;j<=1;j++){
   const pt=(i,z)=>[outline[i][0]+j*.66,outline[i][1],z]
   const col=j===1?'ff562b':j===0?'ff9610':gold
   for(const [a,b,c] of [[0,5,1],[1,5,2],[2,5,3],[3,5,4]]){
    tri(pt(a,.12),pt(b,.12),pt(c,.12),col)
    tri(pt(a,-.12),pt(c,-.12),pt(b,-.12),col)
   }
   for(let i=0;i<6;i++){
    const k=(i+1)%6
    tri(pt(i,-.12),pt(i,.12),pt(k,.12),'b7460c')
    tri(pt(i,-.12),pt(k,.12),pt(k,-.12),'b7460c')
   }
  }
  break}
 case 'starter_fortified':
  panel([0,-.18,0],.8,.6,.37,'91a8ca')
  for(let j=-1;j<=1;j++)panel([j*.61,.56,0],.21,.27,.37,steel)
  panel([0,-.51,.39],.26,.32,.06,navy);gem(0,-.23,.39,.26,.24,navy)
  panel([0,-.8,0],.92,.1,.45,'67779c');break
 case 'starter_chill':
  for(let j=0;j<6;j++){
   const p=(r,t=0)=>[r*sin(j*PI/3)+t*cos(j*PI/3),r*cos(j*PI/3)-t*sin(j*PI/3),0]
   rod(p(0),p(1),.12,.105,'7feaff')
   for(let s of [-1,1])rod(p(.52),p(.77,s*.23),.08,.08,rim)
  }
  gem(0,0,.04,.24,.24,'299aff');break
 case 'starter_resilience':
  gearShape('mapHeart',{box,sweep,rod,pincer,tri})
  panel([0,-.025,.45],.117,.37,.066,healing);panel([0,-.025,.45],.37,.117,.066,healing);break
 case 'starter_bruiser':
  sweep([-1,0,0],[1,0,0],[[0,.105],[1,.105]],12,'cddde8')
  for(const s of [-1,1])for(const [x,r,w,c] of [[.57,.65,.16,'242935'],[.84,.47,.108,'414b59'],[1,.16,.08,steel]]){
   sweep([s*(x-w),0,0],[s*(x+w),0,0],[[0,r*.86],[.18,r],[.8,r],[1,r*.86]],20,c)
  }break
 case 'starter_royal_inheritance':
  can(-.52,-.22,.88,gold)
  for(let i=0;i<7;i++){
   const a=2*PI*i/7
   sweep([.53*sin(a),-.22,.53*cos(a)],[.92*sin(a),.51+.25*cos(a),.92*cos(a)],[[0,.42],[1,.035]],6,gold)
  }
  gem(0,-.31,.9,.17,.2,red);break
 case 'starter_living_fossil':{
  // Segmented ammonite with a flared aperture.
  const point=(i,j)=>{
   const t=.22*i-2.23,r=.095*Math.exp(i*.043),w=.53*r,a=j*PI/6
   return [(r+w*cos(a))*cos(t),(r+w*cos(a))*sin(t),w*sin(a)]
  }
  for(let i=0;i<55;i++)for(let j=0;j<12;j++){
   const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1)
   const col=(i+4)%9===0?'8793a1':'c1c9d0'
   tri(a,b,c,col);tri(a,c,d,col);tri(a,c,b,col);tri(a,d,c,col)
  }
  for(let j=0;j<12;j++)rod(point(55,j),point(55,j+1),.065,.065,'929fad')
  gem(0,0,0,.125,.125,'9baaba')
  break}
 case 'starter_undercurrent':
  for(let j=-1;j<=1;j++)for(let i=0;i<12;i++){
   const p=k=>[(k-6)/6,.5*j+.17*sin(k*.54),0]
   rod(p(i),p(i+1),.15,.15,['215dfa','23b7ff','69ffe9'][j+1])
  }break
 case 'starter_knockout':{
  const star=(i,z)=>{const t=i*PI/5,r=i%2?.49:1;return [sin(t)*r,cos(t)*r,z]}
  for(let i=0;i<10;i++){
   const a=star(i,.08),b=star(i+1,.08),c=star(i,-.16),d=star(i+1,-.16)
   tri(a,[0,0,.46],b,i%2?'ffaf05':'fff060');tri(a,b,c,'ea620c');tri(b,d,c,'ea620c')
  }
  break}
 case 'starter_lacerate':
  for(let i=-1;i<=1;i++)sweep([i*.53-.34,-.83,0],[i*.53+.34,.83,0],[[0,.01],[.25,.115],[.84,.15],[1,.02]],6,i?'ef203d':'ff6248')
  break
 case 'starter_adaptive_evolution':
  for(let j=0;j<14;j++){
   const p=(s,i)=>[s*.56*cos(i*.34),i*.145-1,s*.32*sin(i*.34)]
   for(let s of [-1,1])rod(p(s,j),p(s,j+1),.128,.128,s<0?'35eca1':'178cd9')
   if(j%3===0)rod(p(-1,j),p(1,j),.065,.065,rim)
  }break
 case 'starter_eight_armed':
  for(let j=0;j<8;j++){
   const p=(r,t)=>[r*sin(t+j*PI/4),r*cos(t+j*PI/4),0]
   rod(p(.2,0),p(.72,.3),.21,.15,'b456ff')
   rod(p(.72,.3),p(.94,.66),.15,.06,'ff86ed')
  }
  gem(0,0,.05,.34,.34,'8436c9');break
 case 'statAttack':
  gearShape('mapBlade',{box,sweep,rod,pincer,tri});break
 case 'statDefense':
  gearShape('steady_shell',{box,sweep,rod,pincer,tri});break
 case 'statDodge':{
  // A sidestep arrow with a tapered tail.
  const mint='21e9be'
  let prev
  for(let i=0;i<=16;i++){
   const t=i/16,x=-.76+.98*t*t,y=-.79+1.15*(2*t-t*t)
   const angle=Math.atan2(2.3*(1-t),1.96*t),r=.09+.164*t
   const row=Array.from({length:10},(_,j)=>{
    const a=j*PI/5
    return [x-r*sin(angle)*cos(a),y+r*cos(angle)*cos(a),r*sin(a)]
   })
   if(prev)for(let j=0;j<10;j++){
    const k=(j+1)%10
    tri(prev[j],prev[k],row[j],mint);tri(row[j],prev[k],row[k],mint)
   }
   prev=row
  }
  sweep([.15,.36,0],[1.07,.36,0],[[0,.47,.75],[1,.012,.012]],4,'39ffcb')
  break
 }
 case 'statSpeed':{
  const shape=[[.01,.99],[.69,.99],[.13,.21],[.58,.21],[-.61,-1],[-.18,-.17],[-.62,-.17]]
  const pt=(i,z)=>[...shape[i],z]
  for(let i=0;i<7;i++){
   const j=(i+1)%7
   tri(pt(i,-.14),pt(i,.11),pt(j,.11),'f5940b');tri(pt(i,-.14),pt(j,.11),pt(j,-.14),'f5940b')
  }
  for(const [i,j,k,c] of [[0,1,2,'fff078'],[0,2,6,'ffdf14'],[6,2,5,'ffce00'],[2,3,5,'fff078'],[3,4,5,'ffce00']])tri(pt(i,.11),pt(k,.11),pt(j,.11),c)
  break
 }
 case 'statCrit':
  for(let i=0;i<8;i++){
   const a=i*PI/4,r=i%2?.76:1
   sweep([0,0,0],[r*cos(a),r*sin(a),0],[[0,.37],[1,.012]],6,'ff5b17')
  }
  for(let i=0;i<4;i++)sweep([0,0,.39],[.62*cos(i*PI/2),.62*sin(i*PI/2),.39],[[0,.22],[1,.012]],5,'ffef33')
  break
 case 'brass_dome':
  sweep([0,-.24,0],[0,.78,0],[[0,.81],[.12,.84,.84,gold],[.19,.7],[.72,.64],[.94,.45],[1,.2]],10,'bf6625')
  gem(0,.24,.62,.38,.37,'14ccde');ring(0,.24,.72,.38,.38,.074,gold)
  for(const x of [-.15,.15])box([x,.24,.83],.03,.34,.04,navy)
  break
 case 'ballast':
  panel([0,0,0],.78,.64,.18,navy);panel([0,0,.17],.71,.57,.08,'b75a22')
  for(const x of [-.54,.54])for(const y of [-.41,.41])gem(x,y,.26,.083,.083,gold)
  ring(0,0,.26,.35,.35,.07,gold);gem(0,0,.26,.26,.26,'26bccc');break
 case 'depth_gauge':
  gem(0,0,0,.53,.53,navy);ring(0,0,.19,.47,.47,.095,gold)
  gem(0,0,.24,.38,.38,rim);rod([-.05,-.06,.64],[.21,.26,.59],.052,.017,red);gem(0,0,.65,.055,.055,navy);break
 case 'rescue_ring':
  ring(0,0,0,.45,.45,.15,'ff5025')
  for(let j=0;j<4;j++)box([.45*cos(j*PI/2),.45*sin(j*PI/2),0],.14,.14,.157,rim)
  break
 case 'star_shard':
  for(let j=0;j<5;j++)sweep([0,0,0],[.68*sin(j*PI*.4),.68*cos(j*PI*.4),0],[[0,.27],[1,.025]],5,'ff6742')
  gem(0,0,.19,.17,.17,gold);break
 case 'reef_rake':
  can(-.76,1.21,.13,'844021',8);box([0,1.16,0],.66,.115,.12,'0ba5aa')
  for(let j=-2;j<=2;j++)rod([j*.29,1.2,0],[j*.29,1.91,.13],.11,.018,steel)
  box([0,1.13,.13],.16,.13,.05,gold);break
 case 'wreck_axe':
  can(-.76,1.88,.144,'844021',8)
  for(const side of [-1,1])sweep([0,1.42,0],[side*.84,1.42,0],[[0,.14,.24],[.43,.13,.27],[.84,.095,.54,'15b4c2'],[1,.025,.62,rim]],8,navy)
  box([0,1.42,0],.18,.33,.21,gold);break
 case 'dock_mallet':
  can(-.76,1.51,.134,'844021',8)
  for(let j=0;j<5;j++)can(-.57+j*.18,-.49+j*.18,.149,'fea928',8)
  sweep([-.82,1.41,0],[.82,1.41,0],[[0,.39],[.08,.48,.48,'d2edfc'],[.18,.48,.48,'6c4537'],[.82,.48,.48,'bb6838'],[.92,.48,.48,'d2edfc'],[1,.39]],16,steel)
  box([0,1.41,.46],.2,.2,.055,gold)
  break
 case 'ship_anchor':
  can(-.85,1.76,.19,'567795',8)
  ring(0,-1.12,0,.32,.32,.105,gold)
  box([0,-.51,0],.75,.092,.11,gold)
  for(const side of [-1,1]){
   const p=[side*.85,1.52,0],q=[side*1.13,1.02,0]
   rod([0,1.68,0],p,.24,.22,'567795');rod(p,q,.22,.135,steel)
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
   if(id==='paper_cut'){
    box([0,0,0],.7,.8,.09,rim)
    sweep([0,-.86,.28],[0,.52,.28],[[0,.09],[.06,.31],[.18,.46],[.32,.51],[.46,.47],[.7,.27],[1,.015]],20,red)
   }else for(const x of [-.55,0,.55]){
    const a=[x-.2,-.59,0],b=[x+.26,.98-abs(x)*.36,0],c=[x+.02,.23,0],d=[x+.19,-.54,0],e=[x-.03,-.54,.19]
    tri(a,e,c,steel);tri(c,e,b,rim);tri(e,d,b,'83abcf')
    panel([x,-.65,0],.224,.138,.19,red)
   }
  }else if(id==='deadeye'){
   sweep([0,0,.2],[0,0,.71],[[0,.76],[.18,.84],[.88,.84],[1,.79]],36,rim)
   ring(0,0,.73,.59,.59,.074,red)
   sweep([0,0,.71],[0,0,.8],[[0,.2],[1,.2]],24,red)
   for(const x of [-1,1]){box([x*.66,0,.83],.24,.05,.06,red);box([0,x*.66,.83],.05,.24,.06,red)}
  }else if(id==='tide_pool'){
   for(const [y,r,c] of [[-.73,.97,'197edb'],[-.61,.78,'31ecd9']])
    hoop(0,y,0,r,.043,.086,c)
   sweep([0,-.44,0],[0,1.03,0],[[0,.08],[.065,.32],[.18,.464],[.33,.49],[.47,.432],[.74,.203],[1,.009]],18,'29c8ff')
   box([0,.032,.493],.074,.255,.032,healing);box([0,.032,.494],.248,.074,.033,healing)
  }else if(id==='spiteful_shell'){
   for(let j=-2;j<=2;j++){
    const x=j*.39,y=.97-.155*abs(j)
    sweep([x*.68,.04,0],[x*1.21,y,0],[[0,.217],[1,.012]],8,'fff4d7')
   }
   sweep([0,-.64,0],[0,.48,0],[[0,.83],[.12,.97],[.39,.92],[.72,.716],[.94,.43],[1,.194]],12,'b0437b')
   can(-.7,-.536,1,'ff7544',16)
   for(const j of [-1,0,1])sweep([j*.52,-.24,.84-.174*abs(j)],[j*.746,.09,1.22-.24*abs(j)],[[0,.18],[1,.01]],8,rim)
  }else if(id==='buying_power'){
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
   box([0,-.02,.24],.135,.46,.065,healing);box([0,-.02,.24],.46,.135,.066,healing)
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
   ring(0,.51,0,.37,.29,.083,gold)
   panel([0,-.15,0],.92,.59,.36,'ec3b36')
   panel([0,.27,0],.944,.18,.38,'ff8525')
   for(const x of [-.65,.65])panel([x,.12,.42],.09,.18,.055,gold)
   box([0,-.19,.39],.096,.33,.05,healing);box([0,-.19,.39],.33,.096,.052,healing)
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
   panel([0,0,0],.69,.69,.67,'fffaf0')
   for(const [x,y] of [[0,0],[-.38,-.38],[.38,.38],[.38,-.38],[-.38,.38]])
    sweep([x,y,.667],[x,y,.69],[[0,.119],[1,.119]],16,'12192c')
   sweep([0,.685,0],[0,.708,0],[[0,.12],[1,.12]],16,'12192c')
   for(const y of [-.32,0,.32])sweep([.685,y,y],[.711,y,y],[[0,.116],[1,.116]],16,'12192c')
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
   eye(-.56,.11,s*.383,.151,s)
  }
  rod([0,.34,0],[.29,.72,0],.22,.01,skin)
  rod([-.21,.02,.39],[.3,-.22,.42],.15,.018,fresh?'206ab6':'576936');break
 }
 case 'ice':
  panel([0,0,0],.71,.71,.68,'60dafa')
  panel([0,0,.68],.592,.592,.018,'9bedff')
  for(const t of [-.22,.12])rod([t-.23,-.19,.716],[t+.17,.29,.716],.04,.054,'eaffff')
  break
 case 'ink':
  can(-.66,.49,.68,'ffe6be');can(.49,.55,.69,rim);can(.55,.56,.59,'713617')
  ring(.69,-.04,0,.36,.4,.104,'ffefcb')
  for(let j=-1;j<=1;j++){rod([j*.3,.68,0],[j*.3-.09,.94,0],.055,.071,rim);rod([j*.3-.09,.94,0],[j*.3+.04,1.2,0],.071,.018,rim)}
  break
 case 'bubble_wrap':
  panel([0,0,0],.84,.84,.06,'8ed9fa')
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++){gem(x*.53,y*.53,.07,.242,.23,'c7f8ff')}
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
  rod([.48,.42,0],[1.03,.86,0],.21,.012,green);break
 case 'sea_urchin':
  gem(0,0,0,.59,.56,'562a92')
  for(let j=0;j<28;j++){const t=j*2.4,h=(j-13.5)/14,r=sqrt(1-h*h);rod([0,0,0],[r*cos(t),h,r*sin(t)],.19,.01,j%2?'9227d3':'40226f')}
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
  can(-.52,-.02,r+.025,'ffedc6')
  if(id==='royal_jelly'){
   panel([0,-.393,r+.06],.247,.046,.031,'cf7500')
   for(const j of [-1,0,1])sweep([j*.159,-.36,r+.06],[j*.306,j?-.135:-.059,r+.06],[[0,.13,.036],[1,.016,.018]],8,'e98700')
  }else gem(0,-.26,r+.04,.185,.2,tone)
  break
 }
 case 'pearl':gem(0,0,0,.76,.76,'bbf0ff');break
 case 'shell':for(let j=-3;j<=3;j++)sweep([0,-.65,0],[.32*j,.72-.067*j*j,0],[[0,.12],[.86,.256],[1,.16]],6,j%2?'fba4e3':'d865bd');break
 case 'hat':{
let cobalt='1e40fb',white='ffffff'
// Recessed black lining, with the face open between the cheek guards.
for(let i=0;i<20;i++){
 const p=(j,h)=>{const t=(-.30+j*1.60/20)*PI;return [1.2*cos(t),h,-.91*sin(t)]}
 const a=p(i,.28),b=p(i+1,.28),c=p(i+1,1.51),d=p(i,1.51)
 tri(a,b,c,cobalt);tri(a,c,d,cobalt)
 tri(a,c,b,'080d18');tri(a,d,c,'080d18')
}
box([0,.92,.51],.95,.605,.062,'080b14')
box([0,1.445,.79],.94,.056,.28,'070b15')

for(let s of [-1,1]){
 box([s*1,.86,.65],.14,.59,.34,cobalt)
 sweep([s*1.09,.72,.51],[s*1.33,.72,.51],[[0,.23],[.8,.23],[1,.18]],10,'d6d5e1')
}
let bands=[[-1.32,.1],[-1.15,.56],[-.82,.86],[-.48,.967],[-.29,.99],[-.11,1],[.11,1],[.29,.99],[.48,.967],[.82,.86],[1.15,.56],[1.32,.1]]
for(let j=1;j<bands.length;j++){
 let [x,r]=bands[j-1],[u,v]=bands[j]
 let arc=(X,R,i)=>[X,1.49+R*.89*sin(i*PI/6),.02+1.14*R*cos(i*PI/6)]
 for(let i=0;i<6;i++){
 let a=arc(x,r,i),b=arc(u,v,i),c=arc(u,v,i+1),d=arc(x,r,i+1),color=[5,7].includes(j)?white:cobalt
 tri(a,b,c,color);tri(a,c,d,color)
 
 if(j===1)tri([x,1.49,.02],a,d,cobalt)
 if(j===bands.length-1)tri([u,1.49,.02],c,b,cobalt)
 }
 tri(arc(x,r,0),arc(x,r,6),arc(u,v,6),cobalt);tri(arc(x,r,0),arc(u,v,6),arc(u,v,0),cobalt)
}
box([0,1.55,.94],.93,.094,.23,cobalt)
 break}
 case 'boot':panel([0,-.44,0],.7,.31,.46,'cf742b');panel([.22,.16,0],.47,.62,.46,'b55c28');panel([0,-.76,0],.75,.11,.49,navy)
  for(let j=0;j<3;j++)panel([-.06,j*.24,.46],.26,.055,.05,gold);break
 case 'fork':case 'spoon':{
  const p=(x,y)=>[x+.42*y,y-.42*x,0]
  rod(p(0,-1),p(0,.48),.099,.095,steel);rod(p(0,-1),p(0,-.35),.155,.156,gold)
  if(id==='fork'){rod(p(-.32,.36),p(.32,.36),.143,.143,steel);for(let j=-1;j<=1;j++)rod(p(j*.28,.36),p(j*.28,1.01),.09,.068,rim)}
  else sweep([.32,.77,-.18],[.32,.77,.07],[[0,.17,.21],[.36,.36,.46],[.89,.45,.57],[1,.45,.57],[1,.38,.49],[.48,.31,.39,'95a9ba'],[.28,.01,.01,'8299ae']],24,steel)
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
 case 'mapHeart':{
  // One continuous bevel around the cleft and the rounded lobes.
  const half=[[0,.51],[.23,.75],[.53,.81],[.8,.71],[.98,.49],[1,.18],[.9,-.09],[.66,-.39],[0,-1]]
  const outline=half.concat(half.slice(1,-1).reverse().map(([x,y])=>[-x,y]))
  const point=(i,r,z)=>[outline[i][0]*r,outline[i][1]*r,z]
  for(let i=0;i<outline.length;i++){
   const j=(i+1)%outline.length
   const a=point(i,1,0),b=point(j,1,0),c=point(i,.8,.27),d=point(j,.8,.27)
   const k=i<4||i>11?'ff4254':'c81034'
   tri(a,c,b,k);tri(b,c,d,k);tri(c,[0,.05,.42],d,'fa1836')
   tri(a,b,[0,0,-.26],'971435')
  }
  break}
 case 'mapShop':{
  // A teal and coral storefront clam with a five-petal sand dollar.
  sweep([0,-.70,0],[0,-.29,0],[[0,.55,.40],[.63,1,.67],[1,1.07,.72]],10,'fa536a')
  for(let j=-3;j<=3;j++){
   const end=[.30*j,.96-.064*j*j,-.52]
   rod([0,-.4,-.26],end,.13,.23,'ff8396')
   rod([0,-.4,-.14],add(end,[0,-.08,.11]),.12,.195,j%2?'17aaae':'38e4ce')
  }
  sweep([0,.04,.12],[0,.04,.48],[[0,.51],[.65,.57],[1,.5]],12,gold)
  for(let i=0;i<5;i++){
   const pt=r=>[sin(i*2*PI/5)*r,.04+cos(i*2*PI/5)*r,.49]
   sweep(pt(.07),pt(.405),[[0,.025],[.6,.09],[1,.012]],5,'904217')
  }
  break}
 case 'mapClam':
  sweep([0,-.55,0],[0,-.18,0],[[0,.43],[1,1,.79]],9,'aa47df')
  for(let j=-3;j<=3;j++)rod([0,-.22,-.4],[.29*j,.93-.065*j*j,-.55],.15,.21,j%2?'b557fc':'ed99ff')
  sweep([0,-.34,.25],[0,.46,.25],Array.from({length:13},(_,j)=>[(1-cos(j*PI/12))/2,.4*max(.005,sin(j*PI/12))]),16,'fffbe1');break
 case 'mapBaron':
 case 'mapSkull':{
     const bone='fff0c9',jaw='ffdfaa',ink='341f22'
  sweep([0,-.43,0],[0,1.04,0],[[0,.53,.32],[.07,.74,.48],[.16,.88,.59],[.29,.97,.66],[.45,1,.69],[.6,.976,.68],[.74,.913,.64],[.85,.79,.559],[.94,.61,.436],[1,.32,.23]],16,bone)
  for(let s of [-1,1]){
   sweep([s*.405,.27,.46],[s*.405,.25,.755],[[0,.33,.32],[.84,.322,.305],[1,.288,.267]],10,ink)
  }
  // Taper each tooth into the same ivory cheek plane.
  for(let i=-1;i<=1;i++){
   const z=.232-.052*abs(i)
   sweep([i*.34,-.72+.055*abs(i),z],[i*.34,-.20,z],[[0,.175,.224],[.12,.209,.267],[.54,.241,.29],[1,.26,.27]],4,bone)
  }
  sweep([0,-.224,.63],[0,.013,.716],[[0,.152,.09],[1,.026,.035]],5,ink)
  if(id==='mapBaron'){
   sweep([0,.80,0],[0,1.06,0],[[0,.78,.69],[.22,.846,.744],[.75,.846,.744],[1,.79,.69]],16,gold)
   // Single crown band with joined peaks and a ruby.
   const rimPt=(i,top)=>{const a=i*PI/6,r=top?.93:.77;return [r*sin(a),top?(i%2?1.12:i%6?1.51:1.69):1,r*.87*cos(a)]}
   for(let j=0;j<12;j++){
    const a=rimPt(j,0),b=rimPt(j+1,0),c=rimPt(j,1),d=rimPt(j+1,1)
    tri(a,b,c,'ffd434');tri(c,b,d,'ffb509');tri(c,b,a,'bd6507');tri(d,b,c,'bd6507')
   }
   sweep([0,1.055,.70],[0,1.055,.84],[[0,.163,.19],[.65,.137,.164],[1,.095,.12]],6,'f52745')
  }
  break}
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
  gem(0,0,.19,.34,.18,gold);eye(.15,.024,.526,.104)
  rod([-.21,0,.25],[-.48,0,.25],.04,.19,gold)
  sweep([.79,-.35,.22],[.79,.35,.22],[[0,.105],[1,.105]],7,rim);break
 case 'pot_lid':
  sweep([0,0,-.1],[0,0,.27],[[0,1.03,.52],[.2,1.07,.56],[.31,1,.51,rim],[1,.48,.22,steel]],24,'708394')
  panel([0,0,.34],.21,.12,.11,navy);break
 case 'golden_slipper':
  sweep([0,.014,.048],[0,.099,.048],[[0,.141,.322],[.35,.168,.354],[.86,.17,.35],[1,.158,.336]],24,'e6930c')
  sweep([0,.093,.048],[0,.114,.048],[[0,.158,.338],[1,.145,.331]],24,'fff0bc')
  sweep([0,.103,.193],[0,.295,.193],[[0,.168,.202],[.36,.178,.198],[.71,.144,.158],[.94,.082,.086],[1,.026,.033]],20,gold)
  for(let j=-4;j<=4;j++){
   const t=j*PI/8
   gem(.146*sin(t),.134+.134*cos(t),.06,.05,.052,'fff1c3')
  }
  gem(0,.307,.225,.072,.07,'fff6dc');break
 case 'rubber_bands':
  for(let j=0;j<3;j++)hoop(-.02*j,.195+j*.085,0,.14,.032,.024,[gold,'ff4184','40ffd0'][j]);break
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
  for(const [x,y,r,c] of [[.43,.65,.115,'6aba22'],[.55,.58,.079,'87db27'],[.54,.73,.052,'60a41b'],[-.24,.64,.136,'ffa218'],[-.13,.7,.063,'ffc930'],[-.08,-.21,.233,'d6421b'],[.1,-.27,.148,'ed582a'],[-.19,-.038,.078,'ed582a'],[.33,-.11,.055,'d6421b'],[.47,-.39,.088,'ffca24']])
   sweep([x,y,.348],[x,y,.391],[[0,r],[1,r*.84]],12,c)
  break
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
 const canvas=layer(192,192) // transparent render target
 if(!canvas.toDataURL)return ''
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(192,192)
 render(model||build(0,[],id),192,192,img.data,new Float32Array(192**2),model?.31:id==='golden_slipper'?-1.06:id==='deadeye'?-.07:id==='starter_bruiser'?-.55:id==='starter_resilience'?0:id==='mapHeart'?0:id==='mapBaron'||id==='mapSkull'?-.19:id?.startsWith('map')?-.105:-.28,model?.29:id==='starter_resilience'?0:id==='rubber_bands'?.79:id==='golden_slipper'?.62:id==='deadeye'?.05:(id==='mapHeart'||id==='starter_resilience'||id==='mapSkull'||id==='mapBaron')?.045:.23,model?1.13/model[0].modelScale:id?.startsWith('map')?.95:namedMeshes.has(id)||id.startsWith('starter_')?.73:.94,0,3,model?1.84*model[0].modelScale:1.98)
 ctx.putImageData(img,0,0)
 // Fit the projected silhouette rather than the unrotated mesh. Give long,
 // thin weapons extra reach and dense items such as ice a little breathing room.
 if(!model&&(namedMeshes.has(id)||id.startsWith('starter_'))){
  let left=192,right=-1,top=192,bottom=-1,pixels=0
  for(let i=0;i<192*192;i++)if(img.data[4*i+3]){
   const x=i%192,y=Math.floor(i/192)
   left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y);pixels++
  }
  if(pixels){
   const w=right-left+1,h=bottom-top+1
   const size=max(w,h),factor=min(167,max(134,118*size/sqrt(pixels)))/size
   const src=layer(192,192);src.getContext('2d').putImageData(img,0,0)
   ctx.clearRect(0,0,192,192)
   ctx.drawImage(src,left,top,w,h,96-w*factor/2,96-h*factor/2,w*factor,h*factor)
  }
 }
 const svg='<svg viewBox="0 0 192 192" aria-hidden="true"><image width="192" height="192" href="'+canvas.toDataURL()+'"/></svg>'
 if(!model)propCache.set(id,svg)
 return svg
}

