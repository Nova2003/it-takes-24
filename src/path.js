import {T,V,C,Y,PI,TAU,abs,sin,cos,clamp,mix,range,dec,pick,rnd,resetSeed,group,Kit,shade,glow,mesh,mat,glowmat,axis} from './engine.js'
import {red,blue,mint,pink,lilac,cream,chalk,honey,cocoa,tan,gold,ink,tones,front,flat,garland,patchShadow} from './decor.js'
import {bigBen,twins,tokyo,townhouse,mixColor} from './city.js'
import {Garland} from './garlands.js'
import {blocks} from './workshop.js'
import {Masonry} from './wall.js'

const russet='#b93f2d',teal='#1c736f',sky='#54c6cb',sun='#f9b134',tangerine='#f56731',dark='#342344',green='#abc256',carmine='#bf284a'
const shared=[
 {speed:10.53,meet:212.8,marks:[[32.5,'lane'],[84.5,'lights'],[113.5,'canopy'],[127.3,'arch'],[146.7,'rise'],[198.9,'loose']],
 points:[[-67,12.54,42],[-45,12.93,40],[-17,13.2,43],[9,13.31,44],[37,12.7,41],[55,12.7,38],[71,12.7,33],[81,13.4,17],[80,15.64,-3],[72,16.18,-21],[52,16.5,-28],[30,16.92,-28],[7,17.1,-28]]},
 {speed:11.14,meet:90.11,marks:[[23.24,'balloon'],[44.84,'express'],[69.02,'mill']],
 points:[[64,16.93,-29],[43,16.41,-32],[19,14.85,-28],[-5,13.66,-18],[-29,14.1,-13],[-46,15.44,-14],[-69,16.71,-23]]},
 {speed:11.54,meet:94.72,marks:[[23.46,'hook'],[45.124,'kite'],[71.69,'roof']],
 points:[[-56,16.34,-21],[-49,14.6,1],[-37,12.85,15],[-9,13.16,14],[14,13.74,23],[39,14.1,22],[65,12,13]]},
 {speed:11.836,meet:79.5,marks:[[22.621,'hoop'],[53.42,'books']],
 points:[[-53,14.136,39],[-32,14.34,43],[-8,15.279,37],[8,16.376,24],[23,17.437,1],[38,18.052,-17],[56,17.5,-25]]}
]
export function basis(p,dir){
 let d=dir.clone().normalize(),h=V(d.x,0,d.z).normalize(),right=V(-h.z,0,h.x)
 return {p,dir:h,d,right,yaw:Math.atan2(h.x,h.z),at(x=0,y=0,z=0){return p.clone().addScaledVector(h,z).addScaledVector(right,x).addScaledVector(Y,y)}}
}
export function anchor(parent,f,x=0,y=0,z=0){
 let o=group(parent);o.position.copy(f.at(x,y,z));o.rotation.y=f.yaw+PI;return o
}
const lead=6.91
export class Level{
 constructor(parent,idx){
  this.index=idx;this.root=group(parent);this.root.visible=false
  let {points,marks,speed,meet}=shared[idx];this.speed=speed;this.meet=meet
  this.path=new T.CatmullRomCurve3(points.map(p=>V(...p)),false,'catmullrom',.49)
  this.path.arcLengthDivisions=768;this.end=this.path.getLength()
  let f=this.frame(meet+lead);this.f0=f
  this.radius=22.4+idx*1.163
  this.side=-1
  this.middle=f.at(this.side*this.radius)
  this.gates=marks.map(([d,key])=>new Gate(this,d,key))
  this.dress(idx)
 }
 frame(s){
  if(this.f0&&s>this.meet+lead){
   const {radius:r,f0:f,side:b}=this,a=(s-this.meet-lead)/r
   const p=f.at((1-cos(a))*b*r,1.546*sin(a*.964),sin(a)*r)
   return basis(p,f.dir.clone().multiplyScalar(cos(a)).addScaledVector(f.right,sin(a)*b))
  }
  let u=clamp(s/this.end),p=this.path.getPointAt(u),d=this.path.getTangentAt(u)
  if(s<0)p.addScaledVector(d,s)
  if(s>this.end)p.addScaledVector(d,s-this.end)
  return basis(p,d)
 }
 dress(i){
  let root=this.root
  resetSeed(91737+214*i)
  const spot=(s,x)=>{let f=this.frame(s);return anchor(root,f,x,-f.p.y)}
  if(i===0){
   this.clock=bigBen(spot(57.91,10.675))
   let twin=spot(79.66,-17.868),tok=spot(111.28,16.41);twin.scale.setScalar(.878);tok.scale.setScalar(.913);twins(twin);tokyo(tok)
  }
  // A ribbon of small blocks gives strong near-field motion parallax.
  const skyline=['#427f96','#d86a44','#d39842','#447b61','#915586','#5a6aa4']
  for(let n=0;n<this.meet-5;n+=32){
   let k=new Kit(root)
   for(let j=0;j<4;j++){
    let s=n+7.786*j,safe=this.gates.some(g=>abs(g.dist-s)<6)
    if(s>this.meet||safe)continue
    let f=this.frame(s)
    for(let dir of [-1,1]){
     if(i===0&&(dir<0&&s>69&&s<93||dir>0&&(abs(s-58)<8||abs(s-110)<10)))continue
     if(i===0&&dir<0&&s>124&&s<165)continue
     let h=f.p.y+rnd(-7.31,3.673)
     let w=rnd(2.993,5.522),x=dir*rnd(11.626,15.85),p=f.at(x)
     // Keep the entire moving rendezvous envelope clear of decorative towers.
     let radius=Math.hypot(this.middle.x-p.x,this.middle.z-p.z)
     if(abs(radius-this.radius)<13.271&&h>this.f0.p.y-7)h=this.f0.p.y-7.319
     k.at(p.x,0,p.z,f.yaw+PI-dir*.658,b=>{
      if(i===0||i===2&&dir<0)townhouse(b,0,0,w,h,4.932,pick(skyline),Math.floor(rnd(0,6)),true)
      else if(i===1){
       b.tube(0,h*.5,0,w*.374,w*.473,h,'#ce9662','Oak',0,12)
       for(let u=0;u<5;u++)b.tube(0,h-u*.697,0,w*.479,w*.479,.68,u%2?cream:teal,'Paint',0,14)
       b.tube(0,h+.865,0,.05,w*.516,1.258,red,'Paint',0,14)
       b.star(0,h+1.634,0,.471,honey,0,.151)
      }else if(i===3){
       let top=0
       for(let u=0;u<5;u++){let y=h*(u+1)/5
        b.box(0,(y+top)/2,0,w,y-top-.016,w*1.19,pick(skyline),'Paint',.103,rnd(-.28,.27))
        b.box(0,(y+top)/2,w*.568,w*.936,(y-top)*.726,.374,cream,'Paper',.053)
        top=y
       }
      }else{
       let r=w*.562
       b.tube(0,h*.5,0,r,r,h,red,'Paint',0,9)
       for(let y=1.531;y<h;y+=2.372)b.ring(0,y,0,r,.123,gold,'Brass',flat,12)
       b.tube(0,h+.519,0,r*.352,r*1.424,1.373,teal,'Paint',[0,.774,0],4)
       b.tube(0,h+1.52,0,.039,r,1.2,honey,'Paint',[0,.774,0],4)
      }
     })
    }
    let p=f.at(0,-f.p.y+.674)
    k.at(p.x,p.y,p.z,f.yaw+PI,b=>{
     for(let z of [-2.31,1.23])for(let x of [-4.947,0,4.947]){
      const height=rnd(.661,4.371)
      b.box(x,height*.5,z,rnd(2,4.5),height,rnd(2.336,3.48),pick(skyline),'Oak',.092,rnd(-.118,.135))
     }
    })
   }
   k.end()
  }
  for(let g of this.gates){
   let root=this.root,f=this.frame(g.dist-5.15)
   // Track lights on the floor below, separated from the navigable opening.
   let k=new Kit(anchor(root,f,0,-f.p.y))
   for(let j=-3;j<4;j++)k.box(j*2.429,1.221,0,2.37,2.442,3.393,j%2?teal:cream,'Oak',.089)
   k.end()
  }
 }
 reset(){
  this.root.visible=true;this.rung=false;this.rung2=false
  for(let g of this.gates)g.reset()
  this.clock?.(-4)
 }
 tick(r,dt){
  let s=r.dist,t=r.time
  if(this.clock){
   this.clock((s-57.91)/this.speed)
   if(!this.rung&&s>=57.91){this.rung=true;r.g.sound.fx('bell1');r.shake(.176,.334)}
   if(!this.rung2&&s>=69.24){this.rung2=true;r.g.sound.fx('bell2')}
  }
  for(let g of this.gates){
   let gap=g.dist-s
   g.o.visible=!g.done&&gap> -16&&gap<102
   if(g.o.visible)g.tick(dt,t,r)
  }
 }
}
function block(k,x,y,z,w,h,d,color,pad=true){
 k.box(x,y,z,w,h,d,color,'Paint',.074)
 if(pad){
  k.box(x,y,z+.501*d,w-.226,h-.243,.084,cream,'Oak',.03)
  k.box(x,y,z+.5*d+.064,w-.372,h-.381,.064,color,'Paint',.026)
 }
}
function stripe(k,x,y,z,w,h){
 k.box(x,y,z,w,h,.149,cream,'Oak',.031)
 for(let i=0;i<Math.floor(w/.747)-1;i++)
  k.box(x+(i+1)*.747-w*.5,y,z+.088,.261,h*1.071,.062,'#dd4839','Paint',0,[0,0,-.431])
}
function chevron(k,x,y,z,t,size=.85,col='#ffc93a'){
 k.at(x,y,z,[0,0,t],a=>{
  for(let j=0;j<2;j++){
   let u=-j*.467
   a.poly(0,u,0,[[-.701,.003],[0,.483],[.701,.003],[.704,-.351],[0,.108],[-.704,-.351]],.051,col,'Lite',0,.007)
  }
 },size)
}
function raised(k,x,y,z,w,h,d,color){
 block(k,x,y,z,w,h,d,color)
 stripe(k,x,y-h*.356,z+d*.5+.126,w-.788,.292)
}
function tier(k,x,y,z,w,h,clr){
 const steps=Math.max(3,Math.ceil(h/2.36))
 for(let j=0;j<steps;j++)block(k,x,y+(j+.5)*h/steps,z,w,h/steps-.022,3.64,j%2?clr:mixColor(clr,.186),j%2===0)
}
function arch(k,w,y,d,left,right,h=3.48){
 for(let i=0;i<13;i++){
  let t=(i+.5)/13*PI,x=w*cos(t),v=y+h*sin(t)
  const angle=Math.atan2(h*cos(t),-w*sin(t))
  let len=PI/13*Math.hypot(w*sin(t),h*cos(t))
  k.box(x,v,0,len-.024,1.075,d,i===6?gold:i%2?left:right,'Paint',.066,[0,0,angle])
  k.box(x,v,d*.5,len-.175,.827,.082,i%2?cream:gold,'Oak',.023,[0,0,angle])
 }
}
export class Gate{
 constructor(level,dist,key){
  this.dist=dist;this.key=key;this.f=level.frame(dist);this.o=anchor(level.root,this.f)
  let floor=-this.f.p.y,kit=new Kit(this.o),k=kit
  this.pieces=[];this.limit=1.168;this.depth=1.52;this.total=0
  this.defaultAim={lane:[2.717,0],canopy:[0,-2.117],arch:[0,-2.169],rise:[0,2.062],balloon:[-2.878,-.34],express:[0,2.214],mill:[2.84,-.876],hook:[2.759,.019],kite:[-2.867,.619],roof:[0,1.954],hoop:[1.631,-.521],books:[-2.718,.551]}[key]||[0,0]
  if(key==='lane'){
   townhouse(k,-4.091,0,8.858,19.269,4.245,'#b65036',3)
   k.group.position.y=floor
   for(let i=0;i<5;i++){
    const s=i%2?1:-1
    k.box(-4.1,19.661+.743*i,0,10-i*1.8,.762,5.284,i%2?blue:teal,'Paint',.089)
   }
   k.tube(-4.1,23.829,0,.115,.183,3.417,cream,'Wood')
   k.poly(-4.114,25.327,0,[[0,0],[2.066,-.537],[0,-1.128]],.149,red,'Felt')
   for(let i=-1;i<2;i++){
    k.box(-.489,-floor+1.932*i,2.266,1.464,1.493,.172,dark,'Paint',.073)
    chevron(k,-.364,-floor+1.932*i,2.424,-PI/2,.815)
   }
   this.depth=2.141
  }else if(key==='lights'){
   this.garland=new Garland(this.o)
   this.total=3;this.depth=.763
  }else if(key==='canopy'){
   for(let s of [-1,1])tier(k,s*7.241,floor,0,3.129,5.6-floor,teal)
   raised(k,0,1.337,0,13.034,3.671,3.686,red)
   for(let x=-4.7;x<5;x+=2.35){
    k.box(x,1.764,1.998,1.673,1.626,.204,teal,'Paint',.067)
    chevron(k,x,1.772,2.152,PI,.772)
    k.box(x,4.683,0,2.313,2.872,3.559,x>0?honey:mint,'Oak',.136)
    k.star(x,4.689,1.857,.708,cream,0,.12)
   }
   k.box(0,6.367,0,16.243,.781,4.247,teal,'Oak',.091)
   this.depth=1.912
  }else if(key==='arch'){
   for(let s of [-1,1]){
    tier(k,s*6.21,floor,0,2.923,2.272-floor,red)
    for(let j=0;j<4;j++){
     k.box(s*(j+.93)*1.579,1.46-(j**2)*.218,0,1.557,1.961+(j**2)*.387,2.298,mint,'Paint',.072)
    }
   }
   arch(k,6.01,-3.289,2.981,red,cream,3.73)
   k.box(0,2.729,0,16.098,.73,3.524,cocoa,'Oak',.089)
   for(let i=-7;i<=7;i++){
    k.box(i*1.067,3.62,1.06,.387,1.135,.394,red,'Oak',.041)
    k.box(i*1.067,4.271,1.06,1.065,.243,.541,teal,'Paint',.042)
    if(i%2)k.ball(i*1.067,4.614,1.06,.302,.302,.302,honey,'Paint')
   }
   chevron(k,0,1.506,1.787,PI,.941)
  }else if(key==='rise'){
   k.at(0,floor,0,0,a=>{
    townhouse(a,2.494,0,8.669,-floor-.866,3.789,'#426594',0)
    a.box(2.494,-floor-.454,0,8.956,.466,4.331,honey,'Oak',.078)
    for(let i=0;i<5;i++){
     let x=-.871+i*1.642
     a.box(x,-floor-1.733,2.219,1.546,1.929,.134,teal,'Paint',.04)
     chevron(a,x,-floor-1.642,2.337,0,.924)
    }
   })
   this.depth=2.211
  }else if(key==='loose'){
   this.total=3;this.depth=1.174
   this.wall=new Masonry(this,block)
   for(let s of [-1,1])tier(k,5.674*s,floor,0,2.01,-4.719-floor,teal)
   for(let i=-1;i<2;i++)k.box(i*4.473,-4.891,0,4.461,.344,2.467,cocoa,'Oak',.041)
  }else if(key==='balloon'){
   let b=new Kit(this.o)
   b.ball(0,2.546,0,4.637,5.721,4.717,red,'Linen',0,34)
   for(let i=0;i<14;i++){
    let r=i*TAU/14
    b.at(0,2.546,0,r,a=>{
     a.ball(0,0,2.216,1.071,5.515,2.611,i%2?honey:red,'Linen',0,19)
     a.rod(V(0,-4.044,3.038),V(0,-7.849,1.149),.042,cream,'Thread')
    })
   }
   b.ring(0,-2.165,0,1.782,.169,cream,'Thread')
   b.box(0,-5.853,0,2.653,1.476,2.011,tan,'Oak',.174)
   for(let i=0;i<4;i++)b.box(0,-6.24+i*.37,0,2.741,.145,2.138,cocoa,'Oak',.051)
   b.star(0,-5.821,1.14,.586,honey,0,.062)
   this.balloon=b.end();this.balloon.position.x=3.155;this.balloon.rotation.z=.13
   this.depth=3.488
   let plate=new Kit(this.o)
   plate.box(-.07,.131,3.761,1.86,1.614,.198,teal,'Paint',.152)
   chevron(plate,-.264,.153,3.902,PI/2,1.057);plate.end()
  }else if(key==='express'){
   for(let i=-2;i<=2;i++){
    k.box(i*3.827,-2.988,0,3.763,3.71,3.628,i===0?red:teal,'Paint',.157)
    k.box(i*3.827,-1.323,0,3.871,.448,4.067,honey,'Oak',.081)
    k.box(i*3.827,-.691,0,4.104,.513,3.859,cocoa,'Wood',.03)
    tier(k,i*3.827,floor,0,2.564,-4.116-floor,cocoa)
    if(i!==0){
     k.box(i*3.827,-2.669,1.833,2.714,1.238,.11,cream,'Oak',.033)
     for(let s of [-1,1])k.box(i*3.827+s*.617,-2.669,1.924,1.132,1.047,.111,blue,'Paint')
    }else chevron(k,0,-2.293,2.057,0,1.364)
    for(let side of [-1,1]){
     k.tube(i*3.827+side*1.085,-4.826,1.437,.641,.641,.721,dark,'Paint',front,16)
     k.tube(i*3.827+side*1.085,-4.826,1.871,.366,.366,.241,gold,'Brass',front,12)
    }
   }
  }else if(key==='mill'){
   let x=-3.695
   k.tube(x,floor*.5,0,2.562,4.247,-floor+5.871,cream,'Oak',0,12)
   k.tube(x,3.865,0,.018,3.778,3.547,rust(),'Paint',0,12)
   k.ring(x,2.231,0,2.666,.294,rust(),'Paint')
   let a=new Kit(this.o,x,.221,3.036)
   for(let j=0;j<4;j++)a.at(0,0,0,[0,0,j*PI/2],b=>{
    b.box(0,2.126,0,.273,4.471,.241,cocoa,'Oak',.06)
    b.box(-.364,2.71,0,1.194,3.112,.161,teal,'Paint',.051)
    for(let i=0;i<7;i++)b.box(-.401,1.433+i*.423,.121,1.316,.112,.138,cream,'Oak',.016)
   })
   a.tube(0,0,0,.574,.574,.742,honey,'Paint',front,19)
   this.mill=a.end()
   chevron(k,.034,0,3.852,-PI/2,1.333)
  }else if(key==='hook'){
   for(let s of [-1,1])k.rod(V(-3.21+s*1.169,10,0),V(-3.21+s*1.169,3.571,0),.096,dark,'Thread')
   k.tube(-3.21,3.789,0,1.226,1.226,.681,gold,'Brass',front,18)
   k.box(-3.211,7.33,0,16.381,1.176,1.82,red,'Paint',.094)
   for(let i=0;i<3;i++){
    block(k,-3.131,2.343-i*2.501,0,7.768,2.448,3.491,i===1?red:gold)
    stripe(k,-3.483,2.292-i*2.501,1.876,5.531,.615)
    chevron(k,-.389,2.328-i*2.507,2.119,-PI/2,.94)
   }
  }else if(key==='kite'){
   let c=[[-3.393,.068],[0,4.867],[3.421,.068],[0,-6.056]]
   for(let i=0;i<4;i++){
    let p=c[i],q=c[(i+1)%4]
    k.poly(2.133,.233,0,[[0,0],p,q],.181,[red,honey,lilac,teal][i],'Linen',0,.041)
    k.rod(V(2.133,.233,.122),V(2.133+p[0],.233+p[1],.122),.115,cream,'Wood')
   }
   for(let i=-1;i<2;i++)k.rope(Array.from({length:16},(_,n)=>V(2.154+i*.671+sin(n*.813+i)*.36,-5.224-.21*n,.16*n)),.132,pick(tones),'Linen')
   chevron(k,.761,0,.351,PI/2,1.242)
  }else if(key==='roof'){
   for(let j=0;j<3;j++){
    let y=-9.363+j*3.112,w=9.626-j*.87
    k.box(0,y,.027,w*1.325,2.731,3.467,red,'Paint',.096)
    for(let s of [-1,1])for(let u=0;u<3;u++)k.tube(s*(1.588+1.398*u),y,1.731,.224,.232,2.856,gold,'Oak')
    k.poly(0,y+1.039,0,[[-w,.906],[-w*.769,.39],[-w*.507,1.343],[w*.507,1.343],[w*.769,.39],[w,.906],[w*.731,-.45],[-w*.731,-.45]],4.833,teal,'Paint',0,.065)
    k.box(0,y+1.194,2.438,w*1.545,.176,.267,honey,'Oak',.042)
   }
   chevron(k,0,-2.349,2.831,0,1.376)
   this.depth=2.511
  }else if(key==='hoop'){
   k.ring(1.631,-.521,0,3.579,.684,red,'Paint',[0,0,0],42)
   for(let j=0;j<21;j++){
    let a=j*TAU/21
    k.star(1.631+3.633*cos(a),-.521+3.633*sin(a),.654,.372,honey,a,.175)
   }
   for(let s of [-1,1])tier(k,1.631+s*2.761,floor,0,1.773,-3.069-floor,gold)
   k.rod(V(-6.287,-2.26,0),V(-3.059,2.133,0),.476,cream,'Oak')
   k.ball(-3.021,2.362,0,.983,.983,.983,red,'Felt')
  }else if(key==='books'){
   for(let j=0;j<10;j++){
    let c=[red,mint,lilac,blue,honey][j%5],y=5.152-j*1.671
    k.at(3.739+cos(j)*.12,y,0,sin(j*.79)*.081,b=>{
     b.box(0,0,0,8.392,1.292,4.774,cream,'Paper',.083)
     for(let s of [-1,1])b.box(0,s*.739,0,8.871,.191,5.186,c,'Linen',.079)
     b.box(0,0,2.446,8.875,1.392,.404,c,'Linen',.155)
     for(let i=0;i<4;i++)b.box((i<2?-1:1)*(3.842-.344*(i%2)),0,2.646,.154,1.333,.051,gold,'Brass')
     if(j>1&&j<6)chevron(b,-2.458,0,2.766,PI/2,.817)
     for(let i=0;i<3;i++)b.star(i-1,0,2.656,.357,cream,0,.091)
    })
   }
   this.depth=2.715
  }
  k.end();this.reset()
 }
 get open(){return this.total>0&&this.hits>=this.total}
 reset(){
  this.hits=0;this.garland?.reset();this.pulse=0;this.done=false;this.entered=false
  for(let p of this.pieces){p.o.position.copy(p.start);p.o.rotation.set(0,0,0);p.v.setScalar(0);p.w.setScalar(0);p.live=false;p.o.visible=true}
  this.wall?.reset()
 }
 target(){
  if(this.key==='lights')return this.f.at(0,[.37,-2.068,2.469][this.hits]||0)
  return this.wall?.point()||this.f.at(0,0,-.9)
 }
 impact(r){
  if(this.open)return
  this.hits++;this.pulse=.271
  let g=r.g
  if(this.garland){
   this.garland.hit(g.fx);g.sound.fx('glass');g.sound.fx('rip')
  }else this.wall?.impact(r)
  r.shake(.13,.178)
 }
 safe(x,y){
  switch(this.key){
   case 'lane':return x>1.122
   case 'lights':return this.open&&abs(x)<4.466
   case 'canopy':return y< -1.312
   case 'arch':return y< -1.103-.084*x*x&&abs(x)<4.13
   case 'rise':return y>.694||x< -2.596
   case 'loose':return this.open&&abs(x)<3.955
   case 'balloon':return x< -2.072||Math.hypot(x-3.18,(y-2.43)*.779)>5.632&&x< -1.6
   case 'express':return y>.523
   case 'mill':return x>1.267
   case 'hook':return x>1.611
   case 'kite':return x< -1.381
   case 'roof':return y>.649
   case 'hoop':return Math.hypot(x-1.631,y+.521)<2.231
   case 'books':return x< -1.517
  }
  return true
 }
 tick(dt,t,r){
  if(this.garland)this.garland.tick(dt,t)
  if(this.balloon)this.balloon.position.y=sin(t*1.87)*.226
  if(this.mill)this.mill.rotation.z=-t*1.548
  this.pulse=Math.max(0,this.pulse-dt)
  this.wall?.tick(dt,t,r)
 }
}
function rust(){return '#b8402e'}
