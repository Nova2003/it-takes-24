import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {T};
export const PI=Math.PI,TAU=2*PI,cos=Math.cos,sin=Math.sin,abs=Math.abs,clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),mix=(a,b,t)=>a+(b-a)*t,sm=t=>(t=clamp(t),t*t*(3-2*t)),range=(a,b,x)=>sm((x-a)/(b-a)),ease=t=>1-(1-clamp(t))**3,dec=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt));
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=col=>new T.Color(col),X=V(1),Y=V(0,1),Z=V(0,0,1),axis=(u,v)=>new T.Quaternion().setFromUnitVectors(u,v);
export const $=k=>document.getElementById(k);
let seed=0xedc15315;
export function resetSeed(a=98846){seed=a}
export function rnd(a=0,b=1){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
export const pick=a=>a[Math.floor(rnd(0,a.length))];
export function group(parent,x=0,y=0,z=0){let a=new T.Group();if(parent)parent.add(a);a.position.set(x,y,z);return a}
export function canvas(w=512,h=w){let el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d',{willReadFrequently:false})}
export function texture(ctx,wrap=false,srgb=true){
 let t=new T.CanvasTexture(ctx.canvas||ctx);
 t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;
 if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
export function base64ToBuffer(s){let b=atob(s),out=new Uint8Array(b.length);for(let i=0;i<b.length;i++)out[i]=b.charCodeAt(i);return out.buffer}
async function inflate(s){let ds=new DecompressionStream('gzip');return await new Response(new Blob([base64ToBuffer(s)]).stream().pipeThrough(ds)).arrayBuffer()}
export async function assets(report){
 const loader=new GLTFLoader(),store={};let n=0
 for(let k of ['may','cody','cutie','rocket','heli','rose','captain','nailong','duke']){
  let b=await inflate(PACK[k]);PACK[k]=null;let gl=await loader.parseAsync(b,'');
  store[k]=gl;report?.(++n/9);await new Promise(resolve=>requestAnimationFrame(resolve))
 }
 return store
}
function tile(){
 const N=256,b=new Uint8Array(N*N*4);
 let table=Array.from({length:256*256},()=>rnd());
 const noise=(x,y,n)=>{let xi=Math.floor(x),yi=Math.floor(y),tx=sm(x-xi),ty=sm(y-yi),g=(u,v)=>table[(u&n)*256+(v&n)];return mix(mix(g(xi,yi),g(xi+1,yi),tx),mix(g(xi,yi+1),g(xi+1,yi+1),tx),ty)};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  let x=i/256,y=j/256,o=(i+j*256)*4;
  b[o]=255*rnd();b[o+1]=255*(.57*noise(x*8,y*8,7)+.22*noise(x*16,y*16,15)+.11*noise(x*32,y*32,31)+.10*rnd());
  b[o+2]=255*(.5+.29*cos(i*PI*.5+sin(j*PI*.5))+.19*sin(j*PI*.5+.5*sin(i*PI*.25)));
  b[o+3]=Math.floor(255*(.55*noise(x*64,y*8,63)+.28*noise(x*128,y*16,127)+.17*rnd()))
 }
 let t=new T.DataTexture(b,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.needsUpdate=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;return t
}
let tileMap;
const surfaces={
 Hide:[2.32,.077,.385,3],Fin:[1.76,.107,.368,0],Shell:[1.39,.061,.351,2],
 Felt:[2.65,.255,.83,1],Knit:[2.16,.235,.9,1],Thread:[3,.174,.69,1],Denim:[2.02,.224,.75,1],Hair:[1.7,.159,.51,2],Skin:[1.98,.060,.56,3],
 Wood:[1.84,.168,.49,2],Leather:[1.43,.138,.47,0],Paper:[.93,.149,.79,0],Edge:[1.12,.219,.88,0],Suede:[1.8,.242,.8,1],Sole:[1.76,.15,.73,0],Plastic:[1.1,.065,.35,0],Brass:[1.1,.08,.31,0],Steel:[1.13,.07,.27,0],
 Oak:[.22,.245,.51,2],Paint:[.35,.16,.55,0],Linen:[.67,.212,.78,1],Cake:[.9,.19,.68,0],Wall:[.23,.11,.91,0],Wax:[1,.14,.51,0],Twill:[1.53,.208,.84,4]
};
// The procedural coordinates live in rest space. Knit texture stays locked to
// moving joints, while the dynamic shadows and clearcoat respond to the sun.
export function finish(m,kind=m.name){
 let key=kind.split('_')[0],cfg=surfaces[key];if(!cfg||m.userData.sewn)return m
 if(!tileMap)tileMap=tile()
 m.userData.sewn=true;m.roughness=cfg[2]
 if(key==='Brass')m.metalness=.64;if(key==='Steel')m.metalness=.66;
 m.customProgramCacheKey=()=> 'loom_6'
 m.onBeforeCompile=shader=>{
  shader.uniforms.uFiber={value:tileMap};shader.uniforms.uK={value:new T.Vector3(cfg[0],cfg[1],cfg[3])};
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vStitch;').replace('#include <begin_vertex>','#include <begin_vertex>\nvStitch=position;');
  shader.fragmentShader='varying vec3 vStitch; uniform sampler2D uFiber; uniform vec3 uK;\n'+shader.fragmentShader
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 loom=vec2(vStitch.x+vStitch.z*.73, vStitch.y+vStitch.z*.41)*uK.x;
    vec4 fibre=texture2D(uFiber,loom);
    vec2 cloud=texture2D(uFiber,loom*.273).rg;
    float q=(fibre.r-.5)*.78+(fibre.g-.5)*.75+(cloud.g-.5)*.90;
    if(uK.z==1.0)q+=1.27*(fibre.b-.5);
    if(uK.z==4.0){
      // Herringbone panels stay in bind space as the ears fold or the trunk curls.
      vec2 panel=vec2(vStitch.x+vStitch.z*.74, vStitch.y+vStitch.z*.32);
      vec2 textile=panel*vec2(13.1,37.2);
      float mip=clamp(1.-6.3*max(fwidth(panel.x),fwidth(panel.y)),0.,1.);
      float ridge=2.*abs(fract(textile.x)-.5);
      float floss=cos(6.2831853*(textile.y-.869*ridge));
      float herring=smoothstep(.53,.957,floss);
      mip*=1.-smoothstep(.17,.62,length(fwidth(textile)));
      q+=.98*(fibre.b-.5)+(.494*floss+.201*herring)*mip;
      fibre.b+=mip*(floss*.414);
    }
    if(uK.z==2.0) {
      float grain=texture2D(uFiber,loom*vec2(1.72,.5)+vec2(fibre.g*.079,0.)).a;
      q+=1.89*(grain-.5)+1.09*(fibre.a-.5);
    }
    diffuseColor.rgb*=1.+vec3(1.,1.07,1.21)*uK.y*q;
    `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 silkN=normalize(vec3(fibre.r-.5,fibre.b-.5,1.));
    normal=normalize(normal+uK.y*vec3(silkN.xy,0.)*(uK.z==1.||uK.z==4.? .89:.41));
    `).replace('#include <opaque_fragment>',`
    if(uK.z==1.0||uK.z==4.0) outgoingLight+=diffuseColor.rgb*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.)*.41;
    if(uK.z==3.0) outgoingLight+=diffuseColor.rgb*vec3(.118,.048,.027);
    #include <opaque_fragment>`)
 }
 return m
}
export const geo={};
function cached(k,gen){return geo[k]||(geo[k]=gen())}
export function rounded(x,y,z,r=0,segments=1){
 if(!r||Math.min(x,y,z)<.009)return new T.BoxGeometry(x,y,z)
 return new RoundedBoxGeometry(x,y,z,segments,Math.min(r,x*.495,y*.495,z*.495))
}
export function mesh(parent,geom,m,x=0,y=0,z=0,shadow=true){
 let o=new T.Mesh(geom,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;if(parent)parent.add(o);return o
}
export function mat(col,kind='Paper',extras={}){
 let m=new T.MeshStandardMaterial({color:col,roughness:.79,...extras});m.name=kind;return finish(m,kind)
}
export function glowmat(c,intensity=1){return new T.MeshBasicMaterial({color:C(c).multiplyScalar(intensity),toneMapped:false})}
const materials={},unit=()=>cached('box',()=>new T.BoxGeometry(1,1,1)),v1=V(),v2=V(),v3=V();
function quat(r){return r?.isQuaternion?r:new T.Quaternion().setFromEuler(Array.isArray(r)?new T.Euler(...r):new T.Euler(0,r||0,0))}
export function dispose(root){
 const textures=new Set()
 root.traverse(o=>{if(!o.isMesh&&!o.isPoints&&!o.isSprite)return
 if(o.geometry&&!Object.values(geo).includes(o.geometry)&&!o.isSprite)o.geometry.dispose()
 let m=o.material;if(m&&!Object.values(materials).includes(m)&&!m.userData?.keep){m.dispose();if(m.map&&!m.map.userData.keep)textures.add(m.map)}
 });for(let t of textures)t.dispose();root.removeFromParent()
}
// Static batcher, retaining curved normals, UVs and per-vertex tint.
export class Kit{
 constructor(parent,x=0,y=0,z=0){
  this.group=group(parent,x,y,z);this.bins=new Map();this.base=new T.Matrix4();this.shadows=true
 }
 at(x,y,z,r,build,scale=1){
  const old=this.base;this.base=old.clone().multiply(new T.Matrix4().compose(V(x,y,z),quat(r),V(scale,scale,scale)))
  build(this);this.base=old;return this
 }
 add(g,x=0,y=0,z=0,col='#ffffff',kind='Paper',r=0,sx=1,sy=1,sz=1){
  let key=kind?.isMaterial?kind:kind+(this.shadows?'':'_flat')
  let bin=this.bins.get(key);if(!bin){bin={kind,items:[],shadow:this.shadows};this.bins.set(key,bin)}
  let M=new T.Matrix4().compose(V(x,y,z),quat(r),V(sx,sy,sz)).premultiply(this.base)
  bin.items.push({g,M,c:C(col)})
  return this
 }
 box(x,y,z,a,b,d,c,m='Paper',e=0,r=0){
  if(!e)return this.add(unit(),x,y,z,c,m,r,a,b,d)
  return this.add(cached(['b',a,b,d,e].join('/'),()=>rounded(a,b,d,e)),x,y,z,c,m,r)
 }
 ball(x,y,z,a,b,d,c,m='Felt',r=0,n=14){return this.add(cached('o'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.67))),x,y,z,c,m,r,a,b,d)}
 tube(x,y,z,top,bot,h,c,m='Paper',r=0,n=22){
  let s=Math.max(top,bot,.001),a=top/s,b=bot/s
  return this.add(cached('t'+[n,a,b].join('/'),()=>new T.CylinderGeometry(a,b,1,n)),x,y,z,c,m,r,s,h,s)
 }
 rod(a,b,t,c,m='Brass',n=9,t2=t){
  let mid=a.clone().lerp(b,.5),d=b.clone().sub(a)
  return this.tube(mid.x,mid.y,mid.z,t2,t,d.length(),c,m,axis(Y,d.normalize()),n)
 }
 ring(x,y,z,s,t,c,m='Thread',r=[PI/2,0,0],n=28){
  let f=t/s;return this.add(cached('r'+[n,f.toFixed(4)].join('/'),()=>new T.TorusGeometry(1,f,7,n)),x,y,z,c,m,r,s,s,s)
 }
 rope(points,w,c,m='Thread',segments=0,sides=7,loop=false){
  let curve=new T.CatmullRomCurve3(points,loop);return this.add(new T.TubeGeometry(curve,segments||Math.max(7,points.length*3),w,sides,loop),0,0,0,c,m)
 }
 poly(x,y,z,pts,depth,c,m='Paper',r=0,bevel=.01){
  let shape=new T.Shape(pts.map(([u,v])=>new T.Vector2(u,v)))
  let geom=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:!!bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:6})
  geom.translate(0,0,-depth*.5);return this.add(geom,x,y,z,c,m,r)
 }
 star(x,y,z,size,c='#ffe790',r=0,d=.065,m='Paper',points=5){
  return this.add(cached('star'+points,()=>{
   let p=Array.from({length:2*points},(_,i)=>new T.Vector2(sin(i*PI/points)*(i%2?.502:1),cos(i*PI/points)*(i%2?.502:1)));
   let q=new T.ExtrudeGeometry(new T.Shape(p),{depth:.67,bevelSize:.047,bevelThickness:.14,bevelSegments:2});q.translate(0,0,-.335);return q
  }),x,y,z,c,m,r,size,size,d)
 }
 plane(x,y,z,w,h,c,m,r=0){return this.add(cached('quad',()=>new T.PlaneGeometry(1,1)),x,y,z,c,m,r,w,h,1)}
 end(){
  for(let {kind,items,shadow} of this.bins.values()){
   let total=0,I=0
   for(let {g} of items){total+=g.attributes.position.count;I+=g.index?.count||g.attributes.position.count}
   let pos=new Float32Array(total*3),norm=new Float32Array(total*3),color=new Uint8Array(total*3),uv=new Float32Array(total*2),ix=new(total>65534?Uint32Array:Uint16Array)(I)
   let i=0,f=0;
   for(let {g,M,c} of items){
    let a=g.attributes,id=g.index,ct=a.position.count,N=new T.Matrix3().getNormalMatrix(M)
    for(let j=0;j<(id?.count||ct);j++)ix[f++]=i+(id?id.getX(j):j)
    for(let j=0;j<ct;j++){
     v1.fromBufferAttribute(a.position,j).applyMatrix4(M).toArray(pos,i*3)
     v2.fromBufferAttribute(a.normal,j).applyNormalMatrix(N).toArray(norm,i*3)
     color[i*3]=Math.round(255*c.r);color[i*3+1]=Math.round(255*c.g);color[i*3+2]=Math.round(255*c.b)
     if(a.uv){uv[2*i]=a.uv.getX(j);uv[2*i+1]=a.uv.getY(j)}
     i++
    }
   }
   let b=new T.BufferGeometry()
   b.setAttribute('position',new T.BufferAttribute(pos,3));b.setAttribute('normal',new T.BufferAttribute(norm,3));b.setAttribute('color',new T.BufferAttribute(color,3,true));b.setAttribute('uv',new T.BufferAttribute(uv,2));b.setIndex(new T.BufferAttribute(ix,1))
   let m=kind.isMaterial?kind:(materials[kind]??=kind==='Lite'?glowmat(0xffffff,2.43):mat(0xffffff,kind))
   m.vertexColors=true
   let o=mesh(this.group,b,m,0,0,0,shadow&&kind!=='Lite'&&!m.transparent);o.name=typeof kind==='string'?kind:'painted'
  }
  this.bins.clear();return this.group
 }
}
function gradMap(type){
 let ctx=canvas(96),p=ctx.createRadialGradient(48,48,0,48,48,48)
 for(let [t,a] of type==='glow'?[[0,1],[.095,.7],[.26,.31],[.54,.085],[1,0]]:[[0,.94],[.33,.79],[.61,.41],[1,0]])p.addColorStop(t,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=p;ctx.fillRect(0,0,96,96);let tex=texture(ctx);tex.userData.keep=true;return tex
}
let aura,smudge
export function glow(parent,x,y,z,size,c='#ffb859',alpha=.66){
 const m=new T.SpriteMaterial({map:(aura??=gradMap('glow')),color:c,opacity:alpha,transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:true,toneMapped:false})
 const sprite=new T.Sprite(m);sprite.position.set(x,y,z);sprite.scale.setScalar(size);parent.add(sprite);return sprite
}
export function shade(parent,x,z,a,b,alpha=.42,y=.009){
 let m=new T.MeshBasicMaterial({map:(smudge??=gradMap('shadow')),color:'#240f23',opacity:alpha,transparent:true,depthWrite:false})
 let s=mesh(parent,cached('shade',()=>new T.PlaneGeometry(1,1)),m,x,y,z,false)
 s.scale.set(a,b,1);s.rotation.x=-PI/2;s.receiveShadow=false;return s
}
export function materialArt(ctx,alpha=false,lit=true){
 let opts={map:texture(ctx),side:T.DoubleSide,transparent:alpha,depthWrite:!alpha}
 return lit?new T.MeshStandardMaterial({...opts,roughness:.86}):new T.MeshBasicMaterial(opts)
}
export class Actor{
 constructor(data,parent,name,scale=1){
  this.name=name;this.scale=scale;this.g=group(parent);this.g.name=name;this.root=data.scene;this.g.add(this.root);this.g.scale.setScalar(scale);this.g.visible=false
  this.mixer=new T.AnimationMixer(this.root);this.b={};this.rest={};this.by={};this.clips={};this.time=0;this.geared=false
  this.root.traverse(o=>{
   if(o.isBone){this.b[o.name]=o;this.rest[o.name]={p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()}}
   if(!o.isMesh)return
   o.frustumCulled=false;o.castShadow=o.receiveShadow=true
   let m=o.material;let key=m.name.split('_')[0];m.side=T.DoubleSide
   if(key==='Glass'){m.depthWrite=false;m.transparent=true;m.opacity=name==='heli'?.191:.29;if(name==='heli'){m.roughness=.338;m.metalness=.11}m.side=T.FrontSide;o.castShadow=false;o.renderOrder=3}
   if(key==='Eye'){m.roughness=.169;m.metalness=.18}
   if(key==='Glint'){m.emissive=new T.Color(1,.85,.57);m.emissiveIntensity=.66}
   if(key==='Mask'){m.color.set(0xffffff);m.metalness=0;m.roughness=.85}
   else if(name==='cutie'&&key==='Felt')finish(m,'Twill')
   else if(name==='nailong'&&key==='Skin'){m.roughness=.62;m.metalness=.01}
   else finish(m,m.name)
   let part=o.userData.part||o.name.split('__')[0];(this.by[part]??=[]).push(o)
  })
  for(let clip of data.animations){
   clip.resetDuration()
   for(let tr of clip.tracks){let t=tr.times;if(t[0]>.02){let start=t[0];for(let i=0;i<t.length;i++)t[i]-=start}}
   clip.resetDuration();clip.optimize()
   this.clips[clip.name]=this.mixer.clipAction(clip)
  }
  this.gear(false);this.blink=rnd(1.3,4.3);this.talk=0;this.vowel=0;this.jaw=0;this.round=0;this.headYaw=0;this.headPitch=0;this.layers=[];this.pin=[]
 }
 part(k,on){for(let m of this.by[k]||[])m.visible=!!on}
 gear(on){this.geared=on;this.part('Gear',on);this.part('Crown',!on)}
 attach(g,s=this.scale){g.add(this.g);this.g.scale.setScalar(s);this.g.rotation.set(0,0,0);this.g.visible=true;return this}
 play(name,fade=.16,once=false,force=false){
  let next=this.clips[name];if(!next)return
  if(this.active===next&&!force)return next
  if(this.active&&this.active!==next){
   let prev=this.active
   this.layers=this.layers.filter(x=>x!==next&&x!==prev)
   if(fade>0){prev.fadeOut(fade);this.layers.push(prev)}else prev.stop()
  }
  next.reset();next.setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);next.clampWhenFinished=once;next.enabled=true;next.paused=false;next.setEffectiveTimeScale(1);next.setEffectiveWeight(1)
  next.play();if(fade>0&&this.active&&next!==this.active)next.fadeIn(fade)
  this.active=next;this.motion=name;return next
 }
 pose(name,phase,fade=.09){let a=this.play(name,fade,true);if(a){a.paused=true;a.time=a.getClip().duration*clamp(phase)}}
 resetBone(key){let b=this.b[key],r=this.rest[key];b.position.copy(r.p);b.quaternion.copy(r.q);b.scale.copy(r.s);return b}
 tick(dt){
  for(let [b,q] of this.pin)b.quaternion.copy(q)
  this.pin.length=0
  this.time+=dt;this.blink-=dt;this.talk=Math.max(0,this.talk-dt)
  if(this.blink<-.18)this.blink=rnd(2.17,5.26)
  if(this.prePitch&&this.b.Head)this.b.Head.rotateX(-this.prePitch)
  if(this.preYaw&&this.b.Head)this.b.Head.rotateY(-this.preYaw)
  this.preYaw=this.prePitch=0
  this.mixer.update(dt)
  for(let i=this.layers.length-1;i>=0;i--){let a=this.layers[i];if(!a.enabled||a.getEffectiveWeight()<.001){a.stop();this.layers.splice(i,1)}}
  if(this.name==='heli'||this.name==='rocket')return
  let t=this.time;let close=this.motion==='Plush'?1:1-.96*Math.sin(PI*clamp(-this.blink/.165))
  for(let k of ['EyeL','EyeR'])if(this.b[k]){
   let v=this.b[k];const side=k.at(-1)
   if(this.b['Gaze'+side]){
    let shut=1.-close,w=range(.049,.734,shut),lid=this.b['Lid'+side],iris=this.b['Gaze'+side]
    v.scale.y=close*(this.motion==='Haul'||this.motion==='Pry'?.826:1)
    v.position.copy(this.rest[k].p);v.position.z-=.021*w;v.position.y-=.004*shut
    lid.position.copy(this.rest['Lid'+side].p)
    lid.position.z+=.024*range(.124,.858,shut)
    const scanX=.00206*Math.tanh(2.091*sin(t*2.378-1.6))+.00126*sin(t*.785)
    let scanY=.00149*Math.tanh(2.31*cos(t*1.532))
    if(this.motion==='Wonder'||this.motion==='Alarm')scanY=.002743
    if(this.motion==='Haul'||this.motion==='Pry')scanY=-.002533
    const pos=this.rest['Gaze'+side].p
    iris.position.set(pos.x+scanX,pos.y+scanY,pos.z-(side==='L'?1:-1)*scanX*.53)
   }else if(this.name!=='rose'||this.motion==='Idle')v.scale.y=close
  }
  if(this.b.Mouth){
   let m=this.b.Mouth,syllable=this.talk>.03?this.vowel:0
   this.jaw=dec(this.jaw,syllable,syllable>this.jaw?27:18,dt)
   if(this.name==='rose'){
    m.scale.y=1+.203*this.jaw;m.scale.x=1-.055*this.jaw
   }else{
    const worried=['Wonder','Alarm','Dangle','Flinch'].includes(this.motion)
    const strain=['Haul','Heave','Pry','Scramble','Brace','Reach','Roll'].includes(this.motion)
    const amount=Math.max(this.jaw,worried?.629+.214*sin(t*13):0)
    m.scale.y=(strain?.683:.498)+amount*2.974
    m.scale.x=(strain?.812:1)-amount*(worried?.35:this.round>.1?.277:-.057)
   }
  }
  if(this.b.Head&&this.headYaw){let h=this.b.Head;h.rotateY(this.headYaw);this.preYaw=this.headYaw}
  if(this.b.Head&&this.headPitch){this.b.Head.rotateX(this.headPitch);this.prePitch=this.headPitch}
 }
}
