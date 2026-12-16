import {T,V,C,PI,TAU,clamp,cos,sin,mix,dec,range,group,canvas,texture,mesh,rnd,pick,glow} from './engine.js'
const papers=['#f95342','#ffd13b','#ff8f2e','#77f3e9','#d665ed','#f53785','#a5c939','#fff2d9','#722fce']
function smokeMap(){
 let ctx=canvas(192),p=ctx.createRadialGradient(96,96,0,96,96,96)
 for(let [t,a] of [[0,.72],[.38,.59],[.56,.376],[.86,.052],[1,0]])p.addColorStop(t,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=p;ctx.fillRect(0,0,192,192)
 ctx.globalCompositeOperation='source-atop'
 for(let j=0;j<52;j++){
  let x=rnd(3,186),y=rnd(3,186),r=rnd(16,63)
  let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,pick(['#ffffff61','#b99f932f','#ffdbb332','#82584c27']));g.addColorStop(1,'#fff5d500')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 return texture(ctx)
}
export class Effects{
 constructor(scene,view){
  this.scene=scene;this.root=group(scene);this.view=view;this.smoke=smokeMap();this.dummy=new T.Object3D()
  let g=new T.PlaneGeometry(1,1,3,1),attr=g.attributes.position
  for(let i=0;i<attr.count;i++)attr.setZ(i,.201*Math.pow(attr.getX(i)*2,2))
  g.computeVertexNormals()
  let m=new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.58,metalness:.108,emissive:0x26120e})
  this.paper=new T.InstancedMesh(g,m,1290)
  this.paper.frustumCulled=false;this.paper.instanceMatrix.setUsage(T.DynamicDrawUsage);this.paper.count=0;this.root.add(this.paper)
  this.paper.setColorAt(0,C('#fff'))
  this.reset();this.reserve=[]
 }
 reset(){
  this.slips=[]
  if(this.puffs)for(let a of this.puffs)this.recycle(a)
  this.puffs=[];this.paper.count=0
 }
 recycle(a){a.o.visible=false;this.reserve.push(a.o)}
 puff(p,v=V(0,.41,0),diam=.61,life=1.37,opacity=.48,c='#ffe5bd'){
  if(this.puffs.length>125)return
  let o=this.reserve.pop()
  if(!o){
   let m=new T.SpriteMaterial({map:this.smoke,transparent:true,depthWrite:false,opacity:0})
   o=new T.Sprite(m);this.root.add(o)
  }
  o.visible=true;o.position.copy(p);o.scale.setScalar(diam*.2);o.material.color.set(c);o.material.opacity=0;o.material.rotation=rnd(0,TAU)
  this.puffs.push({o,v:v.clone(),diam,life,opacity,w:rnd(-1.45,1.45),age:0})
 }
 slip(p,v,size=.15,ttl=2.15,g=4,col=null,floor=-123,drag=1.46){
  if(this.slips.length>=1290)return
  this.slips.push({p:p.clone(),v:v.clone(),size,ttl,g,floor,drag,col:C(col||pick(papers)),age:0,r:rnd(0,TAU),w:rnd(3,14)*(rnd()>.5?1:-1),a:rnd(.35,.86)})
 }
 burst(p,N=78,r=4,s=.16,l=2.16,floor=-123,dir=V(),colors=null){
  for(let i=0;i<N;i++){
   let az=rnd(0,TAU),y=rnd(-.68,1),d=rnd(.24,1.19)*r,k=Math.sqrt(1-y*y)
   let v=V(cos(az)*k,y+.352,sin(az)*k).multiplyScalar(d).add(dir)
   this.slip(p,v,s*rnd(.64,1.21),l*rnd(.65,1.32),r*.843,colors?pick(colors):null,floor)
  }
 }
 ring(p,N=30,r=3,smoke=.6){
  for(let i=0;i<N;i++){
   let a=rnd(0,TAU),v=V(cos(a),0,sin(a))
   let loc=p.clone().addScaledVector(v,rnd(.21,.63)*r)
   v.multiplyScalar(rnd(.47,1.688)*r);v.y=rnd(.17,.671)*r
   if(i%2===0)this.puff(loc,v,rnd(.36,.99)*r,rnd(.99,2.31),smoke)
   else this.slip(loc,v,.116,rnd(1.13,1.916),r*1.25,null,p.y-.047,.931)
  }
 }
 tick(dt,cabin=false){
  let f=this.slips,d=this.dummy,m=this.paper
  // The cutaway camera is inside the paper cloud. Keep the two faces clear.
  const view=this.view,dir=cabin?view.cam.getWorldDirection(V()):null
  let front=cabin?dir.dot(view.cam.position)+view.focus:0
  let n=0
  for(let i=0;i<f.length;i++){
   let a=f[i];a.age+=dt;if(a.age>a.ttl)continue
   f[n]=a
   let v=a.v,t=a.age/a.ttl,s=a.r+a.age*a.w
   v.multiplyScalar(Math.exp(-dt*a.drag));v.y-=a.g*dt
   let flutter=range(0,.32,a.age)*a.size*dt*6
   a.p.addScaledVector(v,dt);a.p.x+=flutter*cos(.76*s);a.p.z+=flutter*sin(.83*s)
   let h=a.p.y-a.floor
   if(h<0){
    a.p.y=a.floor+.004;v.y=Math.max(0,-v.y*.387);if(v.y<.4)v.y=0
    v.x*=.811;v.z*=.811
   }
   d.position.copy(a.p)
   d.rotation.set(h<.04?PI/2:s,h<.067?0:a.r+.74*s,h<.04?a.r:a.r-.45*s)
   let scale=a.size*range(1,.734,t)
   if(cabin)scale*=.0001+.9999*range(-.01,.62,dir.dot(a.p)-front)
   d.scale.set(scale,scale*a.a,scale);d.updateMatrix()
   m.setMatrixAt(n,d.matrix);m.setColorAt(n,a.col);n++
  }
  f.length=m.count=n
  if(n){
   m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,16*n);m.instanceMatrix.needsUpdate=true
   m.instanceColor.clearUpdateRanges();m.instanceColor.addUpdateRange(0,3*n);m.instanceColor.needsUpdate=true
  }
  let q=this.puffs,u=0
  for(let i=0;i<q.length;i++){
   let a=q[i];a.age+=dt;if(a.age>a.life){this.recycle(a);continue}
   let o=a.o,t=a.age/a.life
   o.position.addScaledVector(a.v,dt);a.v.multiplyScalar(Math.exp(-dt*1.38));a.v.y+=dt*.443
   o.scale.setScalar(a.diam*(.227+1.483*Math.sqrt(t)))
   o.material.opacity=a.opacity*range(0,.139,t)*range(1,.371,t)*(cabin?range(.04,.52,dir.dot(o.position)-front):1)
   o.material.rotation+=dt*a.w;q[u++]=a
  }
  q.length=u
 }
}
