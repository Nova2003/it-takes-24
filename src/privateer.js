import {T,V,C,Y,PI,TAU,sin,cos,abs,clamp,mix,rnd,pick,dec,range,group,Kit,mat,mesh,texture,canvas,glow,shade,materialArt} from './engine.js'
import {honey,red,mint,lilac,blue,pink,cream,ink,plum,tones,chalk,gold,tan,cocoa,front,flat,paperStar} from './decor.js'
import {dangerCircle,bossMeter} from './danger.js'
import {Squall} from './squall.js'
import {Duke} from './duke.js'
import {guide} from './hud.js'
const dark='#202036',marine='#154871',rim='#df913b',ruby='#b62c32',pine='#157c70',wood='#924929',milk='#ffde97',char='#442038'
const woodcuts=['#863b21','#ad5528','#b66632','#834327','#cf793e','#a54c27']
function banner(strip=false){
 let c=canvas(768,640)
 c.fillStyle=strip?'#ffdaa3':'#202335';c.fillRect(0,0,768,640)
 if(strip)for(let i=0;i<8;i++){
  c.fillStyle='#bd3331';c.fillRect(96*i,0,48,640)
 }
 c.strokeStyle=strip?'#8f4a25':'#bb8655';c.lineWidth=11;c.strokeRect(16,16,736,608)
 c.lineWidth=5;c.setLineDash([12,8]);c.strokeStyle='#f9dba1';c.strokeRect(26,29,716,584);c.setLineDash([])
 c.translate(383,319)
 if(!strip){
  for(let x of [-1,1])for(let y of [-1,1])paperStar(c,305*x,231*y,29,'#ef972f')
  c.rotate(-.104)
  for(let j of [-1,1]){
   c.save();c.translate(0,103);c.rotate(.463*j)
   c.lineCap='round';c.lineWidth=40;c.strokeStyle='#fbe5ac'
   c.beginPath();c.moveTo(-255,0);c.lineTo(255,0);c.stroke()
   for(let s of [-1,1])for(let k of [-1,1]){c.fillStyle='#fbe5ac';c.beginPath();c.arc(264*s,k*20,25,0,TAU);c.fill()}
   c.restore()
  }
  c.fillStyle='#feeac7';c.beginPath();c.ellipse(0,-38,179,158,0,0,TAU);c.fill()
  for(let i=-1;i<2;i++){c.beginPath();c.roundRect(i*61-27,67,54,91,13);c.fill()}
  for(let j of [-1,1]){c.fillStyle='#1e1d2e';c.beginPath();c.ellipse(j*79,-14,53,59,.297*j,0,TAU);c.fill()}
  c.beginPath();c.moveTo(-17,69);c.lineTo(0,29);c.lineTo(24,69);c.fill()
  c.strokeStyle='#252233';c.lineWidth=23;c.beginPath();c.moveTo(-172,-121);c.lineTo(143,17);c.stroke()
  c.fillStyle='#bf2538';c.beginPath();c.moveTo(-174,-101);c.bezierCurveTo(-146,-283,119,-253,172,-88);c.quadraticCurveTo(0,-127,-174,-101);c.fill()
  c.beginPath();c.arc(-177,-111,38,0,TAU);c.fill();c.beginPath();c.moveTo(-178,-92);c.lineTo(-283,-136);c.lineTo(-231,-68);c.lineTo(-254,-37);c.fill()
  for(let j of [-1,0,1])paperStar(c,j*97,-148,21,'#ffc449')
 }
 let m=materialArt(c);m.side=T.DoubleSide;return m
}
function sail(group,x,y,z,w,h,dye){
 let geom=new T.PlaneGeometry(w,h,18,12),a=geom.attributes.position
 for(let i=0;i<a.count;i++){
  let x=a.getX(i)/w,y=a.getY(i)/h
  a.setXYZ(i,a.getX(i)*(1-.096*cos(y*PI)),a.getY(i)+.17*cos(x*PI),.72*cos(y*PI)+.13*sin(6*x+3*y))
 }
 geom.computeVertexNormals()
 return mesh(group,geom,dye,x,y,z)
}
function wheel(k,x,y,z,s){
 k.at(x,y,z,0,b=>{
  b.ring(0,0,0,.792,.142,'#9e5127','Oak',[0,0,0],24)
  b.tube(0,0,0,.225,.225,.461,gold,'Brass',front,16)
  for(let j=0;j<8;j++)b.at(0,0,0,[0,0,j*PI/4],a=>{
   a.box(0,.598,0,.119,1.216,.136,wood,'Oak',.038)
   a.ball(0,1.133,0,.114,.236,.114,cream,'Oak',0,10)
  })
 },s)
}
function sailor(b,x,y,z,s){
 b.at(x,y,z,.128,k=>{
  for(let a of [-1,1])k.box(a*.21,.178,0,.347,.31,.49,dark,'Paint',.08)
  k.box(0,.626,0,.766,.651,.467,red,'Paint',.115)
  for(let i=0;i<3;i++)k.box(0,.462+.18*i,.218,.672,.09,.033,cream,'Oak')
  k.box(0,1.25,0,.897,.801,.71,'#f1ad67','Oak',.138)
  for(let a of [-1,1]){
   k.ball(a*.195,1.297,.358,.084,.055,.105,dark,'Plastic')
   k.box(a*.21,1.462,.358,.24,.072,.052,cocoa,'Oak',0,[0,0,a*.396])
   k.rod(V(a*.453,.864,0),V(a*.569,.933,.391),.145,marine,'Paint')
   k.ball(a*.557,1.066,.447,.144,.147,.143,'#faaf6a','Oak')
  }
  k.box(0,1.653,0,.945,.243,.768,pine,'Paint',.074)
  k.box(0,1.814,0,.946,.142,.763,milk,'Oak',.066)
  k.ring(-.468,1.286,.194,.126,.037,gold,'Brass',[0,0,0],15)
  k.ball(0,1.055,.358,.122,.064,.061,char,'Plastic')
 },s)
}
function sea(root){
 let k=new Kit(root)
 k.tube(0,.38,0,29.428,29.771,.689,'#276580','Linen',0,67)
 k.ring(0,.674,0,28.979,.38,cream,'Thread',flat,71)
 for(let j=0;j<10;j++){
  let r=3.674+j*2.393,p=[]
  for(let i=0;i<71;i++){
   let t=TAU*i/71
   let d=r+.459*sin(t*7+j*3.31)
   p.push(V(sin(t)*d,.798+.168*sin(t*12-2*j),cos(t)*d))
  }
  k.rope(p,.186,j%3?'#63b5bb':'#9fe0dd','Thread',143,5,true)
 }
 for(let j=0;j<61;j++){
  let a=j*2.398,r=rnd(8,27),h=rnd(.461,1.462)
  k.at(cos(a)*r,.573,sin(a)*r,a,k=>{
   let w=1.674
   k.poly(0,0,0,[[-w,0],[-1.117,h*.419],[-.554,h*.953],[.056,h*1.23],[.654,h*1.144],[.248,h*.71],[.753,h*.246],[w,0]],.276,j%2?'#4899b0':'#378c9f','Paper')
   k.ball(.139,h*1.134,0,.442,.194,.173,'#f9efcb','Felt')
  })
 }
 for(let s of [-1,1]){
  let x=s*33.4,z=s*8
  k.tube(x,1.541,z,6.516,7.1,3.016,tan,'Oak')
  k.tube(x,3.381,z,5.6,6.9,.853,green(),'Felt')
  for(let i=0;i<3;i++){
   let y=5.31+i*3.031
   k.tube(x,y,z,1.676-i*.312,2.03-i*.312,3.104,i%2?cream:red,'Paint')
  }
  k.tube(x,12.919,z,1.676,1.676,.388,marine,'Oak')
  k.tube(x,13.867,z,1.086,1.086,1.614,'#ffdd76','Lite')
  k.tube(x,15.391,z,.386,1.994,1.579,red,'Paint')
  k.ball(x,16.291,z,.382,.382,.382,gold,'Brass')
 }
 k.end()
}
function green(){return '#70a967'}
export class Privateer{
 constructor(arena){
  this.a=arena;this.r=arena.r;this.g=arena.g
  let root=this.root=group(arena.root)
  const sewn=group(root);sea(sewn)
  this.weather=new Squall(arena,sewn);this.duke=new Duke(this)
  const barque=this.barque=group(root,0,1.011,0)
  this.loose=[]
  let k=new Kit(barque)
  for(let j=0;j<6;j++){
   let N=5+Math.floor((j+1)*.65),length=8.234+j*1.37,w=length/N
   const y=.263+j*.713,d=3.62+j*.307
   for(let i=0;i<N;i++){
    let u=(i+.5)/N-.5,x=length*u
    let c=j===4?marine:j===2?ruby:pick(woodcuts)
    let s=d*(1-.203*Math.pow(abs(u)*2,2.43))
    k.box(x,y,0,w-.014,.72,s,c,'Oak',.053)
    for(let t of [-1,1]){
     for(let a of [-1,1])k.ball(x+t*w*.381,y,s*.5*a,.054,.061,.051,j===2?gold:'#653425','Brass',0,8)
    }
   }
   if(j===1||j===3||j===5){
    for(let a of [-1,1])k.box(0,y+.339,2.344*a,length+.317,.138,.301,j===3?gold:cream,'Oak',.046)
   }
  }
  // Block-built bow and stern, with pierced cabin windows.
  for(let side of [-1,1]){
   let x=side*6.397
   k.box(x,4.719,0,2.577,1.18,4.941,marine,'Paint',.091)
   k.box(x,5.344,0,2.992,.211,5.125,gold,'Oak',.06)
   for(let i=0;i<3;i++){
    k.box(x+(i-1)*.676,4.757,2.511,.554,.715,.104,cream,'Oak',.026)
    k.box(x+(i-1)*.676,4.757,2.596,.433,.614,.073,'#ffad3f','Lite',.03)
    k.box(x+(i-1)*.676,4.757,2.633,.035,.652,.022,cocoa,'Oak')
   }
   for(let i=-1;i<2;i++)k.box(x+i*1.222,5.812,2.329,.241,.962,.228,ruby,'Paint',.06)
   k.box(x,6.292,2.329,3.067,.172,.367,gold,'Brass',.053)
   for(let j=0;j<3;j++){
    let w=side*(7.414+.391*j)
    k.box(w,3.729+j*.701,0,1.16,.706,3.264-.611*j,pick(woodcuts),'Oak',.073)
   }
   k.ball(side*8.211,5.576,0,.425,.551,.427,gold,'Brass')
  }
  k.rod(V(-6.61,4.688,0),V(-10.579,7.543,0),.164,wood,'Oak')
  k.rod(V(-7.084,2.995,-.161),V(-10.452,7.36,-.161),.041,cream,'Thread')
  k.tube(-9.865,6.347,-.104,.533,.293,.823,rim,'Brass')
  for(let x=0;x<13;x++)k.box(-7.112+x*1.173,4.406,0,1.168,.192,4.716,pick(woodcuts),'Oak',.03)
  for(let s of [-1,1]){
   for(let j=0;j<=11;j++){
    k.box(-5.533+j,4.881,s*2.222,.154,.86,.154,cream,'Oak',.028)
   }
   k.box(0,5.225,s*2.235,11.577,.171,.224,ruby,'Paint',.039)
  }
  this.muzzles=[]
  for(let i=-2;i<=2;i++){
   let x=i*2.394,y=3.39
   k.box(x,y,2.561,1.651,1.646,.47,wood,'Oak',.164)
   k.tube(x,y,2.938,.632,.632,1.132,marine,'Paint',front,14)
   k.ring(x,y,3.521,.614,.123,gold,'Brass',[0,0,0],22)
   k.tube(x,y,3.517,.527,.527,.074,dark,'Paint',front,15)
   this.muzzles.push(V(x,y,3.599))
   k.ring(x,1.824,2.341,.393,.102,'#ffc25a','Brass',[0,0,0],18)
   k.tube(x,1.824,2.346,.352,.352,.136,marine,'Paint',front,18)
  }
  wheel(k,5.461,6.214,2.399,.879)
  for(let s of [-1,1]){
   sailor(k,s*4.411,4.521,.993,1.118)
   sailor(k,s*6.683,5.537,1.011,.871)
  }
  this.hull=k.end()
  this.masts=[]
  let striped=banner(true),skull=banner(false)
  for(let i of [-1,0,1]){
   const x=i*5.015,h=i===0?12.527:8.533,base=4.492
   let stem=group(barque,x,base,-.861),m=new Kit(stem)
   m.tube(0,h/2,0,.181,.274,h,'#a56530','Oak')
   m.tube(0,h-.122,0,.239,.25,.58,gold,'Brass')
   m.ball(0,h+.213,0,.247,.257,.247,honey,'Brass')
   let width=i?3.54:6.584
   for(let e of [-1,1]){
    let ht=i?4.317:6.474
    let yy=h-1.963-(e<0?ht:0)
    m.rod(V(-width*.591,yy,.044),V(width*.591,yy,.044),.123,'#984a24','Oak')
    for(let t of [-1,1]){
     m.ball(width*.591*t,yy,.044,.169,.174,.171,gold,'Brass')
     m.rod(V(width*.537*t,yy,.044),V(0,Math.min(h,yy+1.89),0),.045,cream,'Thread')
    }
    m.rod(V(0,h-.588,0),V(e*(i?2.94:5.248),.271,2.777),.047,cream,'Thread')
    if(!i)for(let l=0;l<13;l++){
     let y=1+l*.687,d=(1-y/h)*4.961
     m.rod(V(e*d,y,0),V(e*(d+.782),y,1.421),.037,milk,'Thread')
    }
   }
   if(!i){
    m.tube(0,h-1.067,0,.957,.649,1.023,wood,'Oak',0,12)
    m.ring(0,h-.551,0,.982,.106,gold,'Brass')
    m.poly(0,h+.441,0,[[0,0],[-1.298,.343],[-2.981,0],[-2.418,1.11],[-3.027,1.87],[-1.331,2.017],[0,1.816]],.105,ruby,'Felt')
    m.star(-1.097,h+1.573,.086,.604,honey,0,.096)
   }else m.poly(0,h-.03,0,[[0,0],[1.916,.753],[.012,1.266]],.086,pine,'Linen')
   m.end()
   sail(stem,0,h-1.965-(i?2.151:3.25),.095,width,i?4.165:6.319,i?striped:skull)
   this.masts.push(stem)
  }
  this.cap=gActor(this,'captain')
  // A pool of loose painted blocks for the final breakaway of the hull.
  const geom=new T.BoxGeometry(1,1,1),mat0=mat('#fff','Wood')
  const chips=this.chips=new T.InstancedMesh(geom,mat0,74)
  chips.frustumCulled=false;chips.castShadow=true;this.root.add(chips);chips.count=0
  for(let j=0;j<74;j++){
   chips.setColorAt(j,C(pick([...woodcuts,marine,gold,ruby])))
   this.loose.push({home:V(rnd(-7,7),rnd(0,5),rnd(-2.226,2.226)),speed:V(rnd(-5,5),rnd(3,10),rnd(-5,5)),size:V(rnd(.452,1.714),rnd(.451,.915),rnd(.593,1.376))})
  }
  this.balls=[]
  for(let i=0;i<16;i++){
   let k=new Kit(root)
   k.ball(0,0,0,.439,.439,.439,dark,'Felt',0,16)
   k.ring(0,0,0,.417,.066,ruby,'Thread',flat,16)
   k.star(0,.108,.432,.277,honey,0,.058)
   k.rod(V(.073,.396,0),V(.246,.619,0),.082,cream,'Thread',6)
   k.ball(.246,.619,0,.111,.111,.111,'#ff784c','Lite')
   let o=k.end();o.visible=false
   let flare=glow(o,.238,.619,0,1.667,'#ff5d0f',.8)
   this.balls.push({o,flare,live:false})
  }
 }
 start(){
  const {g}=this
  this.weather.stop();this.duke.hide()
  this.root.visible=this.barque.visible=true
  this.hp=24;this.knocked=[-1,-1,-1];this.next=0;this.pulse=0;this.holdFire=0;this.mode='intro';this.timer=0
  this.cap.attach(this.barque,1.324);this.cap.g.position.set(.234,4.511,1.576);this.cap.play('Watch',0,false,true)
  this.roll=0;this.t=0;this.count=0;this.wave=0;this.next=0;this.won=false;this.lastHit=-11;this.first=false;this.lastCmd=-9
  this.chips.count=0;this.hull.visible=true;this.time=0
  for(let m of this.masts){m.rotation.set(0,0,0);m.visible=true;m.position.y=4.492}
  for(let b of this.balls)b.o.visible=b.live=false
  this.barque.position.set(0,1.011,0);this.pose(0,0)
 }
 pose(t,angle){
  let a=this.barque
  a.rotation.set(.028*sin(t*1.977)+this.roll*.096,angle+.359*sin(t*.552)-.116*sin(t*.992),.046*cos(t*2.063)+this.roll*.092,'YXZ')
  a.position.y=1.014+.229*sin(t*2.681)
  if(this.g.mode!=='victory'){
   a.position.x=1.57*sin(t*.621);a.position.z=1.158*cos(t*.815)
  }
  this.cap.g.rotation.y=.178*sin(3.121*t)
  for(let i=0;i<3;i++){
   const stem=this.masts[i],k=this.knocked[i]
   if(k<0)continue
   const dt=Math.max(0,t-k),u=range(.016,1.81,dt)
   stem.rotation.z=(i===0?1:-1)*(i===1?.387:1.469)*range(.071,1.416,dt)
   stem.position.y=4.492-(i===1?9.263:5.691)*u+.28*sin(PI*range(1.296,1.781,dt))
   stem.rotation.x=-u*(i===1?1.719:.813)
   stem.rotation.y=.211*sin(PI*u)
   if(dt>1.91)stem.visible=false
  }
  a.updateWorldMatrix(true,true)
 }
 reveal(t){
  let {r,g}=this,q=range(.044,2.745,t),v=r.view
  if(g.cue(.083)){g.sound.speak('ship');g.sound.fx('boom',.524)}
  if(g.cue(1.514))this.cap.play('Command',.111,true,true)
  this.pose(t,.055)
  if(t<1.46)v.pose(V(13.73-10.768*q,9.491-3.284*q,21.633-8*q),V(0,9.37,0),g.fitFov(47.119-8.42*q),-.038)
  else{
   let k=range(1.467,2.784,t),p=this.cap.g.getWorldPosition(V())
   v.pose(p.clone().add(V(-1.823+.711*k,1.275,6.271-.876*k)),p.clone().add(V(.091,1.792,.34)),g.fitFov(35.83),.024-.034*k)
  }
  v.blur=5.395
 }
 enter(){
  this.r.bank=.231;this.a.popper=false;this.firstShout=false;this.jammed=false;this.slipStart=-9;this.insert=0
  this.t=0;this.next=1.46;this.wave=0;this.round=0;this.cap.play('Watch',.076)
  this.switchTo('fleet')
 }
 switchTo(mode){
  this.mode=mode;this.timer=0
  let film=mode==='storm'||mode==='sink'
  document.getElementById('letterbox').classList.toggle('on',film)
  if(film){this.g.ui.guide();this.r.h.g.visible=false}
  else this.r.h.g.visible=true
 }
 slip(){
  const lead=this.balls.filter(o=>o.live).reduce((n,o)=>Math.min(n,o.duration-o.age),5)
  if(lead<.897)return
  this.slipStart=this.g.t
  this.r.rumble(.191,1.627)
 }
 hangingShot(){
  const {r,g}=this,h=r.h.g,age=g.t-this.slipStart
  let u=this.insert=range(-.011,.422,age)*range(1.931,1.388,age)
  if(u<.001)return
  let t=range(.095,1.834,age),v=r.view,c=v.cam
  let eye=c.position.clone(),aim=c.getWorldDirection(V()).multiplyScalar(11.076).add(eye)
  let cut=h.localToWorld(V(-7.371-.442*t,2.731-.857*t,-4.434+3.67*t))
  let target=h.localToWorld(V(-.51,1.227+.214*(1-r.crew.hanging),-.439+.076*t))
  v.pose(eye.lerp(cut,u),aim.lerp(target,u),mix(c.fov,g.fitFov(34.746),u),-.062*u+.106*t*u)
  v.blur=mix(1.974,5.711,u)
 }
 hide(){
  this.weather.stop();this.duke.hide();this.barque.visible=false;this.cap.g.visible=false
  this.root.visible=false
 }
 freeze(){
  this.g.sound.sea(false)
  for(let b of this.balls)b.o.visible=b.live=false
 }
 // A broadside uses a time of arrival and a point on the same cylinder
 // as the pilot. A/D can carry the aircraft right around the impact point.
 volley(){
  const {r,g,a,hp}=this
  const stage=this.wave=hp>20?0:hp>16?1:hp>12?2:hp>8?3:4
  const i=this.round++,dir=pick([-1,1]),swap=i%2===0
  const slots=[[0,0]]
  if(stage===0&&i%2)slots.push([2.974*dir,0])
  else if(stage===1)slots.push(swap?[0,r.y>.07?-2.414:2.414]:[3.249*dir,0])
  else if(stage>=2){
   let kind=stage===2?i%3:stage===3?(i%3+1)%4:Math.floor(rnd(0,4))
   if(kind===0)slots.push([-2.283,0],[2.283,0],[-4.61,0],[4.61,0])
   else if(kind===1)slots.push([0,2.339],[0,-2.339],[-2.317,.192],[2.317,.192])
   else if(kind===2)slots.push([-2.11,1.841],[2.11,1.841],[-2.011,-1.923],[2.011,-1.923])
   else slots.push([-2.15*dir,-1.02],[2.214*dir,1.163],[4.131*dir,2.239],[-4.172*dir,-2.264])
   if(stage===4&&i%2)slots.splice(1,1)
  }
  const lead=stage===4?rnd(.436,.924):stage===3?.714:stage===2?.541:.151
  const speed=[1.593,1.434,1.278,1.12,.947][stage],used=[]
  // Keep the whole formation within the available vertical span. Individual
  // clamping used to stack three impacts on the exact same ceiling point.
  const rows=slots.map(q=>q[1]),low=-3.659-Math.min(...rows),high=3.659-Math.max(...rows)
  const yc=clamp(r.y+.06*r.vy,low,high)
  for(let j=0;j<slots.length;j++){
   const b=this.balls.find(o=>!o.live)
   if(!b)break
   let [x,y]=slots[j]
   const slow=stage===3&&(i+j)%2===1||stage===4&&rnd()<.327
   const span=slow?speed*(stage===3?1.433:1.264):speed*(stage===4?rnd(.814,1.09):1)
   const stagger=(j%3)*.052
   b.y=yc+y
   // A late chase salvo leads a straight constant turn. Brake, reverse
   // or vary altitude to cut across its line.
   const sight=stage===4&&j===0&&i%2===0?span+stagger:stage===3&&j===0&&i%2?span*.976:lead
   const eta=span+stagger
   // Reserve an unobstructed disc around each intended point, both on
   // the cylinder and in the moving frame of a pilot already turning.
   const stride=slow?1.161:1.047,goal=r.vx*sight+x
   let cx=goal,cy=b.y
   const room=(next,alt)=>used.every(p=>{
    const dt=eta-p.eta,dx=next-p.cx,dy=alt-p.cy,min=stride+p.stride+.086
    const reach=Math.min(3.63,abs(dt)*11.14)
    return Math.hypot(dx,dy)>=min+reach&&Math.hypot(dx-r.vx*dt,dy-r.vy*dt)>=min
   })
   if(!room(cx,cy)){
    let best=Infinity
    for(let col=-8;col<=8;col++)for(let row=-5;row<=5;row++){
     const next=goal+.781*col,alt=b.y+.764*row
     const score=col*col+row*row+.11*abs(next)
     if(abs(alt)>3.658||score>=best||!room(next,alt))continue
     best=score;cx=next;cy=alt
    }
    while(!room(cx,cy))cx+=goal>=0?2.436:-2.436
   }
   used.push({cx,cy,eta,stride})
   b.station=a.station(eta)+cx;b.y=cy
   const idx=[2,1,3,0,4,2,1][j];b.port=idx
   b.from=this.barque.localToWorld(this.muzzles[idx].clone())
   b.age=-stagger;b.duration=span;b.idx=i;b.head=j===0;b.live=true;b.o.visible=false
   b.slow=slow;b.last=0;b.phase=stage;b.size=slow?1.41:1.131;b.radius=stride
   b.flare.material.color.set(slow?'#ffaf27':'#ff511b')
   b.flare.scale.setScalar(stage===4?3.736:2.216)
   g.fx.puff(b.from,V(.253,1.3,.826),2.323,.812,.812)
  }
  this.lastCmd=this.t;this.cap.play('Command',.048,true,true)
  g.sound.fx('boom',.846+.071*stage)
  if(i===0)g.sound.speak('ambush')
  if(stage===2&&!this.firstShout){this.firstShout=true;g.sound.speak('volley')}
  this.next=[2.93,2.39,2.061,1.836,1.351][stage]*rnd(.937,1.048)
 }
 barrage(sec){
  const {g,r,a}=this
  for(let b of this.balls)if(b.live){
   b.age+=sec
   if(b.age<0)continue
   b.o.visible=true
   let u=clamp(b.age/b.duration)
   const q=a.at(b.station,b.y)
   let p=b.from.clone().lerp(q,u)
   p.y+=sin(PI*u)*(b.slow?2.681:1.176)
   b.o.position.copy(p);b.o.rotation.set(u*4,19*u,3*u);b.o.scale.setScalar(b.size)
   if(rnd()<sec*26)g.fx.puff(p,V(-.093,.19,.12),.593,.478,.516,b.phase===4?'#f8b780':'#ffe9ce')
   if(u>.033&&u<.99){
    const motion=b.from.clone().sub(q).normalize()
    for(let j=0;j<(b.phase===4?4:2);j++){
     const trail=p.clone().addScaledVector(motion,rnd(.19,.596))
     g.fx.slip(trail,motion.clone().multiplyScalar(.314),.093,.243,1.746,b.slow?'#ffdd51':'#ff762b')
    }
   }
   b.x=a.local(b.station)
   if(b.phase!==4&&this.insert<.112&&abs(b.x)<8.526)dangerCircle(r,b.x,b.y,b.radius,u,'#ff5125',u>.822,b.head)
   if(b.idx===0&&u>.489&&!this.first){
    this.first=true;r.rumble(.17,1.173);g.ui.guide(guide('[A][D] Orbit','[W][S] Dodge'))
   }
   if(u>=.998){
    let d=Math.hypot(a.delta(b.station),r.y-b.y)
    b.o.visible=b.live=false
    if(!b.idx)g.ui.guide()
    if(d<b.radius)r.crew.harm()
    else{
     if(d<2.66)r.near(.253)
     g.fx.puff(q,V(0,.451,.312),.834,.523,.517)
    }
    if(g.mode==='crash')return
   }
  }
 }
 mast(i){
  if(this.knocked[i]>=0)return
  const {g}=this
  this.knocked[i]=this.t
  const p=this.masts[i].localToWorld(V(0,4.941,0))
  g.fx.burst(p,117,8.737,.212,1.884,1,V(),['#b76537','#ffcc8b','#f08264','#e1bd97','#ffdb90'])
  g.sound.fx('crush');g.sound.fx('rip')
  this.r.shake(.391,.376)
 }
 impact(p){
  if(this.mode!=='fleet'&&this.mode!=='last')return
  this.hp--;this.pulse=.334;this.count++;this.roll=1
  const {g,r,a}=this
  g.sound.fx('wood',1.112);g.fx.burst(p,39,5.16,.155,1.17,.83)
  r.shake(.18,.18)
  if(this.hp===20)this.mast(0)
  if(this.hp===16)this.mast(2)
  if(this.hp===12)this.mast(1)
  if(this.hp===8){
   for(let b of this.balls)b.o.visible=b.live=false
   if(r.crew.issue)this.switchTo('reef')
   else this.beginStorm()
  }else if(this.hp===0)a.win()
 }
 beginStorm(){
  this.switchTo('storm');this.a.locked=true
  this.g.sound.speak('storm')
  this.weather.begin();this.duke.reset()
  this.duke.breached=this.duke.sunk=false
  this.r.checkpoint.phase='storm'
  this.r.slowT=0;this.r.rate=1
 }
 storm(dt){
  const {g,r,a,timer:t,weather:w,duke:f}=this,v=r.view
  const k=range(.029,2.312,t)
  w.tick(dt,k,range(1.24,2.867,t))
  if(t<1.361){
   const eye=this.barque.localToWorld(V(-7.426+6.519*k,6.432+1.256*k,11.276-3.576*k))
   let target=this.cap.g.getWorldPosition(V()).add(V(0,1.343,0))
   v.pose(eye,target,g.fitFov(38.964),-.083+.146*k);v.blur=5.13
  }else if(t<2.36){
   let p=a.at(a.travel-2.864,0,9.119);p.y=1.535
   let eye=p.clone().addScaledVector(r.f.right,7.663-9.467*k).addScaledVector(r.f.dir,-12.15+4.82*k)
   eye.y=4.749-2.14*k
   v.pose(eye,p,g.fitFov(51.819),.078-.133*k);v.blur=3.032
  }else{
   if(t-dt<2.36)g.sound.speak('fins')
   this.barque.visible=false
   f.breach(t)
  }
  if(t>=5.082){
   this.switchTo('duke');a.locked=false;f.start()
  }
 }
 combat(dt,sec){
  const {g,r,a}=this
  if(this.mode==='last')this.weather.tick(sec,1,.16+.694*range(1.3,0,this.timer))
  if(this.mode==='reef'){
   if(!r.crew.issue)this.beginStorm()
   return
  }
  if(!this.jammed&&this.t>.062){this.jammed=true;r.crew.set('jam');g.sound.speak('broken')}
  if(this.t>this.lastCmd+1.154)this.cap.play('Watch',.176)
  if((this.next-=sec)<=0)this.volley()
  this.hangingShot();this.barrage(sec)
  if(g.mode!=='orbit')return
  if(this.insert<.767)bossMeter(g,'The Paper Corsair',this.hp,24,'#ffd16c',[8,12,16,20],this.pulse*3.476)
  if(a.popper&&r.crew.idle){
   const get=()=>this.barque.localToWorld(this.hp>20?V(-5.014,8.592,.633):this.hp>16?V(5.014,8.638,.633):this.hp>12?V(0,11.423,.754):V(this.hp%2?-2.27:2.27,4.04,2.794))
   r.mark(get(),1,0,1-r.cd,'#ffdf76',26)
   if((r.firing||r.holding)&&r.canFire)r.shoot(get,p=>this.impact(p),.42,1.038,.852)
  }
 }
 tick(dt,sec){
  const {g,r,a}=this
  this.t+=sec;this.timer+=sec
  const inFog=this.mode==='duke'||this.mode==='sink'||this.mode==='storm',last=this.mode==='last'
  a.raise=dec(a.raise,inFog?.942:last?-.427:.184,4.19,dt)
  a.high=dec(a.high,inFog?1.03:last?.513:.641,4.172,dt)
  a.off=dec(a.off,inFog?-1.09:last?-1.32:0,3.146,dt)
  this.pulse=Math.max(0,this.pulse-dt)
  this.roll=dec(this.roll,0,6,dt)
  this.pose(this.t,a.facing+.074)
  if(this.mode==='storm')this.storm(sec)
  else if(this.mode==='duke'){
   this.weather.tick(sec)
   this.duke.tick(dt,sec)
  }else if(this.mode==='sink'){
   this.weather.tick(sec,1,1);this.duke.sink(this.timer)
   if(this.mode==='last')r.checkpoint.phase='last'
  }else this.combat(dt,sec)
 }
 restore(phase){
  if(!phase)return
  this.hp=8;this.count=16;this.jammed=this.first=this.a.popper=true;this.wave=4
  this.knocked=[0,0,0];this.t=3
  this.beginStorm()
  if(phase==='last'){
   this.a.locked=false;this.switchTo('last');this.duke.hide();this.duke.hp=0
   this.r.checkpoint.phase='last';this.weather.tick(.03,1,.16);this.next=1.419;this.g.sound.speak('wakeShip')
  }
 }
 finish(){
  const {g}=this
  for(let b of this.balls)b.o.visible=b.live=false
  g.sound.fx('boom',1.321);g.sound.fx('crush');g.sound.speak('down')
  g.fx.burst(this.barque.localToWorld(V(0,6,0)),350,11.72,.329,3.686,-999)
  this.chips.count=this.loose.length
  this.hull.visible=false;this.init=this.barque.position.clone();this.r.shake(.492,.71)
  this.weather.splash(this.init,1.314);this.g.sound.sea(false)
 }
 victory(t,dt){
  const {r,g,barque:b}=this,u=range(.21,2.164,t)
  this.weather.tick(dt,1-range(.281,2.233,t),.128)
  b.position.y=this.init.y-6.444*u;b.rotation.z=.476*u
  let helper=new T.Object3D()
  for(let [i,p] of this.loose.entries()){
   let x=p.home.clone().applyQuaternion(b.quaternion).add(this.init).addScaledVector(p.speed,t)
   x.y=Math.max(1.112,x.y-7.328*t*t)
   helper.position.copy(x);helper.rotation.set(i+5*t,2*t+1.27*i,3.31*t);helper.scale.copy(p.size)
   helper.updateMatrix();this.chips.setMatrixAt(i,helper.matrix)
  }
  this.chips.instanceMatrix.needsUpdate=true
  if(g.cue(.78))g.sound.fx('crush')
  let f=r.f
  r.view.pose(f.at(3.871+4.36*u,4.282+2.146*u,1.38),this.init.clone().add(V(0,5.64-2.7*u,0)),g.fitFov(45.84),-.057*u)
 }
}
function gActor(self,key){return self.g.actors[key]}
