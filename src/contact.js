import {T,V,X,Y,Z,PI,TAU,abs,sin,cos,mix,sm,clamp,range,group,mesh,axis} from './engine.js'
const Q=()=>new T.Quaternion()
function aimJoint(a,b,from,to,k){
 let q=b.quaternion.clone()
 a.pin.push([b,q])
 let dq=axis(from.normalize(),to.normalize())
 let par=b.parent.getWorldQuaternion(Q())
 let local=par.clone().invert().multiply(dq).multiply(par).multiply(q)
 b.quaternion.slerp(local,k).normalize()
 b.updateWorldMatrix(false,true)
}
// All targets are in the moving parent frame, even when it is banking or falling.
export function grip(a,side,target,elbow,wrist=V(0,-.084,0),strength=1,palm=null){
 if(strength<.001)return
 const up=a.b['Arm'+side],lo=a.b['Fore'+side],end=a.b['Hand'+side]
 const root=a.g.parent
 a.g.updateWorldMatrix(true,true)
 const M=root.matrixWorld
 let A=up.getWorldPosition(V()),B=lo.getWorldPosition(V()),C=end.getWorldPosition(V())
 let finger=wrist.clone(),P=target.clone().sub(wrist).applyMatrix4(M)
 let l1=A.distanceTo(B),l2=B.distanceTo(C),v=P.clone().sub(A)
 let len=clamp(v.length(),abs(l1-l2)+.0001,l1+l2-.0001)
 v.normalize()
 let guide=elbow.clone().transformDirection(M)
 let H=guide.clone().addScaledVector(v,-v.dot(guide))
 if(H.length()<.000001)H.copy(v).cross(X)
 H.normalize()
 const t=(l1*l1-l2*l2+len*len)/(2*len),r=Math.sqrt(Math.max(0,l1*l1-t*t))
 let mid=A.clone().addScaledVector(v,t).addScaledVector(H,r),dest=A.clone().addScaledVector(v,len)
 aimJoint(a,up,B.clone().sub(A),mid.clone().sub(A),strength)
 B=lo.getWorldPosition(V());C=end.getWorldPosition(V())
 aimJoint(a,lo,C.sub(B),dest.sub(B),strength)
 if(palm){
  const targetQ=end.parent.getWorldQuaternion(Q()).invert().multiply(root.getWorldQuaternion(Q())).multiply(palm)
  a.pin.push([end,end.quaternion.clone()]);end.quaternion.slerp(targetQ,strength).normalize()
  end.updateWorldMatrix(false,true)
 }else if(finger.lengthSq()>1e-6)aimJoint(a,end,Y.clone().applyQuaternion(end.getWorldQuaternion(Q())),finger.transformDirection(M),strength)
}
export function inParent(a,bone){let w=a.b[bone].getWorldPosition(V());return a.g.parent.worldToLocal(w)}
// All the stitches and buckles are the exact Blender meshes the character wears.
// During the hand-off they travel as a rigid prop, then share the head transform.
export class Helmet{
 constructor(a,ship,i){
  this.a=a;this.i=i;this.ship=ship
  const box=this.root=group(ship)
  a.g.updateWorldMatrix(true,true)
  const rest=a.g.matrixWorld.clone().invert()
  const anchor=V(0,1.831,0)
  this.bind=a.b.Head.matrixWorld.clone().invert().multiply(a.g.matrixWorld).multiply(new T.Matrix4().makeTranslation(...anchor.toArray()))
  for(let ob of a.by.Gear){
   let copy=new T.Mesh(ob.geometry,ob.material)
   copy.castShadow=ob.castShadow;copy.receiveShadow=ob.receiveShadow
   copy.renderOrder=ob.renderOrder
   let T0=new T.Matrix4().makeTranslation(...anchor.clone().negate().toArray()).multiply(rest).multiply(ob.matrixWorld)
   T0.decompose(copy.position,copy.quaternion,copy.scale)
   box.add(copy)
  }
  this.store()
 }
 store(){
  const g=this.root
  g.visible=true;g.position.set(.394,this.i?1.619:1.446,this.i?-.537:.871);g.rotation.set(.056,.121,-.082)
  g.scale.setScalar(.883)
  this.p0=g.position.clone();this.r0=g.quaternion.clone()
 }
 follow(z){
  const {root:o,ship,a,i}=this
  if(z>=.847){o.visible=false;a.gear(true);return}
  o.visible=true
  a.g.updateWorldMatrix(true,true)
  let mat=ship.matrixWorld.clone().invert().multiply(a.b.Head.matrixWorld).multiply(this.bind)
  let p=V(),q=new T.Quaternion(),s=V()
  mat.decompose(p,q,s)
  const loft=range(.201,.526,z),settle=range(.551,.827,z)
  let peak=V(p.x,p.y+.292,p.z+.281)
  // Lift clear of the sling and the windscreen before arcing toward the head.
  let mid=V(.085,p.y+.045,p.z+(i?.479:.437))
  // Lift past the lever outside the elbow, then bring the cap into both palms.
  const clear=range(.164,.278,z),inward=range(.269,.397,z)
  const outside=i?.126:.072,progress=i?.34:.181
  o.position.set(mix(this.p0.x+outside*clear,mid.x,inward),
    mix(this.p0.y,mid.y,range(.177,.393,z)),
    this.p0.z+progress*range(.163,.286,z)+(mid.z-this.p0.z-progress)*range(.279,.401,z))
  o.position.lerp(peak,range(.365,.558,z)).lerp(p,range(.556,.832,z))
  o.quaternion.copy(this.r0).slerp(q,range(.203,.779,z))
  o.rotateX((-.31*loft+.31*settle))
  o.scale.lerpVectors(V(.883,.883,.883),s,settle)
  a.gear(false)
  if(z>.815)a.part('Crown',false)
 }
}

// Geometry and animation share the two moving levers. Bind the two palm
// frames once, including the authored bone roll, before the first pose.
export class Lever{
 constructor(a,ship,i,hat){
  this.a=a;this.ship=ship;this.i=i;this.hat=hat
  const b=this.hinge=ship.b[i?'Load':'Stick']
  b.updateWorldMatrix(true,false)
  this.bind=b.matrixWorld.clone().invert().multiply(ship.g.matrixWorld)
  this.hands=[-1,1].map(s=>{
   const key=s<0?'R':'L'
   const rest=a.g.getWorldQuaternion(Q()).invert().multiply(a.b['Hand'+key].getWorldQuaternion(Q()))
   const lean=i?.327:.219
   const orient=Q().setFromRotationMatrix(new T.Matrix4().makeBasis(
    V(0,s*cos(lean),s*sin(lean)),V(0,sin(lean),-cos(lean)),V(-s,0,0)))
   return {s,key,rest,orient,
    bar:i?V(s*.247,1.723,-.278):V(s*.198,1.543,1.114),
    grasp:i?V(-s*.108,-.178,.002):V(-s*.079,-.114,.003)}
  })
 }
 close(key,s,amount,w){
  for(const [prefix,bend] of [['Curl',this.i?.392:.594],['Tip',this.i?.524:.723],['Thumb',this.i?.142:.205]]){
   const joint=this.a.b[prefix+key]
   if(!joint)continue
   const defaultPose=this.a.rest[prefix+key].q
   this.a.pin.push([joint,joint.quaternion.clone()])
   const q=Q().copy(defaultPose).multiply(Q().setFromAxisAngle(Z,-s*bend*amount))
   joint.quaternion.slerp(q,w)
  }
 }
 follow(phase,strength=1,reload=0,flinch=0){
  if(strength<.001)return
  const {a,ship,hinge,i,hat}=this
  hinge.updateWorldMatrix(true,false)
  const move=ship.g.matrixWorld.clone().invert().multiply(hinge.matrixWorld).multiply(this.bind)
  const rot=Q().setFromRotationMatrix(move)
  const z=clamp(phase),release=range(.869,.997,z)
  if(phase>=0)hat.root.updateMatrix()
  for(const hand of this.hands){
   const {s,key,rest}=hand
   const reach=s<0?range(.154,.342,z):range(.042,.186,z)
   const carry=reach*(1-release),ready=1-reach
   let w=strength
   if(s>0)w*=1-.68*flinch
   if(w<.002)continue
   const tgt=hand.bar.clone().applyMatrix4(move)
   const frame=rot.clone().multiply(hand.orient)
   const pad=hand.grasp.clone()
   const elbow=V(s*(i?.982:.817),-1,-.112)
   let curl=1
   if(i&&s<0&&reload>0){
    // Follow the actual paper coil, including the turn from vertical to level.
    const t=1-reload,take=range(.017,.238,t),replace=range(.665,.968,t)
    const push=take*(1-replace)
    const catchCoil=range(.122,.225,t)*range(.699,.559,t)
    const paper=ship.g.worldToLocal(ship.b.Ribbon.getWorldPosition(V()))
    if(t>.656)paper.set(-.886,1.8,-.531)
    paper.y+=.153-.057*range(.236,.407,t)
    paper.x+=.018
    paper.z-=.072*range(.415,.632,t)
    tgt.lerp(paper,push)
    tgt.y+=.17*(sin(PI*take)+sin(PI*replace))
    frame.slerp(Q().setFromAxisAngle(Y,-PI*.49).multiply(hand.orient),push)
    elbow.lerp(V(-.241,.337,-1.0),push)
    pad.lerp(V(.091,-.153,.004),push)
    curl=1-.761*push+.562*catchCoil
   }
   if(s>0&&ready>0){
    // The outside hand supports the cap in its sling until the start signal.
    const top=V(.061,.197,.047).applyMatrix4(hat.root.matrix)
    tgt.lerp(top,ready);curl-=.817*ready
    pad.lerp(i?V(-.1,-.118,0):V(-.037,-.107,0),ready)
   }
   if(carry>0){
    const cap=hat.root
    const ear=V(s*(i?.233:.248),-.089,.009).applyMatrix4(cap.matrix)
    const palm=cap.quaternion.clone().multiply(Q().setFromAxisAngle(X,PI+.201))
    frame.slerp(palm,carry)
    pad.lerp(i?V(-s*.087,-.123,0):V(-s*.039,-.104,0),carry)
    tgt.lerp(ear,carry)
    tgt.y+=.083*sin(PI*carry)
    tgt.x+=s*.074*sin(PI*carry)
    const free=range(.271,.397,z)
    elbow.lerp(V(s*(1.137-.137*free),-.51-.17*free,-.477+.701*free+range(.26,.52,z)*.381),carry)
    curl=mix(curl,.236,carry)
   }
   const wrist=pad.multiplyScalar(a.g.scale.x).applyQuaternion(frame)
   grip(a,key,tgt,elbow,wrist,w,frame.multiply(rest))
   this.close(key,s,curl,w)
  }
 }
}
export function hitCount(k,i=0){return i===0?k.count('KeyE','KeyY'):k.count('Enter','NumpadEnter')}
export class Presses{
 constructor(num,loss=0){this.count=num;this.loss=loss;this.reset()}
 reset(){this.n=0;this.timer=1;this.pop=0;this.peak=0;this.lock=false}
 get value(){return clamp(this.n/this.count)}
 tick(taps,dt){
  this.pop=Math.max(0,this.pop-6*dt)
  if(this.lock)return false
  this.timer+=dt
  if(this.timer>.361)this.n=Math.max(0,this.n-this.loss*dt)
  if(taps){
   this.n=Math.min(this.count,this.n+taps);this.timer=0;this.pop=1
   this.peak=Math.max(this.n,this.peak)
   if(this.n>=this.count)this.lock=true
   return true
  }
  return false
 }
}
