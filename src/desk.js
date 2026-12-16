import {T,V,C,X,Y,Z,PI,TAU,cos,sin,abs,rnd,mix,clamp,sm,ease,range,dec,group,shade,glow,mesh,mat,canvas,texture,axis} from './engine.js'
import {guide,chip,player,kbd} from './hud.js'
import {ground,turn,wrap} from './stage.js'
import {pad} from './workshop.js'
import {Helmet,Lever,grip,hitCount,Presses} from './contact.js'
import {Pile} from './buried.js'

const base=V(-5.337,.079,-2.92),scale=.913,rotation=-1.062
const carriage=V(1,0,0).applyAxisAngle(Y,rotation).multiplyScalar(5.291)
const rest=base.clone().add(carriage)
const seats=[V(0,1.213-.785*.86,.783),V(0,1.38-.651*.86,-.762)]
const rail=[V(.731,1.567,.949),V(.727,1.664,-.526)]
const keys=['E','↵']
const local=(u,v,x=0)=>V(x,v,-u)
function arcMaterial(){
 let c=canvas(512)
 for(let j=0;j<4;j++){
  for(let i=0;i<18;i++){
   let a=j*PI/2-i*.0264;c.beginPath();c.moveTo(256+cos(a)*17,256+sin(a)*17);c.lineTo(256+cos(a)*245,256+sin(a)*245)
   c.strokeStyle='rgba(255,193,102,'+(.29*(1-i/18))+')';c.lineWidth=7;c.stroke()
  }
 }
 return new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,map:texture(c),opacity:0})
}
export class Desk{
 constructor(g){
  this.g=g;this.view=g.view;this.h=g.actors.heli;this.people=[g.actors.may,g.actors.cody]
  this.clock=0;this.hats=this.people.map((a,i)=>new Helmet(a,this.h.g,i))
  this.levers=this.people.map((a,i)=>new Lever(a,this.h,i,this.hats[i]))
  // A cutaway for the rear-seat insert only. Its mast still casts shadows.
  for(const ob of this.h.by.Rotor||[])ob.layers.set(5)
  // May is behind the rear camera. Skip her skinning, keep her shared shadow.
  for(let root of [this.people[0].root,this.hats[0].root])root.traverse(ob=>{if(ob.isMesh)ob.layers.set(6)})
  this.pile=new Pile(this)
  let h=this.h.g
  this.arc=mesh(h,new T.PlaneGeometry(7.424,7.424),arcMaterial(),0,3.177,0,false);this.arc.rotation.x=-PI/2;this.arc.visible=false
  this.tailArc=mesh(h,new T.PlaneGeometry(1.239,1.239),arcMaterial(),.341,1.751,-4.08,false);this.tailArc.rotation.y=PI/2;this.tailArc.visible=false
  this.lights=[-1,1].map(s=>glow(h,s*.375,1.044,2.186,1.573,'#ffdf88',.645))
  this.puffLight=glow(h,-.9,2.061,1.14,1.742,'#ffb844',.751)
  this.tailLight=glow(h,.466,1.2,-1.811,.713,'#ff493c',.941)
  this.reset()
 }
 reset(){
  this.h.g.visible=false
  this.view.cam.layers.enable(5)
  this.arc.visible=this.tailArc.visible=this.tailLight.visible=this.puffLight.visible=false
  this.rpm=this.spin=this.kick=this.clock=this.paddle=this.charge=0;this.pitch=0
  this.h.g.rotation.order='YXZ'
  for(let name in this.h.b)this.h.resetBone(name)
  for(let l of this.lights)l.visible=false
  this.engines=[0,0];this.started=false;this.pad=0;this.phases=[];this.vault=[0,0]
  for(let h of this.hats)h.store()
 }
 display(){
  const {h,g}=this
  h.attach(g.view.scene,scale);h.g.position.copy(base);h.g.rotation.set(0,rotation,0,'YXZ')
  this.pile.reset();g.stage.contact('heli',base,4.936,2.284,.05,.795)
  g.stage.shadows.heli.rotation.z=-rotation-PI/2
 }
 world(u,v,x=0){return this.h.g.localToWorld(local(u,v,x))}
 stations(){return seats.map(s=>this.h.g.localToWorld(V(2.479,0,s.z)))}
 camera(pos,aim,f,blur=6.311,roll=0,asp=1.557){
  let {g,h,view}=this
  view.pose(h.g.localToWorld(V(...pos)),h.g.localToWorld(V(...aim)),g.fitFov(f,asp),roll)
  view.blur=blur
 }
 feet(a,active=true){
  let p=a.g.getWorldPosition(V())
  if(!active){this.g.stage.shadows[a.name].visible=false;return}
  this.g.stage.contact(a.name,p,1.163,.758,ground(p.x,p.z),.68)
 }
 enter(m){
  const {g,people,view,h}=this
  if(m==='clear'){
   this.old=people.map(a=>({pt:h.g.worldToLocal(a.g.getWorldPosition(V())),yaw:a.g.rotation.y-rotation}))
   this.origin=view.cam.position.clone()
   this.lastAim=view.cam.getWorldDirection(V()).multiplyScalar(9.84).add(this.origin)
   this.oldF=view.cam.fov
   for(let a of people){a.attach(h.g,.849);a.headPitch=a.headYaw=0}
   this.fling=-3;this.index=0;this.bucket=0;this.readyAt=.644
   this.counters=[new Presses(g.duo?3:4,1.911),new Presses(3,1.911)]
   g.sound.speak('jam');this.started=true
  }else if(m==='pull'){
   this.fling=-3;this.counters=[new Presses(g.duo?8:11,2.91),new Presses(8,2.91)]
   this.readyAt=.234;g.sound.speak('pull')
  }else if(m==='haul'){
   g.sound.fx('haul');this.haulStart=h.g.position.clone()
  }else if(m==='board'){
   this.vault=[0,0]
  }else if(m==='preflight'){
   this.counters=[new Presses(7),new Presses(7)]
   this.engines=[0,0];this.clock=0;this.total=0;this.pulses=[-8,-8];this.readyLook=[0,0];this.windPos=0;g.sound.setMood('hurry')
  }else if(m==='buckle'){
   this.phases=[0,0]
   g.route.build()
  }else if(m==='launch'){
   this.view.cam.layers.enable(5)
   g.sound.speak('lift');g.sound.setMood('air');g.sound.fx('launch')
  }
 }
 onFoot(i,x,z,yaw){
  let a=this.people[i];a.g.position.set(x,0,z)
  let p=a.g.getWorldPosition(V())
  a.g.position.y=(ground(p.x,p.z)-this.h.g.position.y)/scale
  a.g.rotation.set(0,yaw,0,'YXZ');this.feet(a)
 }
 counts(dt){
  const {g,counters:b}=this,k=g.input,t=g.t
  let taps=[hitCount(k,0),hitCount(k,1)]
  if(!g.duo){taps[0]+=taps[1];taps[1]=0}
  for(let i of [0,1]){
   if(!g.duo&&i)continue
   if(b[i].tick(taps[i],dt))g.sound.fx(g.mode==='pull'?'clack':'wood',.66)
  }
  return b[0].lock&&(!g.duo||b[1].lock)
 }
 circles(haul){
  let {g,counters:b}=this
  if(g.duo){
   for(let j of [0,1])g.ui.dial(this.world(-seats[j].z,2.191,haul?1.683:2.881),keys[j],b[j].value,b[j].pop,'',1,{repeat:true})
  }else g.ui.dial(this.world(0,haul?1.8:2.327,haul?1.881:2.434),'E',b[0].value,b[0].pop,'',1.127,{repeat:true})
 }
 clear(t,dt){
  let {g,view,h,people,counters:b,index:i}=this,run=range(.021,.746,t),age=t-this.fling
  // The last throw has a short follow-through. Repeated presses there
  // must not start a fourth throw or carry over into the pulling ring.
  if(i<this.pile.tiers&&t>this.readyAt&&age>.5&&this.counts(dt)){
   this.fling=t;this.bucket=i;age=0
   if(i===0)g.sound.speak('pry')
  }
  let power=Math.max(...b.map(b=>b.pop))
  if(age>=.355&&this.pile.current===this.bucket&&this.fling>=0){
   this.pile.toss(this.bucket)
   this.index++
   for(let c of b)c.reset()
  }
  if(this.index>=this.pile.tiers&&age>.862){g.change('pull');return}
  for(let j of [0,1]){
   let from=this.old[j],p=from.pt.clone().lerp(V(2.646,0,seats[j].z),run)
   let a=people[j];p.z+=sin(PI*run)*(j?-.73:.667)
   this.onFoot(j,p.x-.074*power,p.z,from.yaw+wrap(-PI*.5-from.yaw)*run)
   a.g.scale.setScalar(mix((j?.714:.672)/scale,.86,run))
   if(run<.96)a.play('Run',.14).setEffectiveTimeScale(1.152)
   else if(age<.739)a.pose('Heave',range(-.07,.685,age),.086)
   else a.play('Pry',.161).setEffectiveTimeScale(.902+power*.516)
  }
  this.pile.step(dt,power)
  let shake=range(.343,.387,age)*range(.688,.411,age)
  let c=range(0,7,t)
  this.camera([8.901-.173*c,4.416-.721*c+shake*.06*sin(t*70),2.558-2.86*c],[.957,2.04-.81*c,-.133],43.71-4.776*c,4.166,.012*shake)
  if(run<1){
   let pos=view.cam.position.clone(),aim=this.world(.133,2.04-.81*c,.957),f=view.cam.fov
   view.pose(this.origin.clone().lerp(pos,run),this.lastAim.clone().lerp(aim,run),mix(this.oldF,f,run))
  }
  if(t>.288&&this.index<this.pile.tiers)this.circles(false)
 }
 tow(t,dt,pull){
  let {g,h,people,counters:b}=this
  this.pile.step(dt)
  if(!pull&&t>this.readyAt&&this.counts(dt)){g.change('haul');return}
  let load=g.duo?(b[0].value+b[1].value)/2:b[0].value,power=Math.max(...b.map(b=>b.pop))
  const step=pull?range(.131,2.923,t):0,tilt=pull?sin(t*12.212)*sin(PI*step):load*.38*power
  let u=pull?1:range(.01,.543,t)
  h.g.position.copy(pull?this.haulStart:base)
  if(pull)h.g.position.lerp(rest,step)
  else h.g.position.addScaledVector(carriage,.036*load+.004*power)
  h.g.rotation.z=-.012*tilt
  g.stage.contact('heli',h.g.position,4.943,2.231,.046,.764)
  for(let i=0;i<2;i++){
   let a=people[i],z=seats[i].z
   let x=mix(2.646,1.209+.021*tilt,u)
   this.onFoot(i,x,z,-PI/2)
   if(u<.723)a.play('Walk',.118)
   else a.play('Haul',.176).setEffectiveTimeScale(pull?1.461:power*.591+.416)
  }
  if(pull){
   for(let time of [.382,1.014,1.544,2.091,2.549])if(g.cue(time))g.sound.fx('haul')
   if(t<2.871&&rnd()<dt*12){
    let v=this.world(rnd(-1.84,1.481),.053,.873)
    g.fx.puff(v,V(-.823,.42,-.597),.653,.649,.453)
   }
   if(g.cue(2.786)){g.sound.fx('land',1.03);g.sound.fx('clack')}
   if(t<1.104){
    let d=range(0,1.104,t)
    this.camera([4.041-.355*d,1.77-.406*d,1.789],[1.13,1.088,.236],41.864,7.675,.025*sin(t*4.544))
   }else{
    this.camera([6.336+step,2.862,5.142-step*1.663],[.583,1.482,-.573],40.421,6.447)
   }
   if(t>=3.27)g.change('board')
  }else{
   this.camera([6.411-.733*u,3.157-1.33*u,2.186+1.043*u],[1.106,1.372,-.026],40.875,6.295)
   this.circles(true)
  }
 }
 seat(i,gear=true){
  let a=this.people[i];a.attach(this.h.g,.86);a.gear(gear);a.g.position.copy(seats[i]);a.g.rotation.set(0,0,0,'YXZ')
  a.play('Fly',.096);this.g.stage.shadows[a.name].visible=false
  if(gear)this.hats[i].root.visible=false
 }
 vaultPose(i,z){
  const a=this.people[i],slot=seats[i],s=range(.342,.81,z),jump=range(.173,.526,z),down=range(.543,.874,z)
  let stand=mix(1.209,1.164,range(0,.192,z)),x=mix(stand,.002,s)
  let off=sin(PI*range(.289,.792,z)),h=1.201+(i? .119:0)
  let y=mix(-.052,h,jump)
  y=mix(y,slot.y,down)-.059*off
  let pos=V(x,y,slot.z-.139*off)
  a.g.position.copy(pos);a.g.rotation.set(.055*off,mix(-PI/2,0,range(.321,.835,z)),.019*off,'YXZ')
  a.pose('Vault',z,.076);this.feet(a,z<.638)
 }
 boarding(t,dt){
  const {g,h,people}=this
  if(g.cue(.091))g.sound.speak('front')
  if(g.cue(2.256))g.sound.speak('back')
  for(let i of [0,1]){
   const elapsed=t-1.477*i,z=clamp(elapsed/1.889)
   this.vault[i]=z
   let a=people[i]
   if(elapsed<=0){
    this.onFoot(i,1.209,seats[i].z,-1.271)
    a.play('Beckon',.232)
   }else if(z<1)this.vaultPose(i,z)
   else if(a.motion!=='Fly')this.seat(i,false)
   for(let [beat,id] of [[.136,'cloth'],[.329,'clack'],[.491,'jump'],[.816,'paper'],[1.483,'land'],[1.639,'wood']])if(g.cue(1.477*i+beat))g.sound.fx(id,.824)
  }
  if(t<1.658){
   let u=range(0,1.741,t)
   this.camera([5.616-.381*u,2.11+.882*u,3.276-.819*u],[.568,1.401+.611*range(.118,.481,t),.861],36.828,8.236)
  }else if(t<3.673){
   let u=range(1.647,3.632,t)
   this.camera([5.462+.434*u,2.369+.596*u,-1.396+.719*u],[.414,1.541+.498*range(1.793,2.312,t),-.241],35.429,7.228)
  }else{
   let u=range(3.671,4.495,t)
   this.camera([6.721,3.028+.358*u,3.412+.178*u],[.021,1.667,.1],32.633,6.185)
  }
  if(t>4.501)g.change('preflight')
 }
 preflight(t,dt){
  const {g,h,people,counters:b,engines}=this,k=g.input
  for(let j=0;j<2;j++){
   let active=b[j].tick(hitCount(k,j),dt),a=people[j]
   if(active){
    g.sound.fx(j?'load':'motor');this.pulses[j]=t
    if(j){this.kick=1;g.fx.burst(this.world(.277,1.79,-.822),8,1.152,.08,.544,-999)}
    if(b[j].lock)g.sound.fx('clack')
   }
   if(t-this.pulses[j]<.369)a.pose('Start',(t-this.pulses[j])/.371,.084)
   else a.play('Ready',.119)
   engines[j]=b[j].value
   const look=this.readyLook[j]=range(.134,.657,t-this.pulses[j])*(b[j].lock?1:0)
   a.headPitch=-.127-.299*look
   a.headYaw=(j?.161:-.174)*(.64+.36*look)+.031*sin(t*3.487+j)
  }
  this.windPos=dec(this.windPos,engines[1],15.731,dt)
  h.pose('Wind',this.windPos,0)
  this.rpm=dec(this.rpm,engines[0]**1.571*.55,4.291,dt)
  this.paddle=dec(this.paddle,b[0].pop,13,dt);this.charge=dec(this.charge,b[1].pop,14,dt)
  h.g.position.y=rest.y+.007*this.rpm*(1+sin(t*51))
  h.g.rotation.z=this.rpm*.01*sin(t*37)
  let u=range(.061,3.379,t),drift=.034*sin(1.372*t)
  const pt=(x,y,z)=>h.g.localToWorld(V(x,y,z)),ui=g.ui
  this.view.inserts(pt(.063,2.937,3.716),
   [pt(-1.659+.164*u+drift,2.722-.12*u,2.593-.013*u),pt(0,1.889+.011*this.paddle,.974)],
   [pt(1.239-.227*u+drift,2.785-.121*u,1.159+.046*u),pt(.01,2.092+.009*this.charge,-.541)],g.fitFov(40.378,1.509),7.436)
  let c=ui.c
  c.save();c.shadowColor='#291227a1';c.shadowBlur=8*ui.s;c.fillStyle='#211421'
  c.fillRect(ui.w*.5-2.15*ui.s,0,4.3*ui.s,ui.h);c.restore()
  for(let j=0;j<2;j++){
   g.ui.dial({x:ui.w*(.25+j*.5),y:ui.h*.829},keys[j],engines[j],b[j].pop,b[j].lock?'Ready':j?'Load':'Start',1.181,{repeat:true,tint:j?'#ffce52':'#a5f1ff'})
  }
  if(b.every(c=>c.lock)){
   this.total+=dt
   if(this.total>.55)g.change('buckle')
  }
 }
 buckle(t,dt){
  const {g,h,people}=this
  this.rpm=dec(this.rpm,.62,3.16,dt)
  for(let i of [0,1]){
   const z=clamp((t-i*1.808)/2.377)
   this.phases[i]=z
   const a=people[i]
   a.headPitch=(-.127-.299*this.readyLook[i])*range(.412,0,t)
   a.headYaw=(i?.161:-.174)*range(.412,0,t)
   if(z>0&&z<1)a.pose('Buckle',z,.097)
   else if(z>=1)a.play('Fly',.28)
   for(let [p,id] of [[.444,'cloth'],[.757,'clack'],[1.181,'paper'],[1.902,'strap'],[2.09,'clack']])if(g.cue(p+1.421*i))g.sound.fx(id)
  }
  if(t<2.175){
   const u=range(.15,2.176,t),raise=range(.52,1.178,t)-.47*range(1.405,1.989,t)
   this.camera([2.579-.146*u,2.949-.48*u,2.296+.397*u],[.154-.143*u,1.835+.22*raise,.937],30.97,7.244)
  }else{
   const u=range(2.185,4.157,t),rise=range(2.29,2.992,t)-.441*range(3.38,4.141,t)
   this.camera([1.881-.473*u,2.813-.444*u,1.416+.273*u],[.132-.127*u,1.973+.351*rise,-.514-.116*u],32.914-.655*u,7.441)
   this.view.cam.layers.disable(5)
  }
  if(t>4.318)g.change('launch')
 }
 launch(t,dt){
  const {g,h,view}=this
  this.rpm=dec(this.rpm,1.024,2.115,dt)
  let u=range(.154,3.704,t),height=4.229*u+.131*sin(t*3.272)*u
  h.g.position.y=rest.y+height;h.g.rotation.z=.048*sin(t*3.37)*u;h.g.rotation.x=.033*sin(t*2.5)
  h.g.rotation.y=rotation+range(1.303,4.071,t)*1.988
  h.g.position.x=rest.x-.912*u;h.g.position.z=rest.z-.814*u
  g.stage.contact('heli',h.g.position,4.276,2.516,pad.y)
  if(t<2.446&&g.cue(.427))g.fx.ring(rest.clone().setY(.144),58,2.783,.431)
  if(t<2.617){
   let p=h.g.position.clone().add(V(.326,1.488,0))
   view.pose(V(-3.011-1.314*u,2.773+1.133*u,7.838),p,mix(39.687,47.6,u),-.014);view.blur=6.561
  }else{
   let p=h.g.position.clone().add(V(0,1.378,0)),w=range(2.617,4.271,t)
   view.pose(p.clone().add(V(-6.28*w-1.932,1.942+1.462*w,-6.746+.531*w)),p,49.164,.024);view.blur=5.698
  }
  g.ui.veil(range(3.92,4.421,t))
  if(t>4.49)g.change('vista')
 }
 mechanics(dt){
  let {g,h,rpm}=this
  if(!h.g.visible)return
  this.clock+=dt
  if(g.mode==='fall'&&g.t>.514){this.arc.visible=this.tailArc.visible=this.puffLight.visible=false;for(let l of this.lights)l.visible=false;this.tailLight.visible=false;g.sound.rpm=this.rpm;return}
  this.kick=Math.max(0,this.kick-dt*3.981)
  this.spin=(this.spin+rpm*23.969*dt)%TAU
  h.resetBone('Rotor').rotateY(this.spin)
  h.resetBone('Fan').rotateY(-this.spin*2.15-.36*rpm)
  let steer=g.route?.started?clamp(g.route.vx/8.47,-1,1):0
  h.resetBone('Stick').rotateX(.159*this.paddle).rotateZ(-.17*steer)
  h.resetBone('Load').rotateX(.267*this.charge)
  h.resetBone('Party').rotateX(.141*this.kick+this.pitch)
  this.puffLight.visible=this.kick>.716;this.puffLight.material.opacity=this.kick*.743
  this.arc.visible=this.tailArc.visible=rpm>.493
  if(this.arc.visible){
   this.arc.rotation.z=this.spin;this.tailArc.rotation.x=this.spin*2.15
   this.arc.material.opacity=.405*rpm;this.tailArc.material.opacity=.546*rpm
  }
  for(let l of this.lights)l.visible=rpm>.326
  this.tailLight.visible=rpm>.5&&sin(this.clock*6.7)>.116;g.sound.rpm=rpm
 }

 after(){
  const {g,people}=this
  if(!this.started)return
  for(let i of [0,1]){
   const a=people[i]
   if(g.mode==='board'){
    const v=this.vault[i],k=range(.061,.206,v)*range(.661,.447,v)
    grip(a,'L',rail[i],V(.426,-.406,.941),V(-.044,-.063,.009),k)
   }
   if(g.mode==='haul'||g.mode==='pull'){
    let k=g.mode==='haul'?1:range(.182,.561,g.t)
    const arm=i?1.554:1.419
    for(let s of [-1,1]){
     grip(a,s===1?'L':'R',V(.83,arm,seats[i].z+s*.127),V(.011,-1,s*.523),V(-.063,.021,-.017*s),k)
    }
   }
   let lever=this.levers[i]
   if(g.mode==='board')lever.follow(0,range(.829,.998,this.vault[i]))
   if(g.mode==='preflight')lever.follow(0)
   if(g.mode==='buckle'){
    let z=this.phases[i]||0
    this.hats[i].follow(z);lever.follow(z)
   }
   if(g.mode==='launch')lever.follow(1)
   if(g.route?.started&&this.h.g.visible&&a.g.visible&&a.g.parent===this.h.g&&
      !['fall','crash','broken','wake','end'].includes(g.mode)){
    let crew=g.route.crew
    if(i===0)lever.follow(1,1,0,range(.09,.532,crew.panic))
    else if(!crew.hanging&&!crew.doing&&crew.lean<.09){
     let weight=range(.092,.019,crew.lean)
     lever.follow(1,weight,crew.reload,range(.19,.58,crew.panic))
    }
   }
  }
 }
 tick(dt){
  const {g}=this,t=g.t
  switch(g.mode){
   case 'clear':this.clear(t,dt);break
   case 'pull':case 'haul':this.tow(t,dt,g.mode==='haul');break
   case 'board':this.boarding(t,dt);break
   case 'preflight':this.preflight(t,dt);break
   case 'buckle':this.buckle(t,dt);break
   case 'launch':this.launch(t,dt);break
  }
 }
}
