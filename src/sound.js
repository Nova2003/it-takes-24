import {laugh} from './laugh.js'
import {LINES} from './lines.js'
import {clamp,mix,TAU,PI,dec,sin,cos} from './engine.js'
// Original 6/8 score. The same rising third, in augmentation, returns at the desk.
const home=[
 [50,57,62,66,69,74],[45,57,61,64,69,76],[47,54,62,66,71,74],[42,54,61,66,69,73],
 [43,55,62,66,71,74],[50,57,62,66,69,78],[40,52,59,64,67,74],[45,52,62,64,69,76],
 [50,57,61,66,69,74],[49,57,64,69,73,76],[47,54,62,66,71,78],[50,54,61,64,69,78],
 [43,55,62,66,71,74],[40,52,59,64,67,76],[45,57,62,64,67,73],[38,50,57,62,66,69]]
const melody=[
 [74,0,78,81,0,0],[0,0,83,81,0,76],[78,0,0,74,0,78],[73,0,0,0,0,0],
 [71,0,74,78,0,79],[78,0,0,0,74,0],[71,0,69,67,0,71],[69,0,0,0,0,0],
 [0,0,74,78,0,81],[85,0,0,0,83,81],[78,0,74,71,0,78],[76,0,0,0,0,0],
 [79,0,0,0,78,76],[74,0,71,67,0,69],[74,0,0,73,0,69],[74,0,0,0,0,0]]
const action=[
 [47,54,62,66,71,74],[43,55,62,66,71,74],[50,57,62,66,69,74],[45,52,61,64,69,76],
 [47,59,62,66,71,78],[45,57,61,64,69,76],[43,55,62,67,71,74],[45,52,62,64,69,76]]
const flight=[
 [71,0,74,78,81,0],[79,0,78,74,0,0],[76,78,0,81,0,78],[76,0,0,0,0,69],
 [71,0,74,78,81,83],[85,0,0,81,0,0],[79,0,78,76,0,74],[76,0,0,0,0,0]]
const Hz=p=>440*2**((p-69)/12)
function room(ctx){
 let r=ctx.sampleRate,n=Math.floor(r*1.55),buffer=ctx.createBuffer(2,n,r)
 for(let i=0;i<2;i++){
  let b=buffer.getChannelData(i),q=0
  for(let j=0;j<n;j++){
   q=.51*q+.49*(Math.random()*2-1)
   b[j]=q*Math.exp(-5.6*j/n)*Math.min(1,j/(r*.028))
  }
 }
 let node=ctx.createConvolver();node.buffer=buffer;return node
}
function voice(ctx,note,len,type){
 let rate=24000,n=Math.floor(len*rate),b=ctx.createBuffer(1,n,rate),d=b.getChannelData(0)
 const f=Hz(note),w=TAU*f
 const data={
  celesta:[[1,.78,4.61],[2.0007,.11,6.83],[3.002,.069,10.661],[4.018,.05,12],[5.493,.06,12.47],[7.48,.032,23],[9.532,.02,31]],
  bass:[[1,.83,4.66],[2,.39,6.03],[3.013,.11,8.92],[4.026,.048,10],[5.1,.036,11]],
  pluck:[[1,.72,5.7],[2,.188,7.8],[3,.11,9.1],[4.004,.082,14],[5.005,.074,19],[7.002,.022,22]],
  pad:[[1,.71,1.22],[1.003,.328,2.14],[.9971,.317,2.9],[2.003,.098,2.5],[3,.061,2.5],[4,.022,4]]
 }[type]
 // Exponential damping and phase recurrences avoid per-sample trig.
 for(let [partial,amp,decay] of data){
  let h=w*partial/rate,atten=Math.exp(-decay/n),a=2*cos(h)*atten,r=-(atten**2)
  let x=Math.random()*.88,p=sin(x-h)*amp,q=sin(x)*amp
  for(let j=0;j<n;j++){d[j]+=q;let v=a*q+r*p;p=q;q=v}
 }
 let onset=type==='pad'?.31:type==='bass'?.009:.0034
 for(let j=0;j<n;j++)d[j]*=Math.min(1,j/(rate*onset))*Math.min(1,(n-j)/(n*(type==='pad'?.59:.13)))
 return b
}
export class Sound{
 constructor(app){this.app=app;this.muted=false;this.phase='calm';this.notes={};this.buffers={};this.rpm=0;this.air=0;this.hush=1;this.beat=0;this.generation=0}
 prepare(){
  // Open the audio driver behind the loading screen without connecting
  // any source. Both playback and graph creation still require a gesture.
  try{
   const Context=window.AudioContext||window.webkitAudioContext
   if(Context&&!this.ctx){
    this.primed=new Context()
    this.loadTracks(this.primed)
    if(this.primed.state==='running')this.primed.suspend().catch(()=>{})
   }
  }catch{this.primed=null}
  if(!window.AudioBuffer)return
  let c={createBuffer:(numberOfChannels,length,sampleRate)=>new AudioBuffer({numberOfChannels,length,sampleRate})}
  try{
   for(let [type,k,v] of [['celesta',2.161,[62,69,78,81,74]],['bass',1.346,[50,38]],['pluck',1.048,[57,62,50,69]],['pad',3.58,[50,54,57,45,53]]]){
    for(let i of v)this.notes[type+i]=voice(c,i,k,type)
   }

  }catch{}
 }
 loadTracks(c){
  if(this.loading)return
  this.loading=Promise.all(Object.keys(RECORDS).map(async name=>{
   const data=atob(RECORDS[name]),bytes=new Uint8Array(data.length)
   for(let i=0;i<bytes.length;i++)bytes[i]=data.charCodeAt(i)
   try{this.buffers[name]=await c.decodeAudioData(bytes.buffer)}
   catch(e){console.warn('Unavailable clip',name,e)}
  }))
 }
 // Music, shout and laughter have independent fade handles. A change of
 // phase can remove an unfinished line immediately without a DC click.
 clip(id,slot='actor',gain=1,repeat=false){
  let c=this.ctx,buf=this.buffers[id]
  if(!c||!buf)return false
  this.fadeClip(slot,.042)
  this.clips??={}
  let n=c.createBufferSource(),out=c.createGain(),music=slot==='track'
  n.buffer=buf;n.loop=repeat;n.connect(out).connect(music?this.master:this.foley)
  let t=c.currentTime
  out.gain.setValueAtTime(.00001,t);out.gain.linearRampToValueAtTime(gain,t+(music?.135:.013))
  this.clips[slot]={n,out,id,t}
  n.onended=()=>{if(this.clips[slot]?.n===n)delete this.clips[slot];n.disconnect();out.disconnect()}
  n.start(t);return true
 }
 fadeClip(slot='actor',dur=.075){
  let s=this.clips?.[slot];if(!s)return
  delete this.clips[slot]
  let t=this.ctx.currentTime,a=s.out.gain
  a.cancelScheduledValues(t);a.setValueAtTime(a.value,t);a.linearRampToValueAtTime(.00001,t+dur);s.n.stop(t+dur+.007)
 }
 sea(on){
  if(on){
   if(!this.clips?.track&&this.clip('tempest','track',1.264,true))this.setMood('quiet')
  }else{
   this.fadeClip('track',.66)
   if(this.app.mode==='orbit'||this.app.mode==='victory')this.setMood('storm')
  }
 }
 init(){
  if(this.ctx){this.ctx.resume().catch(()=>{});return}
  if(!window.AudioContext&&!window.webkitAudioContext)return
  let c
  try{
   c=this.ctx=this.primed&&this.primed.state!=='closed'?this.primed:new (window.AudioContext||window.webkitAudioContext)()
   this.primed=null
  }catch{return}
  this.loadTracks(c)
  this.master=c.createGain();this.master.gain.value=this.muted?0:.87
  let compressor=c.createDynamicsCompressor();compressor.threshold.value=-12;compressor.knee.value=17;compressor.ratio.value=4;compressor.attack.value=.002;compressor.release.value=.22
  this.master.connect(compressor).connect(c.destination)
  let wet=room(c);wet.connect(this.master)
  const bus=(level,send)=>{
   let n=c.createGain();n.gain.value=level;n.connect(this.master)
   let reverb=c.createGain();reverb.gain.value=send;n.connect(reverb).connect(wet);return n
  }
  this.music=bus(.32,.244);this.chirps=bus(.713,.041);this.foley=bus(.68,.212);this.mech=bus(.75,.06)
  let buf=this.raw=c.createBuffer(1,3*c.sampleRate,c.sampleRate),d=buf.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  this.hum=this.loop('triangle',65,.0001);this.whisk=this.loop('noise',540,.0001);this.wind=this.loop('noise',1340,.0001)
  let lfo=this.lfo=c.createOscillator(),m=this.lfoWet=c.createGain();lfo.type='sine';lfo.frequency.value=7;m.gain.value=.001;lfo.connect(m).connect(this.whisk.amp.gain);lfo.start()
  this.next=c.currentTime+.14
  c.resume().catch(()=>{})
 }
 loop(type,freq,vol){
  let c=this.ctx,n=type==='noise'?c.createBufferSource():c.createOscillator(),out=n,p=n.frequency
  if(type==='noise'){
   n.buffer=this.raw;n.loop=true
   out=c.createBiquadFilter();out.type='bandpass';p=out.frequency;out.Q.value=.866;n.connect(out)
  }else n.type=type
  p.value=freq;let amp=c.createGain();amp.gain.value=vol;out.connect(amp).connect(this.mech);n.start(0,type==='noise'?Math.random()*2:0)
  return {amp,p}
 }
 setMood(phase){
  if(phase===this.phase)return
  this.phase=phase;this.beat=0;this.next=(this.ctx?.currentTime||0)+.015
 }
 stop(){
  if(this.line&&this.app.actors[this.line.who]){let a=this.app.actors[this.line.who];a.talk=0;a.vowel=a.round=0}
  this.line=null;this.queue=null;this.until=0
 }
 reset(){
  this.fadeClip('actor');this.fadeClip('track',.16)
  this.stop();this.rpm=this.air=0;this.hush=1;this.setMood('calm');this.next=(this.ctx?.currentTime||0)+.17
  this.beat=0
 }
 pause(v){if(this.ctx)(v?this.ctx.suspend():this.ctx.resume()).catch(()=>{})}
 toggle(){this.muted=!this.muted;if(!this.muted&&!this.ctx)this.init();if(this.ctx)this.master.gain.setTargetAtTime(this.muted?0:.89,this.ctx.currentTime,.043)}
 sample(buf,bus,t,v=1,p=0){
  let c=this.ctx,n=c.createBufferSource();n.buffer=buf;let g=c.createGain();g.gain.value=v;n.connect(g)
  if(p&&c.createStereoPanner){let pan=c.createStereoPanner();pan.pan.value=p;g.connect(pan).connect(bus)}else g.connect(bus)
  n.start(t);return n
 }
 speak(key,priority=true){
  let line=LINES[key];if(!line)return
  if(this.line&&this.until-this.app.time>.14&&!priority){this.queue=key;return}
  this.stop()
  this.line=line;this.until=this.app.time+line.sec+.231
  this.started=this.app.time;this.chars=0;this.nextChip=0;this.sylla=-1
  if(this.app.actors[line.who])this.app.actors[line.who].talk=line.sec

 }
 instrument(type,note,vol,t,p=0){
  if(!note||!this.ctx)return
  let id=type+note,b=this.notes[id]??=voice(this.ctx,note,{celesta:2.161,bass:1.346,pluck:1.048,pad:3.58}[type],type)
  this.sample(b,this.music,t,vol,p)
 }
 drum(kind,time,amount=1){
  let c=this.ctx,delay=Math.max(.002,time-c.currentTime)
  if(kind===0){
   this.tone(149,47,.283,.264*amount,delay,'sine')
   this.noise(1334,.061,.308*amount,delay,.0019,139,.512)
  }else if(kind===1){
   this.tone(236,117,.131,.18*amount,delay,'triangle')
   this.noise(2433,.199,.348*amount,delay,.002,748,.817)
   this.noise(6909,.106,.211*amount,delay+.014,.002,1851,.834)
  }else if(kind===2)this.noise(7661,.077,.186*amount,delay,.0014,3467,1.03)
  else{
   this.tone(449,214,.092,.165*amount,delay,'triangle')
   this.noise(1611,.109,.31*amount,delay,.0017,429,.911)
  }
 }
 score(t){
  if(!this.ctx||this.muted||this.app.mode==='menu')return
  let act=this.phase==='air',end=this.phase==='soft',bar=Math.floor(this.beat/6),i=this.beat%6,j=bar%(act?8:16)
  let chord=(act?action:home)[j],motif=(act?flight:melody)[j],arp=(bar%2?[1,2,3,5,4,3]:[1,3,4,2,5,4])[i]
  if(this.phase==='quiet')return
  if(act||this.phase==='storm'){
   const sea=this.phase==='storm',m=this.beat%16,part=Math.floor(this.beat/16)%8
   const roots=sea?[38,36,34,33,38,36,31,33]:[38,41,36,43,34,41,31,33],rt=roots[part]
   const third=rt===38||rt===31?3:4
   if(m%2===0||m===11||m===15){
    let n=rt+[12,19,12+third,19,12,19,12+third,19][Math.floor(m/2)]
    this.instrument('pluck',n,.34,t,m%4?-.32:.3)
    if(m%2===0)this.instrument('bass',rt+(m===6||m===10?7:0),.328,t-.002,-.09)
   }
   if([0,3,6,10,12,14].includes(m)){
    this.instrument('pluck',rt+24+(m===3||m===12?third:0),.36,t+.009,.19)
    this.instrument('pluck',rt+31,.248,t+.016,-.21)
   }
   if(m===0||m===8){this.instrument('pad',rt+7,.104,t,.22);this.instrument('pad',rt+12+third,.083,t,-.42)}
   let tune=(sea?[[74,0,0,72,69,0,65,0,69,0,72,0,74,76,77,0],[82,0,81,0,79,0,77,76,74,0,72,0,69,0,69,0]]:[[74,0,0,81,0,0,77,0,76,0,0,69,0,72,0,74],[84,0,81,0,79,0,81,0,77,0,76,0,74,0,0,72]])[part%2]
   let pitch=tune[m]
   if(pitch){
    let tr=part===2||part===3?-5:part===6||part===7?-12:0
    this.instrument('celesta',pitch+tr,.189,t+.026,.047)
    this.instrument('pluck',pitch+tr-12,.29,t+.017,.119)
   }
   if(m%8===0||m===6||m===11||sea&&m===14)this.drum(0,t,1.137)
   if(m%8===4||sea&&part%2&&m>12)this.drum(1,t,.976)
   if(m%2===0||sea&&m%4===3)this.drum(2,t,m%4===2?1.083:.625)
   if(sea&&(m%4===0||m===11||m===7))this.drum(3,t,1.257)
   return
  }
  if(i===0){
   this.instrument('bass',chord[0],act?.39:.251,t,-.14)
   for(let a=2;a<=4;a++)if(!end||a!==4)this.instrument('pad',chord[a]-12,act?.058:.082,t+Math.random()*.041,a-3)
  }
  if(i===3&&act)this.instrument('bass',chord[1],.27,t,.05)
  if(i%3!==2||!end)this.instrument('pluck',chord[arp],(i%3?.119:.21)*(end?.63:1),t+.005,i%2?-.45:.42)
  if(!(bar%16>12&&i===5))this.instrument('celesta',motif[i],end?.244:.227,t+.013,-.06)
  if(act&&motif[i]&&(i%3===0))this.instrument('pluck',motif[i]-12,.226,t-.003,.31)
  if(act&&i%3===0)this.noise(248,.166,.174,t-this.ctx.currentTime,.1,80)
  if(bar%8===7&&i===5)this.instrument('celesta',chord[4]+12,.071,t,.25)
 }
 tone(f1,f2,len,v=.1,delay=0,type='sine'){
  let c=this.ctx;if(!c||this.muted)return
  let n=c.createOscillator(),g=c.createGain(),t=c.currentTime+delay;n.type=type;n.frequency.setValueAtTime(f1,t);n.frequency.exponentialRampToValueAtTime(f2,t+len*.83)
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+len);n.connect(g).connect(this.foley);n.start(t);n.stop(t+len+.038)
 }
 noise(f,len,v=.12,delay=0,attack=.008,f2=f,Q=.91){
  let c=this.ctx;if(!c||this.muted)return
  let n=c.createBufferSource(),g=c.createGain(),t=c.currentTime+Math.max(0,delay),b=c.createBiquadFilter();b.type='bandpass';b.frequency.setValueAtTime(f,t)
  b.frequency.exponentialRampToValueAtTime(f2,t+len);b.Q.value=Q;n.buffer=this.raw;n.loop=true;n.connect(b).connect(g).connect(this.foley)
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+len)
  n.start(t,Math.random()*2);n.stop(t+len+.072)
 }
 laugh(stanza=0){
  if(!this.ctx||this.muted)return
  if(this.clip(stanza==='long'?'bellow':'chuckle','actor',stanza==='long'?.764:.875))return
  let id=stanza==='long'?0:stanza%3,key='laugh'+id
  this.notes[key]??=laugh(this.ctx,id)
  this.sample(this.notes[key],this.foley,this.ctx.currentTime,.979)
 }
 fx(name,v=1){
  if(!this.ctx||this.muted)return
  const n=(...a)=>this.noise(...a),t=(...a)=>this.tone(...a),chime=(arr,g=.46,step=.099)=>arr.forEach((p,i)=>this.instrument('celesta',p,g,this.ctx.currentTime+step*i,.1*sin(i*2)))
  let r=.916+Math.random()*.171
  switch(name){
   case 'thunder':n(137,3.241,1.81*v,.057,.102,39,.58);n(61,4.132,1.326*v,.237,.591,87);n(1294,.418,.44*v,0,.033,281,.41);t(72,22,1.418,.29*v);break
   case 'foam':n(828,1.46,.814*v,0,.183,201,.392);n(1924,.885,.582*v,.087,.163,411,.51);n(4311,.933,.31*v,.157,.19,913);break
   case 'bubble':t(219*r,807*r,.188,.163*v);t(293*r,1335*r,.126,.103*v,.027);n(901,.101,.11*v);break
   case 'bell1':
   case 'bell2':{
    const f=name==='bell1'?164.813:123.47
    n(492,.226,.334);n(2189,.14,.216)
    for(let [h,level,l] of [[.501,.191,4.2],[1,.265,4.591],[1.197,.103,2.832],[1.503,.158,3.164],[2,.169,4.181],[2.689,.086,2.349],[3.11,.063,1.534],[4.048,.035,1.817],[5.09,.023,.831]]){
     t(f*h*1.003,f*h,l,level,.004)
     t(f*h*.996,f*h*.992,l*.936,level*.396,.013)
    }
    break
   }
   case 'spark':n(2065,.309,.419,0,.006,278);t(944,131,.185,.098,0,'sawtooth');break
   case 'hiss':n(2203,.478,.446*v,0,.063,488,.429);n(6111,.317,.271*v,.011,.116,1807);break
   case 'wash':n(1567,.271,.231*v,0,.059,3331,.573);n(288,.339,.439*v,0,.049,877);t(367,511,.12,.039*v);break
   case 'whine':t(278,1683,.643,.081*v,0,'triangle');t(153,237,.894,.162*v);n(312,.634,.44*v,.046,.42,1686);break
   case 'beam':n(316,.682,1.311*v,0,.033,152,.51);n(1719,.563,.89*v,.018,.039,208);t(1361,56,.58,.113*v,.018,'sawtooth');t(177,49,.731,.33*v);break
   case 'roar':n(89,1.167,1.781*v,0,.168,131,.337);n(531,1.161,.99*v,.01,.199,166);t(78,44,1.079,.464*v,.02,'triangle');break
   case 'start':chime([62,69,78,81],.6,.075);n(990,.3,.16);break
   case 'hover':t(690,880,.095,.041);break
   case 'wood':t(266*r,167,.167,.16*v);n(611*r,.174,.23*v);n(1800,.076,.13*v,.017);break
   case 'door':n(418,.68,.31,.05,.11,1188);t(388,144,.392,.044,.08,'triangle');this.fx('wood');break
   case 'ignite':n(136,2.853,1.24,0,.505,414,.442);n(1126,2.33,.62,.37,.338,191,.731);t(74,136,1.441,.21);break
   case 'whoosh':n(678,.993,.278*v,0,.22,221);break
   case 'step':n(731*r,.115,.139*v);t(152*r,88,.127,.094*v);break
   case 'jump':n(312,.368,.178*v,0,.07,1091);t(273*r,574,.308,.087*v);break
   case 'roll':n(1466,.45,.21*v,0,.077,311);n(419,.39,.23*v,.245);break
   case 'land':n(307,.224,.36*v);t(128*r,68,.24,.137*v);n(1142,.13,.141*v,.033);break
   case 'find':chime([69+v,74+v],.52);this.fx('paper');break
   case 'paper':for(let i=0;i<6;i++)n(1419+Math.random()*1831,.14,.14*r,i*.044,.02,500);break
   case 'snap':this.fx('wood',1.21);chime([66+v,74+v],.53);n(764,.211,.17,.081);break
   case 'good':this.fx('clack');this.fx('wood',.57);break
   case 'scratch':n(1473*r,.155,.18,.002,.024,832,1.451);n(2667*r,.073,.101,.019);break
   case 'pen':n(2700*r,.098,.164,.002,.015,1502);t(722*r,605,.09,.026);break
   case 'clack':n(1341,.084,.14,.043);t(456*r,291,.088,.093);break
   case 'load':this.fx('paper');t(267,486,.184,.094);break
   case 'motor':for(let i=0;i<4;i++)this.tone(96+i*8,56,.24,.14,i*.179,'triangle');break
   case 'launch':n(136,1.96,.774,0,.11,811,.59);n(497,2.19,.923,.36,.898,213,.368);break
   case 'pop':n(160,.275,1.37*v,0,.004,62,.433);n(2203,.067,.86*v,0,.001,813,.67);t(187,49,.31,.37*v);n(631,.215,.713*v,.026,.013,294,.596);n(1962,.148,.342*v,.09,.007,907);break
   case 'burst':n(226,.439,1.141*v,.014,.006,114,.412);n(1258,.18,.942*v,0,.001,581,.361);t(139,52,.369,.293*v);for(let i=0;i<16;i++)n(1534+Math.random()*3674,.109,.192*v,Math.random()*.433,.003,1041);break
   case 'rip':n(464,.511,.84,0,.02,113,.767);for(let i=0;i<16;i++){let d=i*.024;n(988*r+Math.random()*1754,.103,.46-i*.021,d,.003,671);if(i%3===0)t(198*r,96,.111,.105,d,'triangle')}break
   case 'glass':for(let i=0;i<14;i++){let dt=i*.046+(i%3)*.009,fr=(1161+Math.random()*1867)*r;n(3661,.123,.211,dt,.001,1891,.883);t(fr,fr*.991,.161,.052/(1+.47*i),dt);t(fr*.46,fr*.453,.108,.104/(1+.31*i),dt+.009)}n(786,.342,.68,0,.002,213);break
   case 'haul':n(137,.677,.919,.024,.033,421,.423);n(909,.61,.37,.047,.028,234);t(113,76,.462,.137,.031,'triangle');break
   case 'boom':n(104,.917,2.316*v,0,.003,42,.292);n(899,.384,1.071*v,.011,.001,223,.382);n(4513,.066,.926*v,0,.001,1111);t(102,29,.741,.615*v);t(78,37,.91,.382*v,.131,'triangle');n(293,.731,.601*v,.194,.089,84);break
   case 'zip':n(1617,.585,.724*v,0,.114,144,.49);t(531,102,.439,.091*v,.019,'triangle');break
   case 'slip':n(162,.671,1.47,.049,.09,76,.381);t(119,37,.452,.294);n(1304,.475,.334,.052,.131,388);break
   case 'crush':for(let i=0;i<8;i++){n(661*r,.277,1.019-i*.101,i*.056,.004,161,.62);t(319*r+i*36,53,.148,.214/(1+i*.37),i*.071,'triangle')}break
   case 'cloth':n(714*r,.458,.526,0,.113,1673);n(431,.326,.497,.077,.137,189);break
   case 'strap':t(586,338,.047,.194,.005,'triangle');n(1768,.074,.68,.033,.002,957);n(553,.159,.36,.057,.012,362);break
   case 'twinkle':n(2221,.141,.311,.04,.004,721);break
   case 'clink':for(let i=0;i<7;i++){let f=[545,1026,1798,3212][i%4];t(f*r,f*r,.5,.139/(i+1),i*.137);n(1586,.117,.281/(i+1),i*.121)}break
   case 'fall':n(492,2.228,.69,.103,.761,1370);t(359,92,1.887,.116,.138,'triangle');break
   case 'thump':t(127,43,.466,.328);n(188,.359,.673,.022);break
   case 'eyes':n(991,1.353,.223,0,.42,412);break
  }
 }
 chatter(){
  const a=this.line
  if(!a){this.app.ui.text(null);return}
  const elapsed=this.app.time-this.started,qty=a.line.length
  const total=Math.max(.236,a.sec*.605)
  const now=Math.min(qty,1+Math.floor(elapsed/total*qty))
  let c=this.ctx
  const actor=this.app.actors[a.who]
  if(actor?.b.Mouth){
   let ch=a.line[now-1]?.toLowerCase()||''
   if(elapsed>total+.073)actor.vowel=0
   else if(now>this.chars){
    actor.round=/[ouw]/.test(ch)?1:0
    actor.vowel=/[aoy]/.test(ch)?1:/[eu]/.test(ch)?.783:/[i]/.test(ch)?.544:/[mbp\s.!?]/.test(ch)?.017:/[\u3040-\u9fff]/.test(ch)?.725:.232
   }
  }
  if(c&&!this.muted&&now>this.chars&&this.nextChip<elapsed&&a.who!=='nailong'){
   const ch=a.line[now-1]
   if(/[a-z0-9\u3040-\u9fff]/i.test(ch)){
    const id={may:0,cody:1,cutie:2,rose:3}[a.who]??0
    const base=[318,184,481,387][id],vowels=[1,1.098,.946,1.131,1.021],k=ch.toLowerCase().charCodeAt(0)%5
    const stress=/[!?]/.test(a.line.at(-1))&&now>qty*.71
    let f=base*vowels[k]*(stress?1.143:1)*(.989+.017*Math.random())
    const tag='chip'+id+k+(stress?'a':'b')
    let b=this.notes[tag]
    if(!b){
     let length=[.052,.066,.058,.053][id],n=Math.floor(22050*length)
     b=c.createBuffer(1,n,22050)
     let d=b.getChannelData(0),p=.17
     for(let j=0;j<n;j++){
      let t=j/n
      p+=TAU*f*(1+.07*sin((t-.17)*PI)-t*.117)/22050
      const h=Math.sin(p),sq=Math.tanh(2.85*h),s2=Math.sin(2*p),s3=Math.sin(3*p)
      let sample=[.61*sq+.25*s2-.13*s3,.69*sq-.12*s2+.19*s3,.75*h+.19*s3+.23*Math.sin(p*1.994),.7*h+.29*s2][id]
      d[j]=Math.round(29*sample)/29*Math.min(1,21*t)*Math.min(1,(1-t)*4.3)*(.96-.47*t)
     }
     this.notes[tag]=b
    }
    this.sample(b,this.chirps,c.currentTime+.003,id===1?.23:id===2?.167:.179,id===0?-.11:id===1?.11:0)
    this.nextChip=elapsed+[.061,.075,.071,.068][id]
   }
  }
  this.chars=now;this.app.ui.text(a,now)
 }
 tick(dt){
  let app=this.app,c=this.ctx
  if(this.line&&app.time>this.until){let q=this.queue;this.stop();if(q)this.speak(q)}
  this.chatter()
  if(!c||app.paused)return
  let now=c.currentTime,phase=this.phase
  if(this.next<now-.2)this.next=now+.021
  while(this.next<now+.089){this.score(this.next);this.next+=phase==='air'||phase==='storm'?60/(phase==='air'?144:157)/4:60/(phase==='soft'?64:112)/3;this.beat++}
  this.music.gain.setTargetAtTime((phase==='storm'?.343:phase==='air'?.355:phase==='soft'?.292:.273)*this.hush,now,.109)
  this.foley.gain.setTargetAtTime(.681*(.21+.79*this.hush),now,.102)
  const r=this.rpm
  this.hum.amp.gain.setTargetAtTime(.076*r,now,.043);this.hum.p.setTargetAtTime(31+59*r+2.3*sin(now*6),now,.055)
  this.whisk.amp.gain.setTargetAtTime(r*.145,now,.043);this.whisk.p.setTargetAtTime(107+231*r,now,.066)
  this.lfo.frequency.setTargetAtTime(2+12*r,now,.068);this.lfoWet.gain.setTargetAtTime(r*.094,now,.054)
  this.wind.amp.gain.setTargetAtTime(.109*this.air,now,.172)
 }
}
