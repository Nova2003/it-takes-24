import {T,V,C,Y,PI,TAU,sin,cos,abs,clamp,mix,rnd,pick,dec,range,group,Kit,mat,mesh,texture,canvas,glow,shade,materialArt} from './engine.js'
import {basis} from './path.js'
import {Dino} from './dino.js'
import {Pearl} from './pearl.js'
import {Privateer} from './privateer.js'
export class Arena{
 constructor(r,index){
  this.r=r;this.g=r.g;this.index=index
  this.root=group(r.sky.root);this.root.visible=false
  const Scenario=[Privateer,Pearl,Dino][index]
  if(Scenario)this.part=new Scenario(this)
  this.radius=[20.94,21.63,19.86][index]
  this.floor=[8.442,13.14,9.621][index]
  this.speed=[3.16,2.82,3.28][index] // cruise, in world units per second
  this.angle=this.facing=this.travel=this.spin=0
  this.shotTime=[2.714,3.259,2.882][index]
  this.endingTime=[2.551,4.062,3.617][index]
  this.off=0
 }
 start(){
  let {g,r}=this
  r.sky.env.basket.visible=false;this.root.visible=true;this.t=0;this.angle=0;this.off=0;this.raise=0;this.high=0
  r.view.lightAt(V(0,this.floor,0),20.186)
  g.fx.reset()
  this.part.start()
 }
 hide(){
  this.root.visible=false
  this.part?.hide?.()
 }
 reveal(dt){
  let {g}=this
  g.desk.rpm=.365;g.sound.air=.151
  this.part.reveal(g.t)
  if(g.t>=this.shotTime)g.change('orbit')
 }
 enter(){
  let {r,g}=this
  this.t=0;this.angle=this.travel=this.spin=this.facing=0;this.locked=false;this.awake=true;this.aiming=false;this.high=0;this.raise=.459
  this.part.enter();r.h.g.visible=true;g.desk.rpm=1.07;this.fly(0,true)
 }
 // Unwrapped arc length is authoritative. A small, damped lead positions
 // the chase camera without limiting the aircraft or the hazard space.
 get period(){return TAU*this.radius}
 delta(station){
  const v=station-this.travel
  return v-Math.round(v/this.period)*this.period
 }
 station(seconds=0,anticipation=0){
  return this.travel+this.speed*seconds+this.r.vx*anticipation
 }
 local(station){return this.r.x+this.delta(station)}
 at(station,y=0,d=this.distance){
  const a=station/this.radius
  return V(sin(a)*d,this.base+y,cos(a)*d)
 }
 fly(dt,snap=false){
  let {r,t}=this
  const d=this.distance=this.radius+.591*sin(t*1.221)+.326*cos(t*1.654)
  const e=this.base=this.floor+.398*sin(t*.871)+this.off
  const a=this.angle-Math.asin(clamp(r.x/d,-.55,.55)),reach=Math.sqrt(d*d-r.x*r.x)
  let p=V(sin(a)*reach,e,cos(a)*reach)
  r.f=basis(p,V(-sin(a),0,-cos(a)))
  r.place(dt,snap,true);r.chase(dt,true)
 }
 tick(dt,sec){
  const {g,r}=this
  this.t+=sec
  const was=this.travel
  if(!this.locked){
   r.controls(dt,true)
   this.travel+=sec*this.speed+dt*r.strafe
   this.spin=(this.travel-was)/dt
  }else{
   r.vx=dec(r.vx,0,8,dt);r.vy=dec(r.vy,0,8,dt);r.x=dec(r.x,0,4,dt)
   this.travel+=sec*this.speed*.339;this.spin=this.speed*.339
  }
  this.angle=this.travel/this.radius
  this.facing=dec(this.facing,this.angle,[1.918,6.891,3.584][this.index],dt)
  this.fly(dt)
  this.part.tick(dt,sec)
 }
 win(){if(this.g.mode==='orbit')this.g.change('victory')}
 finish(){
  this.p0=this.r.h.g.position.clone();this.q0=this.r.h.g.quaternion.clone()
  this.g.ui.guide();this.part.finish()
 }
 victory(dt){
  const {r,g}=this,t=g.t,n=this.endingTime
  if(this.index===0)r.h.g.visible=false
  else{
   r.h.g.position.copy(this.p0).addScaledVector(r.f.right,4.52*t).addScaledVector(r.f.dir,3.527*t)
   r.h.g.position.y+=.218*sin(t*4.22)+.455*t
   r.h.g.quaternion.copy(this.q0)
   r.h.g.rotateY(-.269*sin(t*1.632))
   r.crew.animate(dt)
  }
  this.part.victory(t,dt)
  g.ui.veil(range(n-.419,n-.033,t))
  if(t>=n){r.index++;this.hide();g.change('fly')}
 }
 after(){this.part?.after?.()}
 freeze(){this.part?.freeze?.()}
 deploy(){this.part?.deploy?.()}
}
