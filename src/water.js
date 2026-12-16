import {T,V,X,Y,Z,C,PI,TAU,sin,cos,abs,clamp,mix,rnd,pick,range,group,Kit,mesh,mat,texture,canvas,materialArt,glow,axis} from './engine.js'
import {cream,mint,red,honey,paperStar,front,flat} from './decor.js'
import {grip} from './contact.js'
const leaf='#007b55',dark='#074631',foam='#fffadf',pool='#51e1ed'
// Screen-printed mark follows the taper of the cup. Both the badge and
// lettering are vector paths or local font outlines, with no network image.
function crest(){
 const c=canvas(768,924)
 c.clearRect(0,0,768,924)
 c.translate(384,382)
 c.beginPath();c.arc(0,0,373,0,TAU);c.fillStyle='#fefbf0';c.fill()
 c.save();c.scale(2.91,2.91);c.translate(-118.7,-118.7)
 for(let i=0;i<SIREN.length;i++){
  c.fillStyle=i?'#006241':'#fffdf4';c.fill(new Path2D(SIREN[i]))
 }
 c.restore();c.textAlign='center';c.fillStyle='#fffef3'
 c.font='1000 87px "Avenir Next", Arial, sans-serif'
 c.fillText('STARBUCKS',0,484,746)
 const m=materialArt(c,true,false);m.color.multiplyScalar(1.014);m.alphaTest=.37;m.depthWrite=true
 return m
}
function badge(o,theta,m){
 const g=new T.PlaneGeometry(1,1,36,8),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const a=theta+p.getX(i)*1.529,y=.144+p.getY(i)*.347,r=.204+(y-.133)*.109+.001
  p.setXYZ(i,r*sin(a),y,r*cos(a))
 }
 p.needsUpdate=true;g.computeVertexNormals()
 const label=mesh(o,g,m,0,0,0,false);label.renderOrder=3
}
export class Water{
 constructor(r){
  this.r=r;this.g=r.g;this.ready=false
  const o=this.root=group(r.h.g);o.visible=false
  let k=new Kit(o)
  // A deep-green travel cup with a paper sleeve and a bendy straw.
  k.tube(0,.133,0,.226,.168,.55,foam,'Plastic',0,26)
  k.tube(0,.132,0,.222,.182,.391,'#005742','Paper',0,42)
  k.tube(0,.422,0,.245,.226,.064,leaf,'Plastic',0,24)
  k.tube(0,.478,0,.208,.233,.062,dark,'Plastic',0,24)
  k.ring(0,.405,0,.231,.013,foam,'Plastic')
  let m=crest()
  for(let j of [0,PI])badge(o,-2.494+j,m)
  k.ring(0,.319,0,.223,.006,foam,'Paper')
  k.ring(0,-.058,0,.181,.005,foam,'Paper')
  k.ring(0,.429,0,.247,.012,'#009f78','Plastic')
  for(let j=0;j<39;j++)k.at(0,0,0,TAU*j/39,b=>b.box(0,.477,.217,.012,.042,.01,leaf,'Plastic',.003))
  for(let j=0;j<3;j++)k.ring(0,-.154-.034*j,0,.193-.017*j,.009,leaf,'Plastic')
  k.tube(0,.499,0,.171,.19,.027,'#029469','Plastic',0,34)
  k.tube(0,.526,0,.081,.099,.041,foam,'Plastic',0,32)
  k.rod(V(0,.477,0),V(0,.751,.073),.048,leaf,'Plastic',15)
  k.rod(V(0,.747,.073),V(0,.779,.458),.052,leaf,'Plastic',15)
  k.rod(V(0,.778,.447),V(0,.784,.53),.068,foam,'Plastic',15)
  k.rod(V(0,.784,.516),V(0,.785,.564),.044,pool,'Lite',12)
  for(let j=0;j<3;j++)k.ring(0,.697+j*.026,.063+j*.009,.049,.012,foam,'Plastic')
  k.ring(.217,.062,0,.152,.039,leaf,'Plastic',[0,0,0])
  k.ring(0,.783,.525,.061,.011,leaf,'Plastic',[0,0,0])
  k.rod(V(.163,.165,0),V(.249,.094,0),.021,dark,'Plastic',12)
  k.ball(.251,.1,0,.039,.022,.031,foam,'Plastic')
  k.tube(0,-.181,0,.195,.133,.117,dark,'Plastic')
  k.end()
  const out=this.out=group(r.sky.root)
  const geom=new T.SphereGeometry(1,9,6)
  this.mesh=new T.InstancedMesh(geom,mat('#80edff','Plastic',{emissive:'#2be7ff',emissiveIntensity:1.018,transparent:true,opacity:.788,depthWrite:false,roughness:.161}),159)
  this.mesh.frustumCulled=false;this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);out.add(this.mesh)
  this.head=glow(out,0,0,0,1.103,'#89edff',.924);this.head.renderOrder=6
  this.mist=glow(out,0,0,0,2.42,'#6bddff',.818)
  out.visible=false;this.hold=0;this.trickle=0;this.dummy=new T.Object3D()
 }
 hide(){this.root.visible=this.out.visible=false;this.hold=0}
 carry(t,deploy=0,reach=false){
  let o=this.root
  o.visible=t>.017
  this.reach=reach
  if(reach){
   // Lift from the port storage well, draw the handle out past the rim,
   // then pivot the spout into the clip on the fuselage.
   const lift=range(.036,.623,t),out=range(.243,.822,t)
   const show=range(.626,1.152,t),settle=range(.093,1.011,deploy)
   const wrist=range(.212,.628,t)
   let px=-.523-.345*lift-1.065*out
   let py=1.018+.944*lift-.406*show+.046*sin(PI*show)
   let pz=-1.215-.36*lift+.852*show
   o.position.set(mix(px,-1.049,settle),mix(py,1.722,settle)+.042*sin(PI*settle),mix(pz,-.437,settle))
   o.rotation.set(mix(.036+.146*sin(PI*out),0,settle),mix(.268*sin(PI*lift),.448,settle),(-.295*(1-out)+.061*show)*(1-settle),'YXZ')
   this.hold=wrist*(1-range(.359,.931,settle))
   return
  }
  let u=range(.025,1.064,t),d=range(.022,.89,deploy)
  o.position.set(mix(-.259,-.995,u),1.04+.551*u+.44*sin(PI*u),-.523-.441*u)
  o.position.x-=.047*d;o.position.z+=.224*d;o.position.y+=.12*d
  o.rotation.set(.311*(1-d)-.161*(1-u),.413*sin(u*PI)+.42*d,-.432*(1-u)+.122*(1-d),'YXZ')
  this.hold=u*(1-d)
 }
 after(){
  if(this.hold>.02&&this.reach){
   const root=this.root,who=this.g.actors.cody
   const grasp=V(.369,.066,.014).applyQuaternion(root.quaternion).add(root.position)
   const palm=V(-.106,-.016,.092).applyQuaternion(root.quaternion)
   grip(who,'R',grasp,V(-.654,-1,-.577),palm,this.hold)
   this.g.desk.levers[1].close('R',-1,1.11,this.hold)
  }else if(this.hold>.02)grip(this.g.actors.cody,'R',this.root.position.clone().add(V(.163,.086,0)),V(-.61,-.766,-.722),V(.051,-.037,.024),this.hold)
 }
 spray(target,time,dt,foam=true){
  const {r,g}=this
  this.out.visible=this.root.visible=true
  let p=this.root.localToWorld(V(0,.785,.566)),v=target.clone().sub(p),d=v.length(),q=v.clone().normalize()
  let side=V().crossVectors(Y,q).normalize(),tmp=this.dummy
  this.head.position.copy(p);this.mist.position.copy(target)
  let tube=foam?.086:.057,scale=d>5?1:.31
  for(let i=0;i<159;i++){
   const main=i<50,u=main?i/49:(i*.61803+time*(1.563+(i%7)*.048))%1
   let p0=p.clone().lerp(target,u),e=main?.014:tube*(1+u*(i%7))
   let height=sin(PI*u)*scale
   p0.y+=.923*height+e*cos(i*3.931+time*13)
   p0.addScaledVector(side,e*sin(i*3.331+time*17)+.053*scale*sin(u*27+time*18))
   tmp.position.copy(p0)
   let size=main?tube*(1+.728*u):tube*(.374+.787*(i%7)/6)
   tmp.scale.set(size,main?d*.021:1.271*size,size)
   tmp.quaternion.copy(axis(Y,v.clone().addScaledVector(Y,cos(PI*u)*2.771*scale).normalize()))
   tmp.updateMatrix();this.mesh.setMatrixAt(i,tmp.matrix)
  }
  this.mesh.instanceMatrix.needsUpdate=true
  this.trickle-=dt
  if(this.trickle<0){
   this.trickle=.18;g.sound.fx('wash',.698)
   for(let j=0;j<5;j++)g.fx.puff(target.clone().addScaledVector(side,rnd(-.318,.318)),V(rnd(-1.461,1.461),rnd(.426,1.87),rnd(-1.8,1.8)),rnd(.365,.957),rnd(.251,.657),.641,'#ddfaff')
  }
 }
 off(){this.out.visible=false}
}
