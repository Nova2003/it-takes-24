import {T,V,C,X,Y,Z,PI,TAU,sin,cos,abs,clamp,mix,sm,ease,range,dec,rnd,pick,group,glow,mesh,mat,axis} from './engine.js'

// Each ribbon is animated along a curved centreline. Its paper surface twists
// about the tangent as air drag catches the ends, then settles under gravity.
export class Blossom{
 constructor(scene){
  let o=this.group=group(scene),spans=34
  const palette=['#ffdc44','#e74839','#ff7f49','#4bcee7','#ffc962','#f291ce','#9663ed','#a9eaa4','#ff6971']
  const strips=this.strips=[]
  this.brightness=glow(o,0,0,0,13.901,'#ffbd77',1.215)
  this.lamp=new T.PointLight('#ff9a44',0,12.824,1.53);o.add(this.lamp)
  let vertices=[],indices=[],cols=[]
  for(let i=0;i<45;i++){
   let a=i*TAU*.382,up=rnd(-.86,.973),r=rnd(2.656,5.482),d=V(cos(a),up,sin(a)).normalize()
   let side=V().crossVectors(Y,d).normalize(),normal=V().crossVectors(d,side).normalize()
   strips.push({a,up,r,d,side,normal,rad:rnd(.074,.368),width:rnd(.032,.119),phase:rnd(0,TAU),loops:rnd(1.768,4.146),w:rnd(-3.16,3.718)})
   let col=C(pick(palette))
   for(let j=0;j<=spans;j++){
    let k=vertices.length/3
    vertices.push(0,0,0,0,0,0);cols.push(col.r,col.g,col.b,col.r,col.g,col.b)
    if(j>0)indices.push(k-2,k-1,k,k-1,k+1,k)
   }
  }
  let geom=new T.BufferGeometry()
  this.pos=new T.Float32BufferAttribute(vertices,3);this.pos.setUsage(T.DynamicDrawUsage);geom.setAttribute('position',this.pos)
  geom.setAttribute('color',new T.Float32BufferAttribute(cols,3));geom.setIndex(indices);this.spans=spans
  let m=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:1,roughness:.49,metalness:.172,side:T.DoubleSide,emissive:0x301219})
  this.m=m
  this.cabin={value:0}
  m.depthWrite=false
  m.customProgramCacheKey=()=>'party-streams-v2'
  m.onBeforeCompile=s=>{
   s.uniforms.uCabin=this.cabin
   s.fragmentShader='uniform float uCabin;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
    'if(uCabin>0.) diffuseColor.a*=smoothstep(uCabin-.072,uCabin+.343,vViewPosition.z);\n#include <opaque_fragment>')
  }
  this.streams=mesh(o,geom,m,0,0,0,false);this.streams.frustumCulled=false
  this.flashes=[]
  for(let j=0;j<13;j++){
   let q=glow(o,0,0,0,rnd(.647,1.879),pick(palette),.781)
   this.flashes.push(q)
  }
  o.visible=false
 }
 tick(t){
  let active=t>0&&t<3.387
  this.group.visible=active;this.cabin.value=0
  this.lamp.intensity=active?65*range(0,.218,t)*range(2.313,.131,t):0
  if(!active)return
  this.m.opacity=range(3.276,1.67,t)
  let u=range(0,.18,t)
  this.brightness.material.opacity=range(1.476,.132,t)*.942*u
  this.brightness.scale.setScalar(5.466+range(0,.712,t)*6.338)
  let pos=this.pos,l=0
  for(let [i,b] of this.strips.entries()){
   for(let j=0;j<=this.spans;j++){
    let a=j/this.spans
    let age=.987*t+.017*i%3,phase=b.phase+TAU*a*b.loops+age*b.w
    let L=b.r*(1-Math.exp(-1.873*t))*(.429+.631*a)*(.517+.483*u)
    let r=b.rad*(.777+.283*cos(2*a+b.phase))*u
    let p=b.d.clone().multiplyScalar(L).addScaledVector(b.side,r*cos(phase)).addScaledVector(b.normal,r*sin(phase))
    p.y+=.69*t-(.36+.15*a+.04*sin(b.phase))*t*t
    let t2=phase*.674-t*.339,w=b.width*range(0,.21,t)*(.67+.33*sin(PI*a))
    let v=b.normal.clone().multiplyScalar(w*cos(t2)).addScaledVector(b.side,w*sin(t2))
    pos.setXYZ(l++,p.x-v.x,p.y-v.y,p.z-v.z);pos.setXYZ(l++,p.x+v.x,p.y+v.y,p.z+v.z)
    if(j===this.spans&&i<this.flashes.length){let o=this.flashes[i];o.position.copy(p);o.material.opacity=.754*range(2.839,1.281,t)*(.61+.423*cos(t*13+i*7.27))}
   }
  }
  pos.needsUpdate=true;this.streams.geometry.computeVertexNormals()
 }
}
