import {T,Kit,V,C,Y,PI,TAU,abs,cos,sin,mix,clamp,pick,rnd,resetSeed,group,shade,mesh,glow,materialArt,canvas,texture,mat} from './engine.js'
import {honey,red,cream,blue,mint,lilac,pink,tan,cocoa,plum,gold,chalk,ink,tones,woodSheet,runner,cutieSign,flat,front,castle,book,reel,yarnBall,caseBox,button,cookie,donut,ruler,garland,bunting,crayon,motes,paperStar,stamp,ellipse,scallop,rays,windowPane,patchShadow} from './decor.js'
import {faceBack} from './backdrop.js'
export const pad=V(0,.057,1.828)
export const platforms=[
 {x:5.646,z:1.741,w:3.748,d:2.586,h:.526,c:'#475594'},
 {x:6.871,z:-3.47,w:2.361,d:2.123,h:.595,c:'#c45b50'}]
export const startMay=V(-.531,.045,1.058),startCody=V(3.063,.015,.761),startEle=V(1.082,.031,1.408),launch=V(2.29,0,-3.611)
export function planMat(){
 let c=canvas(1280,768),w=1280,h=768
 c.fillStyle='#4e8c88';c.fillRect(0,0,w,h)
 c.lineWidth=1.37
 for(let i=0;i<w;i+=32){
  c.strokeStyle=i%128?'#d9ffdc32':'#d9ffdc67'
  c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.moveTo(0,i);c.lineTo(w,i);c.stroke()
 }
 c.strokeStyle='#eaf4bdc7';c.lineWidth=2.1;c.strokeRect(26,25,w-52,h-50)
 for(let i=1;i<62;i++){
  c.fillStyle='#faffb5b5';c.fillRect(17+i*20,25,2,i%5===0?21:12);c.fillRect(17+i*20,h-36,2,i%5===0?-13:10)
 }
 c.save();c.translate(611,403);c.lineCap='round';c.lineJoin='round';c.strokeStyle='#fff7c4db';c.lineWidth=5
 const line=p=>{c.beginPath();for(let [x,z] of p)c.lineTo(x,z);c.stroke()}
 for(let r of [139,209,268]){c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}
 c.setLineDash([14,12]);c.beginPath();c.arc(0,0,248,0,TAU);c.stroke()
 c.setLineDash([]);c.font='italic 900 191px Georgia';c.fillStyle='#fff1bfc4';c.textAlign='center';c.fillText('24',-3,54)
 for(let x of [-399,399])paperStar(c,x,0,72,'#fff2b5b9')
 c.restore();c.fillStyle='#ffebb0ce';c.font='bold 27px Menlo, monospace'
 c.fillText('No. 24',57,80);c.font='bold 22px Menlo, monospace';c.fillText('1 : 12',w-141,h-56)
 return materialArt(c)
}
export function blocks(k,x,y,z,w,col,letter,ang=0){
 k.at(x,y+w*.5,z,ang,a=>{
  a.box(0,0,0,w,w,w,col,'Paint',w*.061)
  for(let j of [0,1,2]){
   let pos=j===0?[0,0,w*.507]:j===1?[w*.507,0,0]:[0,w*.507,0]
   a.at(...pos,j===0?0:j===1?PI/2:flat,b=>{
    b.box(0,0,0,w*.82,w*.82,.021,'#ffe1ab','Oak',.009)
    b.box(0,0,.014,w*.757,w*.757,.011,col,'Paint')
    if(letter===0)b.star(0,0,.041,w*.26,chalk,0,.043)
    else if(letter===1)b.ring(0,0,.024,w*.222,w*.049,cream,'Wood',[0,0,0],18)
    else for(let s of [-1,1]){b.box(s*.115*w,0,.024,.088*w,w*.533,.032,cream,'Wood',.013,[0,0,s*.351]);if(s===-1)b.box(0,-w*.083,.025,.248*w,.066*w,.031,cream,'Wood',.012)}
   })
  }
 })
}
function slip(k,x,y,z,col,w,d,rot){
 k.at(x,y,z,rot,k=>{
  k.box(0,.022,0,w,.025,d,col,'Paper',.01)
  for(let s of [-1,1])k.box(w*.32*s,.041,-d*.387,.279,.009,.152,'#f3c885','Paper',0,.27*s)
 })
}
function pinCushion(k,x,z,r,col){
 k.ball(x,r*.476,z,r,r*.557,r,col,'Linen',0,23)
 for(let i=0;i<5;i++){
  let a=i*PI/5,p=[]
  for(let q=0;q<=9;q++){
   let u=q*PI/9;p.push(V(x+r*cos(a)*cos(u),r*.467+r*.575*sin(u),z+r*sin(a)*cos(u)))
  }
  k.rope(p,.014,ink,'Thread',14,5)
 }
 k.ball(x,1.041*r,z,r*.154,r*.082,r*.154,cocoa,'Leather')
 for(let i=0;i<4;i++){
  let a=i*PI*.5,b=V(x+rnd(.034,.32)*cos(a),r*.932,z+.171*sin(a)),e=b.clone().add(V(.43*cos(a),rnd(.889,1.522),.43*sin(a)))
  k.rod(b,e,.017,'#cba084','Steel',7);k.ball(e.x,e.y,e.z,.072,.092,.073,pick(tones),'Plastic')
 }
}
export function workshop(view){
 resetSeed(4527)
 let root=group(view.scene),K=new Kit(root);root.name='the sewing room'
 K.box(0,-.24,-.157,31,.47,19.53,'#9f582f','Oak',.081)
 K.plane(0,0,0,30.912,19.246,0xffffff,woodSheet(),flat)
 K.box(0,-.056,9.602,31,.198,.214,'#a05438','Oak',.036)
 K.at(-.661,.011,-1.79,-.167,k=>{
  k.box(0,.002,0,4.48,.014,12.86,'#70405c','Linen',.005)
  k.plane(0,.016,0,4.49,12.884,0xffffff,runner(),flat)
  for(let j=-33;j<=32;j++)k.box(j*.066,.016,6.489,.041,.014,rnd(.077,.182),pick(['#eda38c','#c77a84','#dfad89']),'Thread',0,rnd(-.2,.2))
 })
 let plan=planMat()
 K.box(0,pad.y-.017,pad.z,4.667,.031,2.864,'#2d5552','Paper',.015)
 K.plane(0,pad.y,pad.z,4.653,2.84,0xffffff,plan,flat)
 for(let s of [-1,1])for(let t of [-1,1])K.box(2.218*s,pad.y+.006,pad.z+1.285*t,.721,.013,.234,'#e3be82','Paper',.006,.679*s*t)
 // Launch board and festive insignia
 K.tube(launch.x,.011,launch.z,2.257,2.27,.021,'#915347','Oak',0,36)
 K.tube(launch.x,.03,launch.z,2.181,2.189,.026,'#ca7756','Paper',0,42)
 K.ring(launch.x,.045,launch.z,1.951,.043,cream,'Paint',front,48)
 K.star(launch.x,.05,launch.z,1.59,'#e9a957',flat,.016)
 for(let j=0;j<14;j++){
  let a=j*TAU/14;K.star(launch.x+1.69*cos(a),.057,launch.z+1.69*sin(a),.104,cream,flat,.012)
 }
 for(let s of platforms){
  let h=s.h-(s.base||0)
  book(K,s.x,s.base||.005,s.z,s.w,s.d,h,s.c,s.x<0?.032:-.031);patchShadow(K,s.x,.032,s.z,s.w*1.59,s.d*1.41)
 }
 castle(K,root)
 // Left tiered stairs to the sewing station
 for(let j=0;j<8;j++){
  let x=-11.09-j*.159,z=-1.364-j*.753,h=.35+j*.451
  K.box(x,h/2,z,4.034,h,.785,tan,'Paper',.043)
  K.box(x,h+.011,z,4.116,.097,.82,'#e4ad72','Edge',.022)
  for(let i=-10;i<=10;i++)K.box(x+.186*i,h,z+.416,.112,.035,.016,foldShade(i),'Paper',0,[0,0,i%2?.51:-.51])
 }
 function foldShade(i){return i%3?'#a96b3a':'#b66e42'}
 caseBox(K,-6.316,.011,-5.948,3.458,.157)
 reel(K,-8.196,0,-3.661,lilac,1.861,.754);reel(K,-8.233,1.866,-3.659,mint,1.159,.511)
 reel(K,-8.119,0,-.081,'#9a68b3',1.702,.623,true,-.61)
 reel(K,8.341,0,.241,'#d9775c',1.986,.654);reel(K,8.3,1.992,.25,cream,.886,.413)
 yarnBall(K,-8.35,.036,1.387,.722,honey,.414)
 yarnBall(K,4.998,.023,-6.334,.883,'#849746',.773)
 pinCushion(K,-7.676,-5.973,.514,'#9bb073')
 pinCushion(K,6.942,-6.077,.844,'#e68772')
 pinCushion(K,10.647,-2.382,1.237,'#c271a6')
 for(let j=0;j<8;j++)yarnBall(K,-12.178+j*.956,.039,-6.817,.347+.072*(j%3),tones[j%6],j*.619)
 // tiered dessert stand
 for(let j=0;j<3;j++){
  let y=.473+.824*j,r=1.716-.421*j
  K.tube(10.548,y,-4.86,r,r*.769,.166,'#ffceb2','Plastic')
  K.ring(10.548,y+.07,-4.86,r-.026,.041,gold,'Brass')
  K.tube(10.548,y+.471,-4.86,.046,.045,.944,gold,'Brass')
  for(let i=0;i<7-j*2;i++){
   let a=i*TAU/(7-j*2);cookie(K,10.548+(r-.481)*cos(a),y+.101,-4.86+(r-.471)*sin(a),a,pick([pink,cream,cocoa]),.393)
  }
 }
 K.tube(10.548,.246,-4.86,.156,.674,.526,'#dfac65','Brass')
 K.ring(10.548,3.116,-4.86,.156,.034,gold,'Brass',[0,0,0])
 cookie(K,4.674,.018,-1.472,.293,cocoa,.473)
 donut(K,5.664,.018,-.765,.523,'#f6b18a')
 donut(K,7.847,.01,-1.846,.49,cream)
 donut(K,-1.432,.013,-5.245,.417,pink)
 for(let i=0;i<10;i++)button(K,rnd(-2.788,2.419),.044,rnd(-6.57,-5.786),rnd(.139,.283),pick(tones),rnd(0,PI))
 for(let j=0;j<5;j++){
  let y=4.664+j*.218
  if(j<3)button(K,-6.211+j*.498,.036,1.63+j*.316,.285,pick(tones))
  button(K,4.092+j*.633,.041,y-.643,.254,pick(tones))
 }
 blocks(K,-9.4,0,2.58,1.135,red,2,.2);blocks(K,-9.44,1.135,2.49,.989,blue,1,.56)
 blocks(K,-10.2,0,3.711,1.189,mint,0,-.28);blocks(K,10.055,0,3.626,1.364,mint,2,-.32);blocks(K,9.824,1.364,3.628,1.131,honey,1,-.645)
 ruler(K,-5.126,.022,4.71,4.312,-.261)
 ruler(K,7.288,.05,4.562,2.921,.418)
 slip(K,-3.603,.091,4.62,'#f6c693',1.318,.987,.21)
 slip(K,-4.229,.111,5.117,'#edd5a6',1.13,.662,-.311)
 slip(K,1.946,.038,4.446,'#ffecac',1.493,.693,.361)
 K.star(2.077,.088,4.426,.248,'#e37154',flat,.012)
 // brass scissors and circular handles on the floor
 K.at(-4.358,.078,.264,.36,k=>{
  for(let s of [-1,1]){
   k.ring(.258*s,.018,.519,.257,.051,'#a9d5b2','Paint')
   k.poly(0,.012*s,0,[[.263*s,-.396],[.144*s,-.536],[-.123*s,.085],[-.356*s,1.074],[-.213*s,.94]],.024,'#dbb58d','Steel',flat,.014)
  }
  k.tube(0,.079,0,.074,.071,.091,brass(),'Brass')
 })
 function brass(){return '#c1924f'}
 // Individual cuttings and colored paper curls. Keep a clear band around items.
 for(let j=0;j<263;j++){
  let x=rnd(-10.49,10.41),z=rnd(-6.592,6.347)
  if(abs(x)<2.454&&z>.19&&z<3.409||Math.hypot(x-launch.x,z-launch.z)<2.24)continue
  let y=abs(x+.631)<2.351?.039:.012
  if(j%6===0)K.star(x,y+.003,z,rnd(.044,.135),pick(tones),[-PI/2,0,rnd(0,6)],.015)
  else K.box(x,y,z,rnd(.033,.095),.011,rnd(.048,.146),pick([...tones,cream]),'Paper',0,rnd(0,6))
 }
 for(let j=0;j<6;j++){
  let x=[-9.118,-4.9,-7.8,5.87,8.307,9.37][j],z=[1.37,-5.491,-.2,-5.697,.107,4.86][j]
  let ps=[]
  for(let i=0;i<25;i++)ps.push(V(x+sin(i*.36)*1.155,.033+abs(sin(i*.4))*.062,z+i*.099+.586*sin(i*.521)))
  K.rope(ps,.021,tones[j],'Thread',65,5)
 }
 let strand=garland(K,root,[V(-13,.18,-3.967),V(-10,1.012,-5.72),V(-6,.149,-4.76),V(-3.41,.222,-5.782),V(-.946,.16,-6.848),V(2.326,.331,-6.751),V(6.113,.136,-5.261),V(11,.234,-5.944),V(14,3.443,-4.556)],47,undefined,.086)
 strand.push(...garland(K,root,[V(-13,5.28,-5.96),V(-9.1,4.431,-6.072),V(-3.017,6.83,-6.753),V(2.989,5.572,-6.15),V(9.512,7.168,-5.714),V(13,4.386,-3.381)],43,['#ffdd87','#ff976e','#ffa4ed','#fff8c3'],.078,true))
 garland(K,root,[V(-13,4,-4),V(-10.772,.128,.286),V(-9.23,.222,4.86),V(-11,.122,7.11)],21,undefined,.079)
 // surrounding attic
 K.box(0,4.5,-17,79,46,.312,'#89577a','Wall')
 K.box(-19,7,0,.396,42,53,'#6a4b78','Wall')
 K.box(21,7,0,.396,42,54,'#efb87d','Wall')
 K.box(0,10,21,52,36,.397,'#b67977','Wall')
 windowPane(K,root,15.98,7.96,-4.23,12.67,16.63,-PI/2)
 windowPane(K,root,6.76,11.11,-14.51,10.768,14.19,0)
 K.end();faceBack(root)
 // Multiple broad, asymmetric light shafts catch the dust.
 for(let i=0;i<6;i++)rays(root,V(12.89,10+i*.16,-3.181-.67*i),V(-.5+i*.686,-.76,2.35-i*.789),i===2?6.641:rnd(.436,2.01),i===2?.176:.14)
 let dust=motes(root,0,2.791,-1.74,14,4.16,8.36,650)
 let bulbs=[]
 for(let [x,y,z] of [[-4.736,.531,-5.386],[6.228,.66,-5.311],[-8.714,.58,.82]]){
  let l=new T.PointLight('#ff82eb',3.4,4.933,1.6);l.position.set(x,y,z);root.add(l);bulbs.push(l)
 }
 let sun=glow(root,9.831,7.756,-5.38,21.7,'#ffb963',.577)
 let pads=shade(root,launch.x,launch.z,4.43,3.885,.41,.061)
 return {root,pads,lit(){
  view.lightV.set(16.238,13.064,-11.346);view.lightAt(V(0,0,-1.217),11.576)
  view.sun.shadow.normalBias=.0078
  view.sun.intensity=5.584;view.sun.color.set('#ffdfa6');view.hemi.color.set('#c6d7ff');view.hemi.groundColor.set('#ffb486');view.hemi.intensity=.528
  view.scene.environmentIntensity=.358;view.fill.color.set('#a7beff');view.fill.position.set(-8,7,-2.341);view.fill.intensity=.837
  view.front.color.set('#ffd3a6');view.front.position.set(-2,1,5);view.front.intensity=.896;view.scene.fog.color.set('#ae7b9c');view.scene.fog.density=.0214;view.scene.background.set('#fac991')
  view.exposure=.903;view.bloom=.371;view.applied='room'
 },tick(t){
  dust.material.uniforms.time.value=t
  for(let i=0;i<strand.length;i++){strand[i].material.opacity=.69+.28*sin(t*2+i*4.6)}
  for(let i=0;i<bulbs.length;i++)bulbs[i].intensity=5.87+1.364*sin(i*11+t*1.9)

 }}
}
