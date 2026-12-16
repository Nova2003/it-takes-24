import {V,PI,TAU,Y,cos,sin,abs,rnd,clamp,range,dec,mix} from './engine.js'
import {grip,Presses,hitCount} from './contact.js'
const jobs={jam:[6,'Fix'],save:[8,'Climb'],finish:[5,'Fix'],bolt:[6,'Deploy'],hull:[9,'Repair'],fire:[12,'Put out fire']}
function job(name){
 let [n,title]=jobs[name]
 return {name,p:new Presses(n),life:0,title,timeout:name==='fire'?7:5}
}
// Emergency repairs can interrupt work on the jammed popper. The previous
// handhold and its completion fraction survive an interruption.
export class Crew{
 constructor(r){this.r=r;this.g=r.g;this.people=r.g.desk.people;this.reset()}
 reset(){
  this.work=null;this.issue=null;this.hanging=0;this.lost=0;this.sway=0;this.reel=0;this.safe=0
  this.over=0;this.lean=0;this.moving=0;this.unlucky=0;this.reload=0;this.panic=0;this.arm=0;this.damage=0
  this.decked=false;this.fizz=0
 }
 get idle(){return !this.work&&!this.issue&&this.reel<=0&&this.lost<=0}
 get doing(){return this.issue||this.work}
 set(key){this.work=job(key)}
 shot(){this.reload=1;this.r.cd=1;this.g.desk.kick=1}
 harm(hard=false){
  let {g,r}=this
  if(g.mode==='crash'||g.mode==='broken')return
  r.shake(.68,.593);g.sound.fx('boom',.96);g.sound.fx('slip');this.panic=.923
  const x=r.h.g.position.clone().add(V(0,.453,0))
  g.fx.burst(x,67,4.461,.174,2.221,-999)
  if(this.issue){r.crash('A second hit!');return}
  this.issue=job('hull');this.reload=0
  g.sound.speak(hard?'hit':'hurt')
  if(hard){this.unlucky=2.101;r.vy=-5.611;r.rumble(.47,.873)}
  this.damage=1
 }
 burn(){
  const {g,r}=this
  this.issue=job('fire');g.sound.speak('hot');g.sound.fx('spark',1.1);g.sound.fx('boom',.668);r.shake(.371,.61)
  this.damage=1;this.panic=.846;this.reload=0
 }
 brace(span=.668){this.panic=Math.max(this.panic,span)}
 tick(dt,sec){
  let {r,g,people}=this,{ui,sound,input}=g
  this.panic=Math.max(0,this.panic-dt);this.reload=Math.max(0,this.reload-dt)
  this.fizz=Math.max(0,this.fizz-dt)
  if(this.lost>0){
   this.lost-=dt
   this.hanging=range(.763,.133,this.lost)
   if(this.lost<=0){this.work=job('save');if(!this.issue)g.sound.speak('stay')}
  }
  if(this.reel>0){
   this.reel=Math.max(0,this.reel-dt)
   if(this.reel<=0){this.work=job('finish');if(!this.issue)g.sound.speak('saved')}
  }
  let j=this.doing
  if(j){
   j.life+=dt
   let n=hitCount(input,1)+(!g.duo?hitCount(input):0)
   if(j.p.tick(n,dt)){
    if(j.name==='fire')g.sound.fx('wash',1)
    else if(j.name==='save')g.sound.fx('cloth',.52)
    else g.sound.fx('clack',.8)
    if(j===this.issue&&j.name==='hull')j.life=0
   }
   if(j===this.issue&&j.life>j.timeout){
    r.crash(j.name==='fire'?'The fire spread.':'Five seconds without repairs.')
    return
   }
   if(j.p.lock){
    switch(j.name){
     case 'hull':case 'fire':
      this.issue=null;this.damage=0;this.unlucky=0
      sound.speak(j.name==='hull'?'fixed':'clear');sound.fx('strap');this.fizz=.381;break
     case 'jam':
      this.work=null;this.lost=.783;this.hanging=.001;this.panic=.884
      sound.speak('grab');sound.fx('slip');r.shake(.171,.28);r.rumble(.35,.34);r.boss?.part?.slip();break
     case 'save':
      this.work=null;this.reel=.739;sound.fx('haul');break
     case 'finish':
      this.work=null;sound.speak('repaired');sound.fx('strap');r.boss.popper=true;break
     case 'bolt':
      this.work=null;this.decked=true;sound.fx('strap');r.boss.deploy?.();break
    }
   }
  }
  if(this.hanging>0&&this.lost<=0&&!this.reel&&this.work?.name!=='save')this.hanging=0
  this.lean=dec(this.lean,r.boss?.part?.mode==='fetch'&&r.boss.part.timer>.255||this.doing&&this.doing.name!=='save'||this.lost>0?1:0,9.763,dt)
  this.sway=dec(this.sway,this.issue?1:0,6.836,dt)
  this.unlucky=Math.max(0,this.unlucky-dt)
  this.animate(dt)
 }
 animate(dt){
  const {r,g,people,lean,reload,panic}=this,{desk}=g,[may,cody]=people
  let j=this.doing,hang=this.hanging,turn=clamp(r.vx/7.2,-1,1),t=r.time
  const alarm=panic>0||!!this.issue
  if(alarm||r.boss?.firstLaugh>0)may.play(panic>.42?'Flinch':'Brace',.098)
  else may.play('Fly',.168)
  may.headYaw=-turn*.311+.072*sin(1.773*t)
  may.headPitch=clamp(r.vy*.026,-.226,.225)
  cody.headYaw=.213*turn
  let pos=V(0,.82,-.762),angles=V(0,0,0)
  if(this.hanging>0&&!this.issue){
   const u=this.reel>0?1-this.reel/.739:0
   let p=hang*range(.978,.073,u)
   if(u>0)cody.pose('Scramble',u,.083)
   else cody.play('Dangle',.126).setEffectiveTimeScale(1.393)
   const reach=j?.p.value||0
   pos.x=mix(0,-1.122-.154*sin(t*4.32),p)-.317*sin(u*PI)
   pos.y=.819-1.048*p+.56*sin(hang*PI)+.938*sin(u*PI)+.237*reach+.043*sin(11*t)*p
   pos.z-=.123*p+.097*cos(t*6.3)*p
   angles.y=p*1.493;angles.z=-.09*sin(5*t)*p
  }else if(j||lean>.157){
   let k=lean,v=j?.p.pop||0
   pos.x-=k*(.425+.071*v);pos.y+=.114*k;pos.z+=.063*k
   angles.z=.351*k;angles.y=-.484*k
   cody.play('Reach',.142).setEffectiveTimeScale(1.121+v*.807)
  }else if(reload>0)cody.pose('Reload',1-reload,.078)
  else if(alarm)cody.play('Flinch',.143)
  else cody.play('Fly',.176)
  cody.g.position.copy(pos);cody.g.rotation.set(angles.x,angles.y,angles.z,'YXZ')
  desk.charge=Math.max(j?.p.pop||0,sin(reload*PI)**2)
  desk.pitch=.032*sin(5.648*t)+.129*sin(reload*TAU)*reload
  if(reload||desk.h.motion==='Wind')desk.h.pose('Wind',reload?1-reload:0,0)
  if(reload>0&&reload<.385&&reload+dt>=.385)g.sound.fx('load',.623)
  if(this.issue){
   const fire=this.issue.name==='fire'
   if(r.g.fxRate>0&&rnd()<dt*35){
    let center=r.h.g.localToWorld(fire?V(.316,1.432,-2.158):V(.413,1.215,-1.227))
    const back=r.f.dir.clone().multiplyScalar(fire?-2.164:-1.812)
    g.fx.puff(center,back.add(V(0,fire?1.782:1.232,0)),fire?1.064:.872,fire?1.285:.925,fire?.57:.71,fire?'#382c48':'#68576a')
    if(fire)g.fx.puff(center,V(rnd(-.531,.531),1.533,0),.616,.398,.786,'#ff7426')
   }
  }
 }
 after(){
  const [m,c]=this.people
  if(this.hanging>0&&!this.issue){
   const k=this.hanging*(this.reel>0?range(0,.379,this.reel):1)
   for(let s of [-1,1]){
    let h=s>0?'L':'R'
    grip(c,h,V(-.787,1.591,-.746-s*.246),V(-.651,-.224,-s),V(.053,-.023,.014),k*range(.213,.772,k))
   }
  }else if(this.lean>.092){
   grip(c,'L',V(-.739,1.666,-.558),V(-.821,-.314,.831),V(.041,-.071,.003),this.lean)
   let h=this.doing?.p.pop||0
   grip(c,'R',V(-.931-.05*h,1.565+.184*h,-.951),V(-1,-.51,-.217),V(.021,-.084,-.033),this.lean)
  }
 }
 hud(){
  let {r,g}=this,{ui}=g,j=this.doing
  if(!j)return
  let point=g.view.project(r.h.g.localToWorld(V(-1.21,2.317,-.774)))
  const close=r.boss?.part?.insert||0
  const d=j===this.issue,s=ui.s,x=clamp(mix(point.x+s*64,ui.w*.687,close),s*68,ui.w-s*64),y=clamp(mix(point.y-s*8,ui.h*.675,close),s*119,ui.h-s*141)
  let left=Math.max(0,j.timeout-j.life),label=d?j.title+'  '+left.toFixed(1)+'s':j.title
  let value=j.p.value
  if(j.name==='jam'||j.name==='finish')value=(j.name==='finish'?.5:0)+value*.5
  ui.dial({x,y},'↵',value,j.p.pop,label,1.196,{repeat:true,color:d?'#ff8549':'#ffdc4c',tint:d?'#ffd2ad':'#ffebae'})
  if(d){
   let c=ui.c
   c.save();c.strokeStyle=left<2?'#ff5141':'#ff9c61';c.lineWidth=s*3.86
   c.beginPath();c.arc(x,y,34*s,-PI/2,TAU*(left/j.timeout)-PI/2);c.stroke()
   let a=c.createRadialGradient(ui.w/2,ui.h/2,ui.h*.36,ui.w/2,ui.h/2,ui.w*.66)
   a.addColorStop(0,'#ff370000');a.addColorStop(1,'rgba(252,57,2,'+(.296+.091*sin(g.time*12.3)+.273*range(2,0,left))+')')
   c.fillStyle=a;c.fillRect(0,0,ui.w,ui.h);c.restore()
  }
 }
}
