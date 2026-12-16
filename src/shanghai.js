import {T,V,C,Y,PI,TAU,sin,cos,abs,clamp,mix,rnd,pick,dec,range,group,Kit,mat,mesh,canvas,glow,shade,materialArt} from './engine.js'
import {honey,red,mint,lilac,blue,pink,cream,ink,plum,tones,chalk,gold,tan,cocoa,front,flat,paperStar} from './decor.js'
import {townhouse,mixColor} from './city.js'
const shell='#ffe6bc',stone='#b85747',turquoise='#217d88',bay='#124065',foam='#a2ded0',shadow='#30354f',crimson='#e44951',sun='#ffbe42'
const glaze=['#227488','#245f89','#218a9a','#3997a9','#147f91','#35728d']
const brick=['#bb634f','#ca884e','#c2544c','#b24f44','#9b607e','#449183','#5775ad']
function pin(k,x,y,z,r=.13,c=red){
 k.tube(x,y,z,r,r,.117,c,'Paint',0,10)
}
// Twisting stacks of softly triangular, overlapping blue blocks. The
// stepped silhouette, geodesic crown and window in the SWFC are open geometry.
function twist(k){
 const steps=24,ring=19,zheight=1.552
 for(let j=0;j<steps;j++){
  const u=j/(steps-1),y=(j+.5)*zheight,a=.297+u*1.972,r=4.211-1.576*u
  k.at(0,y,0,a,b=>{
   var tri=(R,t)=>[R*cos(t)*(1+.091*cos(3*t)),R*sin(t)*(1+.091*cos(3*t))]
   const outline=Array.from({length:ring},(_,i)=>tri(r,TAU*i/ring))
   b.poly(0,0,0,outline,zheight-.057,glaze[j%5],'Paint',flat,.044)
   b.poly(0,.674,0,outline.map(([x,z])=>[x*1.021,z*1.021]),.131,j%4===3?shell:foam,'Oak',flat,.017)
   for(let i=0;i<15;i++){
    let t=TAU*i/15,[x,z]=tri(r+.036,t)
    b.box(x,-.044,-z,.668,.759,.116,(j*13+i*7)%19<2?'#ffc36f':'#174669',(j*13+i*7)%19<2?'Lite':'Paint',0,t+PI/2)
   }
  })
 }
 for(let i=0;i<3;i++){
  const pts=[]
  for(let j=0;j<=24;j++){
   let u=j/24,a=.297+1.972*u+TAU*i/3,r=(4.211-1.576*u)*1.116
   pts.push(V(cos(a)*r,j*zheight,-sin(a)*r))
  }
  k.rope(pts,.106,shell,'Oak',36,7)
 }
 k.tube(0,37.161,0,2.651,2.84,.522,shell,'Paint',0,19)
 k.tube(0,37.634,0,2.061,2.51,.423,turquoise,'Paint',0,17)
 for(let i=0;i<5;i++)pin(k,(i%3-1)*.891,37.92,i<3?-.551:.54,.3,'#4ca69b')
}
function trapezoid(k){
 for(let j=0;j<16;j++){
  const y=j*1.591+.796,w=7.15-j*.137,d=5.389-j*.142
  k.box(0,y,0,w,1.578,d,j%3===0?'#3675aa':'#266691','Paint',.054)
  k.box(0,y+.674,0,w+.063,.144,d+.091,foam,'Paint',.022)
  for(let s of [-1,1]){
   k.box(s*(w*.5-.117),y,0,.292,1.584,d+.149,shell,'Oak',.022)
   for(let i=0;i<5;i++)k.box((i-2)*(w-.837)*.206,y-.151,s*d*.5,.641,.818,.091,(i*7+j)%9?'#24486c':'#fff0a0',(i*7+j)%9?'Paint':'Lite')
  }
 }
 // The trapezoid goes all the way through the tower.
 for(let s of [-1,1]){
  k.poly(1.978*s,28.516,0,[[-.757*s,-3.11],[.561*s,-3.11],[.873*s,3.21],[-.092*s,3.21]],3.24,'#3178ab','Paint',0,.061)
  for(let b of [-1,1]){
   k.rod(V(s*1.221,25.417,b*1.649),V(s*1.957,31.772,b*1.649),.117,shell,'Paint',7)
   k.rod(V(s*2.539,25.417,b*1.649),V(s*2.851,31.772,b*1.649),.143,shell,'Paint',7)
  }
 }
 k.box(0,25.583,0,5.336,.36,3.421,shell,'Oak',.026)
 k.box(0,31.497,0,5.851,.818,3.421,foam,'Oak',.046)
 k.box(0,32.044,0,5.963,.347,3.537,shell,'Oak',.044)
 for(let i=0;i<4;i++)pin(k,(i-1.5)*1.281,32.342,0,.353,foam)
}
function jinMao(k){
 let y=0
 for(let j=0;j<13;j++){
  const r=j<3?3.84:3.91-(j-2)*.281,h=3.088-j*.181
  k.tube(0,y+h*.5,0,r*.978,r,h,j%2?'#558a9d':'#277990','Paint',0,8)
  k.tube(0,y+h-.061,0,r+.15,r+.13,.252,j%2?sun:shell,'Oak',0,8)
  for(let i=0;i<8;i++)k.at(0,0,0,TAU*i/8+PI/8,b=>{
   b.box(0,y+h*.462,r*.936,r*.43,h*.716,.21,bay,'Paint',.03)
   b.box(0,y+h*.486,r*.981,.144,h*.894,.165,shell,'Oak',.021)
   if((i+j)%4===0)b.box(.24,y+h*.616,r*.977,.157,h*.318,.116,'#ffce6b','Lite')
  })
  y+=h
 }
 for(let j=0;j<4;j++)k.tube(0,y+.336+j*.651,0,.738-j*.184,1.041-j*.191,.691,j%2?shell:turquoise,'Oak',0,8)
 k.tube(0,y+3.11,0,.049,.195,3.795,shell,'Paint',0,9)
 k.ball(0,y+5.022,0,.237,.237,.237,crimson,'Lite')
}
function bridge(k){
 k.box(0,3.817,0,27.6,.864,4.167,'#725454','Oak',.114)
 k.box(0,4.277,0,27.721,.124,4.187,'#eabe82','Paint')
 for(let s of [-1,1]){
  const z=s*1.837
  for(let j=0;j<2;j++){
   const x=j?6.839:-6.839
   k.box(x,2.179,0,1.424,4.251,4.741,'#cc8560','Oak',.086)
   k.box(x,8.122,z,13.832,.313,.396,red,'Paint',.051)
   for(let i=0;i<6;i++){
    let u=x-6.84+i*2.28
    k.rod(V(u,i%2?4.382:8.094,z),V(u+2.28,i%2?8.094:4.382,z),.124,'#d6514a','Paint',8)
    k.rod(V(u,4.143,z),V(u,8.197,z),.099,red,'Paint',7)
    if(i%2===0)k.ball(u,8.328,z,.186,.184,.186,'#ffc875','Lite',0,8)
   }
  }
  for(let x of [-13.521,-6.843,0,6.842,13.52])k.rod(V(x,8.131,-1.84),V(x,8.131,1.84),.113,red,'Paint',6)
  k.box(0,4.411,z,27.591,.249,.276,shell,'Paint')
 }
}
function arcade(k,j){
 const color=['#bd7353','#d0995b','#bb5a4b','#6a838a'][j%4]
 let h=[12.17,16.71,10.741,14.81,11.57][j%5]
 k.box(0,.622,0,8.9,1.142,7.219,'#a9513d','Oak',.077)
 k.box(0,1.421,0,9.077,.511,7.562,shell,'Paint',.049)
 for(let i=0;i<5;i++){
  const y=1.693+(i+.5)*h*.192
  k.box(0,y,0,8.411,h*.191,5.429,color,'Paint',.063)
  k.box(0,y+h*.082,0,8.613,.229,5.65,i%2?shell:'#f7d9a8','Oak',.041)
  for(let q=-2;q<3;q++){
   const lit=(i+j*2+q*3)%5===0
   k.box(q*1.583,y-.18,2.754,.918,h*.113,.089,lit?'#ffe997':bay,lit?'Lite':'Paint',.031)
   k.box(q*1.583,y-.18,2.822,.083,h*.112,.053,shell,'Oak')
  }
 }
 h=h*.96+1.693
 for(let i=-2;i<=3;i++){
  let x=(i-.5)*1.583
  k.tube(x,h*.48,2.903,.167,.206,h*.774,shell,'Oak',0,8)
  k.box(x,h*.857,2.903,.456,.463,.581,shell,'Paint',.038)
 }
 k.box(0,h+.147,0,8.753,.541,5.99,shell,'Paint',.084)
 if(j%2===0){
  k.tube(0,h+1.151,0,2.298,2.481,1.511,'#3b7974','Paint',0,12)
  k.ring(0,h+1.861,0,2.383,.184,sun,'Brass')
  k.ball(0,h+1.821,0,2.381,2.105,2.381,turquoise,'Paint',0,18)
  k.tube(0,h+4.133,0,.109,.415,1.227,sun,'Brass')
  k.tube(0,h+5.037,0,.044,.066,1.69,shell,'Oak')
  k.ball(0,h+5.869,0,.184,.196,.184,crimson,'Lite')
 }else{
  k.poly(0,h+.413,0,[[-4,0],[0,2.664],[4,0]],5.981,'#466e69','Paint',0,.069)
  k.poly(0,h+.417,3.033,[[-3.571,0],[0,2.141],[3.571,0]],.176,shell,'Oak',0,.023)
  k.ring(0,h+1.217,3.173,.573,.14,gold,'Brass',[0,0,0],15)
 }
}
// A toy city on a map, with crossing streets and small handmade trees.
export class Bund{
 constructor(parent){
  this.root=group(parent);this.roofs=[]
  const k=new Kit(this.root)
  k.tube(0,.335,0,46.217,46.781,.768,'#ae6744','Oak',0,76)
  k.tube(0,.791,0,45.814,46.221,.331,'#739465','Linen',0,76)
  k.ring(0,.89,0,45.571,.28,shell,'Thread',flat,79)
  for(let r of [10.19,17.58,25.81,30.712,41.939]){
   k.ring(0,.847,0,r,.686,'#585574','Felt',flat,104)
   for(let j=0,n=Math.floor(4.12*r);j<n;j++)k.at(0,0,0,j*TAU/n,b=>b.box(0,1.551,r,.632,.032,.093,shell,'Paint'))
  }
  for(let j=0;j<11;j++){
   k.at(0,0,0,TAU*j/11,b=>{
    b.box(0,1.058,25,1.317,.223,35.763,shadow,'Felt')
    for(let i=0;i<14;i++)b.box(0,1.189,9.293+i*2.48,.079,.019,.964,cream,'Paint')
   })
  }
  // The three towers sit on a common far arc, with an aperture on the
  // left and an asymmetric twist to the right of the Pearl.
  k.at(14.691,.963,-33.86,-.166,twist,1.07)
  k.at(-22.09,.963,-27.638,.341,trapezoid,1.096)
  k.at(-10.826,.963,-34.48,.258,jinMao,1.069)
  k.at(12.544,.963,33.2,PI-.371,bridge)
  for(let j=0;j<24;j++){
   const t=j*TAU/24+.023
   if(t>2.48&&t<4.12||t<.722)continue
   k.at(sin(t)*36.58,.931,cos(t)*36.58,t+PI,b=>arcade(b,j))
  }
  // Intermediate buildings keep a flight-height corridor clear.
  for(let j=0;j<43;j++){
   const t=j*2.399,r=j%2?43:13.594
   const h=j%2?rnd(11.172,25.931):rnd(2.436,5.153)
   const w=j%2?rnd(3.713,6.217):rnd(2.29,3.229)
   if(!(j%2)&&j%3===1)continue
   k.at(sin(t)*r,.988,cos(t)*r,t+PI,b=>{
    let floors=j%2?8:3
    let c=j%2?pick(glaze):pick(brick)
    for(let i=0;i<floors;i++){
     const cw=w*(1-.26*(i>6)),level=h/floors
     b.box(0,(i+.5)*level,0,cw,level-.024,cw,c,'Paint',.061)
     b.box(0,(i+.789)*level,cw*.495,cw+.066,.219,.126,cream,'Oak')
     for(let q=-1;q<=1;q++)b.box(q*cw*.305,(i+.389)*level,cw*.502,cw*.174,level*.452,.121,q===0&&i%3===1?'#ffda77':bay,q===0&&i%3===1?'Lite':'Paint')
    }
   })
  }
  for(let j=0;j<118;j++){
   let t=2.4*j,r=[8.137,11.765,19.19,24.183,27.057,29.211][j%6]
   let x=sin(t)*r,z=cos(t)*r,h=rnd(.497,1.879)
   k.tube(x,1+h*.5,z,.126,.151,h,cocoa,'Oak',0,7)
   k.ball(x,h+1,z,.661,.861,.661,pick(['#29675c','#c9913e','#45845a','#338679','#7ab657']),'Felt',0,9)
  }
  // Roof positions are used directly by the flight collision test.
  for(let [i,angle,top,w,d] of [[0,.981,12.391,4.221,4.923],[1,2.113,13.08,5.019,3.44],[2,3.986,13.527,4.651,4.562],[3,5.264,12.674,5.741,4.221]]){
   let x=21.62*sin(angle),z=21.62*cos(angle)
   this.roofs.push({angle,top,w,d,x,z})
   k.at(x,.972,z,angle,b=>{
    townhouse(b,0,0,w,top-1.301,d,brick[i],i*3,true)
    for(let side of [-1,1]){
     for(let dx of [-1,1]){
      b.box(dx*(w*.5+.1),top-2.023,d*.393*side,.32,1.512,.214,crimson,'Paint',.044)
      b.ball(dx*(w*.5+.1),top-1.223,d*.393*side,.189,.189,.189,'#ffae33','Lite',0,9)
     }
     for(let j=0;j<2;j++)for(let v of [-1,1]){
      const y=top-2.511-j*.802
      b.box(side*(w*.5+.181),y,v*.33,.135,.191,.821,sun,'Lite',.023,[v*.648,0,0])
     }
    }
    for(let j=-1;j<2;j++)b.box(j*w*.251,top-.986,0,w*.168,.043,1.177,cream,'Paper',.012)
   })
  }
  k.end()
  this.trams=[]
  for(let i=0;i<7;i++){
   let car=group(this.root),b=new Kit(car)
   b.box(0,.286,0,1.991,.572,.847,tones[i%tones.length],'Paint',.144)
   b.box(.237,.814,0,1.384,.456,.742,shell,'Paint',.08)
   for(let s of [-1,1]){
    for(let j=0;j<2;j++)b.box(-.111+j*.683,.796,.382*s,.47,.268,.066,bay,'Paint',.041)
    for(let q of [-1,1])b.tube(q*.604,.172,s*.402,.212,.212,.173,shadow,'Paint',front,11)
   }
   b.end();this.trams.push(car)
  }
 }
 tick(t){
  this.trams.forEach((car,i)=>{
   const a=t*(i%2?-.176:.279)+i*2.4,r=i%2?25.811:17.581
   car.position.set(sin(a)*r,1.557,cos(a)*r);car.rotation.y=a
  })
 }
 test(a){
  const {r,g}=a,y=a.base+r.y
  let p=r.f.at(r.x,r.y)
  for(let ob of this.roofs){
   const {angle,w,d,top}=ob
   const x=p.x-ob.x,z=p.z-ob.z
   const along=x*cos(angle)-z*sin(angle),over=x*sin(angle)+z*cos(angle)
   const h=y-top-.603
   if(h<0&&abs(along)<w*.5+.581&&abs(over)<d*.5+.621){
    r.crash('Watch the rooftops!');return
   }
   const change=a.delta(angle*a.radius)
   const lead=(change-Math.sign(a.spin)*(w*.5+.581))/a.spin
   if(abs(a.spin)<.6||lead<0||lead>1.038||h>1.321||abs(change)<w*.5)continue
   const ui=g.ui,c=ui.c,s=ui.s
   const pt=r.view.project(V(ob.x,top+1.1,ob.z))
   c.save();c.translate(clamp(pt.x,39*s,ui.w-39*s),clamp(pt.y,148*s,ui.h-133*s));c.scale(s,s)
   c.globalAlpha=range(1.086,.721,lead)*range(1.31,.116,h)
   c.lineWidth=4.61;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#ffdb5f'
   c.shadowBlur=6*s;c.shadowColor='#5e271f'
   for(let j=0;j<2;j++){
    let q=-j*12-sin(g.time*9.161) * 3
    c.beginPath();c.moveTo(-13,q);c.lineTo(0,q-9);c.lineTo(13,q);c.stroke()
   }
   c.restore()
  }
 }
}
