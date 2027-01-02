function rotation([x,y,z]){
 let a=cos(x),b=sin(x),d=cos(y),e=sin(y),f=cos(z),g=sin(z)
 return ([i,j,k])=>{let u=j*a-k*b,v=j*b+k*a,w=i*d+v*e;return [w*f-u*g,w*g+u*f,v*d-i*e]}
}
let colors={}
// Reuse projected coordinates across frames, but transform moved vertices anew.
const projections=new WeakMap()
let projectionId=0
const shoeMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
function render(nodes,w,h,data,depth,yaw,pitch,zoom,t,move,center=1.98,release=null){
 data.fill(0);depth.fill(-1e6)
 let glints
 let cam=rotation([0,yaw,0]),tilt=rotation([pitch,0,0]),scale=min(w/8.65,h/5.2)*zoom,trans=[]
 // Compose each joint with the camera once. Project vertices with one affine transform.
 const camera=p=>tilt(cam(p))
 const root=[camera([0,-center,0]),camera([1,0,0]),camera([0,1,0]),camera([0,0,1])]
 for(const n of nodes){
 const [offset,angles,shrink=1]=pose(n.name,t,move)
 if(release&&release.weight>0){
  const [p,q]=pose(n.name,release.time,6)
  for(let j=0;j<3;j++){
   offset[j]+=(p[j]-offset[j])*release.weight
   angles[j]+=(q[j]-angles[j])*release.weight
  }
 }
 const turn=rotation(n.pitch||n.roll?[angles[0]+(n.pitch||0),angles[1],angles[2]+(n.roll||0)]:angles),rot=shrink===1?turn:p=>mul(turn(p),shrink)
 // During Living Fossil, root-level limbs follow the same pivot as the shell.
 const carry=move===8&&n.parent===0&&n!==nodes[1]&&nodes[1]?.name==='Carapace'
 const [o,X,Y,Z]=trans[carry?1:n.parent]||root
 const vector=([x,y,z])=>[X[0]*x+Y[0]*y+Z[0]*z,X[1]*x+Y[1]*y+Z[1]*z,X[2]*x+Y[2]*y+Z[2]*z]
 const O=add(o,vector(add(carry?sub(n.p,nodes[1].p):n.p,offset))),I=vector(rot([1,0,0])),J=vector(rot([0,1,0])),K=vector(rot([0,0,1]))
 trans.push([O,I,J,K])
 if(n.name==='Eye_Cyclops'||n.prop==='cyclops_eye'){
  n.pupil=[(O[0]+K[0]*.408)*scale/w,.01-(O[1]+K[1]*.408)*scale/h]
 }
 const stamp=++projectionId
 let cache=projections.get(n.faces)
 if(!cache){cache=new WeakMap();projections.set(n.faces,cache)}
 function point(p){
  let q=cache.get(p)
  if(!q){q=[0,0,0];cache.set(p,q)}
  if(q.stamp!==stamp){
   q.stamp=stamp
   const x=p[0],y=p[1],z=p[2]
   q[0]=w/2+(O[0]+I[0]*x+J[0]*y+K[0]*z)*scale
   q[1]=h*.51-(O[1]+I[1]*x+J[1]*y+K[1]*z)*scale
   q[2]=O[2]+I[2]*x+J[2]*y+K[2]*z
  }
  return q
 }
 if(n.light)n.light.xy=point([0,0,0])
 if(n.piece==='golden_slipper'&&!shoeMotion?.matches){
  const phase=((t*.54+trans.length*.381)%1+1)%1
  if(phase<.23)(glints??=[]).push([...point([0,.29,.19]),sin(PI*phase/.23)])
 }
 if(move===1&&actor?.h<=0&&!fall&&n.faces.length&&!n.dropOrigin&&/^(Fedora|Briefcase|Racing helmet|Boxing glove|Giant spoon|Dinner fork|Scallop|Boot L0|Pearl)$/.test(n.name)){
  const [px,py]=point(meshCenter(n.faces))
  n.dropOrigin=[(px-w/2)*830/w,(py-h/2)*604/h]
 }
 // Interpolate shell coordinates, so the markings follow every pose.
 const spots=n.name==='Spotted Shell',painted=spots||n.name==='Shell'
 for(const face of n.faces){
 const a=face[0],b=face[1],c=face[2],col=face[3]
 const A=point(a),B=point(b),C=point(c)
 const ux=B[0]-A[0],uy=B[1]-A[1],vx=C[0]-A[0],vy=C[1]-A[1],det=ux*vy-uy*vx
 if(det>=-.001)continue
 const invDet=1/det
 const uz=B[2]-A[2],vz=C[2]-A[2],nx=(uy*vz-uz*vy)*scale,ny=(uz*vx-ux*vz)*scale
 const inv=1/(sqrt(nx*nx+ny*ny+det*det)||1)
 const light=.66+inv*(.53*max(0,nx*.45+ny*.78-det*.43)+.15*max(0,-nx-ny*.3))
 let rgb=colors[col]??=col.match(/../g).map(x=>parseInt(x,16)),r=rgb[0]*light,g=rgb[1]*light,bl=rgb[2]*light+6
 let x0=max(0,Math.ceil(min(A[0],B[0],C[0]))),x1=min(w-1,Math.floor(max(A[0],B[0],C[0]))),y0=max(0,Math.ceil(min(A[1],B[1],C[1]))),y1=min(h-1,Math.floor(max(A[1],B[1],C[1])))
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
 let l=((x-A[0])*vy-(y-A[1])*vx)*invDet,m=((y-A[1])*ux-(x-A[0])*uy)*invDet
 if(l<-.00001||m<-.00001||l+m>1.00001)continue
 let i=y*w+x,z=A[2]+l*uz+m*vz;if(depth[i]>=z)continue
 depth[i]=z
 let gain=1,lichen=0
 if(n.name==='Scutes'&&col!=='ffe08d'){
  const U=a[0]+l*(b[0]-a[0])+m*(c[0]-a[0]),V=a[2]+l*(b[2]-a[2])+m*(c[2]-a[2])+.28
  if(nodes[0].stage>=3){
   const px=U/nodes[0].modelScale,pz=(V-.28)/nodes[0].modelScale+.28
   const v=nodes[0].pattern%29,f=4+v%5,field=sin(f*px+2*pz+v)+cos((f+2)*pz-1.2*px-v*.61)+.46*cos(15*px-6*pz)+.26*sin(32*pz+22*px)
   if(field>.55+v%4*.16&&col!=='b66c24')lichen=field>1.48?1:2
  }
  const row=Math.round(V/.595),dx=abs(U/.69-row*.5-Math.round(U/.69-row*.5)),dy=abs(V/.69-row*.866)
  const edge=max(dx,dy*.866+dx*.5)
  gain=edge>.475?.56:edge>.417?1.24:1+.12*cos(row*2+Math.round(U/.69-row*.5))
 }
 if(n.fade&&(col==='83db45'||col==='ffd52d')){
  const height=a[1]+l*(b[1]-a[1])+m*(c[1]-a[1])
  const blend=ease((.39-height)/1.12)
  data[i*4]=r*(1-blend)+n.fade[0]*light*blend
  data[i*4+1]=g*(1-blend)+n.fade[1]*light*blend
  data[i*4+2]=bl*(1-blend)+n.fade[2]*light*blend
  data[i*4+3]=255
  continue
 }
 if(n.name==='Whorl'&&col==='af5124'){
  const coord=k=>a[k]+l*(b[k]-a[k])+m*(c[k]-a[k])
  const x=coord(0),y=coord(1),z=coord(2)
  const radius=Math.hypot(y,z)
  const phase=2.16*Math.pow(radius,.77)-Math.atan2(y,-z)/(2*PI)+.18
  const fold=phase-Math.round(phase),fade=ease((abs(x)-.19)/.25)
  const seam=1-ease((abs(fold)-.036)/.052)
  const lip=1-ease((abs(fold-.122)-.033)/.047)
  const warm=1+.19*cos((fold-.22)*2*PI)
  const shade=light*((1-fade)+fade*(warm-.56*seam))
  data[i*4]=(211+42*lip*fade)*shade
  data[i*4+1]=(103+77*lip*fade)*shade
  data[i*4+2]=(39+45*lip*fade)*shade
  data[i*4+3]=255;continue
 }
 if(painted&&col==='394962'||nodes[0].species===15&&n.name==='Carapace'){
  const coord=k=>a[k]+l*(b[k]-a[k])+m*(c[k]-a[k])
  const x=coord(0),y=coord(1),z=coord(2)
  if(painted){
   const along=(.07-z)*.365+(y-.31)*.087
   const turn=Math.atan2(y-.31-.62*along,x)/(2*PI)
   const stripe=along*4.6-turn
   const u=along*5,v=turn*10+Math.round(u)*.5
   if(spots?(u-Math.round(u))**2+(v-Math.round(v))**2<.059:abs(stripe-Math.round(stripe))<.103)gain=1.92
  }else{
   const scale=nodes[0].modelScale,turn=Math.atan2(x,z+.08*scale)*9/(2*PI)
   const row=(y/scale+.38)/.53,band=Math.round(row),u=turn+band*.46
   const d=((u-Math.round(u))*.703)**2+((row-band)*.53)**2
   if(band>=0&&band<3&&d<.024)gain=d<.008?.73:1.57
  }
 }
 if(nodes[0].species===14&&n.name==='Carapace'&&col==='ffcc63'){
  const pos=k=>(a[k]+l*(b[k]-a[k])+m*(c[k]-a[k]))/nodes[0].modelScale
  const x=abs(pos(0)),y=pos(1),z=pos(2),R=[.99,1.05,1.12,1.17,1.25][nodes[0].stage]
  if((x>.51*R&&((y+.34)/.27)**2+((z-(z<-.14?-.68:.36))/.307)**2<1)||(z>.6&&(x/.49)**2+((y+.22)/.38)**2<1))gain=.095
 }
 if(lichen){
  data[i*4]=(lichen===1?111:69)*light*gain;data[i*4+1]=(lichen===1?160:120)*light*gain;data[i*4+2]=40*light*gain;data[i*4+3]=255;continue
 }
 data[i*4]=r*gain;data[i*4+1]=g*gain;data[i*4+2]=bl*gain;data[i*4+3]=n.name==="Jelly"?Math.round(206-78*max(0,min(1,a[1]+l*(b[1]-a[1])+m*(c[1]-a[1])))):255
 }
 }
 }
 if(glints)for(const [x,y,z,pulse] of glints){
  const cx=Math.round(x),cy=Math.round(y),r=Math.ceil(scale*.18*pulse)
  if(cx<0||cy<0||cx>=w||cy>=h||depth[cy*w+cx]>z+.1)continue
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
   if(cx+i<0||cx+i>=w||cy+j<0||cy+j>=h)continue
   if(abs(i)+abs(j)+3*abs(i*j)>r)continue
   const k=4*((cy+j)*w+cx+i)
   data[k]=255;data[k+1]=252;data[k+2]=204;data[k+3]=Math.max(data[k+3],Math.round(pulse*255))
  }
 }
}

// Place the lowest visible point on the sand. Use the projected footprint for the shadow.
function groundPreview(ctx,img,model,yaw,floor,zoom=1,sack=false){
 const {width:w,height:h,data}=img
 let i=data.length-1
 while(i>0&&!data[i])i-=4
 const base=Math.floor(i/(4*w)),ground=Math.round(h*floor)
 const shift=Math.round((ground-base)*max(0,min(1,(1.5-zoom)*2)))
 ctx.clearRect(0,0,w,h)
 ctx.putImageData(img,0,shift)
 const size=model[0].modelScale,index=model[0].species
 const width=[1.66,1.7,1.58,1.89,1.56,1.66,1.78,1.88,1.94,1.9,1.34,1.4,1.51,1.51,1.52,1.95][index]
 const length=index>=9&&index<=13?2.05:index===15?1.89:index===14?1.7:1.16
 const r=min(w*.46,min(w/8.65,h/5.2)*size*zoom*Math.hypot(width*cos(yaw),length*sin(yaw)))
 ctx.save();ctx.globalCompositeOperation='destination-over'
 ellipse(ctx,w/2,base+shift-2,r,max(2,r*.089),sack?'#0009':'#7037096b')
 ctx.restore()
}
