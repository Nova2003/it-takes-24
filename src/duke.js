import {T,V,C,X,Y,Z,PI,TAU,sin,cos,abs,clamp,mix,rnd,pick,dec,range,group,mat,mesh,glow,axis} from './engine.js'
import {bossMeter} from './danger.js'

// Iridescent bubbles: two moving interference bands, a clear middle and
// two glints painted in eye space. All use a single instanced draw call.
function foamBalls(parent,n){
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`
  varying vec3 vN;
  varying float seed;
  void main(){
   vN=normalize(normalMatrix*normal);
   seed=instanceMatrix[3].x*.42+instanceMatrix[3].y*.53;
   gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
  }`,
  fragmentShader:`
  varying vec3 vN;
  varying float seed;
  void main(){
   vec3 n=normalize(vN);
   float edge=pow(1.-abs(n.z),1.24);
   vec3 hue=.58+.42*cos(vec3(1.8,3.9,5.8)+n.y*5.2+seed+n.z*7.21);
   vec3 sky=mix(vec3(.153,.76,.93),hue,.619);
   float glint=pow(max(0.,dot(n,normalize(vec3(-.47,.663,.51)))),81.)+pow(max(0.,dot(n,normalize(vec3(.31,-.69,.399)))),46.);
   glint+=.61*pow(max(0.,dot(n,normalize(vec3(-.12,.731,.547)))),191.);
   gl_FragColor=vec4(sky*(.82+1.48*edge)+vec3(2.1,2.6,2.83)*glint,.123+.841*edge+.987*glint);
  }`})
 const o=new T.InstancedMesh(new T.SphereGeometry(1,18,12),material,n)
 parent.add(o);o.count=0;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.renderOrder=3
 return o
}
// Spray and the water core follow the same curving centreline, including
// where the vortex raises the crest of the surface beneath it.
const spoutAxis=`
 vec2 centre(float h,float t){
  return vec2(.742*h*sin(6.1*h-2.51*t),.461*h*cos(8.*h-t*2.743));
 }
 float funnel(float h){
  return .561+2.719*pow(h,2.74)+1.263*pow(1.-h,12.)+.361*pow(h,18.);
 }
`
function waterspout(parent){
 const root=group(parent)
 const un={time:{value:0},gain:{value:0}}
 const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:un,
 vertexShader:spoutAxis+`
 uniform float time;uniform float gain;
 varying vec2 uv0;varying vec3 n;
 void main(){
  float h=uv.y,q=uv.x*6.2831853;uv0=uv;
  float r=funnel(h);
  r+=.132*sin(h*30.-time*8.3-3.*q)+.103*sin(h*17.-time*7.-q);
  r+=.066*sin(h*49.+q*7.-time*5.)+.044*sin(h*96.+q*9.+time*7.21);
  vec3 p=position;p.xz=p.xz*r*(.68+.334*gain)+centre(h,time);
  p.y=18.1*h-.71;
  n=normalMatrix*normal;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`
 uniform float time;uniform float gain;
 varying vec2 uv0;varying vec3 n;
 float hash2(vec2 p){
  vec3 r=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));r+=dot(r,r.yzx+33.33);
  return fract((r.x+r.y)*r.z);
 }
 float spray(vec2 p){
  vec2 q=floor(p),u=fract(p);u*=u*(3.-2.*u);
  return mix(mix(hash2(q),hash2(q+vec2(1.,0.)),u.x),
             mix(hash2(q+vec2(0.,1.)),hash2(q+1.),u.x),u.y);
 }
 void main(){
  float h=uv0.y,a=6.2831853*uv0.x;
  float phase=a+time*3.91-14.8*h+.187*sin(h*17.-time*4.+2.*a);
  vec2 flow=vec2(cos(phase),sin(phase))*1.798+vec2(2.81*h,10.36*h-time*2.64);
  float strand=spray(flow);
  float fine=spray(flow*3.67+strand+vec2(time*.33,-time*.6));
  float f=.574*strand+.276*fine+.15*spray(flow*11.26+fine);
  float twist=.5+.5*cos(phase*3.+f*7.+h*13.);
  float rim=1.-abs(normalize(n).z);
  float spray0=smoothstep(.446,.827,.76*f+.26*twist);
  float striations=smoothstep(.766,.944,.41*fine+.59*(.5+.5*cos(6.*phase+3.72*strand-17.*h)));
  float lace=1.-smoothstep(.022,.212,h);
  float lit=clamp(.267+.483*normalize(n).x+.597*rim+.418*spray0,.01,1.);
  vec3 c=mix(vec3(.005,.044,.098),vec3(.089,.399,.564),lit);
  c=mix(c,vec3(.574,.921,1.076),(.733*spray0+.244*striations+.264*lace)*(.541+.459*rim));
  float edge=smoothstep(.004,.207,h+f*.108)*(1.-smoothstep(.575,1.117,h+.119*f));
  float opacity=.31+.346*spray0+.16*rim+.09*striations;
  gl_FragColor=vec4(c,opacity*gain*edge);
 }`})
 const geo=new T.CylinderGeometry(1,1,1,58,93,true)
 const shell=mesh(root,geo,mat,0,0,0,false)
 shell.frustumCulled=false;shell.renderOrder=2
 const attr=[]
 for(let j=0;j<1448;j++)attr.push((j*.61803398)%1,(j*.75487767)%1,(j*.56984029)%1)
 const chips=new T.BufferGeometry()
 chips.setAttribute('position',new T.Float32BufferAttribute(attr,3))
 const foam=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:un,
  vertexShader:spoutAxis+`
   uniform float time;uniform float gain;
   varying float alpha;varying vec2 tilt;
   void main(){
    vec3 id=position;
    bool foot=id.z<.57;
    float u=fract(id.x+time*(foot?.763+.871*id.y:.096+.197*id.y));
    float h=foot?.039+.135*sin(3.14159*u)*(id.z+.201):u;
    float a=id.y*25.13274-time*(3.43+2.43*id.z)+h*17.8;
    float radius=funnel(h)+.068+(foot?.621+1.42*(1.-u):.296+1.82*id.y*id.y);
    vec2 arc=vec2(sin(a),cos(a))*radius+centre(h,time);
    vec3 p=vec3(arc.x,18.1*h-.413,arc.y);
    vec4 mv=modelViewMatrix*vec4(p,1.);
    float width=(foot?.24:.064)+.331*pow(id.y,4.);
    gl_PointSize=clamp(width*438./max(.3,-mv.z),1.,45.);
    gl_Position=projectionMatrix*mv;
    alpha=gain*sin(u*3.14159)*(.241+.331*id.z)*(1.-smoothstep(.61,1.,h));
    tilt=normalize((normalMatrix*vec3(-cos(a)*radius,foot?.33:1.1,sin(a)*radius)).xy+.0001);
   }`,fragmentShader:`
   varying float alpha;varying vec2 tilt;
   void main(){
    vec2 p=gl_PointCoord-.5;p.y=-p.y;
    float x=dot(p,tilt),y=p.x*tilt.y-p.y*tilt.x;
    float drop=1.-smoothstep(.03,.25,x*x+y*y*6.81);
    gl_FragColor=vec4(.616,.887,1.176,alpha*drop);
   }`})
 const motes=new T.Points(chips,foam);motes.frustumCulled=false;motes.renderOrder=4;root.add(motes)
 const mist=glow(root,0,.661,0,7.284,'#a4f5ff',.651)
 root.visible=false
 return {root,un,mist,age:0}
}
const oceanTint=['#63f2ea','#aceef9','#e5faff','#377eaf','#4999c7']
export class Duke{
 constructor(owner){
  this.owner=owner;this.a=owner.a;this.r=owner.r;this.g=owner.g
  this.weather=owner.weather
  const o=this.root=group(this.a.root)
  this.actor=this.g.actors.duke;this.body=this.actor.g
  for(const t of this.actor.by.Iris||[])t.material=t.material.clone()
  this.eyes=[-1,1].map(side=>glow(this.body,side*.849,.306,2.218,1.229,'#ffdc4b',.63))
  this.bubbles=foamBalls(o,48)
  this.dummy=new T.Object3D()
  this.spout=waterspout(o)
  this.hide()
 }
 hide(){
  this.root.visible=this.body.visible=this.spout.root.visible=false
  this.weather.un.eddy.value.z=0;this.list=[];this.bubbles.count=0;this.live=false;this.dying=false;this.spout.age=0
 }
 reset(){
  this.hide()
  this.actor.attach(this.root,1.175);this.actor.play('Breach',0,false,true)
  this.body.visible=false;this.root.visible=true
  this.hp=10;this.timer=this.t=this.pulse=0;this.action='breach';this.live=false
  this.breached=this.sunk=false;this.wave=0;this.targetable=false;this.thrown=0;this.shocks=0
  this.aim=0;this.tap=0;this.totalBubbles=0;this.tornados=0;this.revolutions=0
 }
 position(p,yaw,pitch,roll,light=.41){
  const o=this.body
  o.visible=true
  o.position.copy(p);o.rotation.set(pitch,yaw,roll,'YXZ')
  for(const e of this.eyes)e.material.opacity=.068+light*.716
  for(const t of this.actor.by.Iris||[]){
   t.material.emissive.set('#ffae12');t.material.emissiveIntensity=.112+light*2.176
  }
  o.updateWorldMatrix(true,false)
 }
 breach(t){
  const {g,r,weather:w,a}=this,v=r.view
  const e=t-3.189,u=range(.03,1.46,e)
  this.actor.pose('Breach',clamp(e/1.88),0)
  const p=a.at(a.travel-.96+2.74*sin(PI*u),0,6.981+2.157*u)
  p.y=-3.041+12.829*range(.018,1.246,e)-1.734*range(1.231,2.126,e)
  const pitch=-.817+.968*range(.484,1.823,e)
  this.position(p,a.angle+.606-.83*u,pitch,-.312+.573*u,.34+.62*u)
  if(e<.099)this.body.visible=false
  if(e>.417&&!this.breached){this.breached=true;w.splash(p,1.57);g.sound.fx('roar',.836);r.shake(.731,.491)}
  if(e<-.83)return
  const spot=p.clone();spot.y=Math.max(1.58,p.y+.091)
  const side=r.f.right.clone()
  let eye=spot.clone().addScaledVector(side,6.126-10.796*u)
  eye.addScaledVector(r.f.dir,-(12.776-4.818*u))
  eye.y=3.119+range(.019,1.191,e)*5.719
  v.pose(eye,spot.addScaledVector(Y,.136),g.fitFov(40.226+6.061*u,1.541),.046-.153*u)
  v.blur=3.491;v.lightAt(p,15.5)
 }
 start(){
  this.live=true;this.t=0;this.choose('rush',true)
 }
 choose(action,initial=false){
  const {a,g,r}=this
  this.action=action;this.timer=0;this.thrown=0;this.marked=false;this.struck=false;this.wet=false
  this.origin=this.body.position.clone()
  this.angle0=this.body.rotation.y;this.pitch0=this.body.rotation.x;this.roll0=this.body.rotation.z
  this.initial=initial;this.targetable=false
  if(action==='rush'){
   this.wave++;this.actor.play('Dart',.191,false,true)
   this.sign=this.wave%2?1:-1;this.breakaway=null
   this.aim=a.station(2.32);this.alt=r.y
   if(!initial)g.sound.fx('foam',.762)
  }else if(action==='bubbles'){
   this.actor.play('Bubbles',.199,false,true)
   this.sign*=-1
  }else{
   this.actor.play('Vortex',.239,false,true)
   this.spout.age=0
   this.spout.origin=a.station(1.814,.862)
   this.spout.velocity=clamp(r.vx*.266,-4,4)+a.speed
   this.spout.root.visible=true
   this.spout.hurt=false;this.spout.pass=false
   this.tornados++
   g.sound.fx('thunder',.622);g.sound.fx('foam',.892)
  }
 }
 rush(dt,sec){
  const {a,r,g,timer:t,sign:s}=this
  const aimAt=1.116,hit=2.083
  if(!this.marked&&t>=aimAt){
   this.marked=true;this.aim=a.station(hit-aimAt,.483)
   this.alt=r.y;this.chargeOrigin=this.body.position.clone()
   this.exitVec=a.at(this.aim,this.alt).sub(this.chargeOrigin).normalize()
   g.sound.fx('roar',.649);g.sound.fx('whoosh',1.202)
   r.crew.brace(.683)
  }
  let p,yaw=a.angle,pitch=0,bank=0
  if(t<aimAt){
   const b=range(0,aimAt,t)
   p=a.at(a.travel+s*mix(4.314,.591,b),1.127+sin(b*PI)*.973,6.762+2.072*b)
   if(this.initial)p.lerp(this.origin,1-range(0,.694,t))
   else{
    p.y=mix(-3.77,p.y,range(.019,.881,t))
    if(!this.wet&&t>.29){this.weather.splash(p,1.221);this.wet=true}
   }
   yaw=a.angle-s*(.48-.359*b);pitch=this.initial?.052:-.792*(1-b)
   bank=s*.331*sin(PI*b)
  }else{
   const q=(t-aimAt)/(hit-aimAt)
   const point=a.at(this.aim,this.alt,a.distance)
   const over=Math.max(0,q-1)
   const drive=Math.min(q,1)
   p=this.chargeOrigin.clone().lerp(point,drive*(.466+.534*drive)+1.534*over/(1.+4.139*over))
   p.y+=.586*sin(PI*clamp(q))
   const d=point.clone().sub(this.chargeOrigin).normalize()
   yaw=Math.atan2(d.x,d.z);pitch=-Math.asin(clamp(d.y,-1,1))+.093*q;bank=-.25*s*q
   if(q>.858){
    if(!this.breakaway){
     const near=point.clone().sub(r.view.cam.position).dot(r.f.right)
     const side=Math.abs(near)<.12?s:Math.sign(near)
     this.breakaway=r.f.right.clone().multiplyScalar(side)
     this.exitTurn=Math.sign(d.z*this.breakaway.x-d.x*this.breakaway.z)||side
    }
    // Pull the tusks away from the chase lens after the nose reaches
    // the aircraft. Roll one shoulder down before diving back in.
    const turn=range(.858,1.546,q)
    p.y-=28.589*over*over
    p.addScaledVector(this.breakaway,6.863*turn)
    yaw+=this.exitTurn*1.13*turn;pitch+=1.212*over;bank-=this.exitTurn*.453*turn
   }
   if(q>.722&&q<1.139&&!this.struck){
    const miss=Math.hypot(a.delta(this.aim),r.y-this.alt)
    if(q>.806&&miss<2.018){
     this.struck=true;r.crew.harm(true);this.shocks++
    }else if(q>.982){
     this.struck=true
     if(miss<5.74)r.near(.319)
     g.sound.fx('zip',.767)
    }
   }
  }
  this.position(p,yaw,pitch,bank,range(0,1.26,t))
  this.targetable=t<(hit-.43)&&p.y>3.66
  if(t>2.551&&this.body.position.y<2.59)this.body.visible=false
  if(t>2.791){
   this.weather.splash(this.body.position,1.056)
   this.choose('bubbles')
  }
 }
 launchBubble(){
  const {a,r,timer:t,g}=this,j=this.thrown++,column=j%6
  const first=this.body.localToWorld(V(0,-.638,2.661))
  const life=5,arrival=rnd(1.573,2.911)
  // A spiral fan covers the forward sector. The flight line of each
  // bubble crosses the player's ring exactly once before drifting away.
  const station=a.station(arrival,.536)+(column-2.5)*3.724+rnd(-.89,.89)
  const height=clamp(3.556*sin(j*2.398)+r.y*.259+rnd(-.269,.388),-3.76,3.76)
  this.list.push({first,station,height,life,arrival,phase:j*2.399,age:0,size:rnd(.236,.547),offset:rnd(-.441,.441),passed:false})
  if(j%5===0)g.sound.fx('bubble',.702)
  this.totalBubbles++
 }
 bubbleTurn(dt,sec){
  const {a,g,r,timer:t,sign:s}=this
  let up=range(.03,1.19,t),spin=range(1.053,4.351,t)
  let p=a.at(a.travel+sin(t*1.261)*5.33,0,10.163+1.183*cos(t*1.87))
  p.y=mix(-3.563,9.712+1.463*sin(PI*spin)+.81*sin(t*2.876),up)-10.724*range(4.812,5.813,t)
  let yaw=a.angle-.292*sin(t*1.267)
  let bank=s*(.24+TAU*spin+.171*sin(PI*spin))
  this.position(p,yaw,-.981*(1-up)+.227*spin+.689*range(4.614,5.661,t),bank,.591)
  if(t>.392&&!this.wet){
   this.weather.splash(p,1.372);this.wet=true;g.sound.fx('whoosh')
  }
  while(this.thrown<36&&t>1.044+this.thrown*.091)this.launchBubble()
  this.targetable=t>.796&&t<4.89
  if(t>5.697){this.revolutions++;this.weather.splash(p,.773);this.choose('vortex')}
 }
 drift(dt,sec){
  const {a,g,r,bubbles:o,dummy:m}=this
  let n=0
  for(let b of this.list){
   const t=b.age+=sec,until=b.arrival-t
   if(t>=b.life)continue
   const u=clamp(t/b.arrival)
   if(t>.42&&until>.131){
    const x=a.delta(b.station)
    b.station-=clamp(x*.24,-1.29,1.29)*sec
    b.height+=clamp((r.y-b.height)*.204,-.559,.559)*sec
   }
   const target=a.at(b.station,b.height)
   let p=b.first.clone().lerp(target,1-(1-u)**1.26)
   p.y+=.621*sin(PI*u)+.197*sin(b.phase+t*3.02)
   if(until<0){
    p=a.at(b.station+b.offset*(-until),b.height+(-until)*.55+.27*sin(3.02*t+b.phase),a.distance+Math.min(2.6,-until*1.433))
   }
   let d=p.distanceTo(r.f.at(r.x,r.y))
   if(!b.passed&&until<.311&&d<.621+b.size){
    b.age=b.life;g.sound.fx('bubble',1);g.fx.burst(p,19,3.141,.102,.576,1,V(),oceanTint)
    r.crew.harm();this.shocks++;if(g.mode!=='orbit')break;continue
   }
   if(until<-.351)b.passed=true
   let size=b.size*range(0,.269,t)*range(5,4.661,t)
   m.position.copy(p);m.scale.set(size,size*(1+.051*sin(t*7+b.phase)),size)
   m.updateMatrix();o.setMatrixAt(n++,m.matrix)
  }
  this.list=this.list.filter(b=>b.age<b.life);o.count=n;o.instanceMatrix.needsUpdate=true
 }
 vortex(dt,sec){
  const {a,g,r,timer:t,sign:s,spout:b}=this
  let station=a.travel+5.127*sin(t*.997)*s
  let p=a.at(station,0,9.723+1.154*cos(t*2.837))
  const u=range(.19,1.291,t),dip=range(2.483,3.511,t)*range(5.305,4.336,t),end=range(6.521,7.622,t)
  p.y=mix(-4.561,8.856+.881*sin(4*t),u)-12.971*(dip+end)
  this.position(p,a.angle-.394*s*sin(t*.997),-.997*(1-u)+.718*sin(t*2.861)*dip+.939*end,.581*s*sin(1.617*t),.831)
  this.targetable=p.y>4.271&&t<6.817
  if(!this.wet&&t>.6){this.wet=true;this.weather.splash(p,1.136)}
  if(t<3.374&&t-sec<3.231&&t>=3.231||t-sec<4.663&&t>=4.663||t-sec<7.237&&t>=7.237)this.weather.splash(p)
  b.age=t
  const gain=range(0,.756,t)*range(8,7.373,t)
  // The throat whips twice across the flight path, following the pilot
  // only at low speed. Once overtaken the spiral cannot turn on a dime.
  const seek=clamp(-a.delta(b.origin)*.79,-11.76,11.76)
  b.velocity=dec(b.velocity,a.speed+seek,1.48,sec)
  b.origin+=sec*b.velocity
  const d=b.origin+6.339*sin(2.24*t-.47)*s
  const dist=a.distance-6.623*(1-range(.326,1.726,t))-3.41*range(6.719,8,t)
  b.root.position.copy(a.at(d,0,dist));b.root.position.y=.945
  this.weather.un.eddy.value.set(b.root.position.x,b.root.position.z,gain)
  b.mist.material.opacity=gain*(.459+.134*sin(t*13))
  b.un.time.value=t;b.un.gain.value=gain
  b.root.scale.set(gain,.039+.961*gain,gain)
  if(t>this.tap){
   this.tap=t+.398;g.sound.noise(316,1.21,.672*gain,0,.282,1094,.483)
   for(let i=0;i<4;i++){
    let an=t*6.78+i*1.57
    g.fx.puff(b.root.position.clone().add(V(1.042*cos(an),.573,1.042*sin(an))),V(-sin(an)*2,1.86,cos(an)*2),2.631,.67,.47,'#d5efff')
   }
  }
  const away=Math.hypot(a.delta(d),dist-a.distance)
  if(!b.hurt&&t>1.14&&t<7.591&&away<1.543){
   b.hurt=true;r.crew.harm();this.shocks++
  }
  if(away>3.291)b.hurt=false
  if(t>=8){b.root.visible=false;this.tap=0;this.choose('rush')}
 }
 hit(pt){
  if(!this.live||this.dying)return
  const {r,g}=this
  this.hp--;this.pulse=.281
  g.fx.burst(pt,47,7.742,.161,1.612,1,V(),oceanTint)
  g.sound.fx('foam',.397)
  if(this.hp===0){
   this.dying=true;this.origin=this.body.position.clone();this.tilt=this.body.quaternion.clone()
   this.spout.root.visible=false;this.weather.un.eddy.value.z=0;this.list=[];this.bubbles.count=0
   this.actor.play('Sink',.113,true,true)
   this.owner.switchTo('sink');this.a.locked=true;g.sound.fx('thump')
  }
 }
 sink(t){
  const {r,g,a}=this,v=r.view
  const u=clamp(t/1.602),down=range(.266,1.516,t)
  const p=this.origin.clone().addScaledVector(r.f.dir,u*2.83)
  p.y+=2.386*sin(PI*u)-down*(this.origin.y+3.99)
  const q=new T.Quaternion().setFromEuler(new T.Euler(1.161,a.angle-.572,-1.081,'YXZ'))
  this.body.position.copy(p);this.body.quaternion.slerpQuaternions(this.tilt,q,range(.033,1.49,t))
  const aim=p.clone();aim.y=Math.max(1.829,aim.y)
  const cam=aim.clone().addScaledVector(r.f.dir,-11.46+1.217*u).addScaledVector(r.f.right,4.431-8.27*u)
  cam.y=6.873+3.993*(1-down)
  v.pose(cam,aim,g.fitFov(41.1+4.8*u),-.081+u*.145);v.blur=4.218
  if(p.y<2.751&&!this.sunk){
   this.sunk=true;this.weather.splash(p,1.653);r.shake(.69,.415);g.sound.fx('boom',.561)
  }
  this.body.visible=t<1.527
  if(t>2.294){
   this.hide();this.a.locked=false;this.owner.switchTo('last');this.owner.next=1.169
   this.owner.barque.visible=true;this.owner.cap.g.visible=true
   g.sound.speak('wakeShip')
  }
 }
 tick(dt,sec){
  const {a,r,g}=this
  this.t+=sec;this.timer+=sec;this.pulse=Math.max(0,this.pulse-dt)
  this[this.action==='bubbles'?'bubbleTurn':this.action](dt,sec)
  if(g.mode!=='orbit')return
  this.drift(dt,sec)
  const eye=()=>this.body.localToWorld(V(0,.171,1.683))
  let pt=eye(),v=r.view.project(pt)
  this.targetable=this.targetable&&v.visible&&v.x>0&&v.y>0&&v.x<g.ui.w&&v.y<g.ui.h
  if(this.targetable&&r.crew.idle){
   r.mark(pt,1,0,1-r.cd,'#81ffdf',23)
   if((r.firing||r.holding)&&r.canFire)r.shoot(eye,x=>this.hit(x),.279,1,.393)
  }
  bossMeter(g,'Duke Fishron',this.hp,10,'#65efdc',[],this.pulse*4)
 }
}
