import {T,Kit,V,X,Y,Z,C,rnd,resetSeed,sin,cos,PI,TAU,mix,abs,clamp,pick,shade,glow,mesh,group,canvas,texture,materialArt,glowmat,mat,axis} from './engine.js';
export const honey='#ffc253',red='#e95a49',cream='#ffdda0',mint='#57bba8',blue='#5488b6',lilac='#9f7fc9',plum='#874382',cocoa='#82402a',tan='#d0945e',gold='#e7a141',chalk='#fff1d0',pink='#fc8c91',ink='#543244';
export const tones=[red,honey,mint,blue,lilac,pink,'#ee793c'];
export const flat=[-PI/2,0,0],front=[PI/2,0,0];
const cache=new Map();
function art(key,w,h,fn,alpha=false,lit=true){
 if(cache.has(key))return cache.get(key)
 let ctx=canvas(w,h);fn(ctx,w,h)
 let m=materialArt(ctx,alpha,lit);m.userData.keep=true;m.map.userData.keep=true;cache.set(key,m);return m
}
export function paperStar(ctx,x,y,r,color='#fff2c5',angle=0,n=5,inner=.48){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.beginPath()
 for(let i=0;i<n*2;i++){let u=PI*i/n;ctx.lineTo(sin(u)*r*(i%2?inner:1),-cos(u)*r*(i%2?inner:1))}
 ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.restore()
}
export function ellipse(c,x,y,w,h,col,rot=0){
 c.beginPath();c.ellipse(x,y,w,h,rot,0,TAU);c.fillStyle=col;c.fill()
}
export function stamp(c,x,y,r,col='#fff2cb'){
 c.save();c.translate(x,y);c.scale(r/100,r/100);c.fillStyle=col;c.beginPath()
 c.moveTo(-78,49);c.lineTo(-99,-54);c.quadraticCurveTo(-69,-44,-39,-12);c.lineTo(-1,-87);c.lineTo(42,-14);c.lineTo(93,-58);c.lineTo(77,49);c.closePath();c.fill()
 c.lineCap='round';c.lineWidth=14;c.strokeStyle=col;c.beginPath();c.moveTo(-67,69);c.lineTo(67,69);c.stroke()
 for(let i of [-1,0,1]){ellipse(c,i*93,i?-53:-87,12,12,col);ellipse(c,i*51,23,9,12,'#b85a66')}
 c.restore()
}
export function woodSheet(){
 return art('oak',2048,1536,(c,w,h)=>{
  let b=c.createImageData(w,h),d=b.data,N=[];
  for(let j=0;j<21;j++)N.push([rnd(0,w),rnd(0,h),rnd(25,49),rnd(9,17)])
  let stripes=Array.from({length:2192},()=>rnd(-.06,.073))
  for(let y=0;y<h;y++){
   let line=Math.floor(y/128);let base=1+cos(line*8.24)*.045+sin(line*2.31)*.042
   for(let x=0;x<w;x++){
    let t=y+.95*sin(x*.008+y*.064)+3.78*cos(x*.0031-y*.012)+.9*sin(x*.018+y*.089)
    let g=base+sin(.229*t+sin(t*.12+sin(x*.02)*.66)+x*.003)*.031+.032*cos(t*1.203)+.014*sin(t*4.179+cos(x*.05)*2)+.065*sin(t*.042+sin(x*.008+t*.027))+.028*cos(x*.015+sin(t*.3)*.62)
    let u=t+128|0;g+=mix(stripes[u],stripes[u+1],(t+128)-u)*(.7+.35*sin(x*.012+t*.04))+rnd(-.041,.042)
    let i=(x+w*y)*4;d[i]=202*g;d[i+1]=138*g+(g-1)*37;d[i+2]=77*g+(g-1)*41;d[i+3]=255
   }
  }
  c.putImageData(b,0,0)
  for(let [x,y,a,b] of N){
   for(let j=0;j<11;j++){
    c.beginPath();c.ellipse(x,y,(j+1)*a*.163,(j+1)*b*.146,sin(x)*.04,.18,5.9);c.strokeStyle='rgba(96,41,9,'+rnd(.04,.2)+')';c.lineWidth=rnd(.5,1.6);c.stroke()
   }
   ellipse(c,x,y,a*.42,b*.45,'#5e210b45')
  }
  for(let j=0;j<=h;j+=128){
   let xcut=rnd(0,839)
   c.fillStyle='#5f2f1f75';c.fillRect(0,j,w,1.9);c.fillStyle='#ffebbc73';c.fillRect(0,j+1.9,w,1.25)
   for(let x=xcut;x<w;x+=rnd(840,1250)){
    c.fillStyle='#4a1d174b';c.fillRect(x,j,1.5,128);c.fillStyle='#ffecd887';c.fillRect(x+1.5,j,1.25,128)
    for(let k of [-1,1])for(let z of [14,113])ellipse(c,x+9*k,j+z,1.9,1.45,'#4f200e6a')
   }
  }
  for(let j=0;j<10520;j++){c.fillStyle=rnd()>.68?'#ffe7c830':'#73361029';c.fillRect(rnd(0,w),rnd(0,h),rnd(3,55),rnd(.3,1.3))}
 })
}
function fabric(color,seed){
 return art('fabric'+color,512,512,(c,w,h)=>{
  c.fillStyle=color;c.fillRect(0,0,w,h)
  for(let i=0;i<512;i+=2){
   c.fillStyle=i%4?'#fff1e01e':'#34193724';c.fillRect(i,0,1.19,h);c.fillRect(0,i,w,1.18)
  }
  for(let j=0;j<6;j++)for(let i=0;i<6;i++){
   let x=(i+.5)*512/6,y=(j+.5)*512/6
   if((i+j)%2)paperStar(c,x,y,rnd(11,15),'#ffdab693',sin(j)*.63,4)
   else ellipse(c,x,y,4.9,4.9,'#ffda998d')
  }
 })
}
export function runner(){
 return art('rug',768,2048,(c,w,h)=>{
  c.fillStyle='#965783';c.fillRect(0,0,w,h)
  for(let i=0;i<h;i+=4){
   c.fillStyle=i%8?'#38183b49':'#ffeed934';c.fillRect(i,0,1.8,h);c.fillRect(0,i,w,1.8)
  }
  for(let i=0;i<h;i+=96){c.fillStyle='#ffd2a213';c.fillRect(0,i,w,47);c.fillRect(i,0,47,h)}
  for(let s of [0,1]){
   let x=s?w-18:18,k=s?-1:1
   c.strokeStyle='#f8bd9975';c.lineWidth=3.3;c.setLineDash([13,6]);c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();c.setLineDash([])
   for(let i=0;i<5;i++){
    c.fillStyle=['#351a4829','#ffdab046','#4e23444d','#65345361','#ffe3ad3d'][i];c.fillRect(x+k*(14+i*12),0,k*[6,3,10,13,5][i],h)
   }
   for(let i=0;i<20;i++){
    paperStar(c,x+k*105,51+i*105,24,'#ffd5977c',0,4)
    ellipse(c,x+k*105,i*105,5,7,'#fcbe8d68')
   }
  }
  for(let i=0;i<32;i++)paperStar(c,rnd(170,w-185),rnd(0,h),rnd(5,21),'#faafb944',rnd(-.5,.5),4)
 })
}
export function cutieSign(){
 return art('crest',768,768,(c,w,h)=>{
  let cx=w/2,cy=390
  ellipse(c,cx,cy,341,341,'#f6ce90');ellipse(c,cx,cy,325,325,'#c5697f');ellipse(c,cx,cy,313,313,'#9a527e')
  for(let i=0;i<29;i++){let a=i*TAU/29;ellipse(c,cx+296*sin(a),cy+296*cos(a),6,6,'#ffe3a5')}
  for(let s of [-1,1]){
   ellipse(c,cx+s*170,405,108,136,'#ae8cac',-.7*s);ellipse(c,cx+s*188,422,75,106,'#f09598',-.72*s)
   for(let j=0;j<6;j++)ellipse(c,cx+s*rnd(174,235),rnd(348,466),5,5,'#fbd3a3')
  }
  ellipse(c,cx,399,166,147,'#907da2')
  for(let s of [-1,1]){
   ellipse(c,cx+82*s,416,14,19,'#4a2b54');ellipse(c,cx+82*s-4,408,4,4,'#fff1d9')
   ellipse(c,cx+113*s,459,24,13,'#d78392')
  }
  c.strokeStyle='#6d507a';c.lineCap='round';c.lineWidth=78;c.beginPath();c.moveTo(cx,452);c.bezierCurveTo(cx,580,283,594,261,528);c.stroke()
  c.lineWidth=61;c.strokeStyle='#9181a9';c.stroke()
  stamp(c,396,226,90,'#ffc956')
  for(let j=0;j<6;j++)paperStar(c,180+(j%2)*405,220+Math.floor(j/2)*182,16,'#ffdc89',.3,4)
 },true)
}
export function bunting(k,from,to,count,sag=.67){
 let at=t=>from.clone().lerp(to,t).add(V(0,-sag*sin(t*PI),0))
 k.rope(Array.from({length:13},(_,i)=>at(i/12)),.021,'#88553a','Thread',34,6)
 let yaw=-Math.atan2(to.z-from.z,to.x-from.x),w=from.distanceTo(to)/count
 for(let i=0;i<count;i++){
  let t=(i+.5)/count,p=at(t),a=at(t-.37/count),b=at(t+.37/count)
  k.at(p.x,p.y,p.z,[.06*sin(i*9),yaw,Math.atan2(b.y-a.y,w*.82)],k=>{
   let h=rnd(.73,1.07)*w
   k.poly(0,-.02,0,[[-.413*w,0],[.413*w,0],[.321*w,-h*.62],[0,-h],[-.329*w,-h*.62]],.018,[red,'#f2b94d',mint,lilac,'#f99593'][i%5],'Linen',0,.012)
   if(!(i%2))k.star(0,-.362*w,.023,w*.162,cream,.06,.012)
  })
 }
}
export function garland(k,parent,pts,count,colors=['#ffa5fc','#de98ff','#ffc9f7','#d6a5ff'],r=.069,hang=false){
 let c=new T.CatmullRomCurve3(pts),sparks=[]
 for(let j of [-1,1]){
  let a=[];for(let i=0;i<=count*3;i++){
   let p=c.getPointAt(i/(count*3));p.y+=.026*j*sin(2.27*i);p.z+=.029*j*cos(2.27*i);a.push(p)
  }
  k.rope(a,.019,'#452c36','Leather',a.length+14,5)
 }
 for(let i=0;i<count;i++){
  let t=(i+.41)/count,p=c.getPointAt(t),d=V(rnd(-.75,.75),hang?-.96:rnd(.23,.82),rnd(-.49,.67)).normalize()
  let q=p.clone().addScaledVector(d,r*1.1),b=q.clone().addScaledVector(d,r*1.23)
  k.rod(p,q,r*.84,'#583735','Leather',9)
  let col=colors[i%colors.length];k.ball(b.x,b.y,b.z,r,r*1.972,r,col,'Lite',axis(Y,d),10)
  if(i%2===0||r>.107)sparks.push(glow(parent,b.x,b.y,b.z+.048,r*13.26,col,.93))
 }
 return sparks
}
export function scallop(k,x,y,z,w,h,c,tape=true){
 let points=[[-w/2,h/2],[w/2,h/2],[w/2,-h/2+.16],[0,-h/2],[-w/2,-h/2+.16]]
 k.poly(x,y,z,points,.066,c,'Linen',0,.016)
 if(tape)for(let s of [-1,1])k.box(x+s*w*.39,y+.061,z+.042,.03,h-.19,.016,cream,'Thread')
}
export function castle(k,parent,dim=1){
 const shell='#d49a84',stone=['#ab6d67','#b57d71','#c08778','#c6847a','#b27871'],gray='#926057'
 function brick(x,y,z,w=.67,h=.348,clr=pick(stone)){
  k.box(x,y,z,w,h,.113,clr,'Oak',.039,[0,0,rnd(-.028,.028)])
 }
 function crest(x,y,z,size){
  k.plane(x,y,z,size,size,0xffffff,cutieSign())
 }
 function flag(x,y,z,w=1.06,h=2.3){
  k.rod(V(x-w*.62,y+.48*h,z),V(x+w*.62,y+.48*h,z),.052,gold,'Wood')
  scallop(k,x,y,z,w,h,'#b84e73')
  k.star(x,y+.09,z+.071,w*.275,'#f5c77d',[0,0,.19],.032)
 }
 function tower(x,z,width,H,roof=false){
  k.box(x,H*.5,z,width,H,width*.72,shell,'Oak',.062)
  let front=z+width*.36
  for(let s of [-1,1]){
   for(let j=0;j<H/.384;j++){
    if(j%5===2&&s<0)continue
    brick(x+s*(width*.5-.216),j*.391+.16,front,.42+(j%2)*.209,.351)
   }
   k.box(x+s*width*.485,H*.5,front,.047,H,.037,'#ebbe96','Paper')
  }
  for(let j=0;j<3;j++)k.box(x,H-.12-j*.192,z,width+.402-j*.112,.142,width*.72+.371-j*.101,j===1?'#83485a':'#daa684','Oak',.039)
  if(roof){
   k.tube(x,H+1.243,z,.056,width*.863,2.484,'#b85173','Paper',PI/4,4)
   k.ball(x,H+2.513,z,.103,.15,.103,honey,'Brass')
   k.rod(V(x,H+2.49,z),V(x,H+3.42,z),.025,cocoa,'Wood')
   k.poly(x,H+3.27,z,[[0,.13],[.989,.029],[.562,-.311],[0,-.36]],.04,'#f17b77','Linen',0,.005)
  }else for(let j=0;j<4;j++){
   let tx=x+(j-1.5)*(width+.191)/3.52
   k.box(tx,H+.289,front,width*.159,.648,.414,'#dcad8b','Oak',.042)
   k.box(tx,H+.632,front,width*.173,.042,.435,biscuit,'Paper',.009)
  }
  flag(x,H-1.979,front+.11,width*.528,2.75)
  for(let i=0;i<2;i++){
   let y=H-4.21-i*1.523
   if(y>.83){
    k.box(x,y,front+.016,.429,.75,.055,'#653852','Paper',.026);k.ball(x,y+.324,front+.037,.216,.256,.047,'#653852','Paper')
    k.box(x,y-.377,front+.089,.736,.134,.181,'#dbaa81','Paper',.025)
   }
  }
 }
 const biscuit='#f2c697'
 for(let s of [-1,1]){
  let x=7.304*s
  k.box(x,2.393,-8.947,11.87,4.786,.579,shell,'Oak',.06)
  for(let j=0;j<15;j++){
   let xx=s*(1.789+j*.776)
   for(let h=0;h<2;h++)brick(xx+(h%2)*.224,4.11+h*.37,-8.628,.707)
   if(!(j%2))k.box(xx,5.052,-8.808,.746,.638,.473,'#dbab8b','Oak',.045)
  }
  for(let i=0;i<14;i++){
   let xx=rnd(1.5,12.9)*s,y=rnd(1.11,3.81)
   if(abs(abs(xx)-6)<1.38)continue
   brick(xx,y,-8.644,.546,.243,'#c6897e')
  }
  crest(s*6.217,2.31,-8.54,3.26)
  tower(s*9.29,-8.011,2.2,6.297,s<0)
  tower(s*3.557,-8.186,1.997,7.332,s>0)
  for(let i=0;i<9;i++){
   let a=i*PI/2/9;k.box(s*2.68*cos(a),4.199+2.68*sin(a),-8.026,.666,.837,.841,pick(stone),'Oak',.028,[0,0,a*s])
  }
  for(let j=0;j<8;j++)k.box(2.624*s,.268+.534*j,-8.089,.768,.492,.847,pick(stone),'Paper',.057)
 }
 // backlit arch, opaline skylight and books seen through it
 k.box(0,6.68,-9.12,6.448,1.813,.67,'#c88973','Oak',.086)
 k.box(0,6.663,-8.561,4.828,.102,.786,gold,'Brass',.031)
 crest(0,6.88,-7.406,2.367)
 k.box(0,2.351,-8.947,4.683,4.799,.133,'#9d514a','Oak',.074)
 k.ball(0,4.463,-8.997,2.337,1.903,.118,'#9d514a','Oak',0,24)
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   let x=(.28+i*.562)*s,h=4.344+1.805*Math.sqrt(1-(x/2.4)**2)
   k.box(x,h*.5,-8.823,.536,h,.15,i%2?'#b6554a':'#b95b4b','Oak',.039)
  }
  for(let j of [1.42,3.968]){
   k.box(s*1.352,j,-8.741,1.796,.263,.143,'#c78645','Brass',.034)
   for(let i of [-1,0,1])k.ball(s*1.352+.664*i,j,-8.652,.046,.046,.035,gold,'Brass')
  }
  k.ring(s*.382,2.609,-8.512,.195,.049,'#f2b755','Brass',[0,0,0],24)
  k.ball(s*.382,2.746,-8.559,.108,.108,.111,gold,'Brass')
 }
 bunting(k,V(-12.6,7.08,-5.76),V(-1.965,8.24,-7.17),10,1.373)
 bunting(k,V(2.244,8.33,-7.391),V(13.223,6.387,-6.442),11,1.371)
 for(let i=0;i<23;i++){
  let x=rnd(-13,13),z=rnd(-11.82,-9.79),h=rnd(6.75,10.84)
  if(abs(x)<3.3)continue
  k.box(x,h*.5,z,1.48,h,1.3,pick(['#ad7272','#bc8476','#ab8074']),'Paper')
  k.tube(x,h+1.35,z,.02,1.27,2.82,pick(['#935165','#6a657f','#ae6064']),'Paper',PI/4,4)
 }
}
export function reel(k,x,y,z,col,h=1,r=.41,fallen=false,theta=0){
 k.at(x,y+(fallen?r:h*.5),z,fallen?[0,theta,PI/2]:[0,theta,0],a=>{
  a.tube(0,0,0,r*.817,r*.817,h*.89,col,'Knit',0,25)
  for(let i=0;i<21;i++)a.ring(0,mix(-.396,.396,i/20)*h,0,r*.818,h*.0234,col,'Thread',[PI/2+.025*sin(i*.5),.031*cos(2*i),0],18)
  for(let s of [-1,1]){
   a.tube(0,s*.452*h,0,r,r,h*.091,'#cd9b62','Oak')
   a.ring(0,s*.492*h,0,r*.962,.018,cream,'Paper')
   a.tube(0,s*.504*h,0,r*.68,r*.68,.011,liningLabel(col),'Paper')
   a.tube(0,s*.516*h,0,r*.28,r*.28,.017,'#562d22','Paper')
  }
 })
}
function liningLabel(col){return C(col).lerp(C(cream),.68)}
export function yarnBall(k,x,y,z,r,col,theta=0){
 k.at(x,y+r*.893,z,[.176,theta,.32*sin(theta+.16)],a=>{
  a.ball(0,0,0,r*.978,r*.917,r*.972,col,'Felt',0,20)
  for(let j=0;j<4;j++)for(let i=-4;i<=4;i++){
   let d=i*r*.131
   let rot=new T.Euler(.13+j*.644,theta*.32+j*.887,j*.314+.081)
   let u=V(0,0,d).applyEuler(rot)
   a.ring(u.x,u.y,u.z,Math.sqrt(r*r-d*d)*(.95+.012*j),.042*r,C(col).multiplyScalar(rnd(.8,1.14)),'Thread',rot.toArray().slice(0,3),21)
  }
 })
}
export function button(k,x,y,z,r,c,a=0){
 k.tube(x,y+r*.115,z,r,r*.982,r*.189,c,'Plastic',0,21)
 k.ring(x,y+r*.21,z,.857*r,r*.077,C(c).multiplyScalar(1.18),'Plastic',[PI/2,0,0],18)
 for(let j=0;j<4;j++)k.tube(x+sin(a+j*PI*.5)*.345*r,y+r*.221,z+cos(a+j*PI*.5)*.345*r,.114*r,.114*r,.008,'#51332c','Leather',0,9)
}
export function book(k,x,y,z,w,d,h,col,yaw=0){
 k.at(x,y+.5*h,z,yaw,k=>{
  k.box(0,0,0,w-.11,h*.77,d-.078,'#e2cda4','Paper',.028)
  for(let u of [-1,1]){
   k.box(0,u*h*.43,0,w,h*.14,d,col,'Linen',.023)
   for(let i=-3;i<=3;i++){
    k.box(0,h*.085*i,u*(d*.5-.037),w-.175,.003,.005,'#b99870','Paper')
   }
  }
  k.box(-w*.488,0,0,.113,h,d,col,'Leather',.044)
  for(let s of [-1,1]){
   k.box(-.497*w,0,s*d*.341,.111,h*.979,.059,'#df9e48','Brass',.023)
   k.box(0,.506*h,s*(d*.5-.084),w-.134,.01,.015,'#f8d48f','Paper')
  }
  k.star(-w*.336,h*.514,.253*d,.229,cream,[-PI/2,0,0],.011)
 })
}
export function cookie(k,x,y,z,rot,c,r=.51){
 k.at(x,y,z,rot,a=>{
  a.tube(0,.128,0,r*.976,r,.257,'#9a522f','Cake',0,26)
  a.tube(0,.274,0,r*.951,r*.994,.137,c,'Cake',0,26)
  for(let i=0;i<16;i++){
   let t=TAU*i/16
   a.ball(r*.94*cos(t),.227,r*.94*sin(t),.067,.145*r*(1+.34*sin(31*i)),.067,c,'Cake',0,8)
  }
  for(let i=0;i<29;i++){
   let t=TAU*i/29,rr=r*rnd(.169,.889)
   a.box(rr*cos(t),.358,rr*sin(t),.028,.025,.113,pick(tones),'Plastic',.011,t)
  }
  a.ball(0,.449,0,.141,.129,.141,'#c93641','Plastic')
  a.rope([V(.01,.539,0),V(.055,.615,0),V(.112,.694,.06)],.011,'#69402e','Wood')
 })
}
export function donut(k,x,y,z,r=.47,c='#d58179'){
 k.ring(x,y+r*.392,z,r*.708,r*.344,'#d9924b','Cake')
 k.ring(x,y+r*.501,z,r*.684,r*.324,c,'Cake')
 for(let j=0;j<23;j++){
  let t=rnd(0,TAU);k.box(x+r*.69*sin(t),y+r*.823,z+r*.69*cos(t),.029,.028,.094,pick(tones),'Plastic',.011,rnd(0,PI))
 }
}
export function caseBox(k,x,y,z,w=2.99,yaw=0){
 k.at(x,y,z,yaw,k=>{
  const mat1=fabric('#535a90')
  k.box(0,.436,0,w,.884,1.87,'#555e9b','Linen',.143)
  k.plane(0,.462,.944,w-.199,.724,0xffffff,mat1)
  k.box(0,.882,0,w+.018,.122,1.886,'#ab6243','Leather',.051)
  k.box(0,.957,0,w-.174,.029,1.705,'#352038','Linen',.014)
  k.box(0,1.858,-1.121,w,2.184,.268,'#603855','Leather',.131,[-.286,0,0])
  k.box(0,1.938,-.997,w-.145,1.956,.156,'#e0a467','Linen',.078,[-.286,0,0])
  for(let s of [-1,1]){
   k.box(s*w*.424,.453,.946,.219,.869,.044,'#8b4a34','Leather',.014)
   k.box(s*w*.272,.694,.969,.158,.238,.067,gold,'Brass',.026)
   k.ball(s*w*.27,.744,1.019,.038,.04,.032,'#704229','Brass')
  }
  k.rope([V(-.391,.58,.963),V(-.341,.367,1.06),V(.324,.36,1.062),V(.387,.58,.963)],.052,cocoa,'Leather')
  for(let i=0;i<3;i++)yarnBall(k,(i-1)*.81,.693,.061*(i%2),[.486,.728,.53][i],[pink,honey,mint][i],rnd(0,4))
 })
}
export function crayon(parent,color,len=2.343,r=.228,black=false){
 let k=new Kit(parent),wrapper=black?'#394057':color
 let c=C(color),tip=c.clone().multiplyScalar(.724),edge=c.clone().lerp(C(chalk),.55)
 k.tube(0,len*.494,0,r*.94,r*.952,len*.739,color,'Wax')
 k.tube(0,len*.509,0,r,r,len*.626,wrapper,'Paper')
 k.tube(0,len*.144,0,r*.96,r*.79,len*.106,color,'Wax')
 k.tube(0,len*.056,0,r*.817,r*.146,len*.107,tip,'Wax')
 k.ball(0,.018,0,r*.178,.021,r*.178,tip,'Wax')
 k.tube(0,len*.918,0,r*.939,r*.956,len*.148,color,'Wax')
 k.ring(0,len*.989,0,r*.888,.011,edge,'Wax')
 for(let t of [.233,.272,.745,.787]){
  k.tube(0,len*t,0,r*1.018,r*1.021,len*.016,edge,'Paper')
  k.tube(0,len*(t-.016),0,r*1.013,r*1.013,len*.014,tip,'Paper')
 }
 for(let j of [0,PI]){
  k.at(0,0,0,j,a=>{
   a.ball(0,len*.512,r*.975,r*.57,len*.193,.011,edge,'Paper')
   a.star(0,len*.515,r*1.035,r*.415,color,0,.011)
   for(let s of [-1,1])for(let i=0;i<2;i++)a.ball(0,len*(.509+s*(.096+i*.024)),r*1.033,.018,.018,.009,color,'Paper',0,7)
  })
 }
 return k.end()
}
export function ruler(k,x,y,z,len,yaw=0,col='#df9d41'){
 k.at(x,y,z,yaw,a=>{
  a.box(0,.027,0,len,.054,.462,col,'Wood',.023)
  for(let j=0;j<Math.floor(len/.081)-2;j++)a.box(-len*.5+.092+.081*j,.055,.15+(j%5?.031:0),.011,.009,j%5?.081:.153,'#78432e','Wood')
  a.tube(-len*.5+.194,.058,-.057,.05,.05,.004,'#7c4931','Wood')
 })
}
// A patch of fine lint, the soft rays in the window and a little dust drifting
// through the beams establish the scale without interrupting the play space.
export function motes(parent,x,y,z,w,h,d,n=380){
 let g=new T.BufferGeometry(),ps=[],sizes=[]
 for(let i=0;i<n;i++){ps.push(rnd(-w,w),rnd(-h,h),rnd(-d,d));sizes.push(rnd(.41,1.71))}
 g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('a',new T.Float32BufferAttribute(sizes,1))
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:{value:0},power:{value:1}},
 vertexShader:`attribute float a;uniform float time;varying float v;
 void main(){float t=time*.57+a*21.;vec3 pos=position+vec3(.251*sin(t),.227*cos(.7*t+position.x),.135*sin(.65*t));
 vec4 mv=modelViewMatrix*vec4(pos,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(19.*a/(-mv.z),.99,10.);v=(.49+.39*sin(t+a*position.z))*smoothstep(.51,2.7,-mv.z);}`,
 fragmentShader:`uniform float power;varying float v;void main(){float f=1.-smoothstep(.06,.49,distance(gl_PointCoord,vec2(.5)));gl_FragColor=vec4(1.5,1.,.57,f*v*.66*power);}`})
 let p=new T.Points(g,m);p.position.set(x,y,z);p.frustumCulled=false;parent.add(p);return p
}
export function windowPane(k,parent,x,y,z,w,h,yaw=0){
 let sky=art('sky',768,768,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#95c4df');g.addColorStop(.6,'#ffecd3');g.addColorStop(1,'#f4c880');c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let j=0;j<450;j++){
   let x=rnd(0,w),y=rnd(.51+.26*sin(x*.009),1.26)*h;c.globalAlpha=rnd(.08,.29)
   ellipse(c,x,y,rnd(6,39),rnd(11,47),pick(['#adb956','#d8db7c','#5a9855','#ffef8b']))
  }
 },false,false)
 sky.color.setRGB(3.14,3.11,2.86)
 k.at(x,y,z,yaw,k=>{
  k.plane(0,0,-.141,w,h,0xffffff,sky)
  for(let s of [-1,1]){
   k.box(s*w*.5,0,0,.326,h+.45,.394,'#f1c284','Oak',.039)
   k.box(0,s*h*.5,0,w+.68,.327,.438,'#f5ce90','Oak',.053)
   k.box(s*w*.172,0,.056,.131,h,.22,'#ffdc9d','Oak',.019)
  }
  k.box(0,0,0,w,.152,.233,'#ffdc9d','Oak',.032)
  for(let j=0;j<5;j++)k.box(0,h*.5-.267-.381*j,.211,w,.121,.367,'#cb8752','Wood',.036,[-.43,0,0])
  k.box(0,-h*.5,.254,w+.72,.189,1.007,'#c69158','Oak',.059)
 })
 glow(parent,x,y,z+.74,w*1.781,'#ffcb79',.65)
}
export function rays(p,start,end,w,opacity=.15,color='#ffeab6'){
 let m=new T.ShaderMaterial({uniforms:{ax:{value:opacity},col:{value:C(color)}},blending:T.AdditiveBlending,transparent:true,side:T.DoubleSide,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v; uniform vec3 col;uniform float ax;void main(){float f=abs(v.x-.5)*2.;float a=pow(max(0.,1.-f),1.67)*smoothstep(.0,.852,v.y)*(1.-smoothstep(.83,1.,v.y));
 gl_FragColor=vec4(col,ax*a);}`})
 let d=start.clone().sub(end)
 let g=new T.PlaneGeometry(w,d.length()),a=g.attributes.position
 for(let i=0;i<2;i++)a.setX(i,a.getX(i)*.55)
 let v=mesh(p,g,m,0,0,0,false);v.position.copy(start).lerp(end,.5);v.quaternion.copy(axis(Y,d.normalize()));v.renderOrder=5;return v
}
export function patchShadow(k,x,y,z,w,d,a=.77){
 let shadow=art('disc',96,96,(c,w,h)=>{
  let g=c.createRadialGradient(48,48,0,48,48,48)
  for(let [t,b] of [[0,.82],[.38,.566],[.71,.181],[1,0]])g.addColorStop(t,'rgba(56,21,31,'+b+')')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 },true,false)
 shadow.opacity=.73;shadow.side=T.FrontSide
 k.plane(x,y,z,w,d,0xffffff,shadow,flat)
}
export function beamCloud(k,x,y,z,r){
 for(let i=0;i<5;i++){
  let w=(.37-i*.036)*r
  k.ball(x+cos(i*1.6)*r*.37,y+sin(i*1.8)*.109*r,z+.19*r*sin(i*2.39),w,w,w,'#ffedcf','Felt',0,10)
 }
}
