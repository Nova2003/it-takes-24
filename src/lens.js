import {T,C,V,PI,TAU,clamp,mix,rnd,group} from './engine.js';
const vertex=`
varying vec2 vUv;
void main(){
 vUv=uv;
 gl_Position=vec4(position.xy,0.,1.);
}`
const common=`
varying vec2 vUv;
uniform sampler2D sceneTex;
uniform sampler2D zTex;
uniform vec2 size;
uniform vec4 optics;
uniform float time;
uniform float otherFocus;
float centerX(float x){return otherFocus>0.?(x<.5?.25:.75):.5;}
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float dAt(vec2 p){
 float z=texture2D(zTex,p).x;
 return optics.x*optics.y/(optics.y-z*(optics.y-optics.x));
}
const mat2 GOLD=mat2(-.737369,.67549,-.67549,-.737369);
`
const aoSource=common+`
uniform float projected;
vec3 viewAt(vec2 p){
 vec2 texel=clamp(floor(p*size),vec2(0.),size-1.);
 float raw=texelFetch(zTex,ivec2(texel),0).x;
 float z=optics.x*optics.y/(optics.y-raw*(optics.y-optics.x));
 return vec3((texel+.5-size*vec2(centerX(p.x),.5))/projected,-1.)*z;
}
void main(){
 vec2 uv=(floor(vUv*size)+.5)/size;vec3 P=viewAt(uv);
 float depth=-P.z;
 vec2 px=1./size;
 vec3 dxp=viewAt(uv+vec2(2.*px.x,0.))-P;
 vec3 dxm=P-viewAt(uv-vec2(2.*px.x,0.));
 vec3 dyp=viewAt(uv+vec2(0.,2.*px.y))-P;
 vec3 dym=P-viewAt(uv-vec2(0.,2.*px.y));
 vec3 n=normalize(cross(abs(dxp.z)<abs(dxm.z)?dxp:dxm,abs(dyp.z)<abs(dym.z)?dyp:dym));
 float reach=clamp(depth*.044,.066,.49);
 float radius=min(41.,reach*projected/depth);
 float theta=6.283185*hash(gl_FragCoord.xy);
 vec2 dir=vec2(cos(theta),sin(theta));
 float occ=0.;
 for(int j=0;j<12;j++){
  float t=(float(j)+.91)/12.;
  vec3 v=viewAt(uv+dir*px*(1.55+radius*t*t))-P;
  float dist=length(v);
  occ+=max(0.,dot(n,v)/(dist+.000001)-.093)*(1.-smoothstep(.14,1.,dist/reach));
  dir=GOLD*dir;
 }
 float vis=clamp(1.-occ*.159,.46,1.);
 gl_FragColor=vec4(vis,depth,0.,1.);
}`
const bloomSource=common+`
void main(){
 vec3 c=vec3(0.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
   vec3 s=texture2D(sceneTex,vUv+vec2(float(i),float(j))*1.55/size).rgb;
   float y=max(s.r,max(s.g,s.b));
   c+=s*smoothstep(.73,2.11,y);
 }
 gl_FragColor=vec4(c/9.,1.);
}`
const blurSource=`
uniform sampler2D image;uniform vec2 axis;
varying vec2 vUv;
void main(){
 vec3 c=texture2D(image,vUv).rgb*.19648255;
 c+=(texture2D(image,vUv+axis*1.4117647).rgb+texture2D(image,vUv-axis*1.4117647).rgb)*.29690696;
 c+=(texture2D(image,vUv+axis*3.29411765).rgb+texture2D(image,vUv-axis*3.29411765).rgb)*.0944704;
 c+=(texture2D(image,vUv+axis*5.17647059).rgb+texture2D(image,vUv-axis*5.17647059).rgb)*.01038136;
 gl_FragColor=vec4(c,1.);
}`
const colorSource=common+`
uniform sampler2D bloom;
uniform sampler2D ambient;
uniform vec3 look;
uniform float dream;
uniform float iris;
uniform vec4 shockwave;
uniform vec3 heat;
uniform float grain;
uniform vec4 squall;
float cloud(vec2 p) {
 vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
}
uniform vec2 sun;
uniform mat4 cameraBasis;
uniform mat4 secondBasis;
uniform float projected;
uniform float stageLight;
// Coordinates on the table as projected through the two windows. A narrow
// mullion has a softer penumbra than the outline of the whole patch of sun.
vec2 shaft(vec3 world){
 vec2 v=world.xz-vec2(1.243,-.867)*world.y;
 return mat2(.572,.820,.820,-.572)*v;
}
float windowLight(vec2 s,float softness){
 float shape=1.-smoothstep(3.68-softness,5.75+softness,abs(s.x-.45));
 float ribs=abs(fract((s.x+.998)/3.28)-.5)*3.28;
 float shade=abs(s.y+3.56);
 float stripe=1.-smoothstep(.03,.421+softness,ribs);
 float crossbar=1.-smoothstep(.12,.623+softness,shade);
 return shape*(1.-.51*stripe)*(1.-.463*crossbar)*smoothstep(-10.1,-6.934,s.y);
}
vec3 daylight(vec3 base,vec2 uv,float depth){
 mat4 opticsBasis=(otherFocus>0.&&uv.x>=.5)?secondBasis:cameraBasis;
 vec3 ray=mat3(opticsBasis)*vec3((uv-vec2(centerX(uv.x),.5))*size/projected,-1.);
 vec3 eye=opticsBasis[3].xyz;
 vec3 world=eye+ray*depth;
 float bright=max(base.r,max(base.g,base.b));
 float weight=1.-smoothstep(1.14,3.36,bright);
 if(stageLight<.5){
  vec2 span=shaft(world);
  float veil=smoothstep(9.,29.,depth);
  float direct=windowLight(span,.119);
  vec3 shape=mix(vec3(.549,.594,.737),vec3(1.149,1.039,.941),direct);
  // Keep the purple edge light from the fairy lights in the castle walls.
  float edge=smoothstep(3.,8.,-world.z)*exp(-abs(world.y-.62)*.586);
  shape+=edge*vec3(.066,.0,.189);
  base*=mix(vec3(1.),shape,weight*(1.-veil*.842));
  vec2 a=shaft(eye);
  float density=0.;
  for(int i=0;i<6;i++){
   float f=(float(i)+.52)/6.;
   float d=f*min(16.,depth);
   vec2 spot=mix(a,span,d/depth);
   density+=windowLight(spot,.317)*smoothstep(-4.,4.611,spot.y);
  }
  float incidence=max(dot(normalize(ray),vec3(.721,.461,-.518)),0.);
  float gold=pow(incidence,4.);
  base+=min(1.,depth*.089)*vec3(1.,.584,.259)*density*(.0021+.0467*gold);
 }else if(stageLight<1.5){
  float back=1.-smoothstep(24.,108.,depth);
  float shade=1.-smoothstep(-1.01,.314,sin(.253*world.z-.078*world.y-.122*world.x));
  shade*=1.-smoothstep(2.,11.,world.y);
  base*=mix(vec3(1.),vec3(.681,.742,.878),shade*weight*back);
 }
 return base;
}
vec3 filmic(vec3 c){
 // a gentle highlight shoulder with honey shadows
 return clamp((c*(2.22*c+.067))/(c*(2.18*c+.71)+.205),0.,1.);
}
void main(){
 vec2 uv=vUv;vec2 pos=uv-.5;
 if(shockwave.w>.0001){
  vec2 delta=uv-shockwave.xy;
  float r=length(delta*vec2(size.x/size.y,1.));
  float x=r-shockwave.z;
  float u=sin(x*135.)*exp(-x*x*157.)+.71*sin((x+.16)*99.)*exp(-(x+.16)*(x+.16)*106.);
  uv+=delta/max(r,.015)*u*.0175*shockwave.w;
 }
 if(heat.z>.0001){
  vec2 d=uv-heat.xy;
  float q=exp(-dot(d,d)*58.)*heat.z;
  uv+=vec2(sin(d.y*110.+time*17.),cos(142.*d.x-time*11.))*.0047*q;
 }
 float depth=dAt(uv),focus=(otherFocus>0.&&uv.x>=.5)?otherFocus:optics.z;
 if(otherFocus>0.)pos.x=1.76*(uv.x-centerX(uv.x));
 float n=hash(gl_FragCoord.xy+fract(time)*617.);
 float coc=clamp(abs(1.-focus/depth)-.092,0.,1.);
 float disk=min(size.y*.019,coc*optics.w*.001*size.y+dream*size.y*.017);
 vec3 c=texture2D(sceneTex,uv).rgb;
 vec2 px=1./size;
 if(disk>.7){
  vec2 dr=vec2(cos(6.28*n),sin(6.28*n));
  vec3 accum=c*.95;float weight=.95;
  for(int i=0;i<14;i++){
   vec2 st=uv+dr*sqrt((float(i)+.55)/14.)*disk*px;
   vec3 sampleCol=texture2D(sceneTex,st).rgb;
   float w=.93+.3*min(3.,max(sampleCol.r,max(sampleCol.b,sampleCol.g)));
   if(depth>focus&&dAt(st)<depth*.81&&dream<.2)w*=.14;
   accum+=w*sampleCol;weight+=w;dr=GOLD*dr;
  }
  c=mix(c,accum/weight,smoothstep(.7,1.5,disk));
 }
 if(look.z>.01){
  vec2 k=px*1.41;float ao=.0,weights=.0;
  for(int i=0;i<6;i++){
   vec2 dir=vec2(cos(float(i)*2.39),sin(float(i)*2.39));
   vec2 s=texture2D(ambient,uv+dir*k*(.31+float(i)*.257)).rg;
   float w=1./(.003+abs(s.y-depth)/max(depth,.1));
   ao+=s.r*w;weights+=w;
  }
  c*=mix(1.,ao/weights,look.z*max(.08,1.-disk*.12));
 }
 c=daylight(c,uv,depth);
 vec3 gl=texture2D(bloom,uv).rgb;
 c+=gl*look.y;
 vec2 ds=uv-sun;ds.x*=size.x/size.y;
 c+=vec3(.358,.214,.084)*smoothstep(-.9,.4,sun.y)*exp(-dot(ds,ds)*5.4)*.395;
 if(squall.x>.0001) {
  vec2 st=(uv-.5)*size/projected;
  vec3 ray=normalize(mat3(cameraBasis)*vec3(st,-1.));
  float t=squall.w;
  vec2 wind=(ray.xz+vec2(ray.y*.381,ray.y))*4.41+vec2(t*.426,-t*.126);
  float puffs=.537*cloud(wind)+.294*cloud(wind*2.76-t*.12)+.169*cloud(wind*6.141);
  float mass=smoothstep(14.,34.,depth+puffs*3.);
  float horizon=1.-smoothstep(.021,.774,abs(ray.y+.089));
  vec3 bank=mix(vec3(.012,.022,.047),vec3(.079,.177,.254),horizon*(.322+puffs*.806));
  bank*=1.+squall.z*1.264;
  float veiling=smoothstep(4.,23.,depth)*.084;
  c=mix(c,c*vec3(.828,.937,1.015),squall.x);
  c=mix(c,bank,squall.x*(mass*(.024+.148*squall.y)+veiling));
  c+=squall.x*squall.z*vec3(.069,.123,.186)*smoothstep(2.,18.,depth);
  c*=1.-.212*squall.x;
  float a=ray.y*.47+.5;
  vec3 highSky=vec3(.006,.012,.032)+vec3(.13,.218,.321)*puffs*puffs;
  highSky*=.718+.562*horizon+squall.z*1.78;
  float bolt=abs(st.x-.277-.021*sin(st.y*37.+14.)-.041*cloud(st*vec2(11.,36.))-.028*cloud(st*vec2(36.,165.)));
  highSky+=vec3(.521,.721,1.)*squall.z*smoothstep(-.088,.031,st.y)*(.014/(.007+bolt)+2.*exp(-1231.*bolt));
  if(depth>94.)c+=highSky*squall.x*.53;
  // A closing bank of rain covers the far walls during the change of set.
  // Match its colour on both sides of the geometry swap.
  float curtain=smoothstep(.058,.578,squall.x)*(1.-smoothstep(.67,.989,squall.x));
  vec3 mistSky=bank*(.603+.462*horizon)+highSky*.463+vec3(.08,.127,.157)*(1.-squall.x);
  c=mix(c,mistSky,curtain*smoothstep(24.,37.,depth));
 }
 c=filmic(c*look.x);
 vec3 original=c;
 c=clamp(c*(1.+(1.-c)*(c-.374)*.509),0.,1.);
 if(stageLight>1.5)c=mix(original,c,.49);
 c=c*vec3(1.019,1.001,.989)+vec3(.005,.0026,.0116)*(1.-c);
 c=mix(c,vec3(dot(c,vec3(.24,.65,.11))),-.055);
 float edge=dot(pos*vec2(.926,1.),pos*vec2(.926,1.));
 c*=1.-.589*edge-.603*edge*edge;
 c+=grain*(n-.5)*(.034+.026*length(c));
 if(iris<1.){
  float aperture=iris*(.678-.82*pos.x*pos.x);
  c*=1.-smoothstep(aperture-.112,aperture+.006,abs(pos.y)-.06*iris);
 }
 gl_FragColor=vec4(max(c,0.),1.);
 #include <colorspace_fragment>
}`
function skyProbe(renderer,scene){
 let size=256,h=128,b=new Float32Array(size*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<size;x++){
  let t=y/h,a=x/size,i=(x+y*size)*4;
  let c=C('#cf8662').lerp(C('#fff0da'),Math.min(1,t*1.56)).lerp(C('#96b4f1'),Math.max(0,(t-.62)*2.54))
  let d=Math.hypot((a-.684)*1.6,t-.642)
  let sun=12*Math.exp(-d*d*365);
  let pane=clamp(1-Math.max(abs(a-.23)*14,abs(t-.54)*6.8))*2.2
  b[i]=c.r*.698+sun+pane;b[i+1]=c.g*.727+sun*.809+pane*.84;b[i+2]=c.b*.84+sun*.63+pane*.93;b[i+3]=1
 }
 let tex=new T.DataTexture(b,size,h,T.RGBAFormat,T.FloatType);tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true
 let gen=new T.PMREMGenerator(renderer)
 scene.environment=gen.fromEquirectangular(tex).texture;scene.environmentIntensity=.49;gen.dispose();tex.dispose()
}
const abs=Math.abs;
export class View{
 constructor(canvas){
  let renderer=this.r=new T.WebGLRenderer({canvas,alpha:false,powerPreference:'high-performance',antialias:false,stencil:false})
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.setClearColor(0x251937);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.info.autoReset=false
  let scene=this.scene=new T.Scene(),cam=this.cam=new T.PerspectiveCamera(45,1,.045,144)
  cam.position.set(0,2,6);this.focus=6;this.blur=6;this.bloom=.325;this.exposure=.834;this.dream=0;this.iris=1;this.ao=1;this.grain=.306;this.sunScreen=new T.Vector2(1.09,.81)
  scene.background=C('#f7c594');scene.fog=new T.FogExp2('#e3a88d',.03)
  skyProbe(renderer,scene);
  let hemi=this.hemi=new T.HemisphereLight(0xffecd9,0xd78b89,.81);scene.add(hemi)
  let sun=this.sun=new T.DirectionalLight('#ffe3b5',3.41);sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.016;sun.shadow.bias=-.00024;sun.shadow.radius=3
  sun.shadow.camera.near=1;sun.shadow.camera.far=80
  scene.add(sun,sun.target);this.lightV=V(-12,17,-11);this.lightAt(V(),12)
  let fill=this.fill=new T.DirectionalLight('#b9ceff',.76);fill.position.set(6,9,7);scene.add(fill)
  let face=this.front=new T.DirectionalLight('#ffe2cd',.72);face.position.set(-3,2,5);scene.add(face)
  this.rich=renderer.extensions.has('EXT_color_buffer_float')
  let type=this.rich?T.HalfFloatType:T.UnsignedByteType
  let target=()=>new T.WebGLRenderTarget(1,1,{type,depthBuffer:false})
  this.main=new T.WebGLRenderTarget(1,1,{type,depthBuffer:true,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),samples:this.rich?2:0})
  this.occ=target();this.glow=target();this.ping=target()
  this.full=new T.Scene();this.ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);this.quad=new T.Mesh(new T.PlaneGeometry(2,2));this.quad.frustumCulled=false;this.full.add(this.quad)
  let un=this.un={sceneTex:{value:this.main.texture},zTex:{value:this.main.depthTexture},size:{value:new T.Vector2()},optics:{value:new T.Vector4()},look:{value:V()},time:{value:0},bloom:{value:this.glow.texture},ambient:{value:this.occ.texture},image:{value:null},axis:{value:new T.Vector2()},projected:{value:0},cameraBasis:{value:cam.matrixWorld},stageLight:{value:0},squall:{value:new T.Vector4(0,0,0,0)},dream:{value:0},shockwave:{value:new T.Vector4(0,0,0,0)},heat:{value:V()},iris:{value:1},sun:{value:this.sunScreen},grain:{value:this.grain}}
  let pass=fragmentShader=>new T.ShaderMaterial({uniforms:un,vertexShader:vertex,fragmentShader,depthWrite:false,depthTest:false})
  this.passAO=pass(aoSource);this.passBloom=pass(bloomSource);this.passBlur=pass(blurSource);this.passColor=pass(colorSource)
  // The two cockpit inserts share one light pass, one depth target, and one composite.
  this.paired=false
  this.pair=new T.ArrayCamera([cam.clone(),cam.clone()])
  for(let c of this.pair.cameras)c.viewport=new T.Vector4()
  this.pair.fov=149;this.pair.aspect=1.7;this.pair.near=.04;this.pair.far=144;this.pair.updateProjectionMatrix()
  for(const i of [5,6]){this.pair.layers.enable(i);this.pair.cameras[0].layers.enable(i);cam.layers.enable(i)}
  un.otherFocus={value:0};un.secondBasis={value:this.pair.cameras[1].matrixWorld}
  this.quality=1;this.minQuality=.66;this.frameTimes=[];this.adjust=0;this.lock=false
  this.resize()
 }
 lightAt(at,span=13){
  let s=this.sun;let c=s.shadow.camera;this.span=span;
  let grid=2*span/2048
  s.target.position.copy(at).divideScalar(grid).round().multiplyScalar(grid);s.position.copy(s.target.position).add(this.lightV)
  if(c.right!==span){c.left=c.bottom=-span;c.top=c.right=span;c.updateProjectionMatrix()}
 }
 resize(){
  let w=innerWidth,h=innerHeight;this.cam.aspect=w/h;this.cam.updateProjectionMatrix()
  let scale=Math.min(Math.max(devicePixelRatio,1),1.6,Math.sqrt(2260000/(w*h)))*this.quality
  let W=Math.round(w*scale),H=Math.round(h*scale)
  this.width=W;this.height=H
  const mid=Math.floor(W*.5)
  for(let i=0;i<2;i++){
   const c=this.pair.cameras[i],w=i?W-mid:mid
   c.aspect=w/H;c.viewport.set(i*mid,0,w,H);c.updateProjectionMatrix()
  }
  this.main.samples=this.rich&&this.quality>.76?2:0
  this.r.setSize(W,H,false);this.main.setSize(W,H);this.glow.setSize(Math.ceil(W/4),Math.ceil(H/4));this.ping.setSize(this.glow.width,this.glow.height)
  this.occ.setSize(Math.ceil(W/2),Math.ceil(H/2));this.un.size.value.set(W,H)
 }
 pose(position,target,fov=45,roll=0,up=null){
  this.paired=false
  let cam=this.cam;cam.position.copy(position);if(up)cam.up.copy(up);else cam.up.set(0,1,0);cam.lookAt(target)
  if(roll)cam.rotateZ(roll)
  if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
  cam.updateMatrixWorld();this.focus=cam.position.distanceTo(target)
 }
 inserts(center,left,right,fov,blur){
  this.paired=true;this.blur=blur
  const combo=this.pair
  combo.position.copy(center);combo.lookAt(left[1].clone().lerp(right[1],.5));combo.updateMatrixWorld()
  for(const [i,both] of [left,right].entries()){
   const c=combo.cameras[i],[pos,aim]=both
   c.position.copy(pos);c.lookAt(aim);c.updateMatrixWorld()
   if(c.fov!==fov){c.fov=fov;c.updateProjectionMatrix()}
   c.focus=pos.distanceTo(aim)
  }
 }
 project(p){
  let v=p.clone().project(this.cam)
  return {x:(.5+.5*v.x)*innerWidth,y:(.5-.5*v.y)*innerHeight,visible:v.z<1&&v.z>-1}
 }
 ray(x,y){let cam=this.cam;let d=V(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(cam).sub(cam.position).normalize();return new T.Ray(cam.position.clone(),d)}
 adaptive(dt){
  if(this.lock||dt>.16||dt<=0||document.hidden)return
  this.adjust+=dt;this.frameTimes.push(dt);if(this.frameTimes.length>142)this.frameTimes.shift()
  if(this.adjust<3.7||this.frameTimes.length<63)return
  let u=this.frameTimes.slice().sort((a,b)=>a-b),p=u[Math.floor(u.length*.62)]
  let q=this.quality
  if(p>.029&&q>this.minQuality)q=Math.max(this.minQuality,q-.133)
  else if(p<.0176&&q<1&&this.adjust>10)q=Math.min(1,q+.089)
  if(q!==this.quality){this.quality=q;this.resize();this.frameTimes=[];this.adjust=0}
 }
 draw(time){
  let r=this.r,un=this.un,cam=this.paired?this.pair.cameras[0]:this.cam;r.info.reset()
  r.setRenderTarget(this.main);r.render(this.scene,this.paired?this.pair:cam)
  un.cameraBasis.value=cam.matrixWorld
  un.otherFocus.value=this.paired?this.pair.cameras[1].focus:0
  let ao=this.rich&&this.quality>.7?this.ao:0
  un.optics.value.set(cam.near,cam.far,this.paired?cam.focus:this.focus,this.blur*(this.quality<.76?.58:1));un.time.value=time;un.look.value.set(this.exposure,this.bloom,ao)
  un.stageLight.value=this.applied==='room'?0:this.applied==='flight'?1:2
  const source=this.lightV.clone().normalize().transformDirection(cam.matrixWorldInverse)
  if(!this.paired&&source.z<-.05){
   let p=.5/Math.tan(cam.fov*PI/360)/-source.z
   this.sunScreen.set(.5+source.x*p/cam.aspect,.5+source.y*p)
  }else this.sunScreen.set(-6,-6)
  un.projected.value=.5*this.height/Math.tan(cam.fov*PI/360);un.dream.value=this.dream;un.iris.value=this.iris;un.grain.value=this.grain
  let pass=(dest,m)=>{this.quad.material=m;r.setRenderTarget(dest);r.render(this.full,this.ortho)}
  if(ao)pass(this.occ,this.passAO)
  pass(this.glow,this.passBloom)
  for(let j=0;j<2;j++){
   let k=(j===0?1.07:2.28)*this.height/850
   un.axis.value.set(k/this.glow.width,0);un.image.value=this.glow.texture;pass(this.ping,this.passBlur)
   un.axis.value.set(0,k/this.glow.height);un.image.value=this.ping.texture;pass(this.glow,this.passBlur)
  }
  pass(null,this.passColor)
 }
}
