import {T,V,PI,TAU,Y,cos,sin,abs,mix,sm,range,ease,dec,clamp,rnd,pick,group,glow,shade} from './engine.js'
import {workshop,startMay,startCody,startEle,launch,pad,platforms} from './workshop.js'
import {guide,chip,player,kbd} from './hud.js'

const together=[V(-.26,.031,-.418),V(1.365,.038,-.21)]
// Sampled contact envelopes of the two skinned roll clips (see qa/contact.py).
const rollFloor=[
 [0,-.009,-.021,-.038,-.054,-.079,-.101,-.119,-.129,-.076,.083,.329,.6,.843,1.053,1.219,1.334,1.368,1.316,1.2,1.067,.891,.664,.537,.405,.255,.105,-.042,-.146,-.235,-.28,-.299,-.307,-.259,-.197,-.135,-.082,-.049,-.026,-.01,0],
 [0,-.007,-.019,-.034,-.05,-.074,-.095,-.111,-.111,.049,.238,.44,.643,.855,1.073,1.238,1.332,1.341,1.293,1.206,1.036,.895,.715,.549,.433,.317,.188,.063,-.055,-.159,-.249,-.266,-.273,-.23,-.175,-.121,-.075,-.045,-.023,-.008,0]]
const mayS=.672,codyS=.714,eleS=.991,rocketS=1.3,rYaw=-.264
export const onboard=V(0,.47,.168),pilotScale=.69
export const wrap=a=>Math.atan2(sin(a),cos(a))
export const turn=(a,b,k,dt)=>a+dec(0,wrap(b-a),k,dt)
const gap=(p,q)=>Math.hypot(q.x-p.x,q.z-p.z)
const distance=(x,z,a,b)=>Math.hypot(x-a,z-b)
const approach=(v,target,max)=>{let d=target.clone().sub(v),l=d.length();if(l>max)d.multiplyScalar(max/l);v.add(d)}
const objects=[[-8.12,-.077,.686,1.55],[-8.231,-3.61,.796,2.6],[-8.38,1.443,.757,1.32],[8.306,.211,.733,2.16],[5.663,-.751,.503,.327],[7.843,-1.822,.481,.346],[4.653,-1.476,.44,.376],[-4.431,-4.526,.4,.323],[-7.68,-5.982,.472,.53],[6.953,-6.081,.855,.855]]
export function ground(x,z){
 let y=abs(x)<2.353&&abs(z-pad.z)<1.439?pad.y:0
 if(abs(x+.684+.169*(z+1.78))<2.249&&z<4.601)y=Math.max(.028,y)
 if(distance(x,z,launch.x,launch.z)<2.26)y=Math.max(.059,y)
 for(let p of platforms)if(abs(x-p.x)<p.w*.5+.048&&abs(z-p.z)<p.d*.5+.048)y=Math.max(y,p.h+.009)
 return y
}
function legal(x,z,at){
 for(let [a,b,r,h] of objects)if(at<h-.156&&distance(x,z,a,b)<r+.17)return false
 if(x<-4.796&&x>-8.02&&z<-5.003&&at<1.418)return false
 let along=.488*(x+5.337)+.873*(z+2.92),cross=-.873*(x+5.337)+.488*(z+2.92)
 if(along<1.936&&along>-1.78&&cross<2.722&&cross>-4.306)return false
 return ground(x,z)<=at+.125
}
function inside(p){
 return abs(p.x)<2.42&&abs(p.z-pad.z)<1.58&&p.y<.226
}
export function cockpit(r,e){
 e.attach(r.g,pilotScale);e.g.position.copy(onboard);e.g.rotation.set(0,0,0);e.play('Pilot',.15)
}
class Runner{
 constructor(a,index){
  this.a=a;this.idx=index;this.s=index===0?mayS:codyS
  this.p=V();this.vel=V();this.facing=0;this.rollDir=V();this.locked=0
 }
 reset(root,p,yaw){
  const a=this.a
  this.p.copy(p);this.p.y=ground(p.x,p.z);this.facing=yaw
  this.vel.set(0,0,0);this.vy=this.jump=this.buffer=this.roll=this.cd=this.land=this.locked=this.step=this.stride=0
  this.grounded=true;this.grace=.116
  a.attach(root,this.s);a.gear(false);a.play('Idle',0);a.headYaw=0;a.g.position.copy(this.p);a.g.rotation.set(0,yaw,0,'YXZ')
 }
 move(g,dt,dir,jump,roll,follow=false){
  let {a,p,vel}=this,fx=g.fx,sound=g.sound
  let st=this.grounded,speed=4.39*(this.idx===0?1:.985)
  if(follow)speed*=1.089
  if(this.locked>0){this.locked-=dt;dir.setScalar(0);jump=roll=false;vel.multiplyScalar(Math.exp(-dt*18))}
  this.grace=st?.119:Math.max(0,this.grace-dt)
  this.buffer=jump?.178:this.buffer-dt
  this.land=Math.max(0,this.land-dt);this.cd-=dt
  if(roll&&st&&this.cd<=0&&this.locked<=0){
   this.roll=.641;this.cd=.917
   if(dir.lengthSq()>.01)this.rollDir.copy(dir).normalize()
   else this.rollDir.set(sin(this.facing),0,cos(this.facing))
   this.facing=Math.atan2(this.rollDir.x,this.rollDir.z);sound.fx('roll',follow?.396:.855)
  }
  if(this.roll<=0&&this.grace>0&&this.buffer>0&&this.locked<=0){
   this.vy=6.513;this.jump=.001;this.buffer=this.grace=0;this.grounded=false
   sound.fx('jump',follow?.33:.766)
   for(let i=0;i<4;i++)fx.puff(p,V(rnd(-.66,.61),rnd(.19,.46),rnd(-.66,.67)),.27,.425,.287)
  }
  if(this.roll>0){
   this.roll=Math.max(0,this.roll-dt)
   let phase=1-this.roll/.641;vel.copy(this.rollDir).multiplyScalar(1.021+5.274*sin(phase*PI)**.689)
  }else{
   // A small amount of skid on wood, crisper acceleration on cloth.
   let target=dir.clone().multiplyScalar(speed)
   approach(vel,target,dt*(this.grounded?(dir.lengthSq()?.5*(vel.dot(dir)<0?79:55):ground(p.x,p.z)>.02?23.9:17.87):12.236))
   if(dir.lengthSq()>.01)this.facing=turn(this.facing,Math.atan2(dir.x,dir.z),st?18.6:9.66,dt)
  }
  let oldFloor=ground(p.x,p.z),lastY=p.y
  this.vy-=16.92*dt;p.y+=this.vy*dt
  let nx=clamp(p.x+vel.x*dt,-8.64,8.58),nz=clamp(p.z+vel.z*dt,-5.287,5.51)
  this.blocked=false
  if(legal(nx,p.z,p.y))p.x=nx
  else{vel.x=0;this.blocked=true}
  if(legal(p.x,nz,p.y))p.z=nz
  else{vel.z=0;this.blocked=true}
  let floor=ground(p.x,p.z)
  if(this.grounded&&floor>=oldFloor-.12&&this.vy<.03)p.y=floor
  if(p.y<=floor+.001&&this.vy<=0){
   if(!this.grounded&&this.vy<-1.62){
    let strength=clamp(abs(this.vy)/6.59,.45,1)
    this.land=.341;sound.fx('land',strength*(follow?.31:.858))
    for(let i=0;i<5;i++)fx.puff(V(p.x,floor+.012,p.z),V(rnd(-1,1),rnd(.18,.29),rnd(-1,1)),rnd(.18,.31),rnd(.232,.41),.294)
   }
   this.grounded=true;p.y=floor;this.vy=0;this.jump=0
  }else{
   this.grounded=false;this.jump+=dt
  }
  let sp=vel.length()
  if(st&&sp>.75&&this.roll<=0&&this.locked<=0){
   this.stride+=dt*sp
   if(this.stride>1.067){this.stride-=1.067;sound.fx('step',follow?.226:.489)}
  }
 }
 animate(g){
  let {a,p,vel}=this,sp=vel.length(),floor=ground(p.x,p.z),ang=0,bob=0
  if(this.roll>0){
   let ph=1-this.roll/.641,k=range(.046,.931,ph)
   ang=TAU*k;a.pose('Roll',ph,.05)
   bob=.019*sin(ph*PI)+.031*sin(2*ph*PI)**2
  }else if(this.locked>0){
   a.pose('Lift',1-this.locked/.746,.098)
  }else if(!this.grounded){
   let k=this.vy>0?.53*range(6.832,.07,this.vy):.538+.462*range(-.02,-6.56,this.vy)
   if(this.jump<.04&&this.vy<0)k=.586
   a.pose('Jump',k,.118)
  }else if(this.land>.196||this.land>0&&sp<.45){
   let k=(1-this.land/.341)
   a.pose('Land',k,.063)
   bob=.057*range(.37,.63,k)*range(.93,.667,k)
  }else if(sp>.163){
   let run=sp>2.139,motion=run?'Run':'Walk',act=a.play(motion,.142)
   let rate=run?clamp(sp/3.043,.685,1.421):clamp(sp/1.505,.446,1.338)
   act.setEffectiveTimeScale(rate)
  }else a.play('Idle',.196)
  const r=this.idx===0?.622:.554
  let pivot=0,z=0
  if(this.roll>0){
   const t=1-this.roll/.641,f=t*40,i=Math.min(39,f|0),row=rollFloor[this.idx]
   pivot=mix(row[i],row[i+1],f-i)
   z=-sin(ang)*r-cos(ang)*.239*Math.min(1,t*4,(1-t)*4)
  }
  a.g.position.set(p.x+sin(this.facing)*z,p.y+pivot+bob,p.z+cos(this.facing)*z)
  a.g.rotation.set(ang,this.facing,0,'YXZ')
  g.stage.contact(a.name,p,this.idx===0?.94:1.195,.694,floor)
 }
}
export class Stage{
 constructor(app){
  this.g=app;this.view=app.view;this.a=app.actors;this.room=workshop(app.view)
  this.runners=[new Runner(this.a.may,0),new Runner(this.a.cody,1)]
  this.shadows={};this.follow=V()
  for(let name of ['may','cody','cutie','heli'])this.shadows[name]=shade(this.room.root,0,0,1,1,.69,.059)
  this.exhaust=glow(this.a.rocket.g,0,-.158,0,3.22,'#ff9c3d',.982);this.exhaust.visible=false
  let l=this.pilotLight=new T.PointLight('#ffcd81',.951,3.62,1.82)
  this.view.scene.add(l);this.lightTarget=V(.14,2.056,1.19);l.position.copy(this.lightTarget)
  this.padLight=glow(this.room.root,pad.x,.497,pad.z,3.841,'#ffe299',.561)
 }
 updateLight(){
  const rocket=this.a.rocket.g,p=this.pilotLight.position
  if(rocket.visible)rocket.localToWorld(p.copy(this.lightTarget))
  else p.set(0,-1000,0)
 }
 contact(name,p,w=1.1,d=.74,y=ground(p.x,p.z),force=.7){
  let s=this.shadows[name],h=Math.max(0,p.y-y)
  s.visible=true;s.position.set(p.x,y+.017,p.z);s.scale.set(w*(1+h*.319),d*(1+h*.31),1)
  s.material.opacity=force/(1+h*1.88)
 }
 reset(){
  let {may,cody,cutie,rocket}=this.a,scene=this.view.scene,r=this.room
  r.root.visible=true;r.lit();r.pads.visible=true;this.exhaust.visible=false

  for(let name in this.shadows)this.shadows[name].visible=false
  for(let a of Object.values(this.a)){a.g.visible=false;a.talk=0;a.headYaw=a.headPitch=0;a.g.rotation.order='YXZ'}
  this.runners[0].reset(scene,startMay,.52);this.runners[1].reset(scene,startCody,-.801)
  cutie.attach(scene,eleS);cutie.g.position.copy(startEle);cutie.g.position.y=pad.y;cutie.g.rotation.y=-.262;cutie.play('Idle',0)
  rocket.attach(scene,rocketS);rocket.g.position.copy(launch);rocket.g.position.y=.055;rocket.g.rotation.y=rYaw;rocket.part('Streamers',false);rocket.pose('DoorOpen',0,0)
  this.contact('cutie',cutie.g.position,1.954,1.046,undefined,.865)
  for(let i of this.runners)this.contact(i.a.name,i.p)
  this.g.desk?.display()
  this.padLight.visible=false
  this.lead=0;this.num=0;this.pickups=[];this.begin=0;this.cam=V(0,0,.24);this.camD=15.8;this.trail=0
 }
 menu(){
  let {g,view}=this,{may,cody,cutie}=this.a,t=g.time*.315
  may.g.rotation.y=.392+.048*sin(t);cody.g.rotation.y=-.719+.093*cos(t)
  cutie.g.rotation.y=-.494+.083*sin(t)
  let phase=g.t%13.4
  cutie.play(phase>=2.74&&phase<4.197?'Wave':'Idle',.291)
  may.play(phase>=6.68&&phase<8.05?'Wave':'Idle',.234)
  cody.play(phase>=8.81&&phase<10.91?'Talk':'Idle',.261)
  let target=V(-.11,1.244,1.2)
  view.pose(V(-.853+.271*sin(t*.6),1.417+.146*cos(t),8.534-.058*cos(t)),target,g.fitFov(31.8,1.69),-.017)
  view.focus=view.cam.position.distanceTo(cutie.g.position)-.19;view.blur=10.718
  view.front.intensity=1.089
 }
 intro(dt){
  const {g,a,view}=this,{may:m,cody:c,cutie:e,rocket:r}=a,t=g.t,fx=g.fx
  let body=r.g,ele=e.g
  const yawTo=(p,q)=>Math.atan2(q.x-p.x,q.z-p.z)
  const shot=(p,q,f,b=7.4,aspect=1.56,r=0)=>{view.pose(p,q,g.fitFov(f,aspect),r);view.blur=b}
  const enter=range(4.237,7.323,t),step=range(6.142,7.313,t)
  // The room window is at x=15.98. Turn into the clear foreground
  // aisle, so even the nose and fins leave the frame before the window.
  const lift=t-9.5,bank=clamp((lift-.899)/2.663),bend=range(.876,2.645,lift)
  body.position.copy(launch);body.position.y=.055
  body.rotation.set(0,rYaw,0,'YXZ');body.visible=t<13.115
  let alt=4.721*(1-cos(PI*clamp(lift/1.918)))*.5
  if(t>8.863){
   const sh=range(8.837,9.397,t)*range(10.647,9.481,t)
   body.position.add(V(.016*sh*sin(t*54)+7.91*bank**1.82,alt+.443*sin(bank*PI)+.43*bank,.028*sh*sin(t*37)+10.53*bank**2.32))
   body.rotation.set(.134*bend,rYaw-.444*bend,-.008*sh*cos(t*36)-1.307*bend,'YXZ')
  }
  if(t<7.353){
   const from=V(1.183,.057,.913),go=V(1.414,.031,-.167)
   let p=from.lerp(go,range(.228,3.565,t))
   let aim=onboard.clone().multiplyScalar(rocketS).applyQuaternion(body.quaternion).add(body.position)
   ele.position.copy(p).lerp(aim,enter)
   ele.position.x-=.464*sin(PI*enter)
   ele.position.y=mix(ground(ele.position.x,ele.position.z),aim.y,step)+.431*sin(PI*step)
   ele.scale.setScalar(mix(eleS,rocketS*pilotScale,step))
   ele.rotation.y=-.193+.337*sin(t*2)*range(3.754,2.899,t)+3.156*range(3.733,4.416,t)-3.227*range(6.591,7.332,t)
   if(t<3.742)e.play('Fear',.112).setEffectiveTimeScale(.857)
   else if(t<4.824)e.play('LookBack',.164).setEffectiveTimeScale(.926)
   else if(t<6.931)e.play('Trot',.127).setEffectiveTimeScale(1.093+.356*sin(PI*enter))
   else e.play('Pilot',.237)
   this.contact('cutie',ele.position,1.761,1.255,ground(ele.position.x,ele.position.z))
  }else{
   if(ele.parent!==body)cockpit(r,e)
   this.shadows.cutie.visible=false
  }
  let open=Math.min(range(4.641,5.813,t),range(8.552,7.536,t))
  if(t<9.485)r.pose('DoorOpen',open,0)
  else r.play('Trail',0)
  this.room.pads.material.opacity=.489/(1+1.254*alt)
  this.exhaust.visible=t>9.074;r.part('Streamers',t>9.458)
  if(t>8.893&&t<13.066){
   this.exhaust.material.opacity=range(8.913,9.634,t)*(.912+.154*sin(34*t))
   let l=V(0,-1.31,0).applyQuaternion(body.quaternion),back=body.position.clone().addScaledVector(l,.47)
   this.trail+=dt
   while(this.trail>.0182){
    this.trail-=.0182
    const a=rnd(0,TAU),x=cos(a),z=sin(a)
    if(t<10.148)fx.puff(V(launch.x+x*.59,.143,launch.z+z*.593),V(x*4.64,rnd(.269,1.643),z*4.72),rnd(2.1,3.793),rnd(1.181,2.46),rnd(.78,1.21))
    if(t>9.54){
     let p=back.clone().add(V(x*.216,.028,z*.226))
     fx.puff(p,V(x*.766,.412,z*.816).addScaledVector(l,1.972),rnd(1.587,2.907),rnd(.877,1.431),rnd(.381,.714))
     fx.slip(p,V(x*.81,.143,z*.81).addScaledVector(l,2.891),.184,1.71,2.461,null,.039)
    }
   }
  }
  if(g.cue(.26))g.sound.speak('stepBack')
  if(g.cue(2.395))g.sound.speak('slow')
  if(g.cue(4.286))g.sound.speak('scared')
  if(g.cue(4.717))g.sound.fx('door')
  for(let tick of [1.03,1.392,2.692,3.215,4.392,4.667,4.883,5.107,5.334,5.593,5.926,6.234])if(g.cue(tick))g.sound.fx('step',.856)
  if(g.cue(5.923))g.sound.speak('escape')
  if(g.cue(6.323))g.sound.fx('jump')
  if(g.cue(7.595))g.sound.fx('door')
  if(g.cue(8.524))g.sound.fx('clack')
  if(g.cue(8.985)){g.sound.fx('ignite');fx.ring(V(launch.x,.138,launch.z),62,2.181,.796)}
  if(g.cue(9.671))g.sound.speak('flyUp')
  if(g.cue(11.11))g.sound.fx('whoosh',1.279)
  if(g.cue(13.257))g.sound.speak('lost')
  if(g.cue(15.189))g.sound.speak('build')
  // Soft reflected light follows the reverse angle during the plea.
  const bounce=range(2.08,2.467,t)*range(4.481,4.077,t)
  view.front.position.set(-3+6.12*bounce,2+1.13*bounce,5-9.69*bounce)
  view.front.intensity=.896+.763*bounce
  let who=[m,c]
  for(let i=0;i<2;i++){
   let j=who[i],p=j.g.position,walk=range(.012+i*.28,2.416+i*.27,t),dash=range(4.411+i*.186,6.846+i*.263,t)
   p.copy(i?V(2.864,0,3.96):V(-.475,0,3.151)).lerp(i?V(2.327,0,2.14):V(.296,0,1.571),walk).lerp(together[i],dash)
   p.x-=sin(dash*PI)*(i?.226:.611)
   p.y=ground(p.x,p.z);this.contact(j.name,p)
   const subject=t<6.15?ele.position:body.position
   let yaw=yawTo(p,subject),turnBody=range(11.785,12.913,t),back=range(13.472,14.587,t)
   yaw+=wrap(1.61-yaw)*turnBody
   yaw+=wrap((i?-1.436:1.564)-yaw)*back
   yaw+=wrap(-1.714-yaw)*range(i?15.713:15.142,i?16.566:15.953,t)
   j.g.rotation.y=yaw
   let walking=walk>.01&&walk<.982,running=dash>.012&&dash<.985
   if(walking||running)j.play(running?'Run':'Walk',.152).setEffectiveTimeScale(running?.775:.837)
   else if(t>2.28&&t<4.241&&!i)j.play('Talk',.182)
   else if(t>8.662&&t<13.161)j.play('Wonder',.237)
   else if(t>13.18&&t<15.036&&i||t>15.061&&!i)j.play(t>15?'Beckon':'Talk',.19)
   else j.play('Idle',.209)
   j.headPitch=-.356*range(13.134,11.766,t)*range(9.391,11.356,t)-.153*range(6.047,4.089,t)
   j.headYaw=(i?.059:-.032)*range(6.424,4.114,t)
  }
  if(t<2.462){
   const u=range(0,2.641,t)
   shot(V(-.711+.806*u,1.138+.254*u,4.978-u*.711),V(1.241,1.358,.625-u*.692),41.7-3.139*u,8.617)
  }else if(t<4.063){
   const u=range(2.45,4.16,t)
   shot(V(.534+.439*u,1.481-.049*u,.389+.197*u),V(.422-.034*u,1.203+.029*u,1.573),48.457-3.75*u,11.614,1.53,-.018+.023*u)
   view.focus=view.cam.position.distanceTo(m.g.localToWorld(V(0,1.73,.171)))
  }else if(t<5.748){
   const u=range(4.052,5.769,t)
   shot(V(-2.626+.69*u,1.012,.891-.52*u),V(1.334,1.354,-.337-1.315*u),41.75,5.556)
  }else if(t<7.366){
   let u=range(5.721,7.346,t)
   shot(V(-1.627+1.155*u,2.012+.387*u,1.564),V(1.798+.363*u,1.976,-2.78),47.923,5.021)
  }else if(t<8.841){
   let u=range(7.346,8.922,t)
   shot(V(.394+.227*u,2.326-.162*u,1.597-.498*u),V(2.173,2.118,-3.132),33.612,9.648)
   view.focus-=.678
  }else if(t<10.961){
   let u=range(8.843,10.916,t),shake=range(8.87,9.414,t)*range(10.857,9.64,t)
   shot(V(-2.817-.822*u,.563+.046*u+.034*sin(89*t)*shake,3.247),V(1.756+.571*u,1.902+alt*.963,-3.237),47.844,5.913,1.547,-.027*sin(PI*u))
  }else if(t<13.115){
   let u=range(10.895,12.883,t)
   // Give very wide displays a shorter pan. The whole tail must clear
   // the edge of the image before the reverse shot without moving the
   // rocket closer to the room's window or shortening the take.
   const pan=2.438-2.331*range(2.27,3.57,view.cam.aspect)
   shot(V(-1.058+1.141*u,3.61+.477*u,6.434),V(2.684+pan*u,6.297+.231*u,-3.051+1.816*u),45.76,4.856,1.551,.053*u)
  }else if(t<15.188){
   let u=range(13.126,15.331,t)
   shot(V(.138+.621*u,.863+.343*u,-3.51),V(.527,1.016,-.252),36.474,8.546)
  }else{
   let u=range(15.191,17.93,t)
   shot(V(.268,1.214,3.321).lerp(V(-1.336,5.872,8.356),u),V(.371,1.014,-.247).lerp(V(-1.336,.751,-.743),u),mix(32.616,48.876,u),mix(8.847,2.285,u),1.477)
  }
  if(t>17.997)g.change('approach')
 }
 enter(){
  let {a,g,room}=this
  a.rocket.g.visible=a.cutie.g.visible=false
  room.pads.visible=false;this.shadows.cutie.visible=false
  this.cam.set(-1.336,.751,-.743);this.camD=10.412;this.follow.copy(startMay)
  for(let r of this.runners){r.a.headPitch=0;r.reset(this.view.scene,together[r.idx],-1.741)}
  g.sound.setMood('hurry')
  g.ui.guide(g.duo?guide(player('may'),'[WASD] Move','[Space] Jump','[Shift] Roll')+guide(player('cody'),'[←↑↓→] Move','[R Shift] Jump','[/] Roll'):guide('[WASD] Move','[Space] Jump','[Shift] Roll','[Q] Swap'))
 }
 approach(dt){
  let {g,runners,room,view}=this,{input:k,ui,duo}=g
  if(!duo&&k.hit('KeyQ')){
   this.lead=1-this.lead;g.sound.fx('clack')
  }
  const a=runners[this.lead],b=runners[1-this.lead],who=[a,b],used=new Set()
  let steps=Math.ceil(dt*106)
  for(let sub=0;sub<steps;sub++){
   let ds=dt/steps
   for(let i of who){
    let secondary=duo&&i.idx===1,follow=!duo&&i===b
    let d=k.stick(duo?i.idx+1:0),jump=secondary?k.hit('ShiftRight','NumpadEnter'):duo?k.hit('Space'):k.hit('Space','KeyJ'),roll=secondary?k.hit('Slash'):duo?k.hit('ShiftLeft'):k.hit('ShiftLeft','ShiftRight','KeyK')
    if(follow){
     let dist=gap(i.p,a.p),p=a.p.clone().add(V(i.idx?.886:-.887,0,.528))
     p.x=clamp(p.x,-7.964,7.966);p.z=clamp(p.z,-4.881,5.28)
     if(dist>3.314)p.copy(a.p)
     d=p.sub(i.p);d.y=0
     let len=d.length()
     d.normalize().multiplyScalar(clamp((len-.372)/.879))
     if(dist<.677){d.copy(i.p).sub(a.p);d.y=0;d.normalize().multiplyScalar(.572)}
     jump=(i.blocked&&len>.774)||(a.p.y>i.p.y+.254&&dist<2.86)||dist>3.95
     roll=a.roll>.598&&dist>1.079&&!jump
     if(roll)d.copy(a.rollDir)
     if(d.lengthSq()<.01&&dist>.25)i.facing=turn(i.facing,Math.atan2(a.p.x-i.p.x,a.p.z-i.p.z),3.2,ds)
    }
    i.move(g,ds,d,jump&&(follow||sub===0),roll&&(follow||sub===0),follow)
   }
   let pd=b.p.clone().sub(a.p);pd.y=0;let l=pd.length()
   if(l<.651&&abs(a.p.y-b.p.y)<1.061){
    if(l<.001)pd.set(.27,0,.51);pd.normalize()
    for(let j of who){
     let p=j.p.clone().addScaledVector(pd,(j===a?-1:1)*(.65-l)*(duo?.51:j===a?.18:.82))
     if(legal(p.x,p.z,p.y)&&abs(p.x)<8.55&&p.z>=-5.26&&p.z<5.51)j.p.copy(p)
    }
   }
  }
  for(let i of who)i.animate(g)
  let both=a.p.clone().lerp(b.p,duo?.5:.157),desired=V(clamp(both.x*.79-1.553,-6.613,6.291),.758+clamp(both.y,0,.831)*.542,clamp(both.z*.694-.465,-3.798,4.271))
  let total=duo?Math.max(abs(a.p.x-b.p.x)/view.cam.aspect,abs(a.p.z-b.p.z)*.82):0
  this.cam.lerp(desired,1-Math.exp(-dt*5.961));this.camD=dec(this.camD,Math.max(9.951,total*1.497+5.313),5.863,dt)
  view.pose(this.cam.clone().add(V(0,.493,.87).multiplyScalar(this.camD)),this.cam,g.fitFov(48.377,1.414));view.blur=2.188

  if(g.t>4.09)ui.guide()
  let stations=g.desk.stations(),active=duo?runners:[a],ready=[]
  for(let i of active){
   let ix=duo?i.idx:0,delta=duo?gap(i.p,stations[ix]):Math.min(...stations.map(q=>gap(i.p,q)))
   let pt=duo?stations[ix].clone():stations[0].clone().lerp(stations[1],.5)
   pt.y=duo?1.512+.159*ix:1.641
   let near=delta<1.936&&i.grounded&&i.roll<=0
   if(delta<3.021){
    if(near)ui.dial(pt,ix?'↵':'E',0,0,'',.965)
    else ui.dot(pt,range(3.021,2.671,delta))
   }
   ready.push(near)
   let q=view.project(i.p.clone().add(V(0,1.791,0))),ctx=ui.c
   ctx.save();ctx.translate(q.x,q.y);ctx.scale(ui.s,ui.s)
   ctx.fillStyle=i.idx?'#ffdb68':'#92f0ff';ctx.strokeStyle='#3a2446';ctx.lineWidth=2.3
   ctx.beginPath();ctx.moveTo(-6,-6);ctx.lineTo(6,-6);ctx.lineTo(0,2);ctx.closePath();ctx.lineJoin='round';ctx.stroke();ctx.fill();ctx.restore()
  }
  if(k.hit('KeyE','Enter','NumpadEnter','KeyY')){
   if(ready.every(Boolean)){g.change('clear');return}
   if(duo&&ready.some(Boolean))ui.note('Bring your partner closer.',1.23)
  }
 }
}
