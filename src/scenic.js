import {T,V,C,X,Y,Z,PI,TAU,cos,sin,abs,mix,sm,range,clamp,rnd,pick,group,Kit,canvas,texture,mesh,glow,materialArt,mat,axis} from './engine.js'
import {ink,chalk,honey,blue,mint,gold,pink,red,cocoa,cream,lilac,tan,tones,flat,front,paperStar,ellipse,stamp} from './decor.js'
const cache={}
export function decal(key,w,h,draw,alpha=false,lit=true){
 if(!cache[key]){
  let c=canvas(w,h);draw(c,w,h)
  let m=materialArt(c,alpha,lit);m.userData.keep=true;m.map.userData.keep=true;cache[key]=m
 }
 return cache[key]
}
function line(c,col,width,ps,closed=false){
 c.strokeStyle=col;c.lineJoin='round';c.lineCap='round';c.lineWidth=width
 c.beginPath();for(let p of ps)c.lineTo(...p);if(closed)c.closePath();c.stroke()
}
function shape(c,col,points){
 c.fillStyle=col;c.beginPath();for(let p of points)c.lineTo(...p);c.closePath();c.fill()
}
function grain(c,w,h,N){
 for(let i=0;i<N;i++){c.fillStyle=pick(['#ffe4bb39','#582c3119','#fffed223']);c.fillRect(rnd(0,w),rnd(0,h),rnd(1,12),rnd(.43,2.61))}
}
function puff(c,x,y,r,col){
 for(let [u,v,k] of [[-.63,.12,.51],[.67,.18,.49],[.0,-.179,.646],[.04,.177,.581]])ellipse(c,x+u*r,y+v*r,k*r,k*r*.818,col)
}
function bird(c,x,y,r,col){
 c.save();c.translate(x,y);c.scale(r,r);line(c,col,.11,[[-1,-.13],[-.58,-.25],[-.26,-.123],[0,.112],[.37,-.165],[1,-.21]]);c.restore()
}
function moon(c,x,y,r,col){
 c.save();c.translate(x,y);c.scale(r,r)
 c.beginPath();c.moveTo(.33,-1);c.bezierCurveTo(-1.23,-.87,-1.32,1.03,.214,.991);c.bezierCurveTo(.52,.991,.947,.742,1,.38);c.bezierCurveTo(0,.87,-.528,-.557,.33,-1);c.fillStyle=col;c.fill();c.restore()
}
export function print(id=0){
 return decal('studioPrint'+id,640,768,(c,w,h)=>{
  c.fillStyle=['#303569','#f1bb41','#eb7157','#f4deb3','#8fc1ca','#303b66','#fff0c6'][id];c.fillRect(0,0,w,h)
  if(id===0){
   for(let i=0;i<99;i++)paperStar(c,rnd(20,w-20),rnd(20,h-20),rnd(2,15),pick(['#f3ca67','#fff1b2','#a0d7d7']),0,4)
   moon(c,438,183,113,'#ffce57')
   for(let i=0;i<7;i++){
    let y=i*42
    shape(c,i%2?'#db826d':'#cb684c',[[0,437+y],[243,278+y],[322,365+y],[527,229+y],[w,373+y],[w,h],[0,h]])
   }
   for(let i=0;i<14;i++)ellipse(c,55*i,694+59*sin(.82*i),114,84,i%3?'#559695':'#3f7584')
   c.save();c.translate(262,359);c.rotate(.523)
   shape(c,'#ef6959',[[-101,152],[-62,87],[0,49],[81,99],[118,151],[116,201],[67,153],[-66,158],[-108,198]])
   ellipse(c,0,0,76,176,'#ffe9bc');shape(c,'#f95d4b',[[-58,-109],[0,-201],[62,-108]])
   ellipse(c,0,-41,51,51,'#d58c4b');ellipse(c,0,-41,40,40,'#45859b');ellipse(c,-9,-57,19,11,'#b5dddc',-.532)
   shape(c,'#ffb444',[[-30,154],[-48,191],[-9,282],[23,218],[37,174]])
   c.restore()
  }
  if(id===1){
   for(let j=0;j<10;j++){
    let a=j*TAU/10;shape(c,'#ec793b64',[[319,382],[320+581*cos(a),380+581*sin(a)],[320+581*cos(a+.231),380+581*sin(a+.231)]])
   }
   for(let j=0;j<13;j++){
    c.save();c.translate(rnd(0,w),rnd(15,h-55));c.rotate(rnd(-.416,.4));c.font='900 '+rnd(59,112)+'px Georgia';c.fillStyle=pick(['#d85b3a','#497d88','#854079','#f8e18e']);c.fillText('ABCdZyknPWtJ8'[j],0,0);c.restore()
   }
   ellipse(c,320,390,206,226,'#38858c')
   ellipse(c,320,362,188,147,'#fff2c5');ellipse(c,238,350,24,35,'#342c4b');ellipse(c,397,350,24,35,'#342c4b')
   for(let s of [-1,1]){ellipse(c,318+98*s,416,28,17,pink);ellipse(c,320+143*s,224,63,57,'#2b7282');ellipse(c,319+143*s,222,42,39,'#f79179')}
   shape(c,'#ef6336',[[288,365],[354,365],[321,408]])
   line(c,ink,13,[[271,418],[301,443],[333,443],[364,417]])
   stamp(c,316,155,81,'#ffeca7')
  }
  if(id===2||id===6){
   if(id===6){puff(c,139,149,101,'#bbd6de');puff(c,515,129,88,'#bbd6de')}
   for(let i=0;i<7;i++){
    c.beginPath();c.arc(320,id===2?531:478,239-i*23,PI,TAU);c.strokeStyle=['#ba3c46','#ef7741','#ffce46','#8db359','#45999a','#4c699d','#9d5385'][i];c.lineWidth=27;c.stroke()
   }
   puff(c,136,id===2?526:478,114,'#fff0ce');puff(c,514,id===2?526:478,119,'#fff4da')
   for(let i=0;i<24;i++)paperStar(c,rnd(20,w-20),rnd(8,242),rnd(8,26),pick(['#f7c362','#fff5d2','#955a81']),rnd(-.5,.4),4)
   for(let i=0;i<7;i++)ellipse(c,37+i*101,760+32*sin(i*4),161,105,i%2?'#65ae9e':'#58949b')
   if(id===6){
    c.font='italic bold 59px Georgia';c.fillStyle='#af4f50';c.fillText('Rose',403,611)
    bird(c,310,160,51,ink)
   }
  }
  if(id===3){
   c.fillStyle='#abd0db';c.fillRect(21,22,w-42,h-42)
   for(let i=0;i<7;i++)puff(c,rnd(0,w),rnd(146,719),rnd(42,107),'#f7e3c2')
   for(let s of [-1,1]){
    line(c,cocoa,8,[[302+83*s,446],[302+41*s,575]])
   }
   c.fillStyle='#bf6941';c.fillRect(231,531,141,96)
   line(c,'#894027',12,[[236,557],[367,557]])
   for(let [rx,col] of [[214,'#e45a44'],[172,'#fff0b6'],[111,'#e65643'],[47,'#ffc553']])ellipse(c,307,278,rx,206,col)
   for(let j=0;j<6;j++)paperStar(c,rnd(41,587),rnd(448,717),rnd(12,30),'#ffd564')
  }
  if(id===4){
   for(let i=0;i<6;i++)puff(c,rnd(0,w),rnd(63,h-140),rnd(49,112),'#b9e0db')
   ellipse(c,205,203,104,104,'#f7bd4f')
   for(let i=0;i<3;i++)bird(c,355+84*i,115+92*i,32,'#416783')
   for(let i=0;i<3;i++){
    let x=i*255+62,y=[328,251,357][i]
    shape(c,['#42678b','#5b7798','#446189'][i],[[x-236,h],[x,y],[x+242,h]])
    shape(c,'#fff0d1',[[x-53,y+105],[x,y],[x+58,y+112],[x+8,y+81],[x-21,y+107]])
   }
   for(let i=0;i<19;i++){
    let x=38*i+3,y=rnd(480,612)
    shape(c,i%2?'#21686a':'#308287',[[x-64,h],[x,y],[x+64,h]])
   }
  }
  if(id===5){
   for(let i=0;i<69;i++)paperStar(c,rnd(0,w),rnd(20,h-20),rnd(2,17),pick(['#fccc67','#fba7a3','#9dddd7']),.4,4)
   c.save();c.translate(318,376);c.rotate(-.498)
   ellipse(c,0,0,176,176,'#ffb638')
   c.save();c.clip()
   for(let j=-3;j<=3;j++)c.fillStyle=j%2?'#ff9d49':'#ed7f57',c.fillRect(-200,j*41,399,22)
   c.restore()
   c.beginPath();c.ellipse(0,0,267,52,0,0,PI);c.lineWidth=29;c.strokeStyle='#fee499';c.stroke()
   c.restore();moon(c,128,129,63,'#ffeac7')
  }
  grain(c,w,h,12640)
  c.strokeStyle='#fff4c68c';c.lineWidth=5;c.strokeRect(15,15,w-30,h-30)
 })
}
export function poster(k,x,y,z,w,id=0,tilt=0,yaw=0,frame=false){
 k.at(x,y,z,[0,yaw,tilt,'YXZ'],a=>{
  if(frame)a.box(0,0,-.113,w*1.136,w*1.339,.227,'#ce844a','Oak',.077)
  a.box(0,0,0,w*1.053,w*1.247,.043,'#ffefc1','Paper',.014)
  a.plane(0,0,.029,w,w*1.2,0xffffff,print(id))
  if(!frame)for(let s of [-1,1])for(let j of [-1,1])a.box(s*.439*w,j*.558*w,.048,.187*w,.06*w,.031,'#f5d2a3','Paper',.013,[0,0,-.679*s*j])
 })
}
export function wallpaper(){
 return decal('wishwall',1024,1024,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#577aa4');g.addColorStop(1,'#81bdcd')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let k=0;k<14;k++){c.fillStyle='#fcebd717';c.fillRect(k*w/14,0,23,h)}
  for(let i=0;i<61;i++){
   let x=rnd(0,w),y=rnd(0,h)
   if(i<12)puff(c,x,y,rnd(28,78),'#fff6e633')
   else if(i<42)paperStar(c,x,y,rnd(4,17),'#fff1ce5a',0,4)
   else ellipse(c,x,y,4,4,'#fff8c639')
  }
  grain(c,w,h,19133)
 })
}
export function cloud(k,x,y,z,w,col='#ffedca',angle=0){
 k.at(x,y,z,angle,a=>{
  for(let [u,v,d] of [[-.306,0,.211],[.006,.126,.312],[.324,.017,.19],[.107,-.022,.195],[-.139,-.004,.211]])a.ball(u*w,v*w,0,d*w,d*w*.843,.081*w,col,'Felt',0,15)
 })
}
export function clockFace(){
 return decal('tick',512,512,(c,w,h)=>{
  ellipse(c,256,256,254,254,'#ffeabd')
  for(let j=0;j<60;j++){
   let a=j*PI/30,x=256+205*sin(a),y=256-205*cos(a)
   if(j%5===0){
    c.font='bold 41px Georgia';c.fillStyle='#513749';c.textAlign='center';c.textBaseline='middle';c.fillText(j?j/5:12,256+175*sin(a),256-175*cos(a))
   }
   ellipse(c,x,y,j%5?2.8:7.1,j%5?2.8:7.1,ink)
  }
  line(c,'#3c394f',13,[[216,162],[256,256],[359,171]])
  ellipse(c,256,256,14,14,red)
 },true)
}
export function alarm(k,x,y,z,s=1,theta=0){
 k.at(x,y,z,theta,a=>{
  a.tube(0,1.26,0,1.061,1.074,.622,'#cf5545','Paint',front,36)
  a.ring(0,1.26,.325,.953,.064,gold,'Brass',[0,0,0],38)
  a.plane(0,1.26,.348,1.887,1.887,0xffffff,clockFace())
  for(let j of [-1,1]){
   a.rod(V(.354*j,1.31,0),V(.731*j,.041,0),.076,'#b37635')
   a.ball(.734*j,.087,0,.155,.083,.138,gold,'Brass')
   a.rod(V(.3*j,1.87,0),V(.653*j,2.327,0),.045,gold)
   a.ball(.706*j,2.333,0,.418,.237,.352,'#e15845','Paint',[0,0,-j*.48],19)
  }
  a.rod(V(0,2.133,0),V(0,2.52,0),.058,gold)
  a.ball(0,2.546,0,.122,.083,.139,cocoa,'Brass')
 },s)
}
export function pencil(k,x,y,z,length,r,c,rx=0,rz=0,metal=true){
 k.at(x,y,z,[rx,0,rz],b=>{
  let tip=r*3.627,eraser=r*2.44
  b.tube(0,(length-tip)*.5,0,r,r,length-tip,c,'Paint',0,6)
  b.tube(0,length-tip*.57,0,.241*r,1.01*r,.86*tip,'#edb979','Wood',0,6)
  b.tube(0,length-tip*.12,0,r*.039,r*.287,tip*.24,c,'Wax',0,8)
  for(let i=0;i<6;i++){
   let a=i*PI/3
   b.rod(V(r*sin(a),eraser,r*cos(a)),V(r*sin(a),length-tip,r*cos(a)),r*.028,'#fff3a6','Wood',4)
  }
  if(metal){
   b.tube(0,r*1.62,0,r*1.03,r*1.03,r*1.672,'#c49d72','Steel',0,12)
   b.tube(0,r*.467,0,r,r,r*1.018,pink,'Felt',0,12)
   for(let j of [1.048,2.194])b.ring(0,r*j,0,r*1.039,r*.049,cream,'Steel')
  }
 })
}
export function cup(k,x=0,y=0,z=0,s=1){
 k.at(x,y,z,0,b=>{
  b.tube(0,1.619,0,1.31,1.19,3.218,'#287d88','Plastic',0,42)
  b.tube(0,3.228,0,1.251,1.251,.016,'#173950','Felt',0,42)
  for(let [a,d] of [[.162,1.203],[3.203,1.321],[.386,1.221],[3.005,1.313]])b.ring(0,a,0,d,.042,gold,'Brass')
  for(let i=0;i<18;i++){
   b.at(0,0,0,i*TAU/18,a=>{
    if(!(i%2)){
     a.star(0,1.633,1.271,.296,i%3?honey:cream,0,.064)
     for(let h of [.852,2.386])a.ball(0,h,1.21+h*.038,.044,.044,.027,'#fff2c2','Paint')
    }else{
     let pts=[]
     for(let j=0;j<=7;j++)pts.push(V(.086*sin(j*1.83),.602+j*.295,1.229+j*.011))
     b.rope(pts,.021,'#b2e1bd','Thread',24)
    }
   })
  }
  for(let i=0;i<11;i++){
   let a=i*2.39996,w=i===0?0:Math.sqrt(i/11),r=rnd(.097,.157)
   pencil(b,w*.37*sin(a),.221,w*.37*cos(a),rnd(4.873,6.811),r,[...tones,'#245da6','#992556','#ff6053','#62a85b'][i],w*.267*cos(a),-w*.27*sin(a))
  }
 },s)
}
// Curved metal desk lamp with turned enamel shade and a warm bulb.
export function lamp(k,x,y,z,s=1,yaw=0,col='#e86642'){
 k.at(x,y,z,yaw,b=>{
  b.tube(0,.14,0,1.143,1.447,.267,col,'Paint',0,29)
  b.ring(0,.231,0,1.193,.042,gold,'Brass')
  b.tube(0,.39,0,.466,.911,.398,col,'Paint')
  b.tube(-.772,.344,.507,.16,.158,.234,'#fff8c1','Plastic')
  for(let j of [1,-1]){
   let d=j*.16
   b.rod(V(0,.471,d),V(-.748,3.64,d),.081,col,'Steel')
   b.rod(V(-.74,3.661,d),V(1.449,5.346,d),.073,col,'Steel')
  }
  for(let [u,v] of [[.02,.644],[-.745,3.64],[1.43,5.327]])b.tube(u,v,0,.229,.229,.562,gold,'Brass',front,16)
  b.at(1.488,5.382,0,[.169,.17,.484],a=>{
   a.tube(0,.211,0,.401,.427,.792,col,'Paint')
   a.tube(0,-.456,0,.441,1.349,.83,col,'Paint',0,31)
   a.ring(0,-.852,0,1.322,.051,gold,'Brass')
   a.tube(0,-.871,0,1.272,1.286,.028,'#fff7bd','Lite')
   a.ball(0,-.927,0,.422,.323,.415,'#ffe7a3','Lite')
  })
 },s)
}
export function housePlant(k,x,y,z,r){
 k.at(x,y,z,0,a=>{
  a.tube(0,.516,0,.696,.529,1.021,'#cf6653','Paint')
  a.ring(0,1.022,0,.682,.095,cream,'Paint');a.tube(0,1.032,0,.619,.613,.012,'#4d3025','Felt')
  for(let j=0;j<16;j++){
   let v=j*2.399,u=rnd(.279,1.312),b=V(u*sin(v),rnd(1.42,3.28),u*cos(v)),p=V(.068,1.011,.021)
   a.rod(p,b,.03,'#4c763b','Thread',6)
   a.ball(b.x,b.y,b.z,rnd(.184,.417),rnd(.436,.916),.116,pick(['#60ab5f','#3c8961','#477c58','#829e4b']),'Linen',axis(Y,b.clone().sub(p).normalize()))
  }
 },r)
}
export function quilt(parent,x,y,z,w,d,uniform='#914594'){
 // A draped patchwork blanket. Parametric edge folds catch the window.
 let nx=72,nz=84,g=new T.PlaneGeometry(1,1,nx,nz),pos=g.attributes.position,col=[]
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  let u=i/nx,v=j/nz,du=clamp((u-.763)/.237),dv=clamp((v-.916)/.084)
  let a=w*(u-.5-.225*du*du)+.284*sin(27*v+.51)*du
  let b=d*(v-.5-.055*dv*dv)+.466*cos(15*u+.441)*range(.29,0,v)
  let r=sin(32*u+3*cos(v*7.5))+cos(8*u+15*v)+.441*sin(41*v+13*u)
  let h=(.213+.324*du+.34*range(.47,0,v))*r+1.44*Math.exp(-((v-.116)**2)*74)-5.924*du**1.612-1.557*dv**2
  pos.setXYZ(i+j*(nx+1),a,h,b)
 }
 g.computeVertexNormals()
 let tex=decal('quilt',1536,2048,(c,w,h)=>{
  let sz=256
  for(let i=0;i<6;i++)for(let j=0;j<8;j++){
   let x=i*sz,y=j*sz
   c.fillStyle=['#9f5d99','#96458a','#a965a5','#9d5394','#b570ad','#804688'][(i*13+j*57)%6];c.fillRect(x,y,sz,sz)
   if((i+j)%3===0)paperStar(c,x+128,y+128,rnd(44,91),'#ffb8c463',.46)
   if((i+j)%3===1)moon(c,x+127,y+128,71,'#f490c585')
   c.strokeStyle='#ffe0e357';c.lineWidth=4;c.setLineDash([9,5]);c.strokeRect(x+6,y+6,sz-12,sz-12)
  }
  for(let i=0;i<h;i+=4){c.fillStyle='#ffdfe114';c.fillRect(0,i,w,1.68);c.fillRect(i,0,1.68,h)}
  grain(c,w,h,57221)
 })
 tex.side=T.DoubleSide
 return mesh(parent,g,tex,x,y,z)
}

