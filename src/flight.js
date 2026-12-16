import {T,V,C,X,Y,Z,PI,TAU,cos,sin,abs,mix,clamp,range,sm,ease,dec,rnd,pick,resetSeed,group,Kit,glow,mesh,mat,shade,canvas,texture,axis} from './engine.js'
import {honey,red,blue,mint,cocoa,cream,lilac,gold,pink,chalk,tones,flat,front,paperStar} from './decor.js'
import {guide,chip,kbd,player} from './hud.js'
import {cockpit,turn,wrap} from './stage.js'
import {classroom,top,wallHit,cupBase,cupHit} from './room.js'
import {Blossom} from './blossom.js'
import {Ending} from './ending.js'
import {Level,basis} from './path.js'
import {Crew} from './pilots.js'
import {Arena} from './arena.js'
import {Rival} from './rival.js'

const planeScale=.445
const engineGlow=['#ffbd38','#ef5631','#f17743','#ffdf57']
const petals=['#ff474c','#ff9c16','#fd4693','#cf69da','#52dccc','#f6d745','#6b8bdd']
function paperFlower(scene){
 let root=group(scene),s=new Kit(root)
 let cs=['#e64c3e','#ffcb3f','#3bb89c','#f190ca','#a856c5','#fb7734']
 s.ball(0,0,0,.206,.218,.201,red,'Paper')
 for(let i=0;i<11;i++){
  let a=TAU*i/11
  s.at(0,0,0,a,k=>{
   k.ball(.171,0,0,.071,.185,.088,cs[i%6],'Paper',[.17,.12,.371])
   k.rod(V(.101,.18,0),V(.263,.27,0),.024,cs[(i+3)%6],'Thread',5)
  })
 }
 s.ring(0,0,0,.236,.021,cream,'Thread')
 for(let j=0;j<7;j++){
  let a=j*TAU/7,r=.221
  let pts=[]
  for(let t=0;t<14;t++)pts.push(V(r*cos(a+.479*t),-.1-.03*t,r*sin(a+.479*t)))
  s.rope(pts,.016,cs[j%6],'Paper',34,4)
 }
 s.end()
 let aura=glow(root,0,0,.03,1.914,'#ffbb3e',.761)
 root.visible=false
 return {root,aura}
}

const boosts=['air','air','storm','storm']
const cues=[
 [[4,'wow'],[35.6,'lights'],[60.83,'bell'],[99,'left'],[114.66,'beam'],[129.18,'jerk'],[157,'where'],[177,'go']],
 [[17,'up'],[62,'again2']],[[1,'go'],[48,'where']],[[12,'up'],[52,'rush']]
]
export class Route{
 constructor(g){
  this.g=g;this.view=g.view;this.h=g.actors.heli;this.r=g.actors.rocket;this.e=g.actors.cutie
  this.crew=new Crew(this);this.sky=null;this.started=false;this.levels=[];this.arenas=[]
  this.reset()
 }
 build(){
  if(this.sky)return
  const {view,g}=this
  const env=classroom(view),root=group(view.scene)
  root.add(env.root);env.root.scale.set(2.073,1.185,2.072)
  this.sky={root,env}
  this.shots=[paperFlower(root),paperFlower(root),paperFlower(root)]
  this.spark=glow(root,0,0,0,6.754,'#ffcf53',.695)
  this.spark.visible=false
  this.flower=new Blossom(root)
  // Keep a fixed light count through the three sets. Compiling a new PBR
  // variant on each entrance or exit of the rocket caused a one-frame stall.
  this.bounce=new T.PointLight('#ffc950',0,4.912,1.671)
  root.add(this.flower.lamp,this.bounce)
  this.flower.group.visible=false;this.flower.lamp.intensity=0
  this.ending=new Ending(this)
  root.visible=false
  this.level(0)
 }
 level(i){
  return this.levels[i]??=new Level(this.sky.root,i)
 }
 arena(i){
  return this.arenas[i]??=new Arena(this,i)
 }
 async warmup(report){
  const queue=[()=>this.build(),()=>this.arena(0),()=>this.level(1),()=>this.arena(1),()=>this.level(2),()=>this.arena(2),()=>this.level(3),()=>this.rival??=new Rival(this)]
  for(let [index,task] of queue.entries()){
   task()
   if(index%2===1)await report(index)
  }
  const {g,view:v,sky}=this,r=v.r,play=g.stage.room.root
  // Safari's first actual draw of a material may trigger backend work even
  // after WebGL reports a shader as linked. Touch each material behind the
  // loading curtain in the same HDR target used by the game, with a scissor.
  const flags=[]
  function include(node){
   node.traverse(o=>{
    flags.push([o,o.visible,o.frustumCulled])
    o.visible=true;o.frustumCulled=false
   })
  }
  const box=v.main.scissor.clone(),scissor=v.main.scissorTest
  try{
   v.main.scissor.set(0,0,16,16);v.main.scissorTest=true
   play.visible=false
   this.flower.tick(.552)
   include(sky.root)
   for(let actor of Object.values(g.actors))include(actor.g)
   g.stage.updateLight()
   v.scene.updateMatrixWorld(true)
   r.setRenderTarget(v.main);r.render(v.scene,v.cam)
   await report(8)
   v.r.getContext().flush()
  }finally{
   for(let i=flags.length-1;i>=0;i--){
    const [o,show,cull]=flags[i];o.visible=show;o.frustumCulled=cull
   }
   this.flower.tick(-1);play.visible=true;sky.root.visible=false
   r.setRenderTarget(null)
   v.main.scissor.copy(box);v.main.scissorTest=scissor
  }
 }
 reset(){
  this.started=false;this.vistaCut=false;this.index=0;this.dist=0;this.boss=null;this.point=null;this.fireMask=false
  this.time=0;this.tDust=0;this.elapsed=0;this.checkpoint={index:0,dist:0,mode:'fly'}
  this.centre()
  if(!this.sky)return
  this.sky.root.visible=false;this.spark.visible=false;this.flower.group.visible=false;this.flower.lamp.intensity=0
  this.ending?.reset()
  this.hideAll()
  if(this.h.active){this.h.mixer.stopAllAction();this.h.active=null;this.h.motion=''}
  for(let n in this.h.b)this.h.resetBone(n)
 }
 centre(){
  this.x=this.y=this.vx=this.vy=this.roll=this.pitch=this.turn=this.shock=this.slowT=this.cd=this.impact=0
  this.strafe=0;this.bank=0;this.vibrate=0;this.shakeT=0;this.zDrift=0;this.speed=1;this.rate=1;this.slowStrength=1;this.stagger=0;this.busy=0
  this.crew.reset();this.shot=null;this.f=null;this.aimable=false
 }
 hideAll(){
  for(let l of this.levels)if(l)l.root.visible=false
  for(let b of this.arenas)b?.hide()
  for(let p of this.shots)p.root.visible=false
  this.rival?.hide()
  const {captain,nailong,duke}=this.g.actors
  captain.g.visible=nailong.g.visible=duke.g.visible=false
 }
 prepare(){
  this.build()
  const {g,r,e,h,view,sky}=this
  this.started=true;g.stage.room.root.visible=false;sky.root.visible=true;sky.env.lit()
  view.scene.fog.density=.00719;view.scene.fog.color.set('#a096ad');view.cam.far=334;view.cam.updateProjectionMatrix()
  view.sun.shadow.camera.far=100;view.lightV.set(-32.63,41.17,-23.28)
  view.exposure=.839;view.scene.environmentIntensity=.388;view.front.intensity=.537;view.bloom=.284
  g.fx.reset();g.sound.setMood(boosts[this.index]);g.sound.air=.681
  h.attach(view.scene,planeScale)
  for(let i=0;i<2;i++){g.desk.seat(i);g.desk.people[i].headPitch=g.desk.people[i].headYaw=0}
  g.desk.rpm=1;g.desk.paddle=g.desk.charge=g.desk.pitch=0
  r.attach(view.scene,.944);r.g.visible=false;r.part('Streamers',true);r.play('Trail',0)
  g.stage.exhaust.visible=true;g.stage.pilotLight.intensity=1.146
  cockpit(r,e)
  this.crew.reset()
 }
 enter(mode){
  let {g}=this
  if(mode==='vista'){
   this.centre();this.prepare()
   this.hideAll();this.boss=null;this.route=this.level(0);this.route.reset()
   this.h.g.visible=false;this.r.g.visible=false;g.ui.veil(1)
   this.vista()
  }else if(mode==='fly'){
   this.centre()
   if(!this.started)this.prepare()
   this.hideAll();this.sky.env.basket.visible=true;this.boss=null;this.r.g.visible=false
   const l=this.route=this.level(this.index)
   this.dist=this.restart||0;this.restart=0;this.inbound=false
   this.checkpoint={index:this.index,dist:this.dist,mode}
   l.reset()
   for(let h of l.gates)if(h.dist<this.dist){h.done=true;h.o.visible=false}
   if(this.dist>69)l.rung=l.rung2=true
   g.sound.setMood(boosts[this.index]);this.h.g.visible=true
   this.f=l.frame(this.dist);this.place(0,true);this.chase(0)
   if(this.index===0&&this.dist<.1)g.ui.guide(guide('[A][D] Steer','[W][S] Up / Down','[Space] Confetti'))
   this.scenic=this.vistaCut;this.vistaCut=false
   g.ui.veil(this.scenic?0:1)
  }else if(mode==='sight'){
   this.r.g.visible=true;this.e.play('Pilot',.103);this.entryArc(0,0)
   this.ready=false;this.follow=0;this.track=0;this.fresh=g.time;this.capTime=0
   g.sound.speak(['see','again','again2'][this.index]||'again')
  }else if(mode==='pass'){
   this.a0=this.rocketPos.clone();this.flyBy=this.f;this.yaw0=this.r.g.rotation.y;this.rocketScale=this.r.g.scale.x
   this.radius0=this.r.g.rotation.z;this.g.sound.fx('whoosh')
  }else if(mode==='reveal'){
   this.hideAll();this.r.g.visible=false;this.h.g.visible=false
   this.boss=this.arena(this.index);this.boss.start()
   g.sound.setMood('storm')
  }else if(mode==='orbit'){
   this.centre();this.route.root.visible=false
   this.h.g.visible=true;this.r.g.visible=false
   this.boss=this.arena(this.index);this.boss.enter()
   this.checkpoint={index:this.index,mode}
   g.sound.setMood('storm')
  }else if(mode==='victory'){
   this.shot=null;for(let b of this.shots)b.root.visible=false
   this.boss?.finish()
  }else if(mode==='rival'){
   this.rival??=new Rival(this);this.rival.start()
   this.checkpoint={index:this.index,mode}
  }else if(mode==='fall')this.plunge()
  else if(mode==='broken'){g.sound.air=g.sound.rpm=0;g.sound.setMood('quiet');g.sound.stop();document.getElementById('cause').textContent=this.cause}
  else if(mode==='wake'||mode==='end')this.ending.enter(mode)
 }
 retry(){
  let {g,checkpoint:c}=this
  if(g.mode!=='broken')return
  g.ui.veil(0);g.fx.reset();g.sound.hush=1
  this.centre();this.hideAll();this.index=c.index
  this.h.g.visible=true;g.desk.rpm=1
  for(let i of [0,1])g.desk.seat(i,true)
  this.route=this.level(this.index)
  if(c.mode==='fly'){this.restart=c.dist;g.change('fly');return}
  if(c.mode==='orbit')this.arena(this.index).start()
  if(c.mode==='rival'){
   this.route.root.visible=true;this.dist=this.route.meet
   this.f=this.route.frame(this.dist);this.r.g.visible=true;this.e.play('Pilot',.036)
  }
  g.change(c.mode)
  if(c.mode==='orbit'&&c.phase)this.boss.part.restore?.(c.phase)
 }
 get firing(){return this.g.input.hit('Space','Mouse0','KeyJ')}
 get holding(){const k=this.g.input;return k.is('Space','KeyJ')||k.pt.down}
 get canFire(){return this.crew.idle&&this.cd<=.00001&&!this.shot}
 shake(amp,dur=.26){this.shakeT=dur;this.vibrate=dur;this.impact=Math.max(this.impact,amp)}
 rumble(rate,dur){
  this.slowStrength=Math.min(rate,this.slowT>0?this.slowStrength:1);this.slowT=Math.max(this.slowT,dur)
 }
 near(span=.31){
  if(this.busy>.01)return
  this.busy=.683;this.crew.brace(.559);this.rumble(.414,span);this.shake(.132,.216);this.g.sound.fx('zip',.578)
 }
 controls(dt,arc=false){
  let k=this.g.input,d=k.stick(this.g.duo?1:0),a=this.crew,weak=a.sway
  const speed=arc?14.21:8.442,slip=1/(1+weak*.349)
  this.vx=dec(this.vx,d.x*speed*slip,arc?14.13:11.674,dt)
  this.vy=dec(this.vy,-d.z*(arc?10.766:speed*.917)*slip,arc?14.83:12.341,dt)
  const my=arc?3.638:3.081
  let x=this.x+(this.vx+weak*.941*sin(this.time*9.15))*dt
  let y=this.y+(this.vy+weak*(1.166*sin(this.time*9.12)-.614)-a.unlucky*2.16)*dt
  if(arc){
   this.strafe=this.vx+weak*.941*sin(this.time*9.15)
   this.x=dec(this.x,this.strafe*.154,5.74,dt)
  }else{
   this.x=clamp(x,-4.227,4.227)
   if(x!==this.x)this.vx*=.481
  }
  this.y=clamp(y,-my,my)
  if(y!==this.y)this.vy*=.473
 }
 place(dt,snap=false,arc=false){
  const {g,h,view,f,crew}=this,t=this.time
  let soar=sin(t*3.491)*.052+.031*sin(t*4.881)
  const curv=arc?0:wrap(this.route.frame(this.dist+4.757).yaw-this.route.frame(this.dist-3.624).yaw)
  const upset=crew.sway+.87*this.stagger
  let yaw=f.yaw+.046*curv-this.vx*(arc?.026:.017)+(arc?this.bank*.62:0)+.071*sin(t*17)*upset
  const roll=clamp(-curv*.81+this.vx*(arc?.035:.054),-.598,.598)+upset*.375*sin(t*14.2)+crew.unlucky*.261
  const pitch=-Math.asin(f.d.y)*.573+.079-this.vy*.054+upset*.233*sin(t*10.94)
  this.roll=snap?roll:dec(this.roll,roll,11.16,dt)
  this.pitch=snap?pitch:dec(this.pitch,pitch,9.441,dt)
  this.turn=dec(this.turn,curv,4.92,dt)
  let p=h.g.position
  p.copy(f.at(this.x,this.y-.64+soar+.187*upset*cos(t*13),this.zDrift))
  h.g.rotation.set(this.pitch,yaw,this.roll,'YXZ')
  g.desk.paddle=clamp(-this.vy*.115,-1,1)
  g.desk.rpm=dec(g.desk.rpm,1.065+.016*this.vy-.136*crew.sway,9.42,dt)
  g.sound.air=.715+abs(this.vx)*.012+abs(this.vy)*.029
  view.lightAt(f.at(this.x*.53,.42,arc?6.119:5.147),arc?19.83:19.331)
  h.g.updateWorldMatrix(true,false)
 }
 chase(dt,arc=false){
  const {g,h,view,x,y,f}=this
  let j=this.impulse(),near=this.crew.hanging,tilt=this.roll*.096-.089*this.turn+.013*sin(this.time*2.821)
  let shift=arc?(this.index===1?3.677:this.index===2?2.913:2.96)*(1-.679*range(0,4.122,abs(x))):1.022*(1-.616*range(0,3.614,abs(x)))
  if(arc)shift=(this.index===1?3.591:3.227)+clamp(x,-2.317,2.317)*.343
  let z=(arc?6.942:5.33)+.176*this.stagger
  let bend=clamp(this.turn,-.483,.483)
  let c=f.at(x*(arc?.677:.882)+bend*.54+j.x+shift,(arc?1.716:1.489)+y*(arc?(y<0?1.053:.829):.911)+sin(this.time*1.94)*.057+j.y,z*-1+.27*this.zDrift)
  let q=f.at(x*(arc?.346:.581)-(arc?.082:.298)-this.turn*.621,(arc?.113:.21)+y*(arc?(y<0?.748:.571):.663),arc?6.311:5.441)
  if(!arc){
   let ahead=this.route.frame(this.dist+10.771).p
   q.x=mix(q.x,ahead.x+x*.369,.351);q.z=mix(q.z,ahead.z,.351);q.y+=.337*(ahead.y-f.p.y)
  }else{
   q.y+=this.boss?.raise||0
   c.y+=this.boss?.high||0
  }
  let fov=g.fitFov((arc?51.185:50.63)+abs(this.vx)*.158+1.31*this.stagger,1.495)
  view.pose(c,q,fov,tilt+j.x*.151)
  view.focus=arc?10.136:8.923;view.blur=arc?1.972:1.752
 }
 impulse(){
  let a=this.impact*clamp(this.vibrate/(this.shakeT||.1))
  return V(.303*sin(67.1*this.elapsed)*a,.319*cos(53*this.elapsed)*a,.156*sin(this.elapsed*49.47)*a)
 }
 muzzle(){
  this.h.g.updateWorldMatrix(true,false)
  return V(-.9,1.957,.676).applyMatrix4(this.h.g.matrixWorld)
 }
 shoot(target,fun,span=null,power=.877,curve=.5){
  if(!this.canFire)return false
  const {g}=this,p=typeof target==='function'?target():target
  let from=this.muzzle(),dur=span??clamp(p.distanceTo(from)/65.239,.168,.719)
  this.crew.shot()
  this.shot={from,target,fun,dur,t:0,curve}
  g.sound.fx('pop',power);g.fx.puff(from,V(0,.351,0),.595,.356,.499);g.fx.burst(from,14,1.622,.086,.558,-999)
  this.shake(.126,.147)
  return true
 }
 ballAt(p,t=0,size=1,idx=0){
  let b=this.shots[idx]
  b.root.visible=true;b.root.position.copy(p);b.root.rotation.set(t*7.71,t*11.16,t*4.69);b.root.scale.setScalar(size)
  b.aura.material.opacity=.67+.261*sin(t*13)
 }
 advanceShot(dt){
  let s=this.shot
  if(!s)return
  const {g}=this
  s.t+=dt
  const u=clamp(s.t/s.dur),target=typeof s.target==='function'?s.target():s.target
  let p=s.from.clone().lerp(target,u)
  p.y+=sin(PI*u)*s.curve
  this.ballAt(p,this.time,1.16,0)
  let v=this.f.dir.clone().multiplyScalar(-.744)
  for(let i=0;i<3;i++)g.fx.slip(p.clone().add(V(rnd(-.046,.046),rnd(-.046,.046),rnd(-.046,.046))),v,.119,.693,2.48)
  if(u>=1){
   this.shots[0].root.visible=false;this.shot=null;g.fx.burst(p,56,5.743,.167,1.491,-999)
   g.sound.fx('burst',.522);s.fun?.(p)
  }
 }
 mark(p,n=1,hits=0,ratio=1,color='#ffda64',radius=23){
  let {ui}=this.g,{x,y,visible}=this.view.project(p)
  if(!visible||y<0||x<0||y>ui.h||x>ui.w)return
  let c=ui.c,s=ui.s,r=radius+sin(this.time*5)*1.617
  c.save();c.translate(x,y);c.scale(s,s);c.lineCap='round'
  c.shadowBlur=4*s;c.shadowColor='#291433bb'
  for(let i=0;i<n;i++){
   let a=-PI*.5+i*TAU/n,gap=n>1?.108:.013
   c.strokeStyle='#29162899';c.lineWidth=5;c.beginPath();c.arc(0,0,r,a+gap,a+TAU/n-gap);c.stroke()
   c.strokeStyle=i<hits?'#9cffcc':color;c.lineWidth=i<hits?2.411:3.31;c.stroke()
  }
  if(ratio<1&&ratio>0){
   c.strokeStyle='#fffcdb';c.lineWidth=2;c.beginPath();c.arc(0,0,r+5,-PI/2,TAU*ratio-PI/2);c.stroke()
  }
  for(let j=0;j<4;j++){
   c.rotate(PI/2);c.fillStyle=color;c.beginPath();c.moveTo(-2.441,r+9);c.lineTo(2.441,r+9);c.lineTo(0,r+4);c.fill()
  }
  c.restore()
 }
 prompt(pos,key='Space',text=''){
  const {ui}=this.g
  const p=this.view.project(pos)
  ui.dial({x:p.x+54*ui.s,y:p.y-29*ui.s},key,0,0,text,1.031)
 }
 meter(){
  if(this.cd>.001&&this.crew.idle&&!this.boss?.locked){
   let {ui}=this.g,p=this.h.g.localToWorld(V(-1.071,1.778,-1.19))
   const {x,y}=this.view.project(p),c=ui.c
   c.save();c.translate(x+24*ui.s,y-7*ui.s);c.scale(ui.s,ui.s)
   c.shadowColor='#38172d';c.shadowBlur=4
   c.beginPath();c.arc(0,0,9,0,TAU);c.strokeStyle='#302238bf';c.lineWidth=5;c.stroke()
   c.beginPath();c.arc(0,0,9,-PI*.5,-PI*.5+(1-this.cd)*TAU);c.strokeStyle='#ffdf69';c.lineWidth=3;c.stroke()
   c.restore()
  }
 }
 vista(){
  let {g,view}=this,t=g.t,u=clamp(t/2.853)
  let eye=V(-46.315+21.54*u,25.327-4.349*u,12.571-2.757*u)
  view.pose(eye,V(12.339+1.782*u,16.367+.533*u,43.217),g.fitFov(43.726+6.413*u,1.589),.041-.063*u)
  view.blur=3.691;view.lightAt(V(9,15,40),38.33)
  g.ui.veil(range(.471,0,t))
  g.sound.air=.591+.172*u
  if(g.cue(1.943))g.sound.fx('whoosh',.748)
  if(t>=2.853){this.vistaCut=true;g.change('fly')}
 }
 fly(dt,sec){
  const {g,route:l}=this
  let last=this.dist
  this.dist+=sec*l.speed
  this.f=l.frame(this.dist);this.controls(dt);this.place(dt);this.chase(dt)
  if(!this.scenic&&g.t<.6)g.ui.veil(range(.528,0,g.t))
  if(this.index===0&&g.t>3.414)g.ui.guide()
  for(let [moment,name] of cues[this.index])if(last<moment&&this.dist>=moment)g.sound.speak(name)
  l.tick(this,sec)
  let h=l.gates.find(g=>!g.done),s=this.dist,d=h?h.dist-s:999
  const target=h&&h.total&&!h.open&&d<51.7&&d>0
  if(target)this.mark(h.target(),h.total,h.hits,1-this.cd)
  if(this.firing&&this.canFire){
   if(target)this.shoot(h.target(),p=>h.impact(this,p))
   else this.shoot(this.f.at(this.x,.281+this.y,23.197))
  }
  if(h&&d<=h.depth+.654){
   if(!h.safe(this.x,this.y)){
    this.crash(h.total&&!h.open?'The way is still blocked.':'A little too close!');return
   }
   if(!h.entered){this.near(h.key==='arch'?.206:.292);h.entered=true}
   if(d< -h.depth-.339){
    h.done=true
    if(!this.index&&[0,1,4].includes(l.gates.indexOf(h)))this.checkpoint.dist=this.dist+.343
    if(this.index&&h===l.gates[1])this.checkpoint.dist=this.dist+.254
   }
  }
  const closing=(this.dist-l.meet)/l.speed
  if(closing>=-1.19&&closing<0)this.entryArc(closing,sec)
  if(this.dist>=l.meet){
   if(this.shot){this.shot=null;this.shots[0].root.visible=false}
   g.change(this.index===3?'rival':'sight')
  }
 }
 // The approach starts outside the upper side of the live camera. The
 // exit tangent and attitude match the next shot at the rendezvous.
 entryArc(t,dt){
  const {index:i,g,f}=this,duel=i===3,sign=duel||i===1?-1:1
  if(!this.inbound){
   this.inbound=true;this.r.g.visible=this.e.g.visible=true
   this.e.play('Pilot',.085);this.r.play('Trail',.121)
   if(t<-.416)g.sound.fx('whoosh',.49)
  }
  const u=clamp(-t/1.19),k=u*u*(1.84-.84*u)
  const x=sign*(duel?4.03:4.59)+sign*15.161*k+(duel?2.198:3.241)*t*(1-k)
  const y=(duel?1.366:1.08)+10.745*k+(duel?2.83:1.452)*t*(1-k)
  const z=(duel?18.51:20.31)-k*11.767
  const lean=duel?-.228+.329*sin(this.time*1.79)+.172*sin(this.time*2.881):-.371
  const yaw=f.yaw+PI-.91*sign*k+.49*t*(1-k)
  this.rocketCenter(f.at(x,y,z),this.time,yaw,lean+sign*.966*sin(PI*u*.823),duel?-.162-.35*k:-.093-.47*k,duel?1.274:1.258)
  this.tail(dt)
 }
 rocketCenter(w,t,yaw,bank=0,nod=0,size=.831){
  let {g,r,e}=this
  let orient=r.g.rotation
  orient.set(nod,yaw,bank,'YXZ')
  r.g.scale.setScalar(size)
  let windowCentre=V(0,1.598,.119).multiplyScalar(size).applyQuaternion(r.g.quaternion)
  r.g.position.copy(w).sub(windowCentre)
  g.stage.exhaust.material.opacity=.73+.22*sin(t*23.717)
  r.g.updateWorldMatrix(true,false)
  this.rocketPos=w.clone()
 }
 tail(dt){
  if(!this.r.g.visible)return
  let {g,r}=this
  this.tDust+=dt
  while(this.tDust>.04){
   this.tDust-=.04
   let p=V(rnd(-.176,.171),-.761,rnd(-.174,.171)).applyMatrix4(r.g.matrixWorld)
   let v=V(rnd(-.242,.272),-1.037,rnd(-.178,.181)).applyQuaternion(r.g.quaternion)
   g.fx.puff(p,v,rnd(.352,.946),rnd(.548,1.015),.364)
   g.fx.slip(p,v,.094,.941,1.273,null,-999,.908)
  }
 }

 moveAlong(dt,sec,rate=.912){
  this.dist+=this.route.speed*sec*rate
  this.f=this.route.frame(this.dist)
  this.controls(dt);this.place(dt);this.chase(dt)
  for(let h of this.route.gates)if(h.o.visible&&this.dist-h.dist>14)h.o.visible=false
 }
 sight(dt,sec){
  let {g}=this,t=this.follow+=sec
  this.moveAlong(dt,sec)
  const f=this.f,zoom=range(.004,1.746,t),x=mix(this.index===1?-4.59:4.59,1.39,zoom)+sin(t*2.271)*1.427
  let p=f.at(x,1.08+sin(t*2.66)*.546,mix(19.492,6.638,zoom)+.818*cos(t*1.631))
  this.rocketCenter(p,this.time,f.yaw+PI+.346*sin(t*2.13),-.371+.313*sin(t*3.126),-.239+.146*cos(t*1.522),1.258)
  this.tail(sec)
  if(this.index===0&&g.cue(1.482))g.sound.speak('signal')
  this.e.play(t<.837?'Pilot':t<2.53?'LookBack':'Fear',.208)
  this.ready=t>(this.index?.919:1.428)
  if(this.ready){
   if(this.index===0)this.prompt(p,'Space','Signal')
   else this.mark(p,1,0,1,'#ffe57d',27)
   if(this.firing&&this.canFire){
    let pt=f.at(x,1.1,11.368)
    this.shoot(pt,w=>{g.fx.burst(w,114,5.446,.165,1.513,-999);g.sound.fx('burst')},.609,1,.379)
    this.crew.brace(.492)
    g.change('pass')
   }
  }
 }
 pass(dt,sec){
  const {g}=this,t=g.t
  this.moveAlong(dt,sec,.861)
  let f=this.f,hop=range(.021,.69,t),side=this.index===1?1:-1
  const p=this.a0.clone().addScaledVector(this.flyBy.dir,9.871*t+5.881*t*t).addScaledVector(this.flyBy.right,side*(5.877*hop+13.61*range(.641,1.937,t)))
  p.y+=2.143*hop+.679*sin(3.667*t)
  this.rocketCenter(p,this.time,mix(this.yaw0,this.flyBy.yaw+PI-.219,hop),mix(this.radius0,-side*1.23,hop),-.266,this.rocketScale)
  this.e.play('Pilot',.113)
  this.tail(sec)
  if(g.cue(.473))g.sound.speak(['bolt','grace','gone'][this.index])
  if(g.cue(.293)){this.rumble(.438,.376);g.sound.fx('zip',1.093)}
  if(t>1.93)g.change('reveal')
 }
 crash(reason){
  const {g,h,view}=this
  if(['crash','broken','wake','end','fall'].includes(g.mode))return
  this.cause=reason;this.p0=h.g.position.clone();this.q0=h.g.quaternion.clone()
  this.cam0=view.cam.position.clone();this.aim0=view.cam.getWorldDirection(V()).multiplyScalar(6.467).add(this.cam0)
  this.fov0=view.cam.fov;this.r.g.visible=false
  this.shot=null;for(let b of this.shots)b.root.visible=false
  this.boss?.freeze?.()
  this.rival?.hide()
  g.sound.fx('boom');g.sound.fx('crush');g.sound.speak('crash')
  g.fx.burst(this.p0,115,6.763,.157,2.491,-999)
  for(let a of g.desk.people)a.play('Flinch',.014)
  this.centreCrash=V(0,.347,0).add(this.p0)
  g.change('crash')
 }
 crashed(dt){
  let {g,h,view,f}=this,t=g.t
  if(g.mode==='broken')return
  let a=range(.022,.618,t),u=clamp((t-.301)/1.339),p=this.p0.clone().addScaledVector(f.dir,-.522*a-.457*u)
  p.y+=.461*a-10.853*u*u
  h.g.position.copy(p)
  h.g.quaternion.copy(this.q0);h.g.rotateY(a*.653+4.618*u);h.g.rotateX(a*.762);h.g.rotateZ(u*3.146+.754*a)
  let eye=this.cam0.clone().addScaledVector(f.right,1.531*a).addScaledVector(Y,.716*a)
  view.pose(eye,this.aim0.clone().lerp(p,a),this.fov0+6*u,-.149*a)
  g.desk.rpm=1-.87*a;g.sound.air=1.03-u;g.fxRate=.358+.626*a
  if(g.cue(.471))g.sound.fx('fall',.571)
  if(t<1.524&&rnd()<32*dt)g.fx.puff(p,V(0,1.414,0),1.411,1.51,.783,'#7a6472')
  g.ui.veil(range(1.125,1.661,t))
  if(t>1.717){this.h.g.visible=false;g.change('broken')}
 }
 plunge(){
  const {g,h,view}=this
  this.lastPose=h.g.position.clone();this.lastQ=h.g.quaternion.clone()
  this.lastCamera=view.cam.position.clone();this.lastAim=view.cam.getWorldDirection(V()).multiplyScalar(7.61).add(this.lastCamera)
  this.finalFov=view.cam.fov;this.origin=this.muzzle()
  this.flower.group.position.copy(this.origin);this.flower.lamp.position.copy(this.origin)
  this.g.sound.setMood('quiet');g.sound.speak('bang')
  this.rival.hide()
  this.r0=this.rocketPos.clone()
  this.bounce.intensity=0
  this.shot=null;for(let o of this.shots)o.root.visible=false
 }
 fall(dt){
  let {g,h,view,flower,origin:o,f}=this,t=g.t,ship=h.g,fx=g.fx
  let first=range(0,.833,t),burst=t-.512
  const rate=1-.873*range(.129,.588,t)+.873*range(2.163,3.187,t)
  g.fxRate=rate;g.sound.hush=range(5.057,4.268,t)
  if(t<2.439){
   this.rocketCenter(this.r0.clone().addScaledVector(f.dir,8.73*t).addScaledVector(f.right,12.128*t).addScaledVector(Y,1.546*t),t,f.yaw+PI,-1.02,-.38,1.075)
   this.tail(dt*rate)
  }else this.r.g.visible=false
  if(g.cue(.506)){
   g.sound.fx('boom',1.49);g.sound.fx('burst',1.33);g.sound.fx('rip')
   fx.burst(o,524,8.743,.216,2.999,-999,V(0,1.73,0),petals)
   fx.burst(o,207,14.263,.138,2.51,-999,V(0,.811,0),petals)
   fx.ring(o,48,1.476,.242)
   for(let person of g.desk.people)person.play('Flinch',.025)
  }
  if(g.cue(1.261)){g.sound.fx('crush');g.sound.fx('whoosh')}
  if(g.cue(2.061)){g.sound.fx('fall');g.sound.speak('ah')}
  if(g.cue(3.379))g.sound.speak('fall')
  if(g.cue(4.873))g.sound.fx('thump')
  flower.tick(burst)
  if(burst>=0)h.pose('BreakAway',clamp(.001+burst*.421),0)
  let bank=range(.449,2.492,t),fall=clamp((t-2.427)/2.59),drop=fall*fall
  let p=this.lastPose.clone().addScaledVector(f.dir,.812*first+.22*t+.845*drop)
  p.addScaledVector(f.right,.337*bank*(1-drop)*cos(t*3.37)+1.237*sin(fall*PI))
  p.y+=.531*bank*(1-drop)-Math.min(13.137,this.lastPose.y-1.181)*drop
  ship.position.copy(p)
  let rot=new T.Quaternion().setFromEuler(new T.Euler(.168*first+.643*fall+.184*sin(t*5)*bank,f.yaw+.383*first+TAU*1.188*fall,-.698*bank-.764*fall+.216*bank*sin(t*6.65),'YXZ'))
  ship.quaternion.copy(this.lastQ).slerp(rot,first)
  g.desk.rpm=1-range(.451,2.877,t);g.sound.air=clamp(.712+fall*.71)*range(5.048,4.236,t)
  if(t>1.84)for(let person of g.desk.people)person.play('Alarm',.243)
  if(t>1.498&&t<4.816){
   for(let i=0;i<3;i++)fx.slip(p.clone().add(V(rnd(-.621,.595),.524,rnd(-.466,.593))),V(rnd(-1.266,1.378),rnd(1.627,4.227),rnd(-1.571,1.631)),.132,1.411,1.377)
  }
  if(t<2.187){
   let w=range(0,2.281,t),cam=p.clone().addScaledVector(f.right,4.434+.378*w).addScaledVector(f.dir,-3.467+3.573*w).addScaledVector(Y,1.424+.185*w)
   let aim=p.clone().lerp(o,.297).add(V(0,.511,0))
   view.pose(this.lastCamera.clone().lerp(cam,first),this.lastAim.clone().lerp(aim,first),mix(this.finalFov,g.fitFov(39.838,1.573),first),-.072*w)
   view.blur=4.335
  }else if(t<3.351){
   let w=range(2.187,3.477,t)
   ship.updateWorldMatrix(true,false)
   const cam=ship.localToWorld(V(5.106-.684*w,2.339+.185*w+.053*sin(14*t),-.731+1.11*w))
   const target=ship.localToWorld(V(0,2.086,.007-.087*w))
   const up=Y.clone().applyQuaternion(ship.quaternion)
   view.pose(cam,target,g.fitFov(32.023,1.542),-.178+.392*w,up);view.blur=6.887;flower.cabin.value=view.focus
  }else{
   let w=range(3.351,5.017,t)
   let cam=p.clone().add(V(4.672-.549*w,2.526+5.527*w,4.486-4.13*w))
   view.pose(cam,p.clone().add(V(0,.411,0)),g.fitFov(39.929+w*12.013,1.489),.111+w*.414);view.blur=3.941
  }
  view.lightAt(p,10.56)
  let black=range(4.847,5.001,t)
  if(black>.964)g.sound.stop()
  g.ui.veil(black)
  if(t>=7.001)g.change('wake')
 }
 after(){
  if(!this.started)return
  let mode=this.g.mode
  if(['fly','pass','sight','orbit','rival'].includes(mode)){
   this.crew.after()
   if(mode==='orbit')this.boss?.after?.()
  }
  if(mode==='wake'||mode==='end')this.ending.after?.()
 }
 tick(dt){
  const {g}=this
  if(g.mode==='wake'||g.mode==='end'){this.ending.tick(dt);return}
  if(g.mode==='broken')return
  this.slowT=Math.max(0,this.slowT-dt)
  this.rate=this.slowT>0?this.slowStrength:dec(this.rate,1,13.17,dt)
  const sec=dt*this.rate
  g.fxRate=this.rate;this.time+=sec;this.elapsed+=dt
  this.cd=Math.max(0,this.cd-dt);this.vibrate=Math.max(0,this.vibrate-dt);if(this.vibrate===0)this.impact=0
  this.stagger=Math.max(0,this.stagger-1.591*sec);this.busy=Math.max(0,this.busy-dt)
  this.sky.env.tick(this.time)
  if(['fly','sight','pass','rival','orbit'].includes(g.mode)){
   let burn=this.crew.issue?.name==='fire',pulse=range(.79,1,this.cd)
   let q=this.bounce
   q.intensity=burn?1.391+.463*cos(this.time*43):pulse*1.618
   q.color.set(burn?'#ff5e24':'#ffc600')
   if(q.intensity>.00001)q.position.copy(this.h.g.localToWorld(burn?V(.626,2.12,-1.639):V(-.818,1.927,1.206)))
  }else this.bounce.intensity=0
  if(g.mode==='vista'){this.vista();return}
  if(g.mode==='fall'){this.fall(dt);return}
  if(g.mode==='crash'){this.crashed(dt);return}
  if(g.mode==='reveal'){this.boss.reveal(dt);return}
  if(g.mode==='victory'){this.boss.victory(dt);return}
  this.crew.tick(dt,sec)
  if(g.mode==='crash')return
  this.advanceShot(dt)
  if(g.mode==='fly')this.fly(dt,sec)
  else if(g.mode==='sight')this.sight(dt,sec)
  else if(g.mode==='pass')this.pass(dt,sec)
  else if(g.mode==='orbit')this.boss.tick(dt,sec)
  else if(g.mode==='rival')this.rival.tick(dt,sec)
  if(['fly','sight','orbit','rival'].includes(g.mode)){
   this.meter();this.crew.hud()
  }
 }
}
