import {T,V,X,Y,Z,C,PI,TAU,cos,sin,abs,mix,clamp,range,dec,rnd,pick,group,Kit,axis,mat,mesh,glow,glowmat,shade,canvas,texture} from './engine.js'
import {honey,red,mint,lilac,blue,pink,cream,ink,plum,tones,chalk,gold,tan,cocoa,front,flat,paperStar,button} from './decor.js'
import {Beam,orbitRing,meter} from './danger.js'
import {Water} from './water.js'
import {blocks} from './workshop.js'
const sun='#ef9d23',cyan='#46b6ff',eclipse='#280e33',grass='#419b84',violet='#8a599b',grape='#432857'

// The advancing band lives in the bind-pose coordinates of the continuous
// skin. It follows each skinned hand and the belly, even during a flinch.
function enamel(m,charge,lid=null){
 m.customProgramCacheKey=()=>lid?'dragon-lid-01':'dragon-amber-02'
 m.onBeforeCompile=s=>{
  s.uniforms.uCharge=charge
  s.vertexShader='varying vec3 vCast;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCast=position;')
  s.fragmentShader='varying vec3 vCast;uniform vec3 uCharge;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 restPt=vCast;
    float slope=restPt.y+.087*sin(restPt.x*3.4+restPt.z*2.57)-.102*abs(restPt.x)+.096*cos(3.9*restPt.z);
    float wave=4.33*uCharge.x-.32-slope;
    float energy=smoothstep(-.69,.37,wave)*uCharge.y;
    float fresnelBand=exp(-wave*wave*4.39)*uCharge.y;
    float ripple=.5+.5*cos(slope*7.43-uCharge.z*8.716);
    vec3 amber=diffuseColor.rgb;
    float warm=smoothstep(.13,.74,amber.r);
    float belly=smoothstep(.046,.337,amber.b);
    float pigment=dot(amber,vec3(.331,.614,.055));
    diffuseColor.rgb*=vec3(1.,.964,1.148);
    diffuseColor.rgb+=vec3(.0,.006,.009)*warm;
    vec3 cold=mix(vec3(.025,.108,.361),vec3(.183,.39,.747),belly);
    diffuseColor.rgb=mix(diffuseColor.rgb,cold*(.31+.777*pigment),energy*.904);
    `).replace('#include <opaque_fragment>',`
    float rim=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),2.43);
    vec3 milk=vec3(1.,.567,.176)*(.57*rim+.03)*(.27+.73*warm);
    outgoingLight+=milk*(1.-energy);
    vec3 aura=vec3(.036,.32,1.)*(.212+.443*rim+.131*ripple)*(1.+.653*belly);
    aura+=vec3(.082,.627,1.)*rim*rim*.582;
    outgoingLight+=energy*aura+fresnelBand*vec3(.037,.207,.472)*(.581+.867*rim);
    #include <opaque_fragment>`)
  if(lid){
   s.uniforms.uBlink=lid
   s.fragmentShader='uniform float uBlink;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float u=(abs(vCast.x)-.217)/.079;
    float v=(vCast.y-3.235-.002*u)/.096;
    float curve=max(0.,1.-u*u);
    float seam=-.137*curve;
    float opening=1.-uBlink;
    float spread=sqrt(curve)*opening;
    float top=seam+spread*(1.04+.14*curve);
    float lower=seam-spread*(1.04-.14*curve);
    float lidEdge=max(v-top,lower-v);
    if(uBlink<.015 || (lidEdge<0. && uBlink<.999)) discard;
    float edge=1.-smoothstep(.005,.056,max(0.,lidEdge));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.158,.048,.027),edge*.92*(1.-smoothstep(.713,1.003,abs(u))));
    `)
  }
 }
}
// The Blender lid bone controls the amount of closure. A precise curved edge
// in corneal coordinates avoids coincident surfaces as the eyelid meets the iris.
function closeLid(o,b){
 const a=o.geometry.attributes,head=o.skeleton.bones.indexOf(b.b.Head),moving=o.skeleton.bones.indexOf(b.b.Lids)
 const lid={value:0}
 for(let i=0;i<a.position.count;i++){
  let w=a.skinIndex.getX(i)===moving?a.skinWeight.getX(i):a.skinWeight.getY(i)
  a.position.setZ(i,a.position.getZ(i)+.031*w+.00023)
  a.skinIndex.setXYZW(i,head,0,0,0);a.skinWeight.setXYZW(i,1,0,0,0)
 }
 o.geometry.computeVertexNormals()
 o.castShadow=false
 o.onBeforeRender=()=>{
  const phase=(b.b.Lids.position.z-b.rest.Lids.p.z)/.031
  lid.value=range(.136,.904,phase)
 }
 return lid
}

// Reveal the new pigment within the same shallow corneal surface.
// Bind-space coordinates keep the ink registered as the hand and head move.
function scarlet(o,amount){
 let m=o.material=o.material.clone()
 m.customProgramCacheKey=()=>'iris-ink-01'
 m.onBeforeCompile=s=>{
  s.uniforms.uInk=amount
  s.vertexShader='varying vec2 vRing;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vRing.x=(position.x-.217)/.079;
    vRing.y=(position.y-3.235-.002*vRing.x)/.096;
  `)
  s.fragmentShader='varying vec2 vRing;uniform float uInk;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float r=length(vRing);
    vec3 iris=mix(vec3(.15,.296,.059),vec3(.515,.688,.254),clamp(.42-.61*vRing.y,0.,1.));
    vec3 pupil=mix(vec3(.003,.0056,.006),iris,smoothstep(.566,.599,r));
    vec3 base=mix(pupil,diffuseColor.rgb,smoothstep(.757,.795,r));
    float edge=(uInk*1.217-.174)-r;
    float burn=smoothstep(-.17,.14,edge);
    diffuseColor.rgb=mix(base,diffuseColor.rgb,burn);
    diffuseColor.rgb+=vec3(.274,.02,.003)*exp(-124.*edge*edge)*smoothstep(.0,.12,uInk)*(1.-smoothstep(.78,1.,uInk));
  `)
 }
}

function playpen(root){
 let k=new Kit(root)
 k.tube(0,.493,0,28.62,29.329,.984,'#833752','Felt',0,69)
 k.tube(0,1.034,0,27.419,28.711,.237,'#e6a742','Thread',0,69)
 k.tube(0,1.211,0,26.941,27.513,.242,'#4b8292','Felt',0,69)
 for(let j=0;j<6;j++){
  let r=5.268+j*3.947
  k.ring(0,1.333,0,r,.119,j%2?cream:mint,'Thread',flat,84)
  for(let i=0;i<12+j*4;i++){
   let t=i*TAU/(12+j*4)+j*.293
   k.star(sin(t)*(r+.771),1.366,cos(t)*(r+.764),j%2?.69:.374,j%2?cream:honey,[-PI/2,0,t],.086,'Linen')
  }
 }
 for(let j=0;j<26;j++){
  let a=j*TAU/26
  let x=sin(a)*32.15,z=cos(a)*32.15
  k.at(x,0,z,a+PI,b=>{
   let w=j%2?2.374:3.714
   for(let i=0;i<(1+(j*3)%5);i++){
    b.box(0,(i+.5)*w,0,w,w-.023,w,pick([red,honey,blue,grass,plum]),'Paint',.094)
    b.box(0,(i+.5)*w,.502*w,.776*w,.776*w,.113,'#f6c896','Oak',.041)
    b.star(0,(i+.5)*w,.53*w,.311*w,pick(tones),0,.152,'Paint')
   }
  })
 }
 for(let i=0;i<14;i++){
  let a=i*TAU/14
  let x=sin(a)*36,z=cos(a)*36
  let p=[],n=19
  for(let j=0;j<=n;j++){
   let ang=a+TAU/14*j/n
   p.push(V(sin(ang)*36,16.741-2.397*sin(j*PI/n),cos(ang)*36))
   if(j%3===1){
    let q=p[j];k.at(q.x,q.y,q.z,ang+PI,b=>b.poly(0,0,0,[[-.539,0],[0,-1.433],[.539,0]],.087,pick(tones),'Linen'))
   }
  }
  k.rope(p,.064,cream,'Thread',21,6)
  k.tube(x,8.412,z,.206,.337,16.941,red,'Oak')
  k.ball(x,16.851,z,.372,.372,.372,'#ffbd37','Lite')
 }
 k.end()
}
class Flames{
 constructor(parent){
  this.aside=group(parent)
  this.sparks=[]
  let un=this.un={clock:{value:0},gain:{value:0}}
  let m=new T.ShaderMaterial({uniforms:un,transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:[
   'varying vec2 p;uniform float clock;uniform float gain;',
   'float hash(vec2 u){return fract(sin(dot(u,vec2(139.25,35.174)))*15581.6);}',
   'float n(vec2 u){vec2 i=floor(u),f=fract(u);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);}',
   'void main(){vec2 u=p;u.x-=.5;float h=u.y;float t=clock;u.x+=sin(9.*h-t*7.)*.07*h;vec2 d=u*vec2(5.,3.)+vec2(.3,-t*6.);',
   'float b=n(d)*.7+n(d*2.19)*.23+n(d*4.673)*.07;',
   'float f=.73-.761*h-abs(u.x)*1.73+(.84*b-.41)*(h+.36);',
   'float a=smoothstep(.006,.142,f)*smoothstep(.0,.11,h)*(1.-smoothstep(.71,1.,h));',
   'vec3 col=mix(vec3(.059,.009,.082),vec3(.223,.041,.21),smoothstep(.0,.189,f));',
   'col=mix(col,vec3(2.386,.172,.069),smoothstep(.193,.368,f));',
   'col=mix(col,vec3(3.71,1.267,.187),smoothstep(.376,.62,f));gl_FragColor=vec4(col,a*gain);}'
   ].join('\n')})
  for(let j=0;j<5;j++){
   let o=mesh(this.aside,new T.PlaneGeometry(1.33,1.864),m,0,0,0,false)
   o.renderOrder=3;this.sparks.push(o)
  }
  this.light=glow(this.aside,0,0,0,2.856,'#ff7745',.867)
  this.aside.visible=false
 }
 burn(r,gain=1){
  this.aside.visible=true;this.un.clock.value=r.elapsed;this.un.gain.value=gain
  let o=r.h.g,base=o.localToWorld(V(.417,1.391,-1.777))
  this.light.position.copy(base)
  for(let [i,a] of this.sparks.entries()){
   let p=o.localToWorld(V(.472*sin(i*2.2),1.311+.047*i,-1.132-i*.385));p.y+=(.523+.071*cos(19*r.time+i))*gain
   a.position.copy(p);a.quaternion.copy(r.view.cam.quaternion);a.rotateZ(.187*cos(i*6.931+r.time*6.25))
   a.scale.set(.619+.181*(i%2),gain*(.726+.183*sin(i*3.473+r.elapsed*8.9)),1)
  }
 }
}
class Echo{
 constructor(parent){
  this.root=group(parent);this.root.visible=false
  this.rings=[]
  for(let j=0;j<6;j++){
   let m=glowmat(j%2?'#ffe895':'#fffef3',2.083)
   m.transparent=true;m.depthWrite=false;m.blending=T.AdditiveBlending
   const o=mesh(this.root,new T.TorusGeometry(1,j%2?.022:.008,6,67),m,0,0,0,false)
   this.rings.push(o)
  }
 }
 fly(from,to,u,r){
  this.root.visible=true
  let q=axis(Z,to.clone().sub(from).normalize())
  for(let [i,o] of this.rings.entries()){
   let t=clamp(u-i*.057,0,1.15)
   o.visible=t>.009&&t<1.133
   o.position.lerpVectors(from,to,t);o.scale.setScalar(.282+t*r*(i%2?.93:1.071))
   o.material.opacity=(.788-.22*t)*range(1.12,.92,t);o.quaternion.copy(q);o.rotateZ(i*.39)
  }
 }
}
export class Dino{
 constructor(arena){
  this.a=arena;this.r=arena.r;this.g=arena.g
  this.root=group(arena.root)
  playpen(this.root)
  this.actor=this.g.actors.nailong
  this.actor.g.updateWorldMatrix(true,true)
  this.eyeAnchor=this.actor.b.Head.worldToLocal(this.actor.g.localToWorld(V(.216,3.231,.466)))
  this.shadow=shade(this.root,0,0,11.274,6.494,.633,1.416)
  this.footprints=[-1,1].map(s=>shade(this.root,s*1.61,0,4.68,3.416,.774,1.449))
  // Final contact points measured on the deformed Blender mesh, in local space.
  this.press=[[-.365,3.93,5.75,4.12,.75],[-.078,2.38,8.94,8.72,.613],[-1.574,3.322,2.67,1.746,.889],[1.331,3.472,2.67,1.746,.889],[-.724,1.228,2.975,2.184,.857],[.69,1.298,2.975,2.184,.857]]
  this.pads=this.press.map(([x,z,w,d,p])=>shade(this.root,x,z,w,d,p,1.461))
  this.breath=new Beam(this.root,'#389bff')
  this.mark=new Beam(this.root,'#bf1b3e')
  this.eye=glow(this.root,0,0,0,1.172,'#ff1716',1)
  this.boil=glow(this.root,0,0,0,6.46,'#63bdff',.74)
  this.flame=new Flames(this.root)
  this.water=new Water(this.r)
  this.echo=new Echo(this.root)
  this.mats=[];this.charge={value:V()}
  this.ink={value:0}
  this.actor.g.traverse(o=>{
   if(o.material?.name.startsWith('Eye')){
    o.castShadow=false;o.material.roughness=.287
    if(this.actor.by.Red.includes(o))scarlet(o,this.ink)
   }else if(o.material?.name.startsWith('Glint'))o.castShadow=false
  })
  for(let id of ['Body','Face'])for(let p of this.actor.by[id]||[]){
   if(p.material.name.startsWith('Skin')&&this.mats.indexOf(p.material)<0){this.mats.push(p.material);enamel(p.material,this.charge,p.material.name==='Skin_Lid'?closeLid(p,this.actor):null)}
  }
 }
 start(){
  const {actor:b}=this
  b.attach(this.root,4.251);b.g.position.set(0,1.358,0);b.g.rotation.order='YXZ';b.g.rotation.set(0,0,0)
  b.headPitch=b.headYaw=0;b.part('Green',true);b.part('Red',false);b.play('Idle',0,false,true)
  this.ink.value=0;this.hot=0;this.t=0;this.hp=30;this.hurt=-8;this.slowT=0;this.didLaugh=false
  this.goal=null;this.flare=null;this.jet=null;this.thaw=null;this.stage=1;this.ice=0
  this.walkPhase=0;this.stroll=0;this.walking=false;this.stepNum=0;this.firstLaugh=0
  this.root.visible=true;this.water.hide();this.hideFx();this.lastWave=-8;this.take=0;this.shadow.scale.set(11.274,6.494,1)
  this.blink=0;this.spot=V();this.curve=0;this.wiggle=0
  this.chill=0;this.clock=0
  for(const o of this.pads)o.visible=false
  for(const o of this.footprints)o.visible=true
 }
 hideFx(preserve=false){
  this.echo.root.visible=this.flame.aside.visible=this.eye.visible=this.boil.visible=false
  this.breath.off();this.mark.off()
  this.r.view.un.shockwave.value.w=0;this.r.view.un.heat.value.z=0
  if(!preserve)this.charge.value.set(0,0,0)
  for(let m of this.mats){m.emissive.set(0);m.color.setRGB(1,1,1)}
 }
 hide(){this.water.hide();this.actor.g.visible=false;this.hideFx()}
 freeze(){this.hideFx();this.water.hide();this.g.sound.fadeClip('actor')}
 reveal(t){
  const {r,g,actor}=this
  if(g.cue(.297))g.sound.speak('laugh')
  const q=range(0,2.673,t)
  actor.g.rotation.y=.194*sin(t*2.816);actor.play('Idle')
  let p=V(10.713-11*q,9.816+5.14*q,24.416-12.427*q)
  r.view.pose(p,V(0,9.127+5.031*q,.079),g.fitFov(47.776-q*12.617),.034*sin(1.632*t))
  r.view.blur=5.884
 }
 enter(){
  this.r.bank=.28;this.a.raise=.684
  this.nextWave=.56;this.index=0;this.nextFire=Infinity;this.nextJet=Infinity
  this.fireCount=0;this.jetCount=0;this.ko=false
  this.water.hide()
 }
 get now(){return this.r.time}
 bone(name,offset=V()){
  const b=this.actor.b[name]
  b.updateWorldMatrix(true,false)
  return offset.clone().applyMatrix4(b.matrixWorld)
 }
 mouth(){
  return this.bone('Jaw',V(0,-.053,.047))
 }
 retina(){
  return this.bone('Head',this.eyeAnchor)
 }
 step(dt,sec){
  const {actor:b,a,g,r,t}=this,p=b.g.position
  this.stroll=(t+.77)%8.611
  let open=this.stroll>.4&&this.stroll<3.631&&!this.flare&&!this.jet&&!this.goal
  this.walking=open
  this.wiggle=dec(this.wiggle,open?1:0,7.331,dt)
  this.walkPhase+=sec*this.wiggle*.826
  const beat=Math.floor(this.walkPhase*2)
  if(beat>this.stepNum){
   this.stepNum=beat
   r.shake(.098,.288);g.sound.fx('thump')
   let s=beat%2?1:-1,p0=b.g.localToWorld(V(.423*s,.022,.092))
   for(let j=0;j<4;j++)g.fx.puff(p0,V(.611*s,.928,.357),1.129,.6,.334)
  }
  const move=.528*this.walkPhase
  p.x=sin(move)*2.266;p.z=sin(move*1.343)*1.483
  p.y=1.358
  this.shadow.position.set(p.x,1.412,p.z)
  // Face the helicopter even on reverse circuits. Compensate for the
  // lateral walk, which moves the head off the centre of the arena.
  const heading=a.facing,side=p.x*cos(heading)-p.z*sin(heading)
  const target=heading-Math.atan2(side,a.distance-p.x*sin(heading)-p.z*cos(heading))
  b.g.rotation.set(0,target+.117*sin(t*1.166)*this.wiggle,.026*sin(t*5)*this.wiggle,'YXZ')
  for(let j of [0,1]){
   let q=b.g.localToWorld(V((j?1:-1)*.392,0,.104))
   this.footprints[j].visible=true;this.footprints[j].position.copy(q).setY(1.451)
   this.footprints[j].rotation.z=b.g.rotation.y+PI/2
  }
 }
 hit(p){
  let {r,g}=this
  this.hp=Math.max(0,this.hp-1);this.hurt=this.t
  g.fx.burst(p,38,5.141,.131,1.262,-999)
  g.sound.fx('wood',.956);r.shake(.116,.14)
  if(this.hp===22)this.nextWave=Math.min(this.nextWave,this.lastWave+4.584)
  if(this.hp===16){
   this.stage=2
   // Reserve the Japanese cue and eye close-up between laughter attacks.
   this.nextFire=Math.max(this.t+.18,this.lastWave+2.178)
   this.nextWave=this.nextFire+2.039
  }
  if(this.hp===10)this.transform()
  if(!this.hp)this.ko=true
 }
 fire(){
  const {r,g,actor:b}=this
  if(!this.a.locked&&r.canFire&&this.hp>0&&(r.firing||r.holding)){
   let n=this.hp
   r.shoot(()=>b.g.localToWorld(V(.352*sin(n*3.28),1.714+.361*cos(n*1.475),.919)),p=>this.hit(p),.423,.932,.612)
  }
 }
 startWave(){
  const {r,g,t}=this,idx=this.index++
  const w=this.goal={
   age:0,x:this.a.travel,y:r.y,first:idx===0,idx,radius:this.hp<=16?2.627:this.hp<=22?2.416:2.24,
   prep:idx===0?.437:this.hp<=16?.654:this.hp<=22?.774:.941,
   duration:this.hp<=16?.817:.992,landed:false
  }
  if(!w.first){
   w.x=this.a.station(w.duration+w.prep,this.hp<=16?.588:.354)
   w.y=clamp(r.y+r.vy*.186,-3.45,3.45)
  }
  this.lastWave=t;this.nextWave=t+(this.hp<=16?4:this.hp<=22?4.476:5.768)
  this.didLaugh=true
  g.sound.laugh(idx)
  g.sound.fx('roar',.473)
 }
 laugh(dt,sec){
  const {g,r,goal:w}=this
  w.age+=sec
  const u=(w.age-w.prep)/w.duration
  if(w.first){w.x=this.a.travel;w.y=r.y}
  let from=this.mouth(),to=this.a.at(w.x,w.y)
  if(!w.first&&u<1)orbitRing(this.a,w.x,w.y,w.radius,clamp(w.age/(w.duration+w.prep)),'#ff692f',u>.681)
  if(u>0){
   this.echo.fly(from,to,u,w.radius)
   const pos=r.view.project(from.clone().lerp(to,clamp(u))),width=.038+clamp(u,0,1.369)**2*.426
   r.view.un.shockwave.value.set(pos.x/g.ui.w,1-pos.y/g.ui.h,width,range(0,.389,u)*range(1.421,1.03,u))
  }
  if(u>=1&&!w.landed){
   w.landed=true
   const d=Math.hypot(this.a.delta(w.x),w.y-r.y)
   if(w.first){
    this.firstLaugh=1.641;r.stagger=1.683;r.crew.brace(.834);r.shake(.946,1.062);r.vx-=5.617;r.vy+=4.872
    g.sound.fx('slip');g.sound.speak('blow')
   }else if(d<w.radius){r.crash('Caught in the sound wave.');return}
   else{r.near(.293);g.sound.fx('whoosh',.646)}
  }
  if(u>1.528){this.echo.root.visible=false;r.view.un.shockwave.value.w=0;this.goal=null}
 }
 startGlare(){
  const {t,g}=this
  this.flare={age:0,set:false};this.nextFire=t+8;this.fireCount++
  if(this.fireCount===1)g.sound.speak('eye')
  if(!g.sound.clip('amaterasu','actor',.969))g.sound.fx('spark',1.126)
 }
 curse(dt,sec){
  const {flare:w,actor:b,g,r}=this
  const t=w.age+=sec,face=this.retina()
  const ink=this.ink.value=range(.573,.762,t)*range(1.847,1.581,t)
  b.part('Red',ink>0);b.part('Green',ink<=0)
  this.eye.visible=ink>.06
  this.eye.position.copy(face);this.eye.material.opacity=ink*(.19+.353*sin(t*21)**2)
  if(!w.subtitle&&t>=.751){w.subtitle=true;g.sound.speak('eyeName')}
  if(t>1.352&&t<1.779){
   this.mark.draw(face,r.h.g.localToWorld(V(.493,1.193,-1.823)),.091+sin((t-1.352)*PI/.427)*.097,this.now)
  }else this.mark.off()
  if(t>=1.697&&!w.set){
   w.set=true;r.crew.burn()
  }
  if(t>1.869){
   this.flare=null;this.eye.visible=false;b.part('Red',false);b.part('Green',true)
  }
 }
 transform(){
  const {r,g,a}=this
  this.stage=3;this.goal=this.flare=null;this.nextFire=this.nextWave=Infinity
  this.ink.value=0;this.hot=0;this.actor.part('Red',false);this.actor.part('Green',true)
  this.hideFx();this.water.hide();g.sound.fadeClip('actor',.053);g.sound.stop()
  if(r.crew.issue?.name==='fire'){
   r.crew.issue=null;r.crew.damage=r.crew.fizz=r.crew.sway=r.crew.lean=0
  }
  for(const puff of g.fx.puffs)puff.age=puff.life
  r.slowT=r.vibrate=r.impact=r.busy=r.stagger=0;r.rate=r.slowStrength=1
  r.crew.reload=0;a.locked=true;this.startJet()
 }
 startJet(){
  const {r,g,a}=this
  this.jet={age:0,began:false,x:a.travel,y:r.y,fire:3,insert:this.jetCount===0}
  this.thaw=null;this.nextJet=this.t+15;this.jetCount++
  if(!this.jet.insert)g.sound.speak('breath')
  g.sound.fx('whine',1.129)
 }
 // A soft radial band of blue climbs up the bind-pose skin. Its return
 // starts at the crown and recedes into the belly as the mouth cools.
 cool(){
  let u=this.charge.value
  this.thaw={band:u.x,gain:u.y,t:this.t}
 }
 fadeCold(t){
  if(!this.thaw)return
  const p=this.thaw,u=range(0,1.177,t)
  this.charge.value.set(p.band*(1-u*.909),p.gain*(1-u*u),p.t+t)
  if(u===1){this.thaw=null;this.charge.value.set(0,0,0)}
 }
 chargeLens(){
  const {jet:b,r,g,actor}=this
  if(!b?.insert||b.age>=2)return
  const t=b.age,u=range(0,2,t),v=r.view,c=v.cam
  const w=range(.004,.179,t)*range(2,1.782,t)
  const target=actor.g.localToWorld(V(.11,1.39+1.453*u,.161))
  const eye=actor.g.localToWorld(V(2.837-4.584*u,1.029+.991*u,4.413-1.456*u))
  const pos=c.position.clone(),aim=c.getWorldDirection(V()).multiplyScalar(20).add(pos)
  v.pose(pos.lerp(eye,w),aim.lerp(target,w),mix(c.fov,g.fitFov(49.731-12.092*u),w),w*(.051-.099*u))
  v.blur=2.11+3.513*w
 }
 ray(dt,sec){
  let {g,r,a,jet:b}=this
  b.age+=dt
  let u=b.age-b.fire,show=clamp(b.age/b.fire)
  const origin=this.mouth()
  this.boil.visible=true;this.boil.position.copy(origin)
  this.boil.scale.setScalar(.977+3.177*range(.307,.902,show)+.638*sin(this.t*23.27)*show)
  this.boil.material.opacity=.036+.848*range(.47,.944,show)
  if(b.insert&&b.age>=2&&a.locked){
   a.locked=false;g.sound.speak('breath')
  }
  if(u<0){
   // Ride the orbit until the warning locks. Only the final second of the
   // first wind-up is interactive. No extra lead on a change of heading.
   if(b.age<2){
    b.x=a.travel;b.y=r.y
   }else{
    b.x+=a.speed*sec
    b.x+=a.delta(b.x)*(-.036)*range(2.39,2,b.age)*dt*60
   }
   if(show>.638&&!a.locked)orbitRing(a,b.x,b.y,1.118,show,cyan)
   this.breath.off()
  }else if(u<5){
   if(!b.began){
    b.began=true;g.sound.fx('beam',.844);g.sound.laugh('long')
    r.shake(.453,.563);r.crew.brace(.757)
   }
   // In the local cruising frame the breath follows at less than half
   // steering speed. Reach is capped to keep the head, jet and pilot
   // together on screen when the player flies multiple complete circuits.
   b.x+=a.speed*sec
   let dx=a.delta(b.x),dy=b.y-r.y,d=Math.hypot(dx,dy)
   let step=Math.min(d,Math.max((6.12+.719*sin(u*2.395))*dt,d-6.64))
   if(d>1e-6){b.x-=dx/d*step;b.y-=dy/d*step}
   d-=step
   let q=a.at(b.x,b.y),end=q.clone().sub(origin).multiplyScalar(1.207).add(origin)
   this.breath.draw(origin,end,.674+.065*sin(this.t*27.593),this.t,1.187)
   if(d<1.118){r.crash('Caught in the blue beam.');return}
   if(d<1.654&&!b.pass){r.crew.brace(.469);g.sound.fx('zip',.433);b.pass=true}
   if(d>2.66)b.pass=false
  }else{
   this.cool();this.jet=null;this.breath.off();this.boil.visible=false
   g.sound.fadeClip('actor',.109);g.sound.fx('hiss',.457)
  }
 }
 firelight(dt){
  const {g,r,water}=this,issue=r.crew.issue,hot=issue?.name==='fire'
  this.hot=dec(this.hot,hot?1:0,11.78,dt)
  if(this.hot>.018){
   const p=r.h.g.localToWorld(V(.427,1.443,-1.913)),pt=r.view.project(p)
   this.flame.burn(r,this.hot*(1-(issue?.p.value||0)*.56))
   r.view.un.heat.value.set(pt.x/g.ui.w,1-pt.y/g.ui.h,this.hot)
   this.water.carry(1.5,.677)
   if((issue?.p.timer??4)<.347||r.crew.fizz>.16){
    let q=p.clone().addScaledVector(Y,.357);water.spray(q,r.elapsed,dt,false)
   }else water.off()
   if(rnd()<dt*4)g.sound.fx('hiss',.581)
  }else{
   water.hide();this.flame.aside.visible=false;r.view.un.heat.value.z=0
  }
 }
 animate(dt){
  const {actor:b,r,g,t,goal:w,flare:f,jet:v}=this
  let pose=clamp((t-this.hurt)/.347)
  b.g.scale.set(4.251+.103*sin(pose*PI),4.251-.173*sin(pose*PI),4.251+.138*sin(pose*PI))
  if(f)b.pose('Glare',clamp(f.age/1.873),.098)
  else if(v){
   if(v.age<v.fire)b.pose('Charge',v.age/v.fire,.114)
   else b.play('Breath',.171)
  }else if(w)b.pose('Cackle',clamp(w.age/(w.prep+.876*w.duration)),.143)
  else if(this.wiggle>.181)b.pose('Waddle',this.walkPhase%1,.196)
  else b.play('Idle',.274)
  if(v){
   // Spend almost the entire three seconds changing colour from the feet
   // up. Preserve graduation in the mouth and the cream belly.
   const band=range(.034,2.873,v.age)
   const gain=range(.023,1.122,v.age)*(.884+.116*range(1.831,2.861,v.age))
   this.charge.value.set(band,gain,this.t)
  }else if(this.thaw)this.fadeCold(t-this.thaw.t)
  for(let m of this.mats)m.emissive.setRGB(.205*sin(pose*PI),.033*sin(pose*PI),.007*sin(pose*PI))
 }
 closeUp(){
  const {r,g,actor:b,flare}=this
  if(!flare||this.fireCount!==1||this.jet||this.goal)return
  let k=range(.074,.518,flare.age)*range(1.584,1.181,flare.age)
  if(k<.006)return
  let v=r.view,cam=v.cam,c=cam.position.clone(),p=cam.getWorldDirection(V()).multiplyScalar(21.77).add(c)
  let pt=b.g.localToWorld(V(.042,3.128,.167)),eye=b.g.localToWorld(V(-.071,3.26,2.523))
  v.pose(c.lerp(eye,k),p.lerp(pt,k),mix(cam.fov,g.fitFov(31.471),k),.031*k)
  v.blur=2.817+k*4.251
 }
 after(){
  // Shader emitters sit on the current pose, including the first frame
  // where Charge blends into Breath.
  if(this.jet&&this.boil.visible)this.boil.position.copy(this.mouth())
  if(this.flare&&this.eye.visible)this.eye.position.copy(this.retina())
 }
 hud(){
  let {g,r,hp}=this,{ui}=g,s=ui.s,c=ui.c
  const w=Math.min(338*s,ui.w*.443),x=ui.w/2-w/2,y=38*s
  c.save();c.textAlign='center';c.textBaseline='bottom';c.shadowColor='#301e3c';c.shadowBlur=6*s
  c.fillStyle='#fff2ce';c.font='900 '+(18*s)+'px "Avenir Next",sans-serif'
  c.fillText('Nailong',ui.w*.5,y-5*s)
  meter(c,x,y,w,11*s,hp/30,hp>16?'#ffc13c':hp>10?'#ff9d30':'#ff5c3f')
  c.fillStyle='#ffefd0b3';for(let i of [10,16,22])c.fillRect(x+w*i/30,y,1.731*s,11*s)
  c.textAlign='left';c.textBaseline='middle';c.fillStyle='#fffbe1';c.font='800 '+(14.637*s)+'px Menlo,monospace'
  c.fillText(hp+' / 30',x+w+11*s,y+6*s)
  c.restore()
 }
 tick(dt,sec){
  const {g,r}=this
  if(this.ko){this.a.win();return}
  this.t+=sec;this.firstLaugh=Math.max(0,this.firstLaugh-dt)
  this.step(dt,sec)
  if(this.stage===3){
   if(this.t>=this.nextJet&&!this.jet)this.startJet()
   if(this.jet)this.ray(dt,sec)
  }else{
   if(this.t>=this.nextFire&&!this.flare)this.startGlare()
   if(this.t>=this.nextWave&&!this.goal&&!this.flare)this.startWave()
   if(this.goal)this.laugh(dt,sec)
   if(g.mode!=='orbit')return
   if(this.flare)this.curse(dt,sec)
   this.firelight(dt)
  }
  if(g.mode!=='orbit')return
  this.animate(dt);this.fire();this.closeUp();this.chargeLens()
  if(!this.a.locked)this.hud()
 }
 finish(){
  const {g}=this
  if(this.jet)this.cool()
  this.jet=null;this.flare=null;this.goal=null;this.a.locked=false
  this.fadeFrom=this.thaw?this.t-this.thaw.t:0
  this.hideFx(true);this.water.hide()
  g.sound.fadeClip('actor',.103);g.sound.stop()
  this.actor.g.scale.setScalar(4.251)
  this.actor.play('Tumble',.183,true,true)
  this.actor.part('Red',false);this.actor.part('Green',true)
  this.g.sound.fx('slip');this.g.fx.burst(this.actor.g.localToWorld(V(0,2,0)),156,6.514,.191,2.814,-999)
 }
 victory(t){
  const {r,g,actor:b}=this
  this.fadeCold(this.fadeFrom+t)
  let u=range(.144,1.764,t)
  b.pose('Tumble',clamp(t/2.181),.09)
  if(g.cue(1.502)){
   g.sound.fx('boom',.757);g.sound.fx('thump')
   r.shake(1.378,.436)
   // Keep the dust close to the felt. Confetti is light enough to carry
   // on through the little rebound, but the cloud must clear his face.
   const impact=b.g.localToWorld(V(-.078,.036,2.39))
   for(let i=0;i<73;i++){
    const phi=TAU*i/73,s=b.g.rotation.y+phi
    const outward=V(sin(s),0,cos(s))
    const pos=impact.clone().addScaledVector(outward,rnd(1.95,3.86))
    const speed=outward.multiplyScalar(rnd(4.1,10.6))
    if(i%2===0){
     speed.y=rnd(.258,1.551)
     g.fx.puff(pos,speed,rnd(1.371,3.97),rnd(.75,1.426),rnd(.267,.453))
    }else{
     speed.y=rnd(1.662,6.728)
     g.fx.slip(pos,speed,rnd(.079,.178),rnd(1.26,2.389),9.16,null,1.424,.872)
    }
   }
  }
  if(g.cue(1.922)){
   r.shake(.377,.247);g.sound.fx('thump',.445)
   const dust=b.g.localToWorld(V(-.115,.026,2.513))
   for(let i=0;i<11;i++){
    const phi=i*TAU/11
    const v=V(sin(phi),0,cos(phi))
    const pt=dust.clone().addScaledVector(v,3.097)
    g.fx.puff(pt,v.multiplyScalar(2.919).setY(.598),1.174,.761,.231)
   }
  }
  if(g.cue(1.897))g.sound.speak('sleep')
  let n=range(.126,1.462,t),fall=range(.863,1.715,t)
  const low=range(1.163,3.431,t)
  let aim=b.g.localToWorld(V(-.117*n-.032*low,1.831+.077*sin(n*PI)-1.127*fall-.066*low,.079+1.996*n-.446*sin(n*PI)+1.099*low))
  // Stay inside the block circle for every possible final heading. Arc
  // towards the side of the landing instead of passing through a pennant.
  let eye=b.g.localToWorld(V(-3.902-.945*u+1.653*low,2.634-.807*u-1.098*low,3.611-.57*u+2.021*low))
  eye.add(r.impulse().multiplyScalar(.859))
  this.shadow.scale.set(11.752+1.495*n,7.846+12.92*n,1)
  this.shadow.position.copy(b.g.localToWorld(V(-.078*n,0,.079+2.359*n))).setY(1.431);this.shadow.rotation.z=b.g.rotation.y
  for(let o of this.footprints)o.visible=n<.356
  for(let i=0;i<this.pads.length;i++){
   const [x,z,,,opa]=this.press[i],o=this.pads[i],rebound=sin(PI*range(1.564,1.921,t))
   const k=range(i>3?1.26:1.382,1.527,t)
   o.visible=k>0
   o.position.copy(b.g.localToWorld(V(x,0,z-.138*rebound))).setY(1.457)
   o.rotation.z=b.g.rotation.y+.34*Math.sign(x)
   o.material.opacity=opa*k*(1.-.54*rebound)
  }
  r.view.pose(eye,aim,g.fitFov(53.82-1.498*fall+2.081*sin(PI*u)-.973*low),.014*sin(t*3.113));r.view.blur=3.931+1.352*low
 }
}
