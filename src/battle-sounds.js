// Short, pitch-shaped cues. Limit repeats per sound for multi-hit builds.
function stopCall(){
 for(const source of announce.playing||[])try{source.stop()}catch{}
 announce.playing=[]
}
function announce(result){
 if(!ctx||muted)return
 stopCall()
 const win=result==='Victory'
 const notes=win?[[0,523,.15],[.105,659,.18],[.21,784,.21],[.36,1047,.62],[.37,784,.45],[.38,523,.5]]:[[0,330,.3],[.18,294,.32],[.38,220,.34],[.64,147,.84],[.65,73.42,.85]]
 for(const [delay,hz,len] of notes){
  const o=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+delay
  o.type=win?'sine':'triangle';o.frequency.setValueAtTime(hz,at)
  if(!win)o.frequency.exponentialRampToValueAtTime(hz*.94,at+len)
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.135,at+.012)
  g.gain.exponentialRampToValueAtTime(.0001,at+len)
  o.connect(g);g.connect(mixOutput());o.start(at);o.stop(at+len+.02);announce.playing.push(o)
 }
}
function texture(key,now){
 function noise(delay,duration,start,end,level,q=.76){
  const length=Math.ceil(ctx.sampleRate*duration),buf=ctx.createBuffer(1,length,ctx.sampleRate),p=buf.getChannelData(0)
  for(let j=0;j<length;j++)p[j]=(Math.random()*2-1)*level*(1-j/length)**2
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
  filter.type='bandpass';filter.Q.value=q
  filter.frequency.setValueAtTime(start,now+delay)
  filter.frequency.exponentialRampToValueAtTime(end,now+delay+duration)
  src.buffer=buf;src.connect(filter);filter.connect(mixOutput());src.start(now+delay)
 }
 switch(key){
 case 'Hit':noise(0,.074,1930,420,.40);noise(.009,.10,410,90,.26);break
 case 'Crit':noise(0,.105,1190,370,.51);noise(.024,.12,640,150,.24);break
 case 'Freeze':noise(0,.083,5400,2300,.32);noise(.04,.31,2800,6500,.114);break
 case 'Poison':noise(0,.33,740,210,.19,1.9);break
 case 'Burn':noise(0,.5,340,2200,.39);for(let j=0;j<6;j++)noise(.046+j*.053,.027,3900,860,.22);break
 case 'Hemorrhage':noise(0,.194,1440,192,.32);noise(.063,.10,390,1150,.32,3);noise(.125,.14,920,112,.36,2);break
 }
}

const cueTimes=new Map()
const cues={
 Hit:[[0,350,56,.134,'sine',.41],[.003,920,120,.062,'triangle',.19],[0,1560,305,.022,'square',.068],[.018,145,54,.12,'sine',.2]],
 Crit:[[.012,158,34,.25,'sine',.36],[.036,610,85,.088,'sawtooth',.10],[.05,228,55,.11,'triangle',.14]],
 Stun:[[0,960,530,.16],[.09,1310,760,.18],[.2,840,450,.19]],
 Poison:[[0,154,452,.127,'sine',.15],[.09,245,711,.086,'sine',.105],[.165,126,318,.16,'sine',.16],[.233,370,855,.085,'sine',.062]],
 Freeze:[[0,1950,1120,.045,'triangle',.11],[.017,1450,1398,.33,'sine',.088],[.055,2100,2070,.27,'sine',.075],[.091,3110,3040,.23,'sine',.055],[.14,2640,2560,.26,'sine',.042]],
 Burn:[[0,178,47,.32,'triangle',.13],[.043,287,71,.2,'sawtooth',.026]],
 Hemorrhage:[[0,415,70,.109,'triangle',.21],[.045,110,535,.11,'sine',.20],[.104,420,54,.17,'triangle',.2],[.156,130,345,.07,'sine',.13]],
 Silence:[[0,580,550,.09,'square',.035],[.09,367,176,.14,'square',.035]],
 Dodge:[[0,460,1120,.12,'sine',.052]],
 Block:[[0,340,312,.11],[0,910,864,.14]],
 Slow:[[0,480,115,.33,'triangle']],
 Blind:[[0,1160,300,.18],[.07,850,220,.15]],
 Weakness:[[0,315,197,.15],[.12,213,110,.2]],
 'Armor Break':[[0,1030,95,.12,'sawtooth',.04],[.055,720,160,.14]],
 Revive:[[0,261.63,261.63,1.65,'sine',.12],[.09,392,392,1.56,'sine',.105],[.2,523.25,523.25,1.46,'sine',.12],[.31,659.25,659.25,1.32,'sine',.095],[.45,784,784,1.22,'triangle',.064],[.68,1046,1046,1.33,'sine',.084],[.86,1568,1568,.93,'sine',.044]]
}
function cue(key){
 if(!ctx||muted||state!=='live'||!cues[key])return
 const now=ctx.currentTime
 if(now-(cueTimes.get(key)??-1)<(key==='Hit'?.06:.145))return
 cueTimes.set(key,now)
 if(key==='Crit')texture('Hit',now)
 texture(key,now)
 for(const [wait,from,to,duration,type='sine',level=.09] of (key==='Crit'?[...cues.Hit,...cues.Crit]:key==='Revive'?cues.Revive:[...cues[key],[.008,cues[key][0][1],cues[key][0][2],.046,'square',.025]])){
  const osc=ctx.createOscillator(),gain=ctx.createGain(),at=now+wait
  osc.type=type;osc.frequency.setValueAtTime(from,at)
  osc.frequency.exponentialRampToValueAtTime(to,at+duration)
  gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(level,at+(key==='Hit'?.0015:.005))
  gain.gain.exponentialRampToValueAtTime(.0001,at+duration)
  osc.connect(gain);gain.connect(mixOutput());osc.start(at);osc.stop(at+duration+.01)
 }
}

function beep(f){if(ctx&&!muted){let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;o.connect(g);g.connect(mixOutput());g.gain.value=.09;g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.14);o.start();o.stop(ctx.currentTime+.15)}}
