import {T,V,C,X,Y,Z,PI,TAU,abs,pick,rnd,resetSeed,sin,cos,clamp,mix,range,sm,ease,dec,group,Kit,shade,mesh,glow,materialArt,canvas,texture,mat,axis} from './engine.js'
import {red,blue,mint,cocoa,cream,lilac,honey,pink,tan,tones,gold,woodSheet,runner,cutieSign,front,flat,bunting,garland,windowPane,book,button,reel,yarnBall,crayon,cookie,ruler,motes,patchShadow,rays,paperStar} from './decor.js'
import {cup,pencil,poster,print,alarm,lamp,housePlant,cloud,wallpaper,quilt} from './scenic.js'
const surface=1.477,rocketScale=.306,rocketYaw=1.29,doll=.195
const parking=V(-1.079,surface+.011,.625)
const landing=V(-.003,surface+.107,.906)
const rad=d=>d*PI/180
const sprinkles=['#ffd946','#eb684c','#ee887f','#86ced3','#963d85','#29898b']
function room(view){
 resetSeed(50012)
 let root=group(view.scene),k=new Kit(root)
 root.name='Landing on the drawing table'
 k.shadows=false
 k.box(0,2.597,-6.062,22,9,.168,'#6a8ba6','Wall')
 for(let i=-1;i<=1;i++)k.plane(6.764*i,3.479,-5.963,6.765,7.271,0xffffff,wallpaper())
 k.box(-6.934,3.252,0,.161,8.641,22,'#679ec2','Wall')
 k.plane(-6.822,3.5,-.612,10.642,7,0xffffff,wallpaper(),PI/2)
 k.box(5.891,2.392,0,.251,11.691,22,'#cda571','Wall')
 for(let i=-5;i<6;i++){
  k.box(i,6.546,.122,.994,.438,13.431,'#e3c793','Oak')
 }
 windowPane(k,root,-6.467,3.274,-1.386,5.412,5.535,PI/2)
 windowPane(k,root,-2.738,3.463,-5.835,3.81,4.625)
 k.box(.132,.139,-5.813,17,.318,.341,cream,'Oak',.046)
 k.plane(0,0,.662,19,17,0xffffff,woodSheet(),flat)
 k.end()
 k=new Kit(root)
 for(let [x,y,z,w,id,theta] of [[1.141,3.391,-5.748,1.941,1,-.094],[3.283,3.213,-5.745,1.672,4,.113],[-5.521,3.101,-5.764,1.127,5,-.047],[-.234,4.521,-5.767,.751,2,.161]])poster(k,x,y,z,w,id,theta)
 bunting(k,V(-6.331,5.992,-1.671),V(3.819,5.561,-5.422),22,.868)
 for(let q=0;q<4;q++)cloud(k,-5.593+3.139*q,4.841+.338*sin(q*7),-5.511,1.055,'#f7e7c9')
 // Bed behind the desk, curtain folds and bedside drawers echo the long shot.
 k.at(-3.078,0,-3.849,0,a=>{
  a.box(0,.718,0,3.878,.533,3.257,'#f1d7b2','Oak',.089)
  a.box(0,1.081,0,3.736,.411,3.226,'#fff9e1','Linen',.178)
  a.box(-.182,1.341,-.966,2.19,.413,.827,'#ffd9c4','Linen',.19,[.079,.062,.014])
  for(let s of [-1,1]){
   a.tube(s*1.929,1.168,-1.669,.106,.115,2.33,'#eed7a0','Oak')
   a.ball(s*1.929,2.387,-1.669,.166,.209,.166,'#f6ddb2','Oak')
  }
  let pts=[]
  for(let i=-6;i<=6;i++){
   let u=i*.317,h=2.165+.25*cos(u*1.393)
   pts.push(V(u,h,-1.661));a.tube(u,(h+1)*.5,-1.665,.051,.05,h-1,'#f6dfc5','Oak')
  }
  a.rope(pts,.072,'#f4dfb4','Oak')
 })
 k.box(-3.296,1.337,-3.456,3.694,.411,2.221,'#985894','Linen',.199)
 for(let j=0;j<8;j++)k.star(-4.854+j*.447,1.557,-2.81,.104,'#f69fb5',flat,.021)
 k.at(2.27,0,-4.596,.083,a=>{
  a.box(0,1.183,0,3.888,2.31,1.339,tan,'Oak',.043)
  for(let j=0;j<4;j++){
   a.box(0,.381+.519*j,.692,3.693,.449,.159,'#daa364','Oak',.041)
   for(let s of [-1,1])a.ball(.995*s,.381+.519*j,.786,.088,.088,.104,gold,'Brass')
  }
  for(let s of [-1,1]){
   a.box(1.343*s,2.994,0,.786,1.73,.776,tan,'Oak',.023)
   a.tube(1.343*s,4.187,0,.001,.66,.882,'#c37a57','Paint',0,4)
   a.box(1.343*s,3.313,.412,.263,.422,.07,'#72412e','Oak',.034)
  }
  a.box(0,2.684,0,1.932,.61,.635,'#dab278','Oak',.033)
  for(let j=-4;j<=4;j++)a.box(j*.215,3.071,0,.142,.179,.631,tan,'Oak')
  a.plane(.021,2.78,.385,.687,.687,0xffffff,cutieSign())
 })
 let st=garland(k,root,[V(-6.231,4.524,-2.337),V(-3.977,3.729,-3.811),V(-1.53,3.35,-4.291),V(.027,3.781,-4.436),V(2.973,3.731,-4.299),V(5.267,4.987,-4.624)],29,['#ffbf6a','#ffe8a1','#ffadaf','#ff916c'],.045,true)
 st.push(...garland(k,root,[V(-6.521,1.947,-2.799),V(-5.19,2.243,-2.533),V(-2.372,1.609,-2.272),V(.749,2.114,-2.897),V(4.674,2.348,-2.674)],34,['#faa5f8','#ffb6d3','#ffda8a'],.029))
 k.end()
 k=new Kit(root)
 k.box(0,surface-.108,2.131,9.643,.21,3.786,'#aa603d','Oak',.034)
 k.plane(0,surface,2.131,9.601,3.731,0xffffff,woodSheet(),flat)
 for(let x of [-3.939,3.946])k.box(x,.711,2.114,1.175,1.338,3.323,'#d58b4f','Oak',.051)
 k.box(0,surface-.067,.245,9.601,.114,.095,'#cd874b','Wood',.015)
 // Landing paper, a drawing of a rainbow, pencils and small cuttings.
 k.at(-.226,surface,1.239,-.035,b=>{
  b.box(0,.002,0,2.476,.006,1.644,'#e8b889','Paper')
  b.box(0,.007,0,2.371,.004,1.636,'#fff1cc','Paper',0,-.076)
  b.plane(-.754,.009,.19,.997,1.121,0xffffff,print(6),flat)
 })
 k.at(-3.384,surface,1.631,0,b=>{
  lamp(b,.011,0,0,.467,.254,'#e46042')
  for(let j of [0,1])book(b,-.431,.193*j,.953,1.392,.957,.191,j?'#6d9391':'#b86e8b',.243*j)
 })
 cup(k,1.733,surface,.982,.253)
 alarm(k,3.681,surface,.869,.535,-.519)
 housePlant(k,-3.618,surface,.538,.441)
 for(let i=0;i<5;i++)pencil(k,.742+.161*i,surface+.064,1.934+.18*i,.997+.041*i,.039,sprinkles[i],.062,1.571)
 for(let i=0;i<3;i++)book(k,2.971,surface+i*.252,2.873,1.839,1.232,.252,tones[i+2],.273*i)
 for(let i=0;i<2;i++)reel(k,-2.943+.316*i,surface+.009,3.134,tones[i+3],.471,.144)
 for(let i=0;i<62;i++){
  let x=rnd(-3.722,2.531),z=rnd(.35,3.735)
  if(abs(x)<.791&&z<1.688)continue
  if(i%5===0)k.star(x,surface+.019,z,rnd(.034,.115),pick(sprinkles),[-PI/2,0,rnd(-PI,PI)],.011)
  else k.box(x,surface+.019,z,rnd(.013,.064),.008,rnd(.02,.102),pick(sprinkles),'Paper',0,rnd(-2,3))
 }
 patchShadow(k,1.733,surface+.024,.982,.843,.671)
 k.end()
 const bounce=new T.PointLight('#ff9546',.48,2.976,1.707)
 bounce.position.set(-.349,2.381,1.378)
 const deskBounce=new T.PointLight('#ffdb99',.354,2.281,1.878)
 deskBounce.position.set(.384,1.62,1.078)
 root.add(bounce,deskBounce)
 let rimLight=new T.PointLight('#ffd675',1.73,4.36,1.629);rimLight.position.set(-2.532,3.229,1.918);root.add(rimLight)
 glow(root,-2.543,3.317,1.452,2.181,'#ffc150',.739)
 let fog=motes(root,0,2.761,.191,5.819,2.386,4.571,618)
 for(let i=0;i<8;i++)rays(root,V(-4.742,4.938,-3.561-.23*i),V(1.761+.33*i,.14,1.84-.224*i),i===3?2.131:rnd(.129,.789),.14,'#ffedb7')
 let cushion=shade(root,0,.861,.642,.792,.52,surface+.022),rfoot=shade(root,parking.x,parking.z,1.168,1.08,.621,surface+.022)
 return {root,cushion,rfoot,lit(){
  view.lightV.set(-4.265,5.391,-3.741);view.lightAt(V(-.521,2.017,.851),3.671)
  view.applied='ending';view.sun.intensity=3.213;view.sun.color.set('#ffe2b8');view.sun.shadow.normalBias=.005
  view.hemi.intensity=.769;view.hemi.color.set('#d2e6ff');view.hemi.groundColor.set('#ffd9ad')
  view.fill.intensity=.689;view.fill.position.set(2.61,3.3,2.561);view.fill.color.set('#bddcff')
  view.front.color.set('#ffe4d9');view.front.position.set(-1.29,1.37,3.621);view.front.intensity=.837
  view.scene.environmentIntensity=.477;view.scene.fog.color.set('#c99a94');view.scene.fog.density=.0645
  view.exposure=.939;view.bloom=.382;view.cam.near=.023;view.cam.far=50;view.cam.updateProjectionMatrix()
 },tick(t){fog.material.uniforms.time.value=t
  for(let i=0;i<st.length;i++)st[i].material.opacity=.773+.194*sin(t*2.166+i*.934)
 }}
}
export class Ending{
 constructor(route){
  this.f=route;this.g=route.g;this.view=route.view;this.a=route.g.actors
  this.set=room(route.view);this.set.root.visible=false
 }
 reset(){this.set.root.visible=false}
 enter(m){
  let {g,f,a,view,set}=this
  if(m==='end'){view.iris=1;view.dream=0;return}
  g.fx.reset();g.sound.setMood('soft');g.sound.air=g.sound.rpm=0
  f.sky.root.visible=false;set.root.visible=true;set.lit()
  a.heli.g.visible=a.may.g.visible=a.cody.g.visible=false
  let rose=a.rose,r=a.rocket,e=a.cutie
  rose.attach(view.scene,1);rose.g.position.set(0,0,0);rose.g.rotation.set(0,0,0);rose.play('Idle',0,false,true);rose.headYaw=-.448
  r.attach(view.scene,rocketScale);r.g.position.copy(parking).addScaledVector(Y,2.214);r.g.rotation.set(0,rocketYaw,0,'YXZ')
  r.part('Streamers',true);r.play('Trail',0)
  // One rigid, sleepy pose throughout the human-scale desk scene. Its centre
  // of mass is updated by the box, the paper or Rose's hands.
  e.attach(view.scene,doll);e.pose('Plush',0,0)
  e.talk=e.headPitch=e.headYaw=0;rose.headPitch=0
  g.stage.exhaust.visible=true;g.stage.pilotLight.intensity=.527
  this.set.cushion.visible=false;this.set.rfoot.visible=true
  this.hand=false;this.sprinkle=0;this.t=0;this.rest=null
  view.iris=0;view.dream=1
  g.ui.veil(0)
 }
 // Coordinate system centred on the belly, not the toy's feet.
 centre(p,rotation){
  let e=this.a.cutie.g
  e.quaternion.copy(rotation)
  e.position.copy(p).sub(V(0,1.221,-.036).multiplyScalar(doll).applyQuaternion(rotation))
 }
 settle(t){
  let {view,a,set}=this,{rose,cutie:e,rocket:r}=a,E=e.g,R=r.g
  let fade=range(4.974,5.632,t)
  let tum=range(5.329,6.154,t)
  const pose=(pitch,yaw,tilt)=>new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,tilt,'YXZ'))
  const cabin=pose(-.913,.033,-.113)
  let cradle=R.localToWorld(V(.003,1.284,.092))
  const tilt=R.quaternion.clone().multiply(cabin)
  const rest=this.rest=pose(-1.553,.233,.024)
  let slide=clamp((t-5.157)/1.591)
  let dist=slide<.462?.658*(slide/.462)**1.43:1-.342*((1-slide)/.538)**2.834
  let p=cradle.clone().lerp(landing,dist),z=range(5.596,6.258,t)
  p.y=mix(cradle.y,landing.y,z)
  if(t>5.13&&t<6.704){
   p.y+=.029*sin(fade*PI)+.038*sin(PI*range(6.258,6.504,t))+.009*sin(PI*range(6.504,6.68,t))
   p.z+=.085*sin(PI*dist)
  }
  tilt.slerp(rest,range(5.497,6.585,t))
  tilt.multiply(pose(.128*sin(PI*z)-.085*sin(PI*range(6.258,6.491,t)),.003*sin(t)*sin(PI*fade),.181*sin(PI*tum)))
  this.centre(p,tilt)
  const shadow=set.cushion
  shadow.visible=t>5.17;shadow.position.set(p.x,surface+.02,p.z)
  shadow.rotation.z=-.18
  shadow.material.opacity=.804*range(5.19,5.889,t)/(1+abs(p.y-landing.y)*9)
 }
 after(){
  if(!this.hand)return
  let {a,set,t}=this,{rose,cutie:e}=a
  const L=rose.b.HandL.getWorldPosition(V()),R=rose.b.HandR.getWorldPosition(V()),mid=L.clone().lerp(R,.5)
  // Ease out of the reach onto the moving midpoint of the two wrists.
  let rise=range(.311,.893,this.phase),grip=range(.308,.416,this.phase)
  let q=new T.Quaternion().setFromEuler(new T.Euler(.039,.064,.123,'YXZ'))
  let pos=mid.clone().add(V(-.026*rise,.007+.159*rise,.038+.024*sin(PI*rise)-.075*rise))
  let p=landing.clone().lerp(pos,grip)
  this.centre(p,this.rest.clone().slerp(q,range(.31,.848,this.phase)))
  set.cushion.position.x=p.x;set.cushion.position.z=p.z
  set.cushion.material.opacity=.804/(1+abs(p.y-landing.y)*18)
 }
 tick(dt){
  let {g,f,view,a,set}=this,done=g.mode==='end',t=this.t=done?16.87+g.t:g.t
  set.tick(t)
  const {rose,rocket:r,cutie:e}=a,R=r.g,E=e.g,dt0=t-4.841
  // Thrust eases off before the final drop. Two small bounces on paper.
  let descent=range(1.841,4.536,t),drop=clamp((t-4.501)/.34)
  let height=(1-descent)*(1.728+.077*cos(t*3.237))+.192*(1-drop*drop)
  let bounce=dt0>0&&dt0<.316?4*.068*(dt0/.316)*(1-dt0/.316):0
  bounce+=.013*sin(PI*range(.316,.482,dt0))
  const wobble=dt0>0?Math.exp(-dt0*4.128)*sin(dt0*21.062):0
  R.position.copy(parking).add(V(-.578*(1-descent),height+bounce,.862*(1-descent)+.009*wobble))
  R.rotation.set(.136*(1-descent)*cos(t*3)+.178*wobble+.279*range(4.962,5.354,t)*range(6.14,5.447,t),
   rocketYaw-.467*(1-descent)+.093*(1-descent)*sin(t*2.011),-.14*(1-descent)*cos(t*2.61)+.113*wobble,'YXZ')
  set.rfoot.material.opacity=.671/(1+height*3.113)
  set.rfoot.position.x=R.position.x;set.rfoot.position.z=R.position.z
  g.stage.exhaust.visible=t<4.941;g.stage.exhaust.material.opacity=range(4.91,4.377,t)*.644
  r.part('Streamers',t<4.273)
  if(t>=4.842)r.pose('DoorOpen',clamp(.876*range(4.845,5.302,t)+.114*sin(PI*range(5.198,5.526,t))-.053*sin(PI*range(5.521,5.741,t))),0)
  if(!done){
   if(g.cue(.236))g.sound.fx('eyes')
   if(g.cue(2.117))g.sound.fx('whoosh',.631)
   if(g.cue(4.841)){g.sound.fx('land',.809);g.fx.ring(V(parking.x,surface+.056,parking.z),19,.408,.267)}
   if(g.cue(4.928))g.sound.fx('door',.757)
   if(g.cue(5.153))g.sound.fx('wood',.441)
   if(g.cue(5.489))g.sound.fx('cloth',.511)
   if(g.cue(6.261)){g.sound.fx('cloth',.856);g.sound.fx('paper',.473)}
   if(g.cue(6.779))g.sound.speak('home')
   if(g.cue(9.741))g.sound.fx('cloth',.36)
   if(g.cue(10.364))g.sound.speak('hug')
   if(g.cue(12.689))g.sound.fx('twinkle',.431)
  }
  if(t>1.689&&t<4.493){
   this.sprinkle+=dt
   while(this.sprinkle>.063){
    this.sprinkle-=.063
    let p=R.position.clone().add(V(rnd(-.088,.087),-.136,rnd(-.118,.122)))
    g.fx.puff(p,V(rnd(-.174,.24),-.255,0),.322,.822,.269)
    if(rnd()>.51)g.fx.slip(p,V(rnd(-.358,.384),-.436,rnd(-.52,.629)),.045,1.222,1.36,null,surface+.037)
   }
  }
  const phase=this.phase=clamp((t-8.471)/3.967),turn=range(5.381,6.741,t)
  rose.headYaw=mix(-.677,.012,turn)+.064*range(7.012,7.973,t)*range(9.014,8.21,t)
  rose.headPitch=(-.381*(1-descent)+.318*descent+.125*turn-.068*range(7.16,8.031,t))*range(10.083,8.474,t)
  if(t<8.471)rose.play('Idle',.186)
  else if(t<12.438)rose.pose('Hug',phase,.109)
  else rose.play('Hold',.249)
  this.hand=phase>.306
  if(!this.hand)this.settle(t)
  view.iris=clamp(range(.026,1.036,t)-.982*range(.996,1.187,t)+.982*range(1.19,1.986,t))
  view.dream=1-range(.329,2.422,t)+.143*range(1.126,1.49,t)*range(2.281,1.573,t)
  g.sound.hush=range(.106,1.991,t)
  let shot=(p,q,f,b=8,w=1.54,r=0)=>{view.pose(p,q,g.fitFov(f,w),r);view.blur=b}
  if(t<3.448){
   let u=range(0,3.636,t)
   shot(V(.756-.432*u,1.571+.174*u,3.745),V(-.972,3.121-.087*u,1.109),47.311,6.846,1.506,-.061*(1-u))
  }else if(t<5.05){
   let u=range(3.414,4.846,t)
   shot(V(1.163-.238*u,2.387+.289*u-.042*wobble,4.483-.326*u),V(-.748,2.823-.591*u,.689),34.931,5.681,1.533,.019*wobble)
  }else if(t<7.652){
   let u=range(5.308,6.502,t)
   shot(V(.784+.234*u,2.324+.338*u,2.149+.268*u),V(-.826+.768*u,1.961-.311*u,.775+.128*u),27.257+3.751*u,7.588,1.536,-.039*(1-u))
  }else if(t<11.649){
   let u=range(7.644,9.857,t),up=range(9.59,11.664,t)
   shot(V(.764+.687*u-.413*up,2.697+.287*u-.244*up,3.531-.494*u-.231*up),V(-.088,2.032-.046*u+.237*up,.544-.146*up),36.227+2.113*u-6.982*up,7.344,1.489)
  }else{
   const u=range(11.608,16.561,t),v=t-11.646
   let yaw=rad(34.462-11.718*u+1.562*sin(v*.374)),d=3.396-.392*u
   let q=V(-.059,2.213+.039*u,.446),p=q.clone().add(V(d*sin(yaw),.326+.054*cos(t*.418),d*cos(yaw)))
   shot(p,q,28.264,10.216,1.494)
   view.focus-=.061
  }
  if(t>=16.87&&!done)g.change('end')
 }
}
