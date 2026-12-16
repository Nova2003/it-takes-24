import {clamp,mix,sin} from './engine.js'
import {Beam} from './danger.js'
import {guide} from './hud.js'

// Preview and collision share one curve on the flight cylinder.
const span=7.83
export class Rayons{
 constructor(host){
  this.p=host;this.r=host.r;this.a=host.a;this.g=host.g
  this.rays=[0,1,2,3].map(()=>new Beam(host.root,'#ff263d'))
  this.clear()
 }
 clear(){
  for(let beam of this.rays)beam.off()
  this.slots=[];this.next=0;this.time=0;this.active=false
 }
 begin(){
  const {p,a,r,g}=this,j=p.round,n=p.fired++
  this.active=true;this.time=0;this.failed=false;this.impact=false
  const nx=j===0?0:j===1?[.624,-.761,.418][n%3]:[-.72,.927,.422,-.489][n%4]
  const ny=Math.sqrt(1-nx*nx)
  const spec=[
   [[0,1.34,.513]],
   [[0,1.012,.384],[2.233,1.012,.384]],
   [[0,.812,.297],[-2.116,1.214,.526],[2.116,.913,.241],[4.12,1.31,.403]]][j]
  const dir=r.y>.237?-1:r.y<-.237?1:n%2?-1:1
  const focus=a.station(spec[0][1]+spec[0][2]*.5,j===0?.167:.451)
  this.slots=spec.map(([offset,warn,duration],i)=>{
   const step=offset*dir
   const b={nx,ny,station:focus+step*nx,alt:r.y+step*ny,warn,duration,beam:this.rays[i],width:[.439,.421,.399][j],active:false,done:false,prev:null,slow:j===2&&duration>.36,sign:(n%2?-1:1)}
   if(j===2&&i%2)b.sign*=-1
   return b
  })
  g.sound.fx('whine',.637)
 }
 coord(b,u){return this.a.at(b.station-b.ny*u,b.alt+b.nx*u)}
 trace(b,progress){
  const {g,a,r}=this,{ui}=g,c=ui.c,s=ui.s
  const col=b.slow?'#ffae42':'#ff474b'
  c.save();c.beginPath()
  let pt,pen=false
  for(let j=0;j<=28;j++){
   let v=mix(-span,span,j/28),here=this.coord(b,v)
   let spot=r.view.project(here)
   if(!spot.visible){pen=false;continue}
   if(!pen)c.moveTo(spot.x,spot.y);else c.lineTo(spot.x,spot.y)
   pen=true
   if(j===14)pt=spot
  }
  c.lineWidth=s*3.9;c.globalAlpha=.257;c.strokeStyle='#4b1428';c.stroke()
  c.setLineDash([s*11.574,s*4.466]);c.lineDashOffset=-b.sign*this.time*s*49.17
  c.strokeStyle=col;c.globalAlpha=.906;c.lineWidth=s*1.788;c.stroke()
  c.strokeStyle='#ffedb5';c.globalAlpha=.94;c.lineWidth=s*.783;c.stroke()
  if(pt){
   c.setLineDash([])
   c.translate(pt.x,pt.y);c.scale(s,s);c.lineWidth=2.116;c.strokeStyle=col
   c.beginPath();c.arc(0,0,8.08,0,Math.PI*2);c.stroke()
   c.strokeStyle='#fff5c3';c.beginPath();c.arc(0,0,8.32,-Math.PI*.5,-Math.PI*.5+Math.PI*2*progress);c.stroke()
   c.fillStyle=col;c.beginPath();c.arc(0,0,2.84,0,Math.PI*2);c.fill()
  }
  c.restore()
 }
 test(b,x,z){
  const {a,r,g}=this
  const dx=a.delta(x),dy=z-r.y,last=b.prev||[dx,dy]
  const ax=last[0]-dx,ay=last[1]-dy
  const k=clamp(-(dx*ax+dy*ay)/Math.max(1e-7,ax*ax+ay*ay))
  const distance=Math.hypot(dx+ax*k,dy+ay*k)
  b.prev=[dx,dy]
  if(distance<b.width&&!b.hit){
   b.hit=true;this.failed=true;r.crew.harm()
  }else if(distance<1.232&&!this.impact){this.impact=true;r.near(.202)}
 }
 tick(sec){
  const {p,r,a,g}=this
  this.time+=sec
  const origin=p.point(p.i)
  let completed=true
  for(const b of this.slots){
   const t=this.time
   if(b.done)continue
   if(t<b.warn){
    const k=t/b.warn
    if(!p.first&&k>.632){
     p.first=true;r.rumble(.211,.913);g.ui.guide(guide('[W][S] Dodge'))
    }
    const q=this.coord(b,0)
    b.beam.draw(origin,q,.011+.014*k,p.t,.211+.226*k)
    b.beam.from.scale.setScalar(1.32+k*1.51);b.beam.to.scale.setScalar(.716)
    this.trace(b,k)
    completed=false
   }else{
    if(!b.active){
     b.active=true;g.sound.fx('beam',b.slow?.491:.739)
     if(!p.ready&&p.mode==='aim')p.to('sweep')
     g.ui.guide()
    }
    const u=clamp((t-b.warn)/b.duration)
    const v=span*mix(-1,1,u)*b.sign
    const q=this.coord(b,v).sub(origin).multiplyScalar(1.143).add(origin)
    b.beam.draw(origin,q,(b.slow?.17:.139)+.016*sin(41*t),p.t,.947)
    b.beam.to.scale.setScalar(1.14)
    this.test(b,b.station-b.ny*v,b.alt+b.nx*v)
    if(g.mode!=='orbit')return
    if(u>=1){b.beam.off();b.done=true}else completed=false
   }
  }
  if(completed){
   this.clear()
   if(!p.ready){
    if(this.failed){p.to('waiting');p.holdoff=1.368}
    else{p.passed=true;g.sound.speak('water');p.to('fetch');a.locked=true}
   }else if(p.mode!=='glad'){
    p.passed=!this.failed||p.passed
    this.next=this.failed?1.491:[1.209,.857,.374][p.round]
   }
  }
 }
}
