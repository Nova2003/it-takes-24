import {T,V,Y,PI,TAU,clamp,mix,abs,cos,sin,rnd,range,group,Kit,shade} from './engine.js'
import {blocks} from './workshop.js'
const colors=['#e39d34','#b24136','#34899c','#587cba','#d88c48','#33816b','#b14d76','#bb7651']
// The load is built from three separate piles. An upper tier is always released
// before the base. Loose blocks retain their final world-space positions.
const stack=[
 [0,.21,3.738,.44,1.013,.013],[0,.289,4.752,.453,1.006,.12],[0,.151,3.686,-.766,.986,.223],[0,-.147,3.576,-1.639,.811,-.131],
 [1,1.282,2.595,.624,1.039,.153],[1,1.242,2.458,-.588,.95,-.07],[1,1.337,1.767,-1.644,.816,.164],
 [1,1.29,1.565,.612,1.034,0],[1,1.313,1.499,-.583,.962,-.034],
 [2,1.384,.532,.607,1.066,0],[2,1.366,.511,-.574,1.012,.013],[2,1.381,.667,-1.787,1.327,.03],[2,1.279,.526,1.794,1.06,-.103],
 [2,1.346,.491,-2.965,.997,.093],[2,1.284,.567,2.882,1.066,.313]]
export class Pile{
 constructor(d){
  this.d=d;this.g=d.g;this.group=group(this.g.stage.room.root)
  this.tiers=1+Math.max(...stack.map(row=>row[0]))
  this.boxes=stack.map(([stage,x,y,z,w,yaw],idx)=>{
   let k=new Kit(this.group)
   blocks(k,0,-w*.5,0,w,colors[(idx*3+Math.floor(idx/5)*2)%colors.length],(idx+2)%3)
   let b=k.end(),shadow=shade(this.group,0,0,w*1.83,w*1.116,.5,.01)
   return {stage,idx,at:V(x,y,z),p:b.position,o:b,w,yaw,shadow,vel:V(),spin:V()}
  })
 }
 reset(){
  this.current=0;this.group.visible=true
  this.d.h.g.updateWorldMatrix(true,true)
  for(let b of this.boxes){
   b.fixed=true;b.asleep=false;b.life=0;b.collisions=0
   b.p.copy(b.at).applyMatrix4(this.d.h.g.matrixWorld)
   b.size=b.w*this.d.h.g.scale.x
   b.baseYaw=this.d.h.g.rotation.y+b.yaw
   b.o.rotation.set(0,b.baseYaw,0,'YXZ')
   b.o.scale.setScalar(this.d.h.g.scale.x);b.source=b.p.clone()
   b.vel.setScalar(0);b.spin.setScalar(0);this.shade(b)
  }
 }
 shade(b){
  let h=Math.max(0,b.p.y-b.size/2)
  b.shadow.position.set(b.p.x,.071,b.p.z)
  b.shadow.material.opacity=.57/(1+3*h)
 }
 toss(index){
  this.current=index+1
  let {g,d}=this
  let j=0
  for(let b of this.boxes){
   if(b.stage!==index)continue
   b.fixed=false
   let side=b.at.z>0?1:-1
   let v=V(-.68+index*.156,2.897+.917*index,side*(2.91+(j%3)*.598+index*.5)).applyQuaternion(d.h.g.quaternion)
   if(b.at.z<0){v.x+=1.129;v.z-=.473}
   else{v.z+=1.362;v.x+=1.49}
   b.vel.copy(v);b.spin.set(rnd(-6.13,6.1),rnd(-5,5.31),side*rnd(-5.82,6.11));j++
   g.fx.puff(b.p,V(v.x*.3,1.152,v.z*.3),1.156,.67,.501)
   for(let i=0;i<4;i++)g.fx.slip(b.p,V(v.x*.87,1.39+rnd(0,1.331),v.z*.88),.096,.937,.985,null,.079)
  }
  g.sound.fx('crush');g.sound.fx('whoosh',.63)
 }
 step(dt,shake=0){
  for(let b of this.boxes){
   if(b.asleep)continue
   if(b.fixed){
    let v=(.347+.619*(b.stage===this.current))*shake
    b.p.copy(b.source);b.p.y+=v*.051*(.49+.51*sin(this.g.time*36+2*b.idx))
    b.o.rotation.z=.014*v*cos(47*this.g.time+b.idx)
    continue
   }
   let {vel:v,spin:w,p,o}=b,t=b.life+=dt
   v.y-=13.48*dt;p.addScaledVector(v,dt)
   o.rotation.x+=w.x*dt;o.rotation.y+=w.y*dt;o.rotation.z+=w.z*dt
   let floor=.036+b.size*.511
   if(p.y<floor&&v.y<0){
    let impact=-v.y
    p.y=floor
    v.multiplyScalar(.694);v.y=impact*.349
    w.multiplyScalar(.617);b.collisions++
    if(impact>1.721&&t>.105){
     this.g.sound.fx('wood',Math.min(.853,.107*impact))
     this.g.fx.puff(p.clone().setY(.096),V(v.x*.245,.348,v.z*.245),1.147,.55,.347)
    }
    if(impact<.46)v.y=0
   }
   if(b.collisions>1){
    let approach=1-Math.exp(-dt*8.34)
    for(let axis of ['x','z'])o.rotation[axis]=mix(o.rotation[axis],Math.round(o.rotation[axis]/(PI/2))*PI/2,approach)
    if(b.collisions>9)w.multiplyScalar(.506)
    if(t>3.186)b.asleep=true
   }
   this.shade(b)
  }
  for(let a of this.boxes)for(let b of this.boxes){
   if(a.idx>=b.idx||a.fixed||b.fixed||a.asleep&&b.asleep)continue
   let delta=b.p.clone().sub(a.p),r=(a.size+b.size)*.489
   if(delta.lengthSq()<r*r&&delta.lengthSq()>.001){
    let dist=delta.length();delta.normalize()
    let hit=delta.dot(a.vel.clone().sub(b.vel))
    a.p.addScaledVector(delta,-(r-dist)*.469);b.p.addScaledVector(delta,(r-dist)*.469)
    if(hit>0){a.vel.addScaledVector(delta,-hit*.637);b.vel.addScaledVector(delta,hit*.637)}
   }
  }
 }
}
