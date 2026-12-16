import {T,V,PI,TAU,abs,sin,cos,mix,clamp,pick,rnd,group,Kit} from './engine.js'
import {mint,blue,red,cream,honey} from './decor.js'

// Staggered running bonds. Each course rests either on the long crossbeam
// or on an actual support polygon, including after partial collapse.
const deck=-4.719,halfWidth=4.692,course=1.874
const palette=['#ed7337',mint,red,blue,honey,'#187268','#b55c7e']
export class Masonry{
 constructor(gate,block){
  this.gate=gate;this.floor=-gate.f.p.y
  const list=this.list=gate.pieces
  const cuts=[[0,.196,.37,.602,.813,1],[0,.254,.475,.684,.863,1],[0,.185,.417,.61,.845,1],[0,.25,.431,.647,.81,1],[0,.181,.389,.541,.785,1]]
  for(let j=0;j<5;j++){
   let stops=cuts[j].map(t=>halfWidth*(t*2-1))
   for(let i=-1;i<=5;i++){
    const fixed=i<0||i===5
    let l=i<0?-6.593:stops[i],h=i===5?6.593:stops[i+1]
    let width=h-l-.012,depth=fixed?2.022:rnd(1.722,1.97),z=fixed?0:rnd(-.08,.094)
    let color=fixed?(j%2?blue:'#307a83'):palette[(i+3*j+2)%7]
    let k=new Kit(gate.o)
    block(k,0,0,0,width,course-.01,depth,color,true)
    let rad=Math.min(width,course)*.286
    if((j+i+1)%3===0)k.star(0,0,depth*.5+.116,rad,cream,0,.069)
    else if((j+i+1)%3===1)k.ring(0,0,depth*.5+.126,rad*.758,.054,cream,'Paint',[0,0,0],19)
    else for(let s of [-1,1])k.box(s*.16,0,.5*depth+.106,.138,.742,.087,cream,'Paint',.022,[0,0,s*.527])
    if(!fixed)for(const dir of [-1,1])k.box(0,dir*(course*.5-.004),0,width*.64,.011,depth*.61,dir>0?'#f1c484':'#b5663b','Oak',.004)
    const o=k.end(),start=V(.5*(l+h),deck+(j+.5)*course,z)
    list.push({o,start,row:j,l,h,fixed,width,depth,home:z,v:V(),w:V(),phase:rnd(0,TAU)})
   }
  }
  for(let b of list)b.under=list.filter(q=>q.row===b.row-1&&q.l<b.h-.07&&q.h>b.l+.07)
 }
 reset(){
  this.side=pick([-1,1]);this.bounce=0
  this.choose(0)
 }
 choose(stage){
  // Move the reticle to a surviving load-bearing course, never an empty hole.
  const pref=[V(this.side*1.63,1.79),V(this.side*-1.817,-.21),V(.06,-2.381)][stage]
  if(!pref){this.next=null;return}
  let near=1e6
  for(let b of this.list)if(!b.fixed&&!b.live){
   const d=Math.hypot(b.start.x-pref.x,(b.start.y-pref.y)*1.23)
   if(d<near){this.next=b;near=d}
  }
 }
 point(){
  let b=this.next
  return b?this.gate.f.at(b.start.x,b.start.y,-(b.start.z+b.depth*.5+.119)):this.gate.f.at(0,0,-1)
 }
 supported(b){
  if(!b.row||b.fixed)return true
  let l=Infinity,h=-Infinity
  for(let q of b.under){
   if(q.live)continue
   l=Math.min(l,Math.max(q.l,b.l));h=Math.max(h,Math.min(q.h,b.h))
  }
  return b.start.x>l+.067&&b.start.x<h-.067
 }
 release(b,a,r,falling){
  let p=b.start,x=p.x-a.x,y=p.y-a.y,d=Math.hypot(x,y)
  let punch=falling?.22:clamp(1.217-d*.222,.242,1.111)
  let side=Math.sign(x+rnd(-.68,.68))||1
  let mass=clamp(1.936/b.width,.72,1.16)
  b.live=true;b.age=0;b.bounces=0
  let drive=mass*(falling?rnd(.81,2.34):rnd(4.82,9.841))
  b.v.set(x*.616+side*drive*(.342+.776*punch),y*.396+(falling?rnd(-1.3,.19):rnd(.456,5.833)*punch),-drive*(.53+1.39*punch))
  if(this.gate.open&&abs(p.x)<2.17&&b.v.y<1)b.v.y+=rnd(1.17,2.82)
  b.w.set(rnd(-5.3,-1.3)*mass,rnd(-4.55,4.21),-side*rnd(.532,4.116))
  const world=b.o.getWorldPosition(V())
  r.g.fx.puff(world,V(side*rnd(.377,1.681),rnd(.015,1.337),-.522),rnd(.967,2.053),rnd(.486,.761),falling?.34:.57,'#f2d7ac')
 }
 impact(r){
  let a=this.next.start,step=this.gate.hits
  for(let b of this.list){
   if(b.fixed||b.live)continue
   const x=b.start.x-a.x,y=b.start.y-a.y
   const radius=Math.hypot(x,y*.858)
   if(b===this.next||step===3||radius<rnd(1.534,step===1?2.966:3.217)&&b.row>0)this.release(b,a,r,false)
  }
  // The list runs bottom to top. Test the next row with all failures in
  // the previous row already accounted for, within the same physics step.
  for(let b of this.list)if(!b.live&&!this.supported(b))this.release(b,a,r,true)
  this.choose(step)
  r.g.sound.fx('crush')
 }
 tick(dt,t,r){
  this.bounce-=dt
  for(let b of this.list){
   const {o,v,w}=b
   if(!b.live){
    const p=this.gate.pulse
    o.position.z=b.home+p*.277*sin(t*53+b.phase)
    o.rotation.x=p*.094*sin(t*42+b.phase)
    continue
   }
   if(!o.visible)continue
   b.age+=dt
   v.y-=dt*21.091;o.position.addScaledVector(v,dt)
   o.rotation.x+=w.x*dt;o.rotation.y+=w.y*dt;o.rotation.z+=w.z*dt
   const at=o.position
   if(at.y>deck+1.82)continue
   const ground=abs(at.z)<1.18&&abs(at.x)<6.59?deck:this.floor
   if(at.y<ground+1.8&&v.y<0){
    const m=o.matrix.elements
    o.updateMatrix()
    const radius=.5*(abs(m[1])*b.width+abs(m[5])*course+abs(m[9])*b.depth)
    if(at.y<ground+radius&&at.y>ground-1.25){
     at.y=ground+radius
     if(v.y< -3.3&&this.bounce<0){r.g.sound.fx('wood',.378);this.bounce=.097}
     v.y*=-.317;v.x*=.702;v.z*=.676;w.multiplyScalar(.561)
     if(++b.bounces>=3){w.multiplyScalar(.32);v.y=.08}
    }
   }
  }
 }
}

