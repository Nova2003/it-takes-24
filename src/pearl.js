import {T,V,C,Y,Z,PI,TAU,sin,cos,abs,clamp,mix,rnd,pick,dec,range,group,Kit,mat,mesh,texture,canvas,glow,shade,materialArt} from './engine.js'
import {honey,red,mint,lilac,blue,pink,cream,ink,plum,tones,chalk,gold,tan,cocoa,front,flat,paperStar} from './decor.js'
import {meter} from './danger.js'
import {Bund} from './shanghai.js'
import {Rayons} from './rayons.js'
import {Water} from './water.js'
import {guide} from './hud.js'


const ivory='#f8e7cd',rose='#d43962',peach='#ed795d',ruby='#992553',navy='#113758',bluebell='#0da0a8',fir='#246e64',gilt='#f5b650'
const height=[7.498,16.445,22.217],radii=[2.977,2.457,1.731],order=[1,0,2],times=[6,8,10]
// Kaomoji are strings printed on curved LED plaques.
function letters(value,ink,accent){
 const c=canvas(1024)
 c.translate(512,512);const bg=c.createLinearGradient(0,-512,0,512)
 bg.addColorStop(0,accent);bg.addColorStop(.305,'#182245');bg.addColorStop(.72,'#182245');bg.addColorStop(1,accent)
 c.fillStyle=bg;c.fillRect(-512,-512,1024,1024)
 c.fillStyle='#f5ebd51a'
 for(let i=-512;i<512;i+=18)for(let j=-512;j<512;j+=18)c.fillRect(i,j,7,7)
 c.lineCap='round'
 for(let s of [-1,1]){
  c.strokeStyle=ink;c.lineWidth=6
  c.beginPath();c.moveTo(-437,208*s);c.lineTo(437,208*s);c.stroke()
  c.fillStyle=ink
  for(let i=-2;i<=2;i++){
   const r=15-abs(i)*3
   c.beginPath();c.arc(i*63,283*s,r,0,TAU);c.fill()
  }
 }
 c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
 c.font='800 236px "Avenir Next", "PingFang SC", "Hiragino Sans", Arial, sans-serif'
 c.shadowBlur=26;c.shadowColor=ink;c.lineWidth=6;c.strokeStyle=ink
 c.strokeText(value,0,4,796);c.fillText(value,0,4,796)
 const m=materialArt(c,false,false);m.color.multiplyScalar(1.51)
 return m
}
function faces(){
 return ['hot','grin','happy','joy'].map(type=>{
  const c=canvas(768),angry=type==='hot'
  c.translate(384,384)
  function ellipse(x,y,a,b,col,rot=0){
   c.beginPath();c.ellipse(x,y,a,b,rot,0,TAU);c.fillStyle=col;c.fill()
  }
  function line(p,col,w=1){
   c.beginPath()
   p.forEach(([x,y,...q],i)=>i===0?c.moveTo(x,y):q.length===4?c.bezierCurveTo(x,y,...q):q.length===2?c.quadraticCurveTo(x,y,...q):c.lineTo(x,y))
   c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  let bg=c.createRadialGradient(-68,-139,31,20,6,525)
  for(let [k,col] of (angry?[[0,'#ffd9a0'],[.58,'#ff7f42'],[1,'#c8192b']]:[[0,'#fff7b4'],[.62,'#ffda37'],[1,'#ff9028']]))bg.addColorStop(k,col)
  c.fillStyle=bg;c.fillRect(-384,-384,768,768)
  c.lineJoin=c.lineCap='round'
  for(let j of [-1,1]){
   ellipse(214*j,-16,57,21,angry?'#ff5740':'#ff9453')
   c.save();c.scale(j,1)
   switch(type){
    case 'hot':
     ellipse(109,-74,47,48,'#421d0c')
     c.fillStyle='#211724';c.beginPath();c.moveTo(44,-74)
     c.bezierCurveTo(93,-217,131,-242,205,-275);c.lineTo(223,-192)
     c.quadraticCurveTo(152,-184,64,-68);c.fill()
     break
    case 'joy':
     line([[74,-80],[117,-168,188,-99]],'#6b3012',27)
     for(let i=0;i<3;i++)line([[188+i*22,-32],[174+i*22,-8]],'#ff7353',9)
     break
    case 'happy':
     ellipse(134,-98,45,67,'#592c15')
     ellipse(122,-125,16,24,'#fffbd7');ellipse(148,-72,9,11,'#fffbd7')
     break
    default:line([[204,-139],[71,-73],[206,-43]],'#943710',34)
   }
   c.restore()
  }
  if(angry){
   c.save();c.rotate(-.053);c.beginPath();c.roundRect(-239,66,478,194,46);c.fillStyle='#fffddd';c.fill()
   c.strokeStyle='#a93211';c.lineWidth=17;c.stroke();c.clip()
   for(let i=-2;i<=2;i++)line([[i*93,66],[i*93,258]],'#e1dcc5',6)
   line([[-242,161],[242,161]],'#e4dac3',9);c.restore()
   c.lineCap='butt'
   line([[235,-247],[202,-249],[199,-277]],'#cd3017',14)
   line([[253,-247],[279,-247],[279,-277]],'#cd3017',14)
   line([[235,-233],[202,-229],[199,-206]],'#cd3017',14)
   line([[253,-233],[279,-229],[279,-206]],'#cd3017',14)
  }else if(type==='joy'){
   line([[-141,57],[-54,169,0,77],[65,158,144,57]],'#96321c',22)
   for(let i of [-1,1])paperStar(c,i*201,84,37,'#fff8ba')
  }else{
   c.save()
   c.beginPath();c.moveTo(-211,43)
   c.bezierCurveTo(-159,71,-98,129,0,69);c.bezierCurveTo(89,19,127,-6,221,11)
   c.bezierCurveTo(206,235,94,268,0,266);c.bezierCurveTo(-115,268,-211,153,-211,43);c.fillStyle='#b62423';c.fill();c.clip()
   ellipse(-34,283,169,93,'#fa5a54')
   c.strokeStyle='#fffdf5';c.lineWidth=83;c.beginPath();c.moveTo(-246,25);c.bezierCurveTo(-14,178,25,-10,244,12);c.stroke();c.restore()
   for(let s of [-1,1])ellipse(s*226,-46,18,9,'#fff4be',s*.18)
  }
  let m=materialArt(c,false,false)
  m.color.multiplyScalar(1.749)
  return m
 })
}
function hood(g,rad,m){
 let pts=[],idx=[],uv=[],N=44
 for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){
  let u=j/N,v=i/N,b=(v-.5)*2.354,a=(u-.5)*2.644
  pts.push(rad*cos(b)*sin(a),rad*sin(b),rad*cos(b)*cos(a))
  uv.push(u,v)
  if(i*j>0){let z=i*(N+1)+j;idx.push(z-N-2,z-N-1,z,z-N-2,z,z-1)}
 }
 let shell=new T.BufferGeometry()
 shell.setAttribute('position',new T.Float32BufferAttribute(pts,3));shell.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shell.setIndex(idx);shell.computeVertexNormals()
 let cap=mesh(g,shell,m,0,0,0,false)
 cap.visible=false;return cap
}
function pearlGlass(){
 const c=canvas(1024,512)
 for(let i=0;i<24;i++)for(let j=0;j<48;j++){
  let x=j*22,y=i*22
  c.fillStyle=i===7||i===8||i===15||i===16?'#143556':pick(['#a6244c','#ad1944','#c32755','#d43c49','#ca485c'])
  c.fillRect(x,y,22,22)
  c.fillStyle='#ffe5cf5c';c.fillRect(x,y,22,1.32);c.fillRect(x,y,1.22,22)
 }
 return new T.MeshStandardMaterial({map:texture(c),metalness:.218,roughness:.316})
}
function makeTower(root){
 let k=new Kit(root)
 k.tube(0,1.126,0,7.94,8.135,.744,ruby,'Paint',0,15)
 k.tube(0,1.586,0,7.621,7.926,.577,cream,'Oak',0,15)
 k.tube(0,2.097,0,5.721,6.1,.714,rose,'Paint',0,15)
 for(let j=0;j<3;j++){
  k.at(0,0,0,PI*.32+j*TAU/3,b=>{
   for(let q=0;q<10;q++){
    const y=2.557+q*2.052
    b.tube(0,y,.811,.314,.32,2.052,ivory,'Oak',0,14)
    b.ring(0,y+.99,.811,.318,.031,peach,'Paint',flat,14)
   }
   b.rod(V(0,1.594,6.074),V(0,7.428,1.093),.644,ivory,'Oak',13)
   b.rod(V(0,1.602,6.116),V(0,3.073,4.849),.772,rose,'Paint',12)
   b.tube(0,1.927,6.124,1.061,1.18,.663,gilt,'Brass',0,12)
   b.tube(0,12,.526,.078,.078,16.81,ruby,'Paint',0,10)
   b.rod(V(0,2.369,5.386),V(0,7.251,1.042),.224,'#fff0c7','Paint',8)
   for(let s of [-1,1]){
    b.rod(V(0,2.327,5.781),V(2.681*s,2.328,4.19),.127,gilt,'Paint',8)
    b.box(.217*s,4.317,3.721,.066,5.931,.086,rose,'Paint',0,[-.711,0,0])
   }
   for(let y of [10.877,12.151,13.426,19.663,20.218]){
    const r=y<16?.445:.263
    b.ball(0,y,.826,r,r*.931,r,rose,'Paint',0,16)
    b.ring(0,y,.826,r+.01,.035,cream,'Oak')
   }
  })
 }
 for(let y of [3.099,11.474,12.815,19.229,20.654,23.552]){
  let r=y>13?1.03:y>5?1.154:1.54
  k.tube(0,y,0,r,r,.214,ruby,'Paint',0,27)
  k.ring(0,y+.108,0,r,.044,gold,'Brass')
 }
 for(let j=0;j<11;j++){
  let u=j*.658,w=.684-.043*j
  k.tube(0,23.403+u,0,w*.911,w,.664,j%2?rose:ivory,'Paint',0,13)
  if(j%3===0)k.ring(0,23.607+u,0,w+.065,.061,rose,'Paint',flat,13)
 }
 k.tube(0,31.094,0,.054,.173,2.814,ivory,'Paint')
 k.ball(0,32.476,0,.171,.22,.171,'#ff4212','Lite')
 glow(root,0,32.389,0,2.918,'#ff6c59',.984)
 let m=pearlGlass()
 for(let j=0;j<3;j++){
  const rad=radii[j],y=height[j]
  mesh(root,new T.SphereGeometry(rad,52,32),m,0,y,0)
  for(let s of [-1,1]){
   let r=rad*.939,v=y+s*rad*.461
   k.tube(0,v,0,r,r,.466,ruby,'Paint',0,39)
   k.ring(0,v+.192,0,r,.069,gilt,'Brass')
   for(let q=0;q<37;q++)k.at(0,0,0,q*TAU/37,b=>{
    b.box(0,v,r,.115*rad,.178,.047,(j+q)%5===0?'#ffcc69':navy,(j+q)%5===0?'Lite':'Paint')
   })
  }
  for(let z of [-1,1]){
   k.ring(0,y+z*.068*rad,0,rad+.012,.039,ivory,'Paint',flat,58)
   k.ring(0,y+z*.682*rad,0,rad*.741,.061,peach,'Paint',flat,56)
  }
  for(let n=0;n<17;n++){
   let t=n/17*TAU,p=[]
   for(let j=0;j<11;j++){
    let b=(j*.1-.5)*2.291
    p.push(V(sin(t)*cos(b)*(rad+.037),y+sin(b)*(rad+.037),cos(t)*cos(b)*(rad+.037)))
   }
   k.rope(p,.021,'#ff9988','Paint',17,5)
  }
 }
 k.end()
}
export class Pearl{
 constructor(arena){
  this.a=arena;this.r=arena.r;this.g=arena.g
  this.root=group(arena.root)
  this.city=new Bund(this.root)
  this.tower=group(this.root)
  makeTower(this.tower)
  this.emotes=faces()
  this.emotes.push(letters('(^▽^)','#ffe079','#f4475c'),letters('(≧▽≦)','#84f6dd','#4583b3'),letters('(＾ω＾)','#ffd5ee','#cf437f'))
  this.faces=height.map((v,i)=>{
   let g=group(this.root,0,v,0)
   const dome=hood(g,radii[i]+.293,this.emotes[0])
   return {g,dome,i,spark:glow(g,0,0,radii[i]+.312,6,'#ff8d31',.25)}
  })
  this.lasers=new Rayons(this)
  this.water=new Water(this.r)
 }
 face(i,k,power=1){
  const f=this.faces[i]
  f.dome.visible=k>=0;f.spark.visible=k>=0
  if(k>=0){
   f.dome.material=this.emotes[k]
   f.dome.scale.setScalar(1+.037*power)
   f.spark.material.opacity=power*.223;f.spark.material.color.set(k===0?'#ff5f1f':'#ffe193')
  }
 }
 point(i){return this.faces[i].g.localToWorld(V(0,0,radii[i]+.421))}
 hide(){this.water.hide();this.lasers.clear()}
 start(){
  this.hide();this.t=0;this.round=0;this.i=order[0];this.done=0;this.mode='ready';this.timer=0;this.fired=0;this.volume=0
  this.splash=0;this.first=false;this.passed=false;this.ready=false;this.attachTime=0;this.since=0;this.zoom=0;this.holdoff=0
  this.lock=0;this.heat=0;this.grace=0;this.dry=0;this.need=6;this.record=[]
  for(let f of this.faces){this.face(f.i,-1);f.g.rotation.y=0}
 }
 reveal(t){
  let {g,r}=this
  let u=range(0,3.31,t),d=range(.766,2.817,t)
  this.faces[1].g.rotation.y=.489*(1-d)
  if(g.cue(.833)){g.sound.speak('detect');g.sound.fx('spark')}
  this.face(1,t>1.107?0:-1,1+.319*sin(15.322*t))
  if(t>1.108)this.faces[1].dome.scale.setScalar(.917+.109*range(1.051,1.197,t)+.091*Math.exp(-3.373*(t-1.108))*sin(22*t))
  this.city.tick(t)
  let pos=V(4.295,16.893,33.127).lerp(V(1.42,16.831,12.667),d)
  pos.x+=.39*sin(4.11*t)
  r.view.pose(pos,V(0,15.956+.981*sin(u*PI),.211),g.fitFov(58.314-19.987*d),-.055+.085*u)
  r.view.blur=4.292
 }
 enter(){
  this.r.bank=.298;this.a.raise=.547;this.r.vy=0
  this.to('waiting')
 }
 to(mode){
  this.mode=mode;this.timer=0
 }
 deploy(){
  this.ready=true;this.since=0;this.to('spray');this.volume=0
  this.lasers.next=1.641;this.grace=1.291;this.a.locked=false
 }
 after(){this.water.after()}
 freeze(){this.lasers.clear();this.water.off()}
 begin(){
  if(!this.ready)this.to('aim')
  this.lasers.begin()
 }
 // Cody's hand, hose and cup share the same transform even in the macro shot.
 fetch(dt,t){
  const {r,g,a,water}=this
  r.crew.lean=range(.083,.562,t)
  water.carry(Math.max(0,t-.231),0,true)
  if(t>2.941){this.to('bolt');r.crew.set('bolt');g.sound.speak('found')}
 }
 lens(dt){
  const {r,g,a,water,mode,timer}=this,v=r.view
  const z=this.zoom=dec(this.zoom,mode==='fetch'||mode==='bolt'?1:0,mode==='fetch'?5.413:8.676,dt)
  if(z<.002)return
  const h=r.h.g,c=v.cam
  let u=mode==='fetch'?range(.728,1.622,timer)*range(2.945,2.436,timer):0
  let eye=h.localToWorld(V(-5.738,3.026,-3.028))
  let aim=h.localToWorld(V(-.921,1.94,-.712))
  eye.lerp(water.root.localToWorld(V(-.834,.386,-1.238-.256*range(1.63,2.501,timer))),u)
  aim.lerp(water.root.localToWorld(V(.052,.178,-.177)),u)
  const entry=c.position.clone(),target=c.getWorldDirection(V()).multiplyScalar(6.43).add(entry)
  v.pose(entry.lerp(eye,z),target.lerp(aim,z),mix(c.fov,g.fitFov(31.72-3.67*u,1.579),z),-.027*z)
  v.blur=1.815+z*4.716+u*2.37
 }
 pump(dt,sec){
  const {r,g,water,i}=this
  this.need=times[this.round]
  if(this.lasers.active)this.lasers.tick(sec)
  else if((this.lasers.next-=sec)<=0&&!r.crew.issue)this.begin()
  if(g.mode!=='orbit')return
  const pressed=r.holding&&!r.crew.issue
  if(pressed){
   this.volume+=dt;this.dry=0;this.splash+=dt
   water.spray(this.point(i),this.t,dt)
   if(this.splash>.173){
    this.splash=0;g.fx.burst(this.point(i),10,2.114,.092,.714,-999,V(0,.61,0),['#a9ecff','#f5ffff','#77c6ff'])
   }
   if(this.volume>=this.need-1e-5){
    this.record.push(this.volume);this.lasers.clear();water.off()
    this.to('glad');this.volume=0;g.sound.fx('hiss');g.sound.fx('burst',.41)
    g.fx.burst(this.point(i),78,5.631,.161,1.47,-999)
    if(this.round===2){this.a.win();return}
   }
  }else if(!r.holding&&(this.dry+=dt)>.149)this.volume=0
 }
 tick(dt,sec){
  const {a,r,g,water}=this
  this.t+=sec;this.timer+=sec;this.since+=dt;this.grace-=dt
  this.i=order[this.round]
  let i=this.i,t=this.timer
  this.city.tick(this.t)
  for(let f of this.faces)f.g.rotation.y=a.facing
  let want=(height[i]-a.floor)*.306
  a.off=dec(a.off,want,2.271,dt)
  a.raise=dec(a.raise,want*.397+.486+.132*abs(r.y),2.634,dt)
  a.high=dec(a.high,.47,2.133,dt)
  this.face(i,this.mode==='glad'?this.round+1:0,.562+.357*sin(this.t*9.316))
  this.water.off()
  if(!a.locked&&this.grace<=0){
   this.city.test(a);if(g.mode!=='orbit')return
  }else if(a.locked)r.y=dec(r.y,.916,2.63,dt)
  if(this.mode==='waiting'){
   if(t>(this.holdoff||[.886,.738,.548][this.round])&&!r.crew.issue){
    this.holdoff=0
    if(this.ready){this.to('spray');this.lasers.next=.092}
    else this.begin()
   }
  }else if(this.mode==='aim'||this.mode==='sweep')this.lasers.tick(sec)
  else if(this.mode==='fetch')this.fetch(dt,t)
  else if(this.mode==='bolt')this.water.carry(1.5,(r.crew.work?.p.value||0),true)
  else if(this.mode==='spray')this.pump(dt,sec)
  else if(this.mode==='glad'&&t>1.413){
   this.face(i,-1);this.round++;this.need=times[this.round]
   this.to('waiting');this.passed=false;g.sound.fx('spark')
  }
  if(g.mode!=='orbit')return
  if(this.ready)this.water.carry(1.4,1.17,true)
  this.lens(dt)
  if(this.mode==='spray'){
   let p=this.point(i),ui=g.ui,c=ui.c,s=ui.s,{x,y}=r.view.project(p)
   if(this.round===0){
    if(this.zoom<.081&&this.volume<.227)r.mark(p,1,0,1,'#a4ffff',57)
    if(!r.holding&&this.zoom<.312)ui.dial({x:x+87*s,y:y-36*s},'Space',0,0,'Hold',1,{color:'#83ebed'})
   }
   if(this.zoom<.1){
    const cx=ui.w*.5,cy=41*s
    c.save();c.textBaseline='middle';c.textAlign='center';c.shadowBlur=6*s;c.shadowColor='#200c21'
    c.font='800 '+(16*s)+'px "Avenir Next",system-ui';c.fillStyle='#e1fffe'
    c.fillText('Pearl '+(this.round+1)+'   ·   '+this.volume.toFixed(1)+' / '+this.need+' s',cx,cy-13*s)
    meter(c,cx-103*s,cy+2*s,206*s,8.419*s,this.volume/this.need,'#62f3f7')
    c.restore()
   }
  }
 }
 finish(){
  this.hide();this.g.sound.speak('local');this.g.sound.fx('hiss')
  for(let f of this.faces){
   f.g.rotation.y=this.a.angle;this.face(f.i,f.i+4)
   this.g.fx.burst(this.point(f.i),97,6.772,.188,1.731,-999)
  }
 }
 victory(t){
  const {g,r,a}=this
  if(g.cue(1.371))g.sound.speak('japan')
  let u=range(0,4.06,t),ang=a.angle-.086+.162*u
  this.city.tick(this.t+t)
  const eye=V(sin(ang)*(21.071-u*.714),14.951+.816*u,cos(ang)*(21.071-u*.714))
  for(let f of this.faces){f.g.rotation.y=ang;this.face(f.i,f.i+4,.69+.298*sin(6.734*t+f.i))}
  r.h.g.visible=false
  r.view.pose(eye,V(0,13.851,0),g.fitFov(70.983),.014*sin(t*1.437))
  r.view.blur=3.116
 }
}
