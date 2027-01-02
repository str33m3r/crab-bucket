const namedMeshes=new Set(['star_pearl','peg_legs','fish_hook','shark_tooth','four_leaf_kelp','electric_eel','gold_doubloon','traffic_cone','pirate_hat','chef_hat','diving_goggles','coconut_husk','iron_skillet','puffer_shell','submarine_hull','swim_fins','roller_skates','steel_toes','hermit_slippers','moon_boots','poseidon_trident','mantis_gauntlet','crab_cracker','pirate_hook','nautilus_shell','king_crown','ocean_heart',"brass_dome", "ballast", "depth_gauge", "rescue_ring", "star_shard", "reef_rake", "wreck_axe",'dock_mallet','ship_anchor','gigantism',"hat","glove","spoon","fork","shell","boot","pearl","pot_lid","bottle_cap","rubber_bands","sea_glass","cork_float","cocktail_pick","soup_ladle","rusty_fork","lunch_tray","tin_can","sardine_tin","pull_tab","hot_pepper","golden_slipper","heal","ice","ink","bubble_wrap","old_sardine","hot_sauce","jawbreaker","lobster_roll","royal_jelly","sticky_taffy","sour_lemon","vinegar","pocket_sand","kelp_juice","sea_urchin"])
const specialGear=new Set('peg_legs fish_hook shark_tooth four_leaf_kelp electric_eel gold_doubloon traffic_cone pirate_hat chef_hat diving_goggles coconut_husk iron_skillet puffer_shell submarine_hull swim_fins roller_skates steel_toes hermit_slippers moon_boots poseidon_trident mantis_gauntlet crab_cracker pirate_hook nautilus_shell king_crown ocean_heart brass_dome ballast depth_gauge rescue_ring star_shard reef_rake wreck_axe dock_mallet ship_anchor bottle_cap tin_can sardine_tin pot_lid golden_slipper rubber_bands hot_pepper sea_glass cork_float pull_tab lunch_tray cocktail_pick rusty_fork soup_ladle'.split(' '))
for(const id of 'baron_skull jam_whip ham_nail cod_fedora cod_chain loan_case vicious_beak rock_claw cyclops_eye snapper_fang snapper_knuckles haymaker_glove'.split(' ')){
 namedMeshes.add(id);specialGear.add(id)
}
function meshCenter(faces){
 const pts=faces.flatMap(f=>f.slice(0,3))
 return [0,1,2].map(i=>{const v=pts.map(p=>p[i]);return (min(...v)+max(...v))/2})
}
function bountyRelief(index){
 const out=[],parts=[],view=rotation([.26,-.12,0])
 for(const node of build(0,[],null,{index,key:0,standard:true,stage:0})){
  const [off,angles,k=1]=pose(node.name,0,3)
  const parent=parts[node.parent]||view,spin=rotation([angles[0]+(node.pitch||0),angles[1],angles[2]])
  const project=p=>parent(add(add(node.p,off),mul(spin(p),k)))
  parts.push(project)
  for(const [a,b,c,col] of node.faces)out.push([project(a),project(b),project(c),col])
 }
 const mid=meshCenter(out),extent=[0,0,0]
 for(const f of out)for(const p of f.slice(0,3))for(let i=0;i<3;i++)extent[i]=max(extent[i],abs(p[i]-mid[i]))
 const size=min(.84/extent[0],.505/extent[1])
 return out.map(f=>[...f.slice(0,3).map(p=>[(p[0]-mid[0])*size,-.06+(p[1]-mid[1])*size,.25+(p[2]-mid[2])*.105/extent[2]]),f[3]])
}
function bountyPoster(id,{box,sweep,tri}){
 const dark='75320e'
 box([0,0,0],.89,1,.09,'9d4818')
 box([0,.02,.073],.86,.97,.045,'ffdc91')
 for(const y of [-.96,.96])sweep([-.94,y,.065],[.94,y,.065],[[0,.114],[.06,.14],[.09,.114],[.91,.114],[.94,.14],[1,.114]],8,'e79c46')
 box([0,.67,.138],.91,.215,.04,'cc1925')
 const letters=['10101/10101/10101/11111/01010','010/101/111/101/101','1001/1101/1111/1011/1001','111/010/010/010/010','111/100/110/100/111','110/101/101/101/110']
 let x=-.772
 for(const pattern of letters){
  const rows=pattern.split('/')
  rows.forEach((row,i)=>[...row].forEach((v,j)=>{if(v==='1')box([x+j*.061,.793-i*.061,.188],.031,.031,.012,'fff5c5')}))
  x+=(rows[0].length+1)*.061
 }
 for(const y of [-.65,-.78])box([0,y,.129],y===-.65?.64:.46,.028,.02,dark)
 for(const face of bountyRelief(+id.slice(9)))tri(...face)
}
function baronSkull(sweep){
  const bone='fff0c9',ink='341f22'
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
}
function gearShape(id,{box,sweep,rod,pincer,tri,part=(_name,_pivot,draw)=>draw(),pufferEye=crabEyes},mounted=false){
 function sandDollar(payout){
  sweep([0,.04,.12],[0,.04,.48],payout?[[0,.49],[.2,.56],[.8,.56],[1,.5,.5,'fff3cd']]:[[0,.51],[.65,.57],[1,.5]],12,payout?'ffdca3':gold)
  for(let i=0;i<5;i++){
   const pt=r=>[sin(i*2*PI/5)*r,.04+cos(i*2*PI/5)*r,.49]
   sweep(pt(.07),pt(.405),[[0,.025],[.6,.09],[1,.012]],5,payout?'794321':'904217')
  }
 }
 function helix(scale=1,y=0,z=0){
  const p=(s,i)=>[scale*s*.56*cos(i*.34),y+scale*(i*.145-1),z+scale*s*.32*sin(i*.34)]
  for(let j=0;j<14;j++){
   for(const s of [-1,1])rod(p(s,j),p(s,j+1),scale*.128,scale*.128,s<0?'35eca1':'178cd9')
   if(j%3===0)rod(p(-1,j),p(1,j),scale*.065,scale*.065,rim)
  }
 }
 const healing=healingPalette()[2].slice(1)
 const steel='b5cede',rim='f9ffff',gold='ffbf12',red='ef2935',navy='233952',green='50c532'
 const round=!id.startsWith('map')&&!['ice','sea_glass'].includes(id)
 // Rounded rectangle, with a small bevel along the front and back edges.
 function shield(silver){
   const outline=silver?[[0,1],[-.91,.69],[-.76,-.31],[0,-1],[.76,-.31],[.91,.69]]:[[0,1],[-.84,.7],[-.79,-.1],[-.59,-.53],[0,-1],[.59,-.53],[.79,-.1],[.84,.7]]
   let last
   const rings=silver?[[1,-.18,gold],[1,.07,'dc8420'],[.93,.17,'ffda44'],[.78,.17,gold],[.75,.14,'b97211']]:[[1,-.18,gold],[1,.07,'dc8420'],[.93,.17,'ffda44'],[.81,.17,gold],[.77,.12,'b97211']]
   for(const [r,z,c] of rings){
    const edge=outline.map(([x,y])=>[x*r,y*r,z])
    if(last)for(let i=0;i<outline.length;i++){
     const j=(i+1)%outline.length
     tri(last[i],last[j],edge[i],c);tri(edge[i],last[j],edge[j],c)
    }
    last=edge
   }
   for(let i=0;i<outline.length;i++)tri(last[i],last[(i+1)%outline.length],[0,.08,.34],silver?(i<3?'c0d6f5':'6b89ad'):(i<4?'308dfa':'225ad8'))
 }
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
 function drop(col,x=0,y=0,z=0,u=1){
  sweep([x,y-.79*u,z],[x,y+.99*u,z],[[0,.14*u],[.09,.46*u],[.27,.61*u],[.46,.54*u],[.74,.235*u],[1,.012*u]],12,col)

 }
 let depthGlobal=0,sizeGlobal=1
  function prism(points,c,side='a61a35',z=.1){
   const p=(j,h)=>[...points[j],depthGlobal+h*sizeGlobal]
   for(let j=0;j<points.length;j++){
    const b=(j+1)%points.length
    tri(p(j,z),p(b,z),p(j,-.12),side);tri(p(b,z),p(b,-.12),p(j,-.12),side)
    tri(p(j,-.12),p(b,z),p(j,z),side);tri(p(j,-.12),p(b,-.12),p(b,z),side)
   }
   for(let j=1;j<points.length-1;j++){tri(p(0,z),p(j,z),p(j+1,z),c);tri(p(j+1,z),p(j,z),p(0,z),c)}
  }
  function bolt(x,y,u,c,depth=0){
   depthGlobal=depth;sizeGlobal=u;const p=(a,b)=>[x+a*u,y+b*u]
   prism([p(-.57,-.09),p(.05,1),p(.54,1),p(.08,.22)],c,'cb6a16')
   prism([p(-.57,-.09),p(.08,.22),p(.62,.22),p(-.04,-.09)],c,'cb6a16')
   prism([p(-.04,-.09),p(.62,.22),p(-.41,-1)],c,'cb6a16')
  }
 function scallop(x,y,z,u,spiked=false){
  for(let j=-4;j<=4;j++){
   const t=j*.317
   const a=[x+u*.06*j,y-.71*u,z],b=[x+u*1.08*sin(t),y+u*(1.45*cos(t)-.54),z]
   sweep(a,b,[[0,.09*u],[.5,.21*u,.19*u],[.85,.236*u,.16*u],[.95,.17*u,.11*u],[1,.07*u,.04*u]],9,j%2?'dd76ce':'ffa6e7')
   if(spiked)rod(add(b,[0,-.08*u,.02]),add(b,[u*.38*sin(t),u*.42*cos(t),.12]),.12*u,.006,'fff8db')
  }
  panel([x,y-.72*u,z+.04],.46*u,.126*u,.12*u,'e37ad5')
 }
 if(id==='heavyweight')id='field_elite'
 if(id.startsWith('field_')){
  const k=id.slice(6)
  const line=(x,y,X,Y,z,r,c)=>rod([x,y,z],[X,Y,z],r,r,c)
  if(k==='interest'||k==='protection'){
   const ink='773819'
   sweep([0,.17,.41],[0,.17,.68],[[0,.63],[1,.63]],32,gold)
   ring(0,.17,.69,.53,.53,.045,'ffe480')
   depthGlobal=.7;sizeGlobal=.4
   if(k==='interest'){
    panel([0,.02,.72],.106,.23,.024,ink)
    prism([[-.33,.2],[0,.55],[.33,.2]],ink,ink,.065)
   }else{
    const pts=[[0,.56],[-.32,.43],[-.26,.04],[0,-.2],[.26,.04],[.32,.43]]
    prism(pts,ink,ink,.08)
    depthGlobal=.75
    prism([[0,.51],[.28,.4],[.22,.06],[0,-.14]],'ae5b11',ink,.03)
   }
  }else if(k==='inkCloud'){
   for(const [x,y,r] of [[-.61,0,.44],[.61,0,.45],[-.17,.26,.54],[.36,.24,.39],[0,-.05,.53]])gem(x,y,x===0?.25:0,r,r,'798599')
  }else if(k==='crumble'){
   shield(true)
   function split(points,r){
    for(let j=1;j<points.length;j++){
     const [x,y]=points[j-1],[X,Y]=points[j]
     const p=(a,b)=>[a,b,.35-.215*Math.max(abs(a),abs(b))]
     rod(p(x,y),p(X,Y),r,r*.72,'181c32')
    }
   }
   split([[.19,.99],[-.13,.31],[.09,.19],[-.09,-.12],[.06,-.26],[-.23,-.8]],.054)
   split([[.09,.19],[.34,.32],[.46,.21],[.86,.46]],.039)
   split([[-.09,-.12],[-.33,-.2],[-.43,.02],[-.79,-.12]],.041)
    split([[-.13,.31],[-.47,.43],[-.42,.58],[-.65,.72]],.033)
    split([[.06,-.26],[.29,-.17],[.42,-.36],[.63,-.39]],.033)
    split([[.46,.21],[.48,-.01],[.68,-.15]],.023)
  }else if(k==='laser'){
   const ray=(a,b,y,z,r,h,c)=>rod([a,a*.57+y,z],[b,b*.57+y,z],r,h,c)
   ray(-1,1,0,0,.13,.19,'ff0028')
   ray(-1,1,0,.15,.04,.074,'fff2df')
   for(const s of [-1,1])ray(-.66,.68,.31*s,0,.014,.047,'ff2130')
  }else if(k==='fishes'){
   const c='42c9ed',fin='177cac'
   rod([-.3,0,0],[-.92,0,0],.055,.395,fin)
   gem(.12,0,0,.68,.48,c)
   gem(.06,-.24,.06,.52,.26,'d1f3ff')
   prism([[-.4,.32],[-.22,.69],[.23,.41]],fin,fin)
   for(const x of [-.17,-.05])line(x,.23,x-.1,-.2,.58,.04,fin)
   for(const j of [-1,1])line(.22,-.09*j,.45,.14*j,.665,.046,'121c36')
   for(let j=0;j<3;j++)gem(-.67+j*.25,.51+j*.2,.12,.076+j*.028,.076+j*.028,'92eaff')
  }else if(k==='scorch'){
    for(let j=0;j<3;j++)for(let k=0;k<=j;k++){
     depthGlobal=.15*j
     prism([[k-j*.5-.45,j*.51-.05],[k-j*.5+.45,j*.51-.05],[k-j*.5+.34,j*.51-.46],[k-j*.5,j*.51-.74],[k-j*.5-.34,j*.51-.46]],['c81b25','ff5320','ffb516'][j],'911820')
    }
  }else if(k==='turbo'){
   ring(0,0,0,.71,.71,.31,'20263a')
   ring(0,0,.23,.49,.49,.1,'899cbd')
   for(let i=0;i<16;i++){
    const a=i*PI/8,p=(v,z)=>[.99*cos(a+v),.99*sin(a+v),z]
    rod(p(-.06,-.21),p(.06,.21),.095,.095,'414963')
   }
  }else if(k==='island'){
   const axis=[-.12,.61,.78],center=[-.23,.05,0]
   const at=t=>add(center,mul(axis,t))
   sweep(at(-.85),at(0),[[0,.09],[.12,.39],[.34,.64],[.62,.78],[1,.83]],14,'834326')
   sweep(at(-.02),at(.045),[[0,.77],[1,.739]],14,'fff6d9')
   sweep(at(.045),at(.06),[[0,.55],[1,.535]],14,'b99066')
   sweep(at(.059),at(.069),[[0,.49],[1,.45]],14,'e7c79b')
   drop('20bcff',.57,-.17,.65,.55)
  }else if(k==='poison'){
   drop('a044f8')
  }else if(k==='frost'){
   for(let j=0;j<6;j++){
    const a=j*PI/3,v=[sin(a),cos(a),0];rod([0,0,0],v,.13,.065,'92faff')
    for(const d of [-1,1])rod(mul(v,.47),[.72*v[0]+d*.22*v[1],.72*v[1]-d*.22*v[0],0],.078,.042,rim)
   }gem(0,0,0,.28,.31,'478aff')
  }else if(['spikes','venom','rider'].includes(k)){
   urchinCore(sweep,k==='venom'?13:9,k!=='rider')
   if(k==='rider')for(const d of [-1,1])eye(.48*d,.21,.84,.21)

  }else if(k==='skull'){
   gem(0,.18,0,.96,.83,'ffe9c7');for(const d of [-1,1])gem(d*.39,.21,.74,.26,.29,'420d2c')
   for(let j=-1;j<=1;j++)panel([j*.34,-.55,.28],.163,.27,.26,'ffdfab')
  }else if(k==='elite'){
   panel([0,0,0],1.53,.38,.15,'402338')
   for(const x of [-1.04,1.04])panel([x,0,.15],.2,.3,.095,gold)
   sweep([0,0,.1],[0,0,.32],[[0,.74],[.78,.79],[1,.72]],8,gold)
   sweep([0,0,.32],[0,0,.36],[[0,.59],[1,.59]],8,navy)
   for(let i=0;i<5;i++){
    const p=j=>[.49*sin(j*PI*.4),.49*cos(j*PI*.4),.4]
    tri(p(i+2),p(i),[0,0,.4],'ffe44c')
   }
  }else if(k==='stun'){
   // Faceted arrowhead with a wooden shaft.
   for(const d of [-1,1]){
    const a=[0,1.09,0],b=[d*.83,-.64,0],c=[0,-.31,0],peak=[0,.04,.32]
    for(const [v,w] of [[a,b],[b,c],[c,a]]){
     tri(v,w,peak,d<0?'edf6ff':'99adbf');tri(w,v,peak,d<0?'edf6ff':'99adbf')
     tri(v,w,[0,.04,-.24],'546478');tri(w,v,[0,.04,-.24],'546478')
    }
   }
   panel([0,-.58,0],.23,.37,.15,'93522b')
   panel([0,-.81,0],.3,.088,.19,'633619')
  }else if(k==='slam'){
   rod([0,-1,0],[0,.7,0],.17,.13,'ac5731');panel([0,.45,0],.98,.45,.4,'84afdf')
   for(const x of [-.78,.78])panel([x,.45,0],.15,.52,.46,'42689d')
  }else{for(const d of [-1,1])rod([d*.88,.87,0],[0,-.6,0],.21,.17,'fa4934');gem(0,-.28,.14,.54,.56,gold)}
  return
 }

 function eye(x,y,z,r,side=1){
  crabEyes(sweep,[x,y,z],r,side)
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
 if(/^mapWanted(?:[0-9]|1[0-5])$/.test(id))return bountyPoster(id,{box,sweep,tri})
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
  bolt(0,0,1,'ffcb16')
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
 case 'starter_royal_inheritance':{
   sweep([0,.80,0],[0,1.06,0],[[0,.78,.69],[.22,.846,.744],[.75,.846,.744],[1,.79,.69]],16,gold)
   // Single crown band with joined peaks and a ruby.
   const rimPt=(i,top)=>{const a=i*PI/6,r=top?.93:.77;return [r*sin(a),top?(i%2?1.12:i%6?1.51:1.69):1,r*.87*cos(a)]}
   for(let j=0;j<12;j++){
    const a=rimPt(j,0),b=rimPt(j+1,0),c=rimPt(j,1),d=rimPt(j+1,1)
    tri(a,b,c,'ffd434');tri(c,b,d,'ffb509');tri(c,b,a,'bd6507');tri(d,b,c,'bd6507')
   }
   sweep([0,1.055,.70],[0,1.055,.84],[[0,.163,.19],[.65,.137,.164],[1,.095,.12]],6,'f52745')
  break}
 case 'starter_living_fossil':{
  // A thick ivory ammonite with a recessed inner coil and fine growth ridges.
  const section=(i,j)=>{
   const t=(Math.min(i,60)-60)*PI/15+4.03,a=j*PI/6
   const r=Math.exp(.143*(t-4.03)),w=.49*r
   const end=[1,.91,.64,.12][Math.max(0,i-60)]
   const ridge=(i%2?.976:1)*w*end
   const radial=r+ridge*cos(a),lip=Math.max(i-60,0)*.064
   return [radial*cos(t)-lip*sin(t),radial*sin(t)+lip*cos(t),ridge*1.04*sin(a)+.11*r]
  }
  for(let i=0;i<63;i++)for(let j=0;j<12;j++){
   const a=section(i,j),b=section(i+1,j),c=section(i+1,j+1),d=section(i,j+1)
   const color=j===5||j===6?'b5916e':i>60?'e0c098':i%2?'f5dfbe':'f9e7c9'
   tri(a,b,c,color);tri(a,c,d,color);tri(a,c,b,color);tri(a,d,c,color)
   if(i===62)tri(b,c,section(63,0),'dfc09d')
  }
  gem(0,0,0,.125,.095,'b39170')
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
  for(let j=-1;j<=1;j++){
   const x=j*.53,y=j*.08,h=j?.76:1
   sweep([x-.44,y-h,0],[x+.48,y+h,0],[[0,.008],[.19,.12],[.49,.16],[.77,.09],[1,.006]],5,'e4162e')
  }break
 case 'starter_adaptive_evolution':helix();break
 case 'statAttack':
  gearShape('mapBlade',{box,sweep,rod,pincer,tri});break
 case 'statDefense':
  shield(true);break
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
 case 'poseidon_trident':
  can(-.78,.98,.12,'126490',9);can(.98,1.36,.12,gold,9)
  for(const y of [-.76,.26,.94,1.14])can(y,y+.09,.16,gold,10)
  for(const j of [-1,0,1]){
   const x=j*.52,h=j?1.84:2.12
   rod([0,1.03,0],[x,1.31,0],.14,.1,gold)
   rod([x,1.31,0],[x,h-.25,0],.105,.08,gold)
   sweep([x,h-.36,0],[x,h+.12,0],[[0,.08],[.23,.22],[1,.01]],5,gold)
  }
  gem(0,1.03,.14,.18,.24,'ff1432');break
 case 'mantis_gauntlet':
  can(-.29,.19,.37,'16617a',9)
  for(let i=0;i<4;i++)can(.05+i*.2,.25+i*.2,.4+i*.047,['0ad3bc','19ee83','98ff36','ffcc17'][i],10)
  gem(0,1,.02,.61,.48,'ff3955')
  for(const x of [-.34,0,.34])gem(x,1.05,.43,.17,.22,'ff9141')
  gem(0,.42,.5,.14,.14,'33ffff');break
 case 'crab_cracker':
  for(const s of [-1,1]){
   rod([s*.35,-.83,0],[0,.59,0],.16,.12,'da223e')
   rod([0,.59,0],[s*.57,1.1,0],.2,.23,steel)
   rod([s*.57,1.1,0],[s*.52,1.75,0],.23,.16,navy)
   rod([s*.52,1.75,0],[s*.13,2.08,0],.17,.025,rim)
   for(let k=0;k<3;k++)rod([s*.48,1.14+k*.21,0],[s*.22,1.18+k*.21,0],.125,.015,steel)
  }
  gem(0,.59,0,.29,.29,gold);break
 case 'pirate_hook':{
  const metal='e8f5ff'
  can(-.38,.31,.33,'663542',10)
  for(const y of [-.35,.22])can(y,y+.12,.38,gold,12)
  can(.33,.53,.23,navy,10)
  const path=[[0,.4,.17],[0,1.05,.16],[.1,1.34,.15],[.35,1.49,.14],[.65,1.46,.12],[.88,1.26,.1],[.91,1,.075],[.72,.68,.003]]
  for(let k=1;k<path.length;k++){
   const [x,y,r]=path[k-1],[X,Y,R]=path[k]
   sweep([x,y,0],[X,Y,0],[[0,r],[1,R]],10,metal)
   if(k>1)gem(x,y,0,r,r,metal)
  }
  rod([.86,.91,0],[.65,1.02,0],.089,.005,metal)
  gem(0,.06,.31,.262,.24,rim);box([0,-.12,.32],.16,.1,.12,rim)
  for(const x of [-.105,.105])gem(x,.08,.513,.076,.082,'251330')
  break
 }
 case 'king_crown':
  can(-.2,.17,.71,gold,12);can(-.13,.02,.73,'e97319',12)
  for(let j=0;j<8;j++){
   const x=.61*sin(j*PI/4),z=.61*cos(j*PI/4),h=j%2?.48:.73
   rod([x,.12,z],[x*1.22,h,z*1.22],.26,.035,gold)
   gem(x*1.22,h,z*1.22,.09,.1,rim)
   if(j%2===0)gem(x*1.2,.1,z*1.2,.16,.2,'ff234d')
  }break
 case 'nautilus_shell':{
  gem(0,0,0,.76,.69,'2e1a53')
  const pt=i=>{const a=i*.195,r=.04+i*.0105;return [r*cos(a),r*sin(a),.76*Math.sqrt(max(.01,1-(r/.76)**2))+.035]}
  for(let i=0;i<62;i++)rod(pt(i),pt(i+1),.04,.04,['ff326c','ff9940','ffda66'][Math.floor(i/21)])
  for(let j=0;j<10;j++){
   const a=j*PI/5
   rod([.63*cos(a),.59*sin(a),0],[.98*cos(a+.2),.93*sin(a+.2),-.1],.14,.001,'bd4fff')
  }
  gem(0,0,.81,.137,.137,'ff6321')
  break
 }
 case 'ocean_heart':{
  const edge=gold
  ring(0,.64,0,.15,.15,.056,edge)
  const pts=[[0,.33],[-.18,.51],[-.45,.51],[-.65,.32],[-.65,.06],[-.48,-.17],[0,-.66],[.48,-.17],[.65,.06],[.65,.32],[.45,.51],[.18,.51]]
  const colors=['007adc','0adfff','50fff7','0160e8']
  for(let i=0;i<12;i++){
   const p=pts[i],q=pts[(i+1)%12],u=[...p,0],w=[...q,0]
   tri(u,w,[0,0,.29],colors[i%4]);tri(w,u,[0,0,-.24],colors[(i+1)%4])
   rod(u,w,.045,.045,edge);gem(...u,.045,.045,edge)
  }
  gem(0,-.63,0,.09,.09,gold)
  break
 }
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
  if(id==='toxic_touch')drop('55df28')
  else if(id==='venom_gland'){
   gem(0,-.23,0,.71,.73,'8534d8');can(.23,.66,.29,'c3eeff');can(.59,.76,.4,rim);can(.76,.98,.25,'ab5d27')
   for(const [x,y,r] of [[-.28,-.3,.13],[.01,-.04,.1],[.28,-.42,.17]])gem(x,y,.65,r,r,'bbfc43')
  }else if(id==='paper_cut'||id==='razor_tips'){
   if(id==='paper_cut'){
    box([0,0,0],.7,.8,.09,rim)
    drop(red,.32,-.24,.33,.66)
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
   for(const [y,r,c] of [[-.73,.97,'197edb'],[-.61,.78,'197edb']])
    hoop(0,y,0,r,.043,.086,c)
   sweep([0,-.44,0],[0,1.03,0],[[0,.08],[.065,.32],[.18,.464],[.33,.49],[.47,.432],[.74,.203],[1,.009]],18,'29c8ff')
   box([0,.032,.493],.074,.255,.032,healing);box([0,.032,.494],.248,.074,.033,healing)
  }else if(id==='spiteful_shell'){
   scallop(0,-.12,0,.88,true)
  }else if(id==='buying_power'){
   sweep([0,.17,.41],[0,.17,.68],[[0,.63],[1,.63]],32,gold)
   ring(0,.17,.69,.53,.53,.045,'ffe480')
   const ink='773819'
   rod([0,-.24,.72],[0,.36,.72],.046,.046,ink)
   rod([-.19,0,.72],[.19,0,.72],.041,.041,ink)
   sweep([0,.026,.72],[0,.59,.72],[[0,.093,.041],[.72,.093,.041],[1,.002,.002]],8,ink)
   gem(0,-.21,.72,.069,.069,ink)
  }else if(id==='feeding_frenzy'){
   sweep([-.69,-.69,0],[.23,.23,0],[[0,.13],[1,.17]],12,'ffecc2')
   for(const x of [-1,1])gem(-.71+x*.11,-.71-x*.11,0,.17,.17,rim)
   sweep([-.32,-.32,0],[.82,.82,0],[[0,.16],[.15,.32],[.46,.55],[.65,.59],[.82,.5],[.95,.29],[1,.04]],16,'d95121')
   bolt(.32,.32,.41,'ffe22d',.59)
  }else if(id==='over_shell'){
   scallop(0,0,0,1)
   box([0,-.02,.24],.135,.46,.065,healing);box([0,-.02,.24],.46,.135,.066,healing)
  }else if(id==='steady_shell'){
   shield(false)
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

   for(let j=0;j<3;j++){
    const y=.61-j*.153
    rod([.09,y,-.245],[.09,y,.245],.042,.042,rim)
    for(const d of [-1,1])rod([.09,y,.245*d],[.01,y,.31*d],.041,.034,rim)
   }
   panel([-.32,.849,0],.32,.013,.207,navy)
   panel([.06,-.364,0],.88,.091,.35,rim)
   for(const x of [-.45,.54]){
    sweep([x,-.68,-.35],[x,-.68,.35],[[0,.07],[1,.07]],10,steel)
    for(const d of [-1,1]){
     const p=z=>[x,-.68,d*z]
     sweep(p(.215),p(.405),[[0,.221],[.15,.265],[.85,.265],[1,.221]],16,'fc4161')
     sweep(p(.4),p(.421),[[0,.16],[1,.153]],16,rim)
     sweep(p(.42),p(.449),[[0,.095],[1,.087]],10,navy)
     sweep(p(.448),p(.46),[[0,.049],[1,.043]],8,gold)
    }
   }

  }else if(id==='shell_cement'){
   panel([0,0,0],.9,.97,.26,'e4eaff')
   for(let j=0;j<5;j++){
    const n=j%2?3:2
    for(let i=0;i<n;i++){
     const x=n===2?(i-.5)*.94:(i-1)*.72
     panel([x,j*.41-.82,0],n===3?(i===1?.44:.206):.438,.174,.327,(i+j)%2?'7389ad':'94aaca')
    }
   }
   scallop(.085,0,.49,.58)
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
  {
   const mini=(a,b,rings,n,c)=>sweep(mul(a,.65),mul(b,.65),rings.map(([u,x,y=x,color])=>[u,x*.65,y*.65,color]),n,c)
   urchinCore(mini,9)
   for(const d of [-1,1])crabEyes(mini,[d*.49,.21,.818],.205)
  }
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
 case 'star_pearl':{
  const spectrum=['9756eb','bb78ff','628aff','37dafa','52efc8','ffdf67','ff9462','ff609f','ffb3dd']
  sweep([0,-1,0],[0,1,0],Array.from({length:10},(_,i)=>{
   const a=i*PI/9,r=max(.001,sin(a))
   return [(1-cos(a))/2,r,r,spectrum[max(0,i-1)]]
  }),14,spectrum[0])
  // Raised five-point star with an amber bevel.
  const point=(i,r,z)=>[sin(i*PI/5)*r,cos(i*PI/5)*r,z]
  for(let i=0;i<10;i++){
   const a=point(i,i%2?.32:.72,1),b=point(i+1,i%2?.72:.32,1)
   const c=point(i,i%2?.37:.79,.91),d=point(i+1,i%2?.79:.37,.91)
   tri(b,a,[0,0,1.16],i%2?'c7d8f3':'ffffff')
   tri(b,c,a,'516995');tri(d,c,b,'516995')
  }
  break}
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


 case 'mapBlackPearl':{
  const moonstone=['80a5d4','a4c0ea','c2dafa','e1f1ff','f7fbff','ffffff','83a5db','5f7eba','465a98','37437e','222b59']
  for(const [a,b,c,color] of deliveryClam(.92,moonstone)[0].faces)tri(a,b,c,color)
  const rings=['100f1a','100f1a','13111d','191624','1e1a2c','242138','292641','302d48','373550','43415f','4a4865'].map((color,i)=>{
   const r=Math.max(.004,.683*sin(i*PI/10))
   return [(1-cos(i*PI/10))/2,r,r,color]
  })
  part('PearlOrb',[0,0,.13],()=>sweep([0,-.715,.13],[0,.651,.13],rings,12,'201c32'))
  break
 }
 case 'mapDigPalm':
 case 'mapDigCoral':
 case 'mapDigAnchor':{
  const sand='ffd072',red='ee322a'
  sweep([0,-.64,0],[0,-.26,0],[[0,.99,.74],[.26,1.22,.9,'16a7c0'],[.4,1.15,.84,'83f4ed'],[.45,1.04,.79,'fff8cd'],[.68,.96,.73,'d2883f'],[1,.74,.58]],14,sand)
  part('DigMark',[0,-.26,.29],()=>{
   for(const s of [-1,1])rod([-.25,-.243,.29+s*.21],[.25,-.243,.29-s*.21],.054,.054,red)
  })
  for(const s of [-1,1]){
   for(let i=0;i<3;i++)rod([s*(.71-.09*i),-.35,.22*i],[s*(.71-.09*i),-.24,.22*i],.11,.06,i===1?'ffe9ab':'bc793a')
  }
  if(id==='mapDigPalm'){
   for(let i=0;i<6;i++){
    const x=t=>-.33-.13*sin(t*.62)
    rod([x(i),-.28+i*.16,-.22],[x(i+1),-.1+i*.16,-.22],.136-i*.009,.11-i*.009,i%2?'b75822':'de8427')
   }
   part('Fronds',[-.26,.64,-.22],()=>{
    for(let i=0;i<7;i++){
     const a=i*PI*2/7,c=i%2?'6bcd31':'1d9c53'
     const pt=(r,y)=>[-.26+r*cos(a),y,-.22+r*sin(a)]
     sweep(pt(0,.64),pt(.45,.83),[[0,.05],[1,.19,.088]],5,c)
     sweep(pt(.45,.83),pt(.86,.49),[[0,.19,.088],[1,.006]],5,c)
    }
    for(const s of [-1,1])rod([-.26+s*.108,.6,-.14],[-.26+s*.108,.52,.01],.13,.105,'8f431e')
   })
  }else if(id==='mapDigCoral'){
   for(const s of [-1,1]){
    const x=.31*s,h=s<0?.85:.47,col=s<0?'ff5064':'ff902e'
    rod([x,-.28,-.25],[x,h,-.25],.149,.091,col)
    for(const d of [-1,1]){
     const y=h-(d===s?.44:.65),end=x+d*.256
     rod([x,y,-.25],[end,y+.16,-.25],.1,.092,col)
     rod([end,y+.12,-.25],[end,y+.39,-.25],.102,.065,col)
    }
   }
  }else{
   part('Mooring',[0,-.21,-.26],()=>{
    const steel='819cc0'
    ring(0,.77,-.26,.16,.16,.06,gold)
    rod([0,-.21,-.26],[0,.67,-.26],.098,.077,steel)
    box([0,.46,-.26],.43,.062,.07,gold)
    for(const s of [-1,1]){
     rod([0,-.16,-.26],[s*.51,.036,-.26],.11,.08,steel)
     rod([s*.48,0,-.26],[s*.62,.288,-.26],.165,.006,steel)
    }
   })
  }
  break
 }
 case 'mapIdol':{
  const ivory='ffe5ac',bone='ad794a',ink='16132b',glow='79ff39'
  const ball=(x,y,z,w,h,d,c)=>sweep([x,y-h,z],[x,y+h,z],[[0,.25*w,.25*d],[.2,.82*w,.82*d],[.5,w,d],[.8,.82*w,.82*d],[1,.25*w,.25*d]],10,c)
  const disc=(y,w,h,c)=>sweep([0,y-h,0],[0,y+h,0],[[0,w],[.72,w],[1,w*.9]],10,c)
  const gem=(x,y,z,w,c)=>sweep([x,y-w,z],[x,y+w,z],[[0,.001],[.5,.77*w,.52*w],[1,.001]],5,c)
  const chain=(pts,c)=>pts.slice(1).forEach(([x,y,z,w],k)=>sweep(pts[k].slice(0,3),[x,y,z],[[0,pts[k][3]],[1,w]],7,c))
  disc(-.99,.92,.09,ink);disc(-.88,.86,.044,bone);disc(-.79,.756,.065,ink)
  for(let m=-3;m<=3;m++)gem(.75*sin(.445*m),-.778,.75*cos(.445*m),.061,glow)
  part('Skull',[0,0,0],()=>{
   ball(0,-.056,0,.738,.548,.47,ivory)
   box([0,-.395,.26],.372,.157,.152,ivory)
   for(const s of [-1,1]){
    for(let m=0;m<3;m++){
     const u=.74+.13*m,z=.38-.34*m
     chain([[s*.39,-.295,z*.6,.119],[s*u,-.27+m*.055,z,.093],[s*(u+.124),-.696+m*.038,z+.086,.014]],m%2?bone:ivory)
    }
    ball(s*.283,.001,.406,.237,.212,.109,ink)
    rod([s*.062,.089,.506],[s*.534,.275,.344],.067,.092,ivory)
    rod([s*.414,.295,0],[s*.702,.587,0],.159,.008,ivory)
   }
   gem(0,-.188,.479,.102,ink)
   gem(0,.402,.31,.157,bone)
  })
  part('Grin',[0,-.481,.424],()=>{
   for(let m=-2;m<=2;m++)box([m*.138,-.481,.424],.021,.093,.018,ink)
  })
  part('Emerald',[0,.402,.37],()=>gem(0,.402,.37,.101,glow))
  for(const s of [-1,1]){
   part('Socket'+s,[s*.283,.001,.52],()=>gem(s*.283,.001,.52,.108,glow))
   const pt=(u,v,w=0)=>[s*(.98+u*cos(.17)+v*sin(.17)),.18+v*cos(.17)-u*sin(.17),w]
   part('IdolClaw'+s,pt(0,0),()=>{
    chain([[s*.49,-.19,-.08,.138],[s*1.014,-.071,-.108,.118],[s*.98,.18,0,.136]],bone)
    ball(...pt(0,0),.287,.265,.235,ivory)
    chain([[...pt(.133,.07),.166],[...pt(.197,.315),.112],[...pt(.082,.55),.01]],ivory)
    gem(...pt(0,-.015,.232),.084,glow)
   })
   part('Thumb'+s,pt(0,0),()=>chain([[...pt(-.123,.048),.141],[...pt(-.207,.234),.087],[...pt(-.14,.398),.009]],bone))
  }
  break
 }
 case 'mapWreck':{
  const wood='9d4826',oak='d37938',dark='562b25',ink='090b19',ivory='ffedbc'
  // Two broken halves sit at different angles, exposing the ribs.
  for(const s of [-1,1]){
   const hull=(x,y,z)=>[s*(x+.12),y+x*(s>0?.29:.17),z]
   for(let j=0;j<4;j++){
    const y=-.91+j*.135,w=.73+j*.085
    sweep(hull(j%2?.015:-.09,y,0),hull(w,y,0),[[0,.33,.076],[.58,.39,.076],[1,.19,.076]],8,[dark,wood,oak,wood][j])
   }
   rod(hull(.01,-.42,.29),hull(1.06,-.42,.19),.053,.046,'ffb633')
   for(const x of [.32,.69]){
    const [a,b]=hull(x,-.61,0)
    rod([a,b,.35],[a,b,.422],.092,.092,gold)
    rod([a,b,.42],[a,b,.434],.064,.064,ink)
   }
   rod(hull(.06,-.48,0),hull(.21,-.16,0),.048,.032,dark)
  }
  rod([.85,-.28,0],[1.43,.14,0],.056,.028,oak)
  rod([-.56,-.52,0],[-.23,1.55,0],.069,.043,wood)
  rod([-1.07,.82,.02],[.4,.58,.02],.046,.05,oak)
  rod([-.96,.79,0],[-1,-.23,0],.014,.014,dark)
  rod([.38,.57,0],[.83,-.23,0],.014,.014,dark)
  // Billowed sail with an uneven torn hem.
  const cloth=(a,b,c,d,col)=>{
   tri(a,b,c,col);tri(c,d,a,col);tri(c,b,a,col);tri(a,d,c,col)
  }
  const sail=(i,v)=>[-.88+i*.148-.16*v,.76-i*.024-v*(.69+(i%3)*.075),.08+.23*sin(PI*v)]
  part('Sail',[-.88,.76,.08],()=>{
   for(let i=0;i<8;i++){
    const color=i%2?'ffedbd':'eac892'
    cloth(sail(i,0),sail(i+1,0),sail(i+1,.52),sail(i,.52),color)
    cloth(sail(i,.52),sail(i+1,.52),sail(i+1,i===5?.65:1),sail(i,i===3?.62:1),color)
   }
  })
  part('Flag',[-.29,1.15,0],()=>{
   cloth([-.24,1.51,0],[.71,1.47,0],[.68,.8,0],[-.36,.84,0],ink)
   const notch=[.81,1.15,-.04],join=[.695,1.135,0]
   cloth([.71,1.47,0],[1.03,1.51,-.09],notch,join,ink)
   cloth(join,notch,[.99,.81,-.08],[.68,.8,0],ink)
   const emblemX=.33,emblemY=1.155
   for(const s of [-1,1]){
    const a=[emblemX+s*.339,emblemY+.2,.026],b=[emblemX-s*.339,emblemY-.2,.026]
    rod(a,b,.028,.028,ivory)
    for(const p of [a,b])for(const d of [-1,1])gem(p[0]+d*.017,p[1]+s*d*.025,p[2],.035,.035,ivory)
   }
   // Flatten the actual Baron skull into a raised emblem on the pennant.
   const stamp=([x,y,z])=>[emblemX+.24*x,emblemY-.03+.24*y,.073+.106*z]
   baronSkull((a,b,rings,n,color)=>sweep(stamp(a),stamp(b),
    rings.map(([t,r,h])=>[t,.24*r,(a[2]===b[2]?.106:.24)*h]),n,color))
  })
  gem(.07,-.975,.15,.87,.125,'efbc6b')
  break
 }
 case 'mapSmith':{
  const red='ed441e',orange='ff7029',iron='34435b',steel='8397b4',brass='ffbd39'
  // Segmented tail, leather apron and brass rivets.
  for(let i=0;i<4;i++)rod([0,-.55,-.13-i*.22],[0,-.68,-.35-i*.22],.38-i*.05,.32-i*.05,red)
  sweep([0,-.75,0],[0,.51,0],[[0,.32],[.33,.48],[.8,.51],[.96,.4],[1,.2]],12,red)
  box([0,-.34,.435],.34,.39,.06,'583129')
  for(const s of [-1,1]){
   rod([s*.3,-.06,.51],[s*.34,.24,.27],.07,.08,'944827')
   rod([s*.28,-.055,.5],[s*.28,-.055,.56],.05,.05,brass)
   for(let j=0;j<3;j++){
    const z=.25-.32*j
    rod([s*.22,-.55,z],[s*.56,-.56,z],.087,.07,red)
    rod([s*.56,-.56,z],[s*.68,-.86,z+.1],.07,.015,orange)
   }
   rod([s*.13,.4,0],[s*.46,.93,-.13],.045,.025,red)
   rod([s*.46,.93,-.13],[s*.74,1.03,-.36],.025,.008,orange)
   rod([s*.22,.26,.26],[s*.26,.49,.32],.091,.079,orange)
   eye(s*.26,.51,.35,.18)
   rod([s*.38,-.14,.06],[s<0?-.93:.76,s<0?-.35:-.23,s<0?.33:.19],.14,.11,red)
  }
  part('Hammer',[-.93,-.35,.33],()=>{
   rod([-.93,-.35,.33],[-1,-.12,.68],.11,.17,orange)
   rod([-1,-.38,.72],[-1.03,.37,.72],.066,.06,'80442a')
   box([-1.03,.37,.72],.27,.14,.15,iron)
   for(const s of [-1,1])box([-1.03+s*.26,.37,.72],.047,.154,.166,steel)
   box([-1.03,.37,.72],.069,.149,.155,brass)
   rod([-1,-.22,.67],[-1,.04,.72],.2,.235,red)
   for(const s of [-1,1])rod([-1+s*.12,-.04,.72],[-1+s*.09,.17,.72],.12,.045,orange)
  })
  rod([.76,-.23,.19],[.83,-.06,.48],.12,.19,orange)
  rod([.83,-.06,.48],[.95,.26,.48],.22,.26,red)
  for(const s of [-1,1])rod([.95+s*.145,.26,.48],[1.02+s*.085,.57,.47],.138,.036,orange)
  box([0,-.81,.87],.56,.088,.32,iron)
  box([0,-.64,.87],.33,.15,.24,iron)
  box([0,-.45,.87],.58,.092,.28,steel)
  rod([.54,-.45,.87],[.96,-.39,.87],.13,.022,steel)
  part('Ingot',[-.21,-.29,.91],()=>box([-.17,-.327,.89],.29,.038,.093,'ff9421'))
  break
 }
 case 'mapSeaWitch':{
  // Curled arms, a sea-glass staff and a copper-rimmed potion cauldron.
  const violet='a14dd3',ink='311749',jade='28efcc'
  for(let i=0;i<8;i++){
   const a=i*PI/4,p=(r,y,bend=0)=>[r*cos(a)-bend*sin(a),y,r*sin(a)+bend*cos(a)]
   part('Curl'+i,p(.12,-.41),()=>{
    rod(p(.12,-.41),p(.66,-.88),.25,.17,'69329f')
    rod(p(.66,-.88),p(1,-.82,.12),.17,.115,violet)
    rod(p(1,-.82,.12),p(1.09,-.56,.23),.115,.058,'d578ed')
    rod(p(1.09,-.56,.23),p(1.01,-.47,.25),.058,.015,'ffd0ed')
   })
  }
  sweep([0,-.67,0],[0,.46,0],[[0,.22],[.1,.43],[.28,.59],[.5,.655],[.7,.63],[.9,.52],[1,.34]],12,violet)
  for(const s of [-1,1]){
   eye(s*.245,.065,.54,.197)
   rod([s*.34,-.31,.18],[s*.8,-.32,.41],.164,.125,violet)
   rod([s*.8,-.32,.41],[s*.88,s>0?-.42:-.16,.72],.125,.088,'cf72fa')
  }
  sweep([0,.31,0],[0,.44,0],[[0,.84],[.4,.99],[1,.87]],14,ink)
  rod([0,.41,0],[0,.84,0],.635,.41,'562982')
  rod([0,.44,0],[0,.59,0],.64,.577,'0aa6a3')
  gem(0,.54,.615,.11,.135,gold)
  rod([0,.8,0],[.22,1.19,0],.43,.24,'49216e')
  rod([.19,1.19,0],[.69,1.09,0],.24,.066,ink)
  gem(.69,.993,0,.086,.12,gold)
  rod([-.78,-.99,.74],[-1.06,.57,.74],.055,.07,'773d31')
  for(const s of [-1,1])rod([-1.055,.5,.74],[-1.09+s*.21,.75,.74],.07,.035,gold)
  part('Crystal',[-1.1,.82,.74],()=>gem(-1.1,.82,.74,.18,.25,jade))
  sweep([.39,-1.02,1],[.39,-.45,1],[[0,.3],[.35,.53],[.72,.54],[1,.44]],12,'262348')
  hoop(.39,-.45,1,.49,.046,.097,'ed9843')
  rod([.39,-.48,1],[.39,-.423,1],.4,.4,jade)
  for(const [i,[x,y,r]] of [[.2,-.33,.09],[.51,-.27,.075],[.34,-.12,.048]].entries())
   part('Bubble'+i,[x,y,1],()=>gem(x,y,1,r,r,jade))
  break
 }
 case 'mapCasino':{
  panel([-.1,0,0],.84,.92,.54,'c82142')
  panel([-.1,.07,.55],.79,.44,.05,gold)
  panel([-.1,.07,.62],.74,.39,.04,navy)
  for(let j=-1;j<=1;j++){
   const x=j*.48-.1
   part('Lamp'+(j+1),[x,.71,.54],()=>gem(x,.71,.54,.078,.078,gold))
  }
  box([-.1,-.65,.56],.39,.085,.04,navy)
  rod([.72,-.26,0],[.99,-.26,0],.14,.14,gold)
  part('Lever',[.95,-.26,0],()=>{
   rod([.95,-.26,0],[.95,.52,0],.065,.065,steel)
   gem(.95,.56,0,.18,.19,red)
  })
  break
 }
 case 'mapMystery':
  for(const [x,y,w,h] of [[0,.87,.48,.16],[-.45,.65,.17,.23],[.45,.57,.17,.32],[.23,.29,.29,.16],[0,.03,.17,.25],[0,-.65,.18,.18]])box([x,y,0],w,h,.19,'9856ed')
  break
 case 'mapBarrel':{
  const hoop=(y,h,r,c)=>sweep([0,y-h,0],[0,y+h,0],[[0,r],[1,r]],12,c)
  sweep([0,-1,0],[0,1,0],[[0,.71],[.45,.89],[.56,.89],[1,.71]],12,'c87935')
  for(const s of [-1,1]){
   hoop(s*.66,.104,.876,'64361f')
   hoop(s*.94,.065,.79,'794222')
  }
  for(let i=0;i<12;i++){
   const p=(r,y)=>[r*cos(i*PI/6),y,r*sin(i*PI/6)]
   for(const s of [-1,1])rod(p(.896,0),p(.735,s),.022,.022,'693316')
  }
  hoop(1,.026,.65,'50271a')
  hoop(1.03,.02,.62,'df9147')
  break}
 case 'mapChest':
 case 'mapLock':{
  const wood='964217',trim=id==='mapLock'?gold:steel
  box([0,-.16,0],1,.5,.64,wood)
  sweep([-1,.31,0],[1,.31,0],[[0,.64],[1,.64]],10,wood)
  for(const x of [-.79,.79]){
   box([x,-.15,0],.09,.5,.69,trim)
   sweep([x-.1,.31,0],[x+.1,.31,0],[[0,.7],[1,.7]],10,trim)
  }
  box([0,.25,.65],1,.07,.06,trim)
  if(id==='mapLock'){
   ring(0,.36,.76,.18,.26,.064,gold)
   box([0,-.06,.87],.35,.33,.15,gold)
   box([0,-.03,1.03],.07,.15,.02,navy)
  }else{
   box([0,.1,.76],.26,.24,.09,rim)
   box([0,.1,.86],.055,.11,.02,navy)
  }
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
 case 'dealDollar':
  sandDollar(true)
  break
 case 'mapShop':
 case 'mapClam':{
  const shop=id==='mapShop',outer=shop?'51aff5':'52c979',inner='ffc9df'
  // Both valves share a rounded profile, mirrored about the rear hinge.
  const profile=[[0,.38,.27],[.24,.71,.51],[.62,.98,.71],[1,1.07,.78]]

  const angle=1.48,hinge=(x,y,z)=>[x,-.29+y*cos(angle)+(z+.78)*sin(angle),-.78-y*sin(angle)+(z+.78)*cos(angle)]
  const valve=(upper,lo,hi,sections,c,lining=false)=>{
   const point=upper?hinge:(x,y,z)=>[x,-.29-y,z]
   let prev
   for(const [t,r,d] of sections){
    const ring=Array.from({length:32},(_,j)=>{
     const a=(upper?1:-1)*j*PI/16
     const ridge=j%2?1:lining?.935:1-.09*t
     return point(r*ridge*cos(a),lo+(hi-lo)*t+(lining&&j%2?-.027*t:0),d*ridge*sin(a))
    })
    for(let j=0;j<32;j++){
     const k=(j+1)%32
     if(prev){tri(prev[j],prev[k],ring[j],c);tri(prev[k],ring[k],ring[j],c)}
     else tri(point(0,lo,0),ring[k],ring[j],c)
     if(t===1)tri(point(0,hi,0),ring[j],ring[k],c)
    }
    prev=ring
   }
  }
  for(const upper of [false,true]){
   valve(upper,.45,0,profile,upper?(shop?'52b0f6':'53ca7a'):outer)
   valve(upper,.012,-.045,[[0,.932,.654],[1,.875,.603]],upper?inner:'ffc9de',true)
  }
  if(shop)sandDollar(false)
  else helix(.49,.23,.34)
  break}
 case 'mapBaron':
 case 'mapSkull':{
  baronSkull(sweep)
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
 case 'coconut_husk':{
  sweep([0,0,-.18],[0,0,.56],[[0,.6],[.15,.78,.78,'fff1c7'],[.27,.79,.79,'783817'],[.55,.69,.69,'9d5025'],[.84,.47],[1,.27]],14,'884020')
  for(let j=0;j<14;j++){
   const a=2*PI*j/14,x=cos(a),y=sin(a)
   rod([x*.76,y*.76,.05],[x*.51,y*.51,.435],.023,.013,j%2?'542716':'d18142')
   rod([x*.51,y*.51,.435],[x*.32,y*.32,.541],.014,.006,'633317')
  }
  for(const [x,y] of [[-.14,.075],[.14,.075],[0,-.14]]){
   gem(x,y,.559,.092,.09,'c57738');gem(x,y,.59,.077,.073,'401e12')
  }
  break
 }
 case 'iron_skillet':{
  rod([.35,.29,0],[1.07,.89,0],.132,.096,'343843')
  rod([.72,.599,0],[1.11,.923,0],.128,.12,'db4230')
  ring(1.15,.96,0,.083,.083,.034,'272937')
  sweep([0,0,-.14],[0,0,.12],[[0,.58],[.42,.68],[1,.72]],28,'353948')
  ring(0,0,.12,.69,.69,.05,'757d8a')
  ring(0,0,.135,.57,.57,.019,'191d28')
  for(const a of [.46,.93])gem(.51*cos(a),.51*sin(a),.134,.048,.048,steel)
  for(let j=-2;j<=2;j++)rod([-.25,j*.105,.13],[.25,j*.105,.13],.02,.02,'20232f')
  break
 }
 case 'puffer_shell':{
  sweep([0,-.69,0],[0,.69,0],[[0,.12],[.12,.48],[.34,.71],[.48,.76,.76,'ffac1b'],[.72,.68,.68,'ffac1b'],[.91,.42,.42,'ffb926'],[1,.15,.15,'ffbd2b']],20,'fff3c7')
  for(let j=0;j<14;j++){
   const a=j*PI/7
   rod([.63*cos(a),.61*sin(a),0],[.965*cos(a),.9*sin(a),.05],.113,.008,j<8?'ff8b17':'f5bb64')
  }
  for(const s of [-1,1]){
   for(let j=0;j<3;j++)rod([s*.63,-.03,.24],[s*.95,-.18+j*.15,.31],.107,.023,'ff7420')
   pufferEye(sweep,[s*.28,.145,.656],.154)
   for(let j=0;j<3;j++)gem(s*(.33+.081*j),-.057,.66-j*.055,.037,.037,'d77529')
   rod([s*.21,.46,.41],[s*.3,.7,.62],.095,.003,'ffe36e')
  }
  gem(0,-.105,.741,.131,.107,'fc6934')
  gem(0,-.106,.836,.067,.052,'552539');break
 }
 case 'submarine_hull':{
  sweep([0,0,-.22],[0,0,.39],[[0,.6],[.18,.81],[.39,.85,.85,'f6920b'],[.75,.74,.74,'ffc413'],[1,.56,.56,'ffbd21']],18,navy)
  for(const s of [-1,1]){
   box([s*.725,0,.095],.14,.27,.13,'56647c')
   for(const y of [-.16,0,.16])box([s*.726,y,.23],.09,.035,.012,navy)
  }
  ring(0,0,.368,.542,.542,.092,'364961')
  for(let j=0;j<10;j++)gem(.547*cos(j*PI/5),.547*sin(j*PI/5),.449,.045,.045,steel)
  sweep([0,0,.37],[0,0,.58],[[0,.46],[.35,.45],[.85,.32,.32,'00bde4'],[1,.17]],20,'0373bf')

  rod([0,.67,0],[0,.995,0],.105,.105,'647284')
  rod([-.09,.968,0],[.27,.968,0],.118,.118,gold)
  gem(.269,.968,0,.097,.097,navy);break
 }
 case 'traffic_cone':{
  box([0,.035,0],.69,.064,.69,'e4420f')
  box([0,.103,0],.64,.032,.64,'ff7119')
  sweep([0,.12,0],[0,1.36,0],[[0,.56],[.23,.458],[.42,.374,.374,rim],[.63,.279],[.81,.199,.199,rim],[1,.112]],16,'ff6110')
  can(1.355,1.37,.077,'9f2e0d',16);break
 }
 case 'pirate_hat':{
  const ink='182039'
  sweep([0,-.1,0],[0,.88,0],[[0,.76],[.22,.78,.78,'b6292c'],[.6,.59],[.87,.41],[1,.18]],16,ink)
  for(const s of [-1,1]){
   const points=[[0,.94],[.25,.87],[.6,.56],[.88,.46],[1.1,.52],[.85,.11],[.42,.03],[0,.03]]
   const pt=(i,z)=>[s*points[i][0],points[i][1],z-.26*points[i][0]]
   for(let i=0;i<points.length;i++){
    const j=(i+1)%points.length
    const a=pt(i,.68),b=pt(j,.68),c=pt(i,.52),d=pt(j,.52)
    const mid=[s*.344,.446,.597]
    for(const [u,v,w] of [[a,b,mid],[c,d,[s*.344,.446,.44]],[a,c,b],[b,c,d]]){
     tri(u,v,w,ink);tri(w,v,u,ink)
    }
    if(i<5)rod(a,b,.046,.046,gold)
   }
   rod([s*.218,.31,.738],[-s*.218,.45,.738],.031,.031,rim)
  }
  gem(0,.64,.693,.194,.181,rim)
  box([0,.506,.786],.107,.075,.049,rim)
  for(const s of [-1,1])gem(s*.077,.634,.858,.052,.061,ink)
  break
 }
 case 'chef_hat':
  can(-.045,.42,.62,'f6f8ff',20)
  can(.014,.106,.637,'cc2237',20)
  for(let j=0;j<16;j++){
   const x=sin(j*PI/8),z=cos(j*PI/8)
   rod([x*.605,.185,z*.605],[x*.63,.51,z*.63],.019,.037,'dae1f0')
  }
  for(let j=0;j<7;j++)gem(.45*sin(j*PI*2/7),.665,.45*cos(j*PI*2/7),.385,.34+(j%2)*.06,'f8fbff')
  gem(0,.803,0,.535,.423,rim);break
 case 'diving_goggles':
  for(const s of [-1,1]){
   const x=s*.518
   sweep([x,0,-.26],[x,0,.146],[[0,.45],[.66,.52],[.79,.529,.529,gold],[1,.49]],20,'152840')
   ring(x,0,.154,.438,.438,.077,'18d8ec')
   sweep([x,0,.14],[x,0,.204],[[0,.371],[1,.355]],20,'0565a1')
   box([s*1.022,0,-.07],.121,.149,.115,gold)
   rod([x-.201,.014,.212],[x+.041,.257,.212],.042,.042,'64ecff')
  }
  rod([-.87,0,-.168],[0,0,-.81],.105,.12,navy)
  rod([0,0,-.81],[.87,0,-.168],.12,.105,navy)
  box([0,0,.179],.128,.078,.067,navy);break
 case 'fish_hook':{
  ring(-.27,.51,0,.12,.12,.048,steel)
  rod([-.27,.41,0],[-.27,-.18,0],.072,.072,'e1edfa')
  for(let j=0;j<3;j++)rod([-.27,.3-j*.08,0],[-.27,.23-j*.08,0],.105,.092,'ff4839')
  for(let j=0;j<12;j++){
   const p=i=>[.055-.325*cos(i*PI/12),-.18-.325*sin(i*PI/12),0]
   sweep(p(j),p(j+1),[[0,.077],[1,.077]],10,steel)
   gem(...p(j),.077,.077,steel)
  }
  rod([.38,-.18,0],[.31,.22,0],.088,.003,rim)
  rod([.333,.096,0],[.185,-.041,0],.055,.004,steel);break
 }
 case 'shark_tooth':
  ring(0,.46,0,.128,.127,.044,gold)
  sweep([-.12,-.66,0],[0,.25,0],[[0,.006],[.4,.127,.087],[.83,.335,.148],[1,.436,.173]],7,'fff8de')
  for(const s of [-1,1]){
   rod([0,.25,0],[s*.39,.34,0],.147,.122,'9e4b24')
   rod([s*.385,.35,0],[s*.49,.145,0],.124,.016,'b05d29')
   rod([s*.21,.33,.121],[s*.14,.142,.164],.045,.039,gold)
  }
  break
 case 'four_leaf_kelp':{
  rod([-.34,-.64,0],[-.09,-.3,0],.036,.045,'118335')
  rod([-.09,-.3,0],[0,0,0],.045,.054,'118335')
  for(let j=0;j<4;j++){
   const a=j*PI/2+.31
   const p=(r,x,z)=>[r*cos(a)-x*sin(a),r*sin(a)+x*cos(a),z]
   for(const s of [-1,1])sweep(p(.02,0,.01),p(.58,.135*s,.06),[[0,.018],[.52,.163],[.73,.185],[.9,.134],[1,.058]],12,s<0?'0a9c33':'30ce3b')
   rod(p(.035,0,.108),p(.414,0,.197),.029,.009,'89ed56')
  }
  gem(0,0,.118,.063,.061,'4fce35');break
 }
 case 'electric_eel':{
  const body='103868',light='22f9fe',N=36
  const path=i=>{
   const u=i*PI/N
   return [.49*sin(1.79*u-.62),.49*cos(1.79*u-.62),.18*cos(u)+.1*sin(3*u)]
  }
  const r=i=>.196-(i/N)**1.7*.179
  const ringAt=(i,k)=>{
   const p=path(i),u=path(max(0,i-1)),w=path(min(N,i+1)),a=k*PI/8
   const dx=w[0]-u[0],dy=w[1]-u[1],l=Math.hypot(dx,dy)
   return [p[0]-dy/l*r(i)*cos(a),p[1]+dx/l*r(i)*cos(a),p[2]+r(i)*sin(a)]
  }
  for(let j=0;j<N;j++){
   const p=path(j)
   for(let k=0;k<16;k++){
    const a=ringAt(j,k),b=ringAt(j,k+1),c=ringAt(j+1,k),d=ringAt(j+1,k+1)
    tri(a,b,c,body);tri(b,d,c,body)
   }
   if(j>=8&&j%4===0&&j<32)rod(p,[p[0]*(1.65-j*.008),p[1]*(1.65-j*.008),p[2]],r(j)*.61,.003,light)
   const tip=k=>{const [x,y,z]=path(k);return [x,y,z+r(k)*.96]}
   rod(tip(j),tip(j+1),.027*(1-j/N),.027*(1-(j+1)/N),light)
  }
  const [x,y,z]=path(0)
  gem(x,y,z+.064,.267,.219,body)
  gem(x,y-.092,z+.164,.202,.112,'3283c4')
  for(const s of [-1,1]){
   rod([x+s*.166,y+.142,z+.078],[x+s*.331,y+.35,z+.032],.087,.004,light)
   crabEyes(sweep,[x+s*.112,y+.075,z+.267],.104)
  }
  rod([x-.087,y-.076,z+.309],[x+.085,y-.076,z+.309],.012,.012,navy)
  bolt(.03,-.038,.266,'ffee43',.3)
  break
 }
 case 'gold_doubloon':
  sweep([0,0,-.116],[0,0,.121],[[0,.52],[.22,.585],[.78,.585],[1,.53,.53,'ffcb19']],24,'d98204')
  ring(0,0,.122,.486,.486,.044,'fff183')
  for(let j=0;j<20;j++)gem(.401*cos(j*PI/10),.401*sin(j*PI/10),.117,.027,.028,'db7503')
  sweep([0,-.146,.147],[0,.303,.147],[[0,.156,.045],[.27,.255,.067],[.66,.269,.07],[.9,.195,.064],[1,.085,.055]],16,'a94a02')
  for(const s of [-1,0,1])box([s*.09,-.176,.159],.035,.088,.037,'a94a02')
  for(const s of [-1,1])sweep([.112*s,.057,.194],[.112*s,.057,.226],[[0,.083],[1,.077]],12,'ffcf24')
  rod([0,-.033,.223],[0,-.106,.223],.006,.046,'ffda43')
  break
 case 'pot_lid':
  sweep([0,0,-.1],[0,0,.27],[[0,.70,.70],[.16,.74,.74],[.31,.74,.74,rim],[.43,.67,.67,steel],[.78,.5,.5],[1,.26,.26,steel]],32,'708394')
  panel([0,0,.34],.21,.12,.11,navy);break
 case 'peg_legs':{
  sweep([0,-.03,0],[0,.52,0],[[0,.1],[.14,.106],[.66,.14],[1,.16]],10,'b5642c')
  for(let j=0;j<8;j++){
   const a=j*PI/4
   rod([.103*cos(a),.045,.103*sin(a)],[.132*cos(a+.12),.284,.132*sin(a+.12)],.009,.011,j%2?'ffac54':'783416')
  }
  can(-.033,.042,.112,navy,10)
  can(.04,.074,.117,gold,10)
  can(.276,.423,.171,'6a291b',12)
  can(.292,.397,.176,'b6292c',12)
  can(.407,.528,.19,navy,12)
  can(.502,.562,.204,gold,12)
  can(.557,.568,.137,'422022',12)
  for(let j=0;j<6;j++)gem(.177*cos(j*PI/3),.463,.177*sin(j*PI/3),.025,.025,gold)
  box([0,.345,.17],.062,.051,.022,gold)
  box([0,.345,.193],.036,.028,.009,'752629')
  break
 }
 case 'swim_fins':{
  sweep([0,.04,-.19],[0,.04,.52],[[0,.12,.04],[.43,.17,.054],[1,.26,.03]],8,'00bdce')
  gem(0,.12,-.005,.15,.115,'163968')
  for(const s of [-1,1])rod([s*.115,.1,.06],[s*.23,.083,.52],.036,.023,'9cfff3')
  rod([0,.1,.04],[0,.08,.52],.023,.014,'ffde32')
  can(.16,.22,.142,'ffdd20',10);break
 }
 case 'roller_skates':
  gearShape('sand_skater',{box,sweep,rod,pincer,tri})
  break
 case 'steel_toes':
  box([0,.045,.038],.172,.046,.268,'1b2030')
  box([0,.147,.012],.159,.084,.235,'96451f')
  sweep([0,.17,-.073],[0,.4,-.073],[[0,.17],[.8,.156],[.82,.175,.175,navy],[1,.175]],10,'a34a24')
  sweep([0,.072,.216],[0,.247,.216],[[0,.177,.131],[.62,.177,.131],[1,.116,.077]],10,steel)
  for(const x of [-.16,.16])box([x,.266,-.074],.02,.04,.078,gold)
  break
 case 'hermit_slippers':
  sweep([0,.015,.037],[0,.102,.037],[[0,.16,.31],[.42,.19,.34],[1,.187,.33]],16,'962539')
  gem(0,.154,.167,.196,.14,'ff6640')
  for(let j=0;j<16;j++)gem(.14*cos(j*PI/8),.124,-.091+.137*sin(j*PI/8),.045,.045,'fff4d2')
  for(const side of [-1,1]){
   const eye=[side*.103,.383,.223]
   rod([side*.074,.254,.194],eye,.021,.017,'ff5834')
   crabEyes(sweep,eye,.063)
   gem(side*.193,.169,.23,.074,.06,'db192e')
   for(const n of [-1,1])rod([side*.195,.17,.23],[side*(.201+.044*n),.23,.309],.046,.014,'ff473a')
  }break
 case 'moon_boots':{
  const silver='b4becc',pearl='edf1f7',trim='8590a2'
  const puff=(y,z,w,h,d,c)=>sweep([0,y-h,z],[0,y+h,z],[[0,.72*w,.74*d],[.09,.88*w,.91*d],[.3,.98*w,.98*d],[.53,w,d],[.79,.95*w,.95*d,pearl],[.94,.84*w,.84*d,c],[1,.68*w,.68*d]],16,c)
  puff(.05,.052,.19,.05,.342,'798595')
  puff(.137,.049,.198,.077,.345,silver)
  puff(.203,.146,.187,.094,.231,'d8dfea')
  for(let j=0;j<4;j++)puff(.215+j*.083,-.066,.196,.057,.209,j%2?'ced5e1':silver)
  const y=.559
  puff(y,-.066,.212,.062,.223,pearl)
  sweep([0,y+.036,-.066],[0,y+.066,-.066],[[0,.151],[1,.143]],16,trim)
  {
   for(const s of [-1,1]){
    const pt=k=>[s*.207,.37+.078*sin(1.04+k*.35),-.07+.072*cos(1.04+k*.35)]
    for(let k=0;k<12;k++)rod(pt(k),pt(k+1),.007+.021*sin(k*PI/12),.007+.021*sin((k+1)*PI/12),'7c899b')
   }
  }
  break
 }
 case 'golden_slipper':
  sweep([0,.014,.048],[0,.099,.048],[[0,.141,.322],[.35,.168,.354],[.86,.17,.35],[1,.158,.336]],24,'e6930c')
  sweep([0,.093,.048],[0,.114,.048],[[0,.158,.338],[1,.145,.331]],24,'fff0bc')
  sweep([0,.103,.193],[0,.295,.193],[[0,.168,.202],[.36,.178,.198],[.71,.144,.158],[.94,.082,.086],[1,.026,.033]],20,gold)
  for(let j=-4;j<=4;j++){
   const t=j*PI/8
   gem(.146*sin(t),.134+.134*cos(t),.06,.05,.052,'fff1c3')
  }
  break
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

const mutationMeshes=new Set(master.Mutations.map(m=>m.ID))
const propCache=new Map()
function miniature(id,model,fitCreature=false){
 if(!model&&propCache.has(id))return propCache.get(id)
 const canvas=layer(192,192) // transparent render target
 if(!canvas.toDataURL)return ''
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(192,192)
 const mutation=typeof id==='string'&&(mutationMeshes.has(id)||id.startsWith('field_')||id.startsWith('starter_'))
 // All collectible meshes share Fortified's camera. Keep map and character views independent.
 const map=!model&&id.startsWith('map')
 const yaw=id==='star_pearl'?-.09:model?(fitCreature?-.31:.31):!map?-.31:id==='mapHeart'?-.16:id==='mapBaron'||id==='mapSkull'?-.24:-.2
 const pitch=id==='star_pearl'?.08:model?.29:map&&['mapHeart','mapSkull','mapBaron'].includes(id)?.11:.23
 const octIcon=id==='starter_eight_armed'?build(0,[],null,{index:15,key:0,stage:0,standard:true}):null
 render(octIcon||model||build(0,[],id),192,192,img.data,new Float32Array(192**2),yaw,pitch,octIcon?.69:model?1.13/model[0].modelScale:id.startsWith('map')?.95:mutation||namedMeshes.has(id)?.73:.94,0,3,octIcon?1.6:model?1.84*model[0].modelScale:1.98)
 ctx.putImageData(img,0,0)
 // Fit the projected silhouette rather than the unrotated mesh. Give long,
 // thin weapons extra reach and dense items such as ice a little breathing room.
 if(fitCreature||!model&&(namedMeshes.has(id)||mutation)){
  let left=192,right=-1,top=192,bottom=-1,pixels=0
  for(let i=0;i<192*192;i++)if(img.data[4*i+3]){
   const x=i%192,y=Math.floor(i/192)
   left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y);pixels++
  }
  if(pixels){
   const w=right-left+1,h=bottom-top+1
   const size=max(w,h),factor=(fitCreature?161:id==='lucky_snap'?100:min(161,max(137,111*size/sqrt(pixels))))/size
   const src=layer(192,192);src.getContext('2d').putImageData(img,0,0)
   ctx.clearRect(0,0,192,192)
   ctx.drawImage(src,left,top,w,h,96-w*factor/2,96-h*factor/2,w*factor,h*factor)
  }
 }
 const arcs=!model&&id==='electric_eel'?'<path class="eelArc" d="M25 61l-10 18 12-4-9 23M123 25l14-9-2 10 19-5"/><path class="eelArc late" d="M168 76l9 17-11-5 7 21M52 160l12 13 2-10 16 14"/>':''
 const sparkle=!model&&id==='golden_slipper'?'<g fill="#fffdeb" stroke="#ffcb35" stroke-width="2"><g transform="translate(57 71)"><path class="shoeGlint" d="M0 -23 Q2 -3 17 0 Q2 2 0 23 Q-2 2 -17 0 Q-2 -3 0 -23"/></g><g transform="translate(130 99) scale(.68)"><path class="shoeGlint late" d="M0 -23 Q2 -3 17 0 Q2 2 0 23 Q-2 2 -17 0 Q-2 -3 0 -23"/></g></g>':''
 const svg='<svg class="meshIcon" viewBox="0 0 192 192" aria-hidden="true"><image width="192" height="192" href="'+canvas.toDataURL()+'"/>'+sparkle+arcs+'</svg>'
 if(!model)propCache.set(id,svg)
 return svg
}
