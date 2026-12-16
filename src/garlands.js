import {T,V,Y,C,PI,TAU,cos,sin,abs,rnd,clamp,mix,range,dec,Kit,group,mat,axis,glow,glowmat} from './engine.js'
import {mint,honey,red,gold,cocoa,cream,blue,lilac,pink,chalk} from './decor.js'
const colors=['#ff6353','#ffbb32','#53ffd2','#fb5cbe','#98a5ff','#faeab7']
const pine='#143b3f'
const identity=new T.Quaternion()
const helper=new T.Object3D()
function instances(o,g,m,n,sh=false){
 let b=new T.InstancedMesh(g,m,n);b.frustumCulled=false;b.castShadow=sh;b.receiveShadow=true
 b.instanceMatrix.setUsage(T.DynamicDrawUsage);o.add(b);return b
}
function put(ob,i,p,q,x,y,z){
 helper.position.copy(p);helper.quaternion.copy(q||identity);helper.scale.set(x,y,z);helper.updateMatrix();ob.setMatrixAt(i,helper.matrix)
}
function span(o,i,a,b,r){
 let d=b.clone().sub(a),h=d.length()
 put(o,i,b.clone().lerp(a,.5),axis(Y,d.normalize()),r,h,r)
}
export class Garland{
 constructor(parent){
  const base=this.root=group(parent)
  let g=new Kit(base)
  for(let s of [-1,1]){
   g.tube(s*8.07,-2.363,0,.35,.65,13.51,pine,'Oak',0,12)
   for(let i=0;i<7;i++){
    let y=-7.337+1.663*i
    g.tube(s*8.07,y,0,.52,.61,.783,i%2?red:cream,'Paint',0,12)
    g.ring(s*8.07,y-.41,0,.592,.064,gold,'Brass')
   }
   g.ball(s*8.07,4.307,0,.554,.603,.554,gold,'Brass')
   g.star(s*8.07,5.126,0,.867,'#ffc03d',0,.246,'Paint')
  }
  g.end()
  this.lines=[];this.n=32
  let count=this.n+1
  for(let j=0;j<3;j++){
   let start=[],l=[]
   for(let i=0;i<count;i++){
    let x=(i/this.n-.5)*16.17,u=x/8.085
    let y=[-1.916+.97*u*u-.541*u,.529+1.69*u*u+.948*u,2.672+1.109*u*u-.722*u][j]
    start.push(V(x,y,.544*(j-1)+.273*sin(i*.32)))
    if(i)l.push(start[i].distanceTo(start[i-1]))
   }
   this.lines.push({start,l,active:true,broken:new Set(),now:[],old:[]})
  }
  this.cord=instances(base,new T.CylinderGeometry(1,1,1,6),mat(pine,'Thread'),this.n*3)
  this.stem=instances(base,new T.CylinderGeometry(.817,1,1,8),mat('#865129','Brass'),count*3)
  let lens=mat('#fff','Plastic',{emissive:'#fffff5',emissiveIntensity:.184,roughness:.353})
  let bulb=this.bulb=instances(base,new T.SphereGeometry(1,11,9),lens,count*3,true)
  let hot=this.hot=instances(base,new T.SphereGeometry(1,8,6),glowmat('#fff',4.981),count*3)
  this.flares=[]
  for(let j=0;j<3;j++)for(let i=0;i<count;i++){
   let id=j*count+i,c=colors[(i+3*j)%6]
   bulb.setColorAt(id,C(c));hot.setColorAt(id,C(c))
   if(i%3===1)this.flares[id]=glow(base,0,0,0,1.872,c,.9)
  }
  this.reset()
 }
 reset(){
  this.struck=0;this.time=0;this.pulse=0
  for(let line of this.lines){line.now=line.start.map(p=>p.clone());line.old=line.start.map(p=>p.clone());line.broken.clear();line.strum=0}
  this.draw()
 }
 hit(fx){
  const n=this.n,m=n>>1
  const count=++this.struck
  this.pulse=.229
  for(let [j,line] of this.lines.entries()){
   let {now,old,broken}=line
   line.strum=.531
   for(let i=1;i<n;i++)if(abs(i-m)<9){
    let w=(1-abs(i-m)/9)
    old[i].z+=w*.112;old[i].y-=w*rnd(.017,.064)
   }
   if(count<3&&j!==1-(count-1))continue
   let left=m-(5+(j%2)),right=m+(4+j%2)
   for(let i=left;i<=right;i++){
    if(broken.has(i))continue
    broken.add(i)
    const q=now[i+1]
    old[i+1].x-=rnd(-.082,.082);old[i+1].y-=rnd(.011,.087);old[i+1].z+=rnd(.05,.122)
    let p=this.root.localToWorld(q.clone())
    fx.puff(p,V(0,.517,0),.668,.37,.275)
    for(let l=0;l<5;l++)fx.slip(p,V(rnd(-2,2),rnd(-2,4),rnd(-2,2)),.084,1.55,6,colors[(i+l)%6])
   }
   old[left].x+=.042;old[right+1].x-=.045
  }
  this.draw()
 }
 tick(dt,t){
  // Fixed length distance constraints. After a splice opens, neither of the
  // two dangling ends is pinned in midair. Free bulbs inherit the cord speed.
  this.time+=dt;this.pulse=Math.max(0,this.pulse-dt)
  for(let j=0;j<this.lines.length;j++){
   const line=this.lines[j],{now:p,old,start,broken,l}=line,n=this.n
   if(!broken.size&&line.strum<=0){
    for(let i=1;i<n;i++){
     let s=Math.sin(PI*i/n)
     p[i].copy(start[i]);p[i].z+=.091*s*sin(2.312*t+.2*i);p[i].y+=.048*s*cos(2.13*t+.14*i+j);old[i].copy(p[i])
    }
    continue
   }
   line.strum=Math.max(0,line.strum-dt)
   let oldDt=line.prev||.0125,steps=Math.max(1,Math.ceil(dt/.0125)),ds=dt/steps
   for(let it=0;it<steps;it++){
    for(let i=1;i<n;i++){
     const q=p[i],u=old[i],k=Math.min(2.5,ds/oldDt)*Math.exp(-ds*(broken.size?.38:2.92))
     const x=q.x,y=q.y,z=q.z
     q.x+=(q.x-u.x)*k
     q.y+=(q.y-u.y)*k-ds*ds*(broken.size?24.63:3.1)
     q.z+=(q.z-u.z)*k+.381*ds*ds*sin(t*2.433+i*.319)
     if(!broken.size)q.lerp(start[i],.014)
     u.set(x,y,z)
    }
    oldDt=ds
    for(let k=0;k<6;k++)for(let i=0;i<n;i++)if(!broken.has(i)){
     let a=p[i],b=p[i+1],x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,h=Math.sqrt(x*x+y*y+z*z)
     if(h<1e-7)continue
     let f=(1-l[i]/h)*(i>0&&i<n-1?.5:1)
     if(i>0){a.x+=f*x;a.y+=f*y;a.z+=f*z}
     if(i<n-1){b.x-=f*x;b.y-=f*y;b.z-=f*z}
    }
   }
   line.prev=ds
  }
  this.draw()
 }
 draw(){
  const {n,lines,cord,stem,bulb,hot,flares}=this
  let idx=0,k=0
  for(let [j,line] of lines.entries()){
   let p=line.now
   for(let i=0;i<=n;i++){
    if(i<n&&!line.broken.has(i))span(cord,idx++,p[i],p[i+1],.039)
    let a=p[i],tilt=.136*sin(i*1.24+this.time*2.38)
    if(line.broken.size)tilt+=.49*sin(.34*i+this.time*5.338)
    let normal=V(tilt,-1,.115*cos(i+this.time*4.1)).normalize(),r=axis(Y,normal)
    let rad=i%2?.178:.237
    let o=a.clone().addScaledVector(normal,i%2?.238:.326),b=o.clone().addScaledVector(normal,rad*1.268)
    span(stem,k,a,o,rad*.521)
    put(bulb,k,b,r,rad,rad*1.591,rad)
    put(hot,k,b.clone().addScaledVector(normal,rad*.81),r,rad*.682,rad*.92,rad*.682)
    if(flares[k]){
     flares[k].position.copy(b).add(V(0,0,.217));flares[k].material.opacity=.63+.19*sin(this.time*6+i*.881)+this.pulse
    }
    k++
   }
  }
  cord.count=idx
  for(let o of [cord,stem,bulb,hot])o.instanceMatrix.needsUpdate=true
 }
}
