import {T,V,C,PI,TAU,sin,cos,abs,clamp,mix,rnd,range,group,mesh,glow} from './engine.js'

// A wave patch rises through the stitched mat. World-space derivatives of
// the displaced surface provide the slopes used by both foam and glints.
const waterVert=`
uniform float time;
uniform float swell;
uniform vec4 splash;
uniform vec3 eddy;
varying float spray;
varying vec3 p;
varying float crown;
varying vec3 wn;
float swellAt(vec2 x){
 float t=time;
 float u=sin(dot(x,vec2(.91,.171))+t*2.29+.48*cos(x.y*1.17+t));
 float v=sin(dot(x,vec2(-.437,1.284))+t*2.51+1.34*sin(x.x*.562+t*1.27));
 float w=sin(dot(x,vec2(2.11,.613))+t*4.47+.719*u);
 return u*.446+v*.31+w*.154+.19*u*v;
}
void main(){
 p=position;
 float ring=distance(p.xz,splash.xy)-splash.z;
 float crests=swellAt(p.xz);
 float swellH=swell*.889;
 p.y=.62+swell*.765+swellH*crests+splash.w*cos(ring*3.164)*exp(-ring*ring*.53);
 float dist=length(p.xz-eddy.xy);
 float band=exp(-pow(abs(dist-1.46),2.)*.67);
 float wake=exp(-dist*.432)*(.31+.22*sin(6.12*dist+time*13.4));
 spray=(band+wake)*eddy.z;
 p.y+=eddy.z*(band*(.844+.36*crests)+wake);
 float hx=swellAt(p.xz+vec2(.076,0.))-swellAt(p.xz-vec2(.076,0.));
 float hz=swellAt(p.xz+vec2(0.,.076))-swellAt(p.xz-vec2(0.,.076));
 wn=normalize(vec3(-hx*swellH,.152,-hz*swellH));
 crown=crests+.94*splash.w*exp(-ring*ring*1.64);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const waterFrag=`
varying vec3 p;
varying float crown;
varying vec3 wn;
uniform float time;
uniform float swell;
uniform float flash;
uniform float mist;
varying float spray;
float hash21(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.113,.134,.129));q+=dot(q,q.yxz+33.33);return fract((q.x+q.y)*q.z);}
float foam(vec2 q){
 vec2 i=floor(q),f=fract(q);f*=f*(3.-2.*f);
 return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1)),f.x),f.y);
}
void main(){
 if(length(p.xz)>29.39+swell*5.)discard;
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 if(n.y<0.)n=-n;
 n=normalize(mix(wn,n,.073+smoothstep(1.26,2.62,crown)*.29));
 vec3 eye=normalize(cameraPosition-p);
 float fine=foam(p.xz*vec2(2.8,4.4)+vec2(time*2.3,time*.46));
 float streak=foam(p.xz*vec2(.7,3.141)+vec2(-time*1.281,time*1.17)+n.xz*.44);
 vec2 ripple=vec2(fine,streak)-.5;
 n.xz+=ripple*.23;n=normalize(n);
 float fresnel=pow(1.-max(0.,dot(eye,n)),3.5);
 vec3 lit=normalize(vec3(-.521,.71,-.42));
 float spec=pow(max(0.,dot(n,normalize(lit+eye))),39.);
 float front=dot(n,lit)*.5+.5;
 vec3 deep=vec3(.003,.017,.057), jade=vec3(.012,.263,.322);
 vec3 color=mix(deep,jade,front*front*(.48+.44*crown+.131*fine));
 color+=vec3(.118,.238,.431)*fresnel+vec3(.829,1.01,1.721)*spec*.878;
 float white=smoothstep(.754,1.001,crown*.867+streak*.31+fine*.183);
 float lace=smoothstep(.674,.731,streak+.183*fine)*(.032+.17*step(.58,fine));
 color=mix(color,vec3(.414,.824,.936),clamp(white+lace,0.,1.));
 color=mix(color,vec3(.469,.833,.982),smoothstep(.23,.997,spray*(fine+streak+.298)));
 color*=.916+flash*1.73;
 float d=distance(cameraPosition,p);
 color=mix(color,vec3(.019,.054,.106),.981*(1.-exp(-mist*mist*d*d*1.886)));
 gl_FragColor=vec4(color,1.);
}`
function rain(parent,un){
 const count=4452,geom=new T.BufferGeometry(),data=[],phase=[]
 for(let j=0;j<count;j++){
  const x=rnd(-29,29),y=rnd(0,30),z=rnd(-29,29),k=rnd(.47,1.19)
  for(let i=0;i<2;i++){
   data.push(x,y,z);phase.push(k,i)
  }
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(data,3))
 geom.setAttribute('weight',new T.Float32BufferAttribute(phase,2))
 const mat=new T.ShaderMaterial({depthWrite:false,transparent:true,uniforms:un,blending:T.AdditiveBlending,
 vertexShader:`
  attribute vec2 weight;
  uniform float time;uniform float swell;
  varying float alpha;
  void main(){
   vec3 p=position;float v=weight.x;
   p.y=mod(p.y-31.*time*v,30.);
   p.x=mod(p.x+time*9.4*v-cameraPosition.x+29.,58.)-29.+cameraPosition.x;
   p.z=mod(p.z+time*1.35*v-cameraPosition.z+29.,58.)-29.+cameraPosition.z;
   p+=vec3(-.162,.541,-.034)*v*weight.y;
   vec4 q=viewMatrix*vec4(p,1.);
   float d=-q.z;
   alpha=swell*v*(1.-.84*weight.y)*smoothstep(.96,2.43,d)*(1.-smoothstep(9.,26.,d))*smoothstep(1.,2.437,p.y);
   gl_Position=projectionMatrix*q;
  }`,
 fragmentShader:`
  varying float alpha;
  void main(){gl_FragColor=vec4(.49,.801,1.,alpha*.654);}
 `})
 const rain=new T.LineSegments(geom,mat)
 rain.frustumCulled=false;parent.add(rain);rain.renderOrder=5
}
// A small number of shared arcs form spray on contact with the surface.
const froth=['#b0eef9','#effdfa','#71ccdf','#508dac','#e9fff6']
export class Squall{
 constructor(a,base){
  this.a=a;this.g=a.g;this.view=a.r.view;this.mat=base
  const o=this.root=group(a.root)
  const un=this.un={time:{value:0},swell:{value:0},flash:{value:0},mist:{value:0},eddy:{value:V()},splash:{value:new T.Vector4(0,0,0,0)}}
  const material=new T.ShaderMaterial({uniforms:un,vertexShader:waterVert,fragmentShader:waterFrag,side:T.DoubleSide})
  const geo=new T.PlaneGeometry(70,70,188,188);geo.rotateX(-PI/2)
  this.ocean=mesh(o,geo,material,0,0,0,false)
  rain(o,un)
  this.t=0;this.ring=-12;this.wind=0;this.amount=0;this.since=-41;this.next=2.09
  this.root.visible=false
 }
 splash(p,force=1){
  const loc=V(p.x,1.37,p.z)
  this.ring=this.t;this.force=force
  this.un.splash.value.set(p.x,p.z,.3,force)
  const {fx,sound}=this.g
  sound.fx('foam',.935*force);sound.fx('thump',.55*force)
  for(let i=0;i<28;i++){
   let a=TAU*(i+rnd(-.17,.17))/28,d=V(cos(a),0,sin(a))
   let point=loc.clone().addScaledVector(d,rnd(.77,1.591)*force)
   let v=d.clone().multiplyScalar(rnd(1.649,5.76));v.y=(i%3===0?5.9:2.45)*force
   fx.puff(point,v,rnd(1.341,3.721)*force,rnd(.713,1.218),.711,'#b5eff9')
   for(let j=0;j<6;j++){
    let vel=v.clone().multiplyScalar(rnd(.882,1.373));vel.y+=rnd(.321,4.763)
    fx.slip(point,vel,rnd(.054,.237),rnd(.721,1.583),14.478,froth[(i+j)%5],1.04,.898)
   }
  }
 }
 begin(){
  this.un.eddy.value.z=0;this.t=0;this.since=-40;this.next=1.213;this.ring=-12;this.root.visible=true
  this.saved={}
  const v=this.view,o=this.saved
  for(let k of ['sun','hemi','fill','front']){
   o[k]=[v[k].color.clone(),v[k].intensity]
  }
  o.fog=v.scene.fog.color.clone();o.haze=v.scene.fog.density;o.ground=v.hemi.groundColor.clone()
  o.exposure=v.exposure;o.background=v.scene.background.clone();o.env=v.scene.environmentIntensity;o.bloom=v.bloom
  this.g.sound.sea(true)
 }
 stop(){
  if(!this.saved)return
  this.inFog(false)
  this.apply(0,0,0)
  this.g.sound.sea(false)
  this.root.visible=false;this.saved=null;this.wind=0
 }
 inFog(active){
  const bg=this.a.r.sky.env.root
  if(active&&!this.flags){
   this.flags=bg.children.filter(o=>!o.isLight).map(o=>[o,o.visible])
   for(const [o] of this.flags)o.visible=false
  }else if(!active&&this.flags){
   for(const [o,value] of this.flags)o.visible=value
   this.flags=null
  }
 }
 apply(u,dense,flash){
  const v=this.view,o=this.saved
  if(!o)return
  this.amount=u
  this.mat.scale.y=1-u*.937
  this.mat.visible=u<.67
  this.un.swell.value=u;this.un.flash.value=flash
  this.un.mist.value=v.scene.fog.density=mix(o.haze,.0196+.0133*dense,u)
  v.scene.fog.color.copy(o.fog).lerp(C('#365a76'),u).multiplyScalar(1+flash*.77)
  v.scene.background.copy(o.background).lerp(C('#081633'),u)
  v.hemi.groundColor.copy(o.ground).lerp(C('#206b86'),u)
  v.scene.environmentIntensity=mix(o.env,.216,u)
  v.bloom=mix(o.bloom,.361,u)
  const light=(key,col,f)=>{
   const [c,e]=o[key];v[key].color.copy(c).lerp(C(col),u);v[key].intensity=mix(e,f,u)
  }
  light('sun','#a6ccff',2.351+flash*4.76);light('fill','#72d5eb',.546+flash*.77)
  light('front','#c5e6ff',.827);light('hemi','#a7bcf6',.647)
  v.exposure=mix(o.exposure,.834,u)
  v.un.squall.value.set(u,dense,flash,this.t)
 }
 tick(dt,value=1,dense=1){
  if(!this.saved)return
  const t=this.t+=dt
  this.un.time.value=t
  if(t>this.next){
   this.since=t;this.next=t+rnd(4.743,7.816)
   this.g.sound.fx('thunder',.619)
  }
  const t0=t-this.since
  const flash=value*(Math.exp(-14*t0)+.52*Math.exp(-Math.abs(t0-.174)*36)+.321*Math.exp(-Math.abs(t0-.268)*11))
  this.inFog(value>=.6104)
  this.apply(value,dense,flash)
  const age=t-this.ring
  this.un.splash.value.z=.09+age*5.728
  this.un.splash.value.w=age>2.1?0:(this.force||1)*range(2.1,0,age)
  this.wind-=dt
  if(this.wind<0){
   const s=this.g.sound
   this.wind=.607
   s.noise(2874,1.612,.117*value,0,.427,1816,.446)
   s.noise(324,1.872,.381*value,0,.341,496,.42)
  }
 }
}
