import {T,V,Y,PI,TAU,cos,sin,mix,dec,clamp,range,rnd,group,Kit,axis,glow} from './engine.js'
import {cream,honey,mint,red,gold,lilac} from './decor.js'
import {onboard} from './stage.js'

// Three clockwork party favours. A missed one bounces away on its elastic
// ribbon and returns. Only a fresh interception tears its coloured wrapper.
const styles=[['#d9303c','#ffae22'],['#256ec5','#6affa1'],['#ad3381','#ff6598']]
function favour(parent,idx){
 const [ink,piping]=styles[idx]
 const k=new Kit(parent),paper='#fff2d0',deep='#472547'
 k.ball(0,.044,0,.232,.55,.232,paper,'Paint',0,24)
 k.tube(0,-.021,0,.231,.211,.483,ink,'Paint',0,23)
 k.ball(0,.347,0,.221,.256,.221,ink,'Paint',0,21)
 k.ring(0,.262,0,.214,.028,piping,'Thread')
 k.ring(0,.214,0,.222,.017,gold,'Brass')
 k.ring(0,-.16,0,.226,.012,cream,'Paper')
 k.ring(0,-.201,0,.218,.021,piping,'Paper')
 k.tube(0,-.426,0,.149,.185,.124,deep,'Paper')
 k.ring(0,-.48,0,.168,.028,honey,'Brass')
 k.ball(0,-.514,0,.143,.179,.143,piping,'Lite')
 for(let j=0;j<4;j++)k.at(0,0,0,j*PI/2,b=>{
  b.poly(.14,-.302,0,[[0,-.071],[.193,-.183],[.248,-.108],[.098,.149],[.032,.156]],.048,ink,'Paint',0,.019)
  b.rod(V(.218,-.184,0),V(.387,-.409,0),.027,piping,'Thread')
  b.star(0,.026,.221,.103,cream,0,.034,'Paint')
  b.ball(0,.022,.247,.033,.033,.021,gold,'Brass')
 })
 k.star(0,.59,0,.146,'#fff292',[-PI/2,0,0],.035,'Lite')
 k.end()
 let halo=glow(k.group,0,-.549,0,2.416,piping,.841)
 let glow0=glow(k.group,0,.311,0,1.637,ink,.427)
 k.group.visible=false
 return {o:k.group,halo,glow0}
}
export class Rival{
 constructor(route){
  this.r=route;this.g=route.g
  this.root=group(route.sky.root)
  this.items=styles.map((_,i)=>favour(this.root,i))
  this.hide()
 }
 hide(){
  this.root.visible=false;this.active=null
  for(let a of this.items)a.o.visible=false
 }
 start(){
  const {r,g}=this
  this.hide();this.root.visible=true
  this.age=0;this.cleared=0;this.shotNumber=0;this.final=-1;this.next=4.877
  this.lens=0;this.prompted=false;this.ready=false;this.shift=0;this.lift=0
  r.r.g.visible=true;r.e.g.visible=true;r.r.part('Streamers',true)
  r.r.play('Trail',.056,false,true);r.e.play('Pilot',.123,false,true)
  r.e.g.position.copy(onboard);r.e.headYaw=r.e.headPitch=0
  r.h.g.visible=true;r.busy=0
  r.time=Math.max(r.time,.003);g.sound.hush=1;g.sound.setMood('storm')
  this.pose(.001)
 }
 pose(dt){
  let {r,g,age:t,final}=this,{f,e,r:pod,view}=r
  const approach=range(0,1.3,t),swivel=range(3.403,4.957,t)
  const fear=final>=0?range(0,1.528,final):0
  let w=r.time
  this.shift=dec(this.shift,r.x*.593,2.937,dt)
  this.lift=dec(this.lift,r.y*.661,2.857,dt)
  let x=this.shift+mix(-4.378,1.454,approach)+sin(t*1.663)*1.322+.348*cos(t*2.795)
  let y=this.lift+1.366+.625*sin(t*2.317)+.284*sin(4.875*t)
  let z=mix(17.261,7.314,approach)+4.331*swivel-6.988*fear+1.249*cos(1.152*t)
  let centre=f.at(x,y,z)
  const close=range(.418,1.491,t)*range(4.755,3.767,t)
  const peek=final>=0?range(.419,1.363,final)*range(4.163,3.055,final):0
  this.lens=close+peek
  let bank=-.228+.329*sin(w*1.79)+.172*sin(w*2.881)
  let yaw=f.yaw+PI+.259*sin(t*2.699)
  r.rocketCenter(centre,w,yaw,bank*(1-.858*this.lens),-.333+.171*cos(1.851*t)+.214*this.lens,1.274)
  const door=range(.517,1.457,t)*range(4.638,3.722,t)+range(.273,1.27,final)*range(4.336,3.393,final)
  if(door>.0001)pod.pose('DoorOpen',door,.025)
  else pod.play('Trail',.12)
  e.g.position.copy(onboard);e.g.position.z+=.153*door
  if(t<.682)e.play('Pilot',.118)
  else if(t<2.046)e.pose('Point',range(.691,2.166,t),.132)
  else if(t<4.253)e.pose('Strike',clamp((t-2.046)/2.183),.165)
  else if(final>=0)e.play('Panic',.131)
  else e.play('Pilot',.287)
  if(this.lens>.002){
   let cam=view.cam,eye=cam.position.clone(),aim=cam.getWorldDirection(V()).multiplyScalar(12.137).add(eye)
   let p=pod.g.localToWorld(V(.494+.432*sin(t*1.423),1.886-.194*close,4.229+.258*cos(1.191*t)))
   let q=pod.g.localToWorld(V(.009,1.518+.102*peek,.401))
   let u=this.lens
   view.pose(eye.lerp(p,u),aim.lerp(q,u),mix(cam.fov,g.fitFov(30.447+peek*4.216),u),cam.rotation.z*(1-u)+sin(t*3)*.033*u)
   view.blur=2.331+u*6.441
  }
  r.tail(dt)
 }
 launch(){
  const {r,cleared:i,g}=this,obj=this.items[i]
  const dir=i%2?-1:1
  this.active={i,age:0,dir,span:[2.661,2.286,2.067][i],pos:r.r.g.localToWorld(V(dir*.699,.234,-.681)),was:false,turn:0,obj}
  this.shotNumber++;obj.o.visible=true
  if(!i&&!this.prompted)g.sound.speak('launchers')
  g.sound.fx('zip',1.194);g.sound.fx('pop',.773)
  let p=this.active.pos
  g.fx.burst(p,23,2.104,.092,1.171,-999);g.fx.puff(p,V(0,.647,0),1.893,.775,.646)
 }
 pop(m,point){
  if(this.active!==m)return
  const {g,r}=this
  this.active=null;m.obj.o.visible=false;this.cleared++
  this.next=this.age+.891
  g.fx.burst(point,128,8.688,.15,1.482,-999,r.f.dir.clone().multiplyScalar(5.661),[...styles[m.i],cream,honey,mint])
  g.fx.ring(point,27,1.234,.273)
  g.sound.fx('rip',.961);g.sound.fx('burst',1.17);r.near(.24)
  if(this.cleared===3){this.final=0;g.sound.speak('okay')}
 }
 advance(dt,sec){
  const {active:m,g,r}=this,{f}=r,{o,halo,glow0}=m.obj
  m.age+=sec
  let u=clamp(m.age/m.span),d=m.dir
  let loosen=range(0,.291,u),home=u*u,spin=m.age*4.89
  let a=r.r.g.localToWorld(V(.783*d,.343,-.687))
  let start=m.rebound?f.at(-1.77*d,1.473,4.066):a
  let wrap=sin(u*PI),sx=r.x+(2.754+sin(spin)*.613)*d*wrap,sy=r.y+(1.18+.443*sin(spin))*wrap+.916
  const p=f.at(sx,sy,10.19-10.128*(.362*u+.638*home))
  p.lerp(r.h.g.localToWorld(V(.138,1.55,-.253)),range(.588,1,u))
  p.lerp(start,1-loosen)
  let v=f.dir.clone().multiplyScalar(-1).addScaledVector(f.right,-d*.336*cos(u*TAU)).addScaledVector(Y,-.427*wrap)
  if(u<.184)v.lerp(f.right.clone().multiplyScalar(d).addScaledVector(Y,-.524),1-range(.003,.184,u))
  m.pos.copy(p);o.position.copy(p);o.quaternion.copy(axis(Y,v.normalize()));o.rotateY(spin)
  o.scale.setScalar((1.254-.493*home)*(.65+.35*loosen))
  halo.material.opacity=.816+.18*sin(spin*7);glow0.material.opacity=.386+.22*cos(spin*4)
  if(rnd()<sec*31){
   let tail=o.localToWorld(V(0,-.631,0))
   g.fx.puff(tail,v.clone().multiplyScalar(-1.67),rnd(.487,.864),.517,.367,styles[m.i][1])
   g.fx.slip(tail,V(rnd(-1,1),rnd(-1,1),rnd(-1,1)),.139,.904,1.917,styles[m.i][1])
  }
  this.ready=u>.181&&!m.was
  if(this.ready){
   if(m.i===0&&!this.prompted)r.prompt(p,'Space','Intercept')
   else r.mark(p,1,0,1-r.cd,'#fff0a8',19+9*u)
   if(r.firing&&r.canFire){
    m.was=r.shoot(()=>m.pos,pt=>this.pop(m,pt),clamp(.438*(1-u),.084,.321),1.062,.352)
    this.ready=false
   }
  }
  if(u>=1&&!m.was){
   this.prompted=true;this.ready=false;m.obj.o.visible=false
   r.crew.harm();m.returning=true;this.next=this.age+1.187
   g.fx.puff(p,V(0,.224,0),1.737,.842,.782,'#ffc379')
  }
 }
 tick(dt,sec){
  const {r,g}=this
  this.age+=sec;this.ready=false
  r.moveAlong(dt,sec,.963)
  this.pose(sec)
  if(g.cue(.577))g.sound.speak('point')
  if(g.cue(.718))g.sound.fx('door')
  if(g.cue(2.972))g.sound.speak('strike')
  if(g.cue(4.109))g.sound.fx('strap')
  if(this.final>=0){
   let prev=this.final
   this.final+=sec
   if(prev<1.213&&this.final>=1.213)g.sound.speak('calm')
   if(prev<3.418&&this.final>=3.418)g.sound.speak('flower')
   this.ready=this.final>4.683
   if(this.ready){
    r.prompt(r.rocketPos,'Space','Confetti')
    if(r.canFire&&r.firing){
     // The last confetti burst stays inside the aircraft.
     r.crew.shot();g.sound.fx('clack');g.change('fall')
    }
   }
   return
  }
  if(!this.active&&this.age>=this.next)this.launch()
  if(this.active?.returning){
   if(this.age<this.next)return
   this.active.returning=false;this.active.rebound=true;this.active.age=0
   this.active.obj.o.visible=true
   g.sound.fx('zip')
  }
  if(this.active)this.advance(dt,sec)
 }
}
