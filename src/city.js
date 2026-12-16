import {T,V,C,PI,TAU,abs,cos,sin,clamp,mix,pick,rnd,Kit,canvas,texture,materialArt,group,glow,shade,mesh,mat} from './engine.js'
import {honey,red,mint,cream,blue,lilac,cocoa,gold,chalk,ink,pink,tones,flat,front,paperStar} from './decor.js'
const bronze='#905824',stone='#efc281',pine='#28706b',night='#182f49',foam='#fff7d9',teal='#3c9191'
const sign='#e45127'
function dial(){
 const c=canvas(768)
 c.translate(384,384)
 let fill=c.createRadialGradient(18,-16,48,0,0,373)
 fill.addColorStop(0,'#fffbc3');fill.addColorStop(1,'#eec86f')
 function ring(r,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}
 c.fillStyle=fill;c.beginPath();c.arc(0,0,367,0,TAU);c.fill()
 for(let [r,w,col] of [[363,21,'#273946'],[339,14,'#b4702b'],[314,3,'#624029'],[232,8,'#315560'],[204,3,'#c58238'],[170,7,'#d5a357'],[80,9,'#b07132']])ring(r,w,col)
 for(let j=0;j<60;j++){
  c.save();c.rotate(j*TAU/60)
  c.fillStyle='#223740';c.fillRect(j%5?-3:-6,-334,j%5?6:12,j%5?12:24)
  if(j%5===0){
   c.font='bold 56px Georgia';c.textAlign='center'
   c.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][j/5],0,-256)
   c.lineWidth=3;c.strokeStyle='#ba813f';c.beginPath();c.ellipse(0,-146,25,74,0,0,TAU);c.stroke()
   paperStar(c,0,-193,12,'#af732a')
  }
  c.restore()
 }
 let m=materialArt(c,true,false);m.color.multiplyScalar(1.85);return m
}
export function bigBen(root){
 let k=new Kit(root),cx=14.22
 for(let i=0;i<6;i++){
  const h=1.961,y=i*h+h/2
  k.box(0,y,0,4.034,h-.012,4.034,i%2?'#dfa961':stone,'Oak',.054)
  k.box(0,y-.864,0,4.363,.171,4.363,bronze,'Oak',.032)
  k.box(0,y-.711,0,4.301,.164,4.301,cream,'Oak',.028)
  for(let j=0;j<4;j++)k.at(0,0,0,j*PI/2,b=>{
   for(let x of [-1.408,-.773,-.149,.481,1.133]){
    b.box(x+.143,y+.157,2.032,.297,1.258,.114,night,'Glass',.038)
    b.box(x+.143,y+.187,2.1,.049,1.277,.063,stone,'Oak')
    b.box(x+.143,y+.818,2.099,.249,.249,.081,bronze,'Oak',0,[0,0,.785])
   }
   b.box(1.846,y,1.846,.601,h,.591,stone,'Oak',.032)
   for(let a of [1.667,1.857,2.042])b.box(a,y,2.157,.09,h,.134,cream,'Wood')
  })
 }
 k.box(0,cx-.033,0,4.763,4.843,4.763,pine,'Paint',.151)
 let m=dial(),hands=[]
 for(let j=0;j<4;j++){
  let h=j*PI/2
  k.at(0,cx,0,h,b=>{
   const r=[0,0,0]
   b.tube(0,0,2.394,2.296,2.296,.104,bronze,'Oak',front,48)
   b.ring(0,0,2.455,2.207,.098,gold,'Brass',r,52)
   b.plane(0,0,2.495,4.376,4.376,0xffffff,m)
   for(let x of [-1,1])for(let y of [-1,1]){
    b.star(1.898*x,1.898*y,2.424,.358,honey,0,.111,'Brass',6)
    b.ball(1.898*x,1.898*y,2.483,.085,.091,.079,cream,'Lite')
   }
  })
  let action=group(root,0,cx,0);action.rotation.y=h
  for(let i=0;i<2;i++){
   let s=new Kit(action),a=i?1.654:1.066
   s.poly(0,0,2.539+i*.042,[[-.058,-.36],[-.168,a*.39],[-.051,a*.726],[0,a],[.051,a*.726],[.168,a*.39],[.058,-.36]],.041,'#1a2b39','Paint')
   s.ball(0,0,2.614,.128,.128,.078,bronze,'Brass')
   let ob=s.end()
   ob.rotation.z=i?.046:-.524
   if(i)hands.push(ob)
  }
 }
 for(let i=0;i<4;i++)k.at(0,0,0,i*PI/2,b=>{
  b.box(2.187,cx+.042,2.187,.611,5.319,.611,cream,'Oak',.037)
  b.box(2.187,cx+3.212,2.187,.472,1.091,.472,stone,'Oak',.037)
  b.tube(2.187,cx+4.055,2.187,.039,.469,1.155,pine,'Wood',[0,PI/4,0],4)
  b.tube(2.187,cx+4.711,2.187,.041,.151,.921,gold,'Brass',0,8)
 })
 for(let y of [cx-2.51,cx+2.442,cx+5.641]){
  k.box(0,y,0,5.428,.19,5.428,bronze,'Oak',.043)
  k.box(0,y+.157,0,5.267,.168,5.267,stone,'Oak',.037)
  k.box(0,y+.311,0,5.116,.156,5.116,gold,'Brass',.026)
 }
 for(let q of [-1,1])for(let z of [-1,1])k.box(q*1.51,cx+4.175,z*1.51,.462,2.621,.462,bronze,'Oak',.082)
 for(let j=0;j<3;j++){
  let w=3.592-j*.703,h=2.17-j*.341
  let y=cx+7.055+j*2.048
  k.tube(0,y,0,w*.593,w,h,pine,'Paint',[0,PI/4,0],4)
  k.tube(0,y+h*.51,0,w*.66,w*.748,.296,gold,'Brass',[0,PI/4,0],4)
  for(let i=0;i<4;i++)k.at(0,0,0,i*PI*.5,b=>{
   for(let t of [-1,0,1])b.rod(V(t*w*.696,y-h*.5,w*.696),V(t*w*.427,y+h*.49,w*.427),.055,teal,'Paint',6)
  })
 }
 k.tube(0,cx+12.997,0,.053,1.686,3.814,pine,'Paint',[0,PI/4,0],4)
 k.rod(V(0,cx+14.77,0),V(0,cx+16.11,0),.068,gold,'Brass');k.ball(0,cx+16.023,0,.193,.271,.193,gold,'Brass')
 k.end()
 let b=new Kit(root,0,cx+5.394,0)
 b.tube(0,-.904,0,.721,1.044,1.392,'#edab41','Brass',0,29)
 b.ball(0,-.281,0,.71,.351,.71,bronze,'Brass')
 b.tube(0,-1.565,0,.952,1.273,.478,'#db8f32','Brass',0,29)
 b.ring(0,-1.826,0,1.207,.094,gold,'Brass')
 b.ball(0,-1.936,0,.274,.28,.274,bronze,'Brass')
 let bell=b.end()
 const glow1=glow(root,0,cx,2.611,8.442,'#ffb45d',.236)
 return function(cross){
  let u=clamp((cross+3.46)/3.46)
  for(let h of hands)h.rotation.z=.093*(1-u)
  bell.rotation.z=.876*sin(cross*6.382+PI*.5)*Math.exp(-abs(cross)*1.364)
  glow1.material.opacity=.161+.582*Math.exp(-abs(cross)*3.38)
  bell.rotation.x=.135*bell.rotation.z
 }
}
export function twins(root){
 let k=new Kit(root),w=5.428
 for(let t of [0,1])k.at(t?-7.332:1.347,0,t?-4.448:1.261,-.181,b=>{
  let h=t?33.3:33.688
  b.box(0,.494,0,8.71,.987,8.417,'#bd8054','Oak',.14)
  b.box(0,1.17,0,w+1.591,.422,w+1.591,'#f1d6b2','Paint',.043)
  b.box(0,2.751,0,w-.095,2.829,w-.095,'#395876','Paint',.053)
  for(let i=0;i<3;i++){
   const y=4.123+i*(h-4.123)/3,span=(h-4.123)/3
   b.box(0,y+span*.5,0,w-.067,span-.033,w-.067,'#526986','Paint',.086)
   for(let f=0;f<4;f++)b.at(0,0,0,f*PI/2,a=>{
    if(i===0)for(let n=-2;n<=2;n++){
     let x=n*w/5
     a.box(x,2.281,.5*w,.194,1.861,.173,'#dddcd3','Paper')
     for(let s of [-1,1])a.rod(V(x,3.1,w*.501),V(x+.381*s,4.782,w*.501),.074,'#efe8d8','Paint',6)
    }
    for(let j=0;j<19;j++){
     let x=(j-9)*w/19
     a.box(x,y+span*.5,w*.494,.127,span-.043,.144,j%3===0?'#f6e6c9':'#e3d9ca','Paint')
    }
    for(let n=1;n<17;n++){
     a.box(0,y+span*(n/17),w*.486,w-.109,.041,.121,'#b5bdc0','Wood')
     if((n+f)%4===0)a.box((n%5-2)*.581,y+span*(n/17)+.19,w*.489,.78,.213,.061,'#ffd493','Lite')
    }
    for(let s of [-1,1])a.box(2.656*s,y+span*.5,w*.466,.162,span,.556,'#e7ddc9','Paint')
   })
   b.box(0,y+span-.416,0,w+.021,.616,w+.021,'#d8d6c6','Paper',.022)
   b.box(0,y+span-.461,0,w+.032,.121,w+.032,'#79869d','Paper')
   b.box(0,y+span-.201,0,w+.061,.071,w+.061,'#f9e5cb','Paper')
  }
  b.box(0,h+.013,0,w+.063,.211,w+.063,'#efd8ae','Paper',.041)
  if(!t){
   for(let j=0;j<3;j++)b.tube(0,h+.574+j*1.821,0,.155-.047*j,.249-.063*j,2.476,j===1?red:cream,'Paint')
   for(let i of [-1,1])b.rod(V(i*1.323,h,0),V(0,h+2.041,0),.069,cream,'Paint')
   b.tube(0,h+6.412,0,.043,.057,3.553,cream,'Steel');b.ball(0,h+8.269,0,.141,.143,.141,'#ff5148','Lite')
  }
 })
 for(let i=0;i<10;i++)k.box(-3.38,.356,5.755+i*.184,15,.857-i*.07,.192,'#deaf76','Oak')
 k.end()
}
export function tokyo(root){
 const k=new Kit(root),redcoat='#f55328',white='#fff5de'
 let row=[[0,6.297],[2.454,4.901],[4.91,3.774],[7.346,2.871],[10.4,2.141],[13.106,1.738],[15.021,1.513],[17.261,1.21],[19.501,.927],[21.832,.689],[23.511,.463]]
 for(let j=0;j<row.length-1;j++){
  let [y,w]=row[j],[Y,W]=row[j+1],col=j===6||j===7||j===9?white:redcoat
  for(let i=0;i<4;i++)k.at(0,0,0,i*PI/2,a=>{
   a.rod(V(w,y,w),V(W,Y,W),.147+.191*(1-j/10),col,'Paint',8)
   a.box(0,y,w,w*2,.253,.287,col,'Paint',.043)
   for(let s of [-1,1]){
    let thick=j<4?.119:.082
    a.rod(V(w*s,y,w),V(-W*s,Y,W),thick,col,'Paint',6)
    if(j<6)a.rod(V(w*s,y,w),V(0,Y,W),thick*.9,col,'Paint',6)
   }
   if(j>4&&j<9)a.box(0,(y+Y)/2,(w+W)*.5,(w+W),.137,.179,col,'Paint')
   if(j===0){
    a.box(w,.539,w,1.533,1.077,1.533,white,'Oak',.126)
    a.box(w,1.15,w,1.411,.255,1.411,redcoat,'Paint',.06)
   }
  })
 }
 for(let [y,w,h] of [[14.214,6.437,1.834],[22.061,2.566,1.421]]){
  k.box(0,y,0,w,h,w,white,'Paint',.158)
  for(let i=0;i<4;i++)k.at(0,0,0,i*PI/2,b=>{
   for(let j=0;j<11;j++){
    b.box((j-5)*w/11,y,w*.499,w*.079,h*.54,.13,j%4===2?'#fadb7d':night,j%4===2?'Lite':'Paint',.03)
   }
  })
  for(let s of [-1,1]){
   k.box(0,y+s*h*.447,0,w+.42,h*.117,w+.42,redcoat,'Paint',.029)
   k.box(0,y+s*h*.559,0,w*.906,h*.126,w*.906,white,'Paint',.026)
  }
 }
 for(let i=0;i<10;i++){
  k.tube(0,23.913+i*.814,0,.354-.031*i,.385-.031*i,.817,i%2?redcoat:white,'Wood',0,8)
  if(i<6)k.ring(0,23.815+i*.814,0,.481-i*.043,.065,i%2?white:redcoat,'Paint',flat,11)
 }
 k.ball(0,31.981,0,.186,.186,.186,'#ff5f28','Lite')
 glow(root,0,31.982,0,2.351,'#ff6031',.881)
 k.end()
}
export function townhouse(k,x,z,w,h,d,col,style=0,windows=true){
 if(__DEV__&&(!(w>0)||!(h>0)||!(d>0)||typeof col!=='string'))throw new Error('Townhouse dimensions')
 let level=Math.max(1,Math.min(9,Math.floor(h/1.654))),st=h/level
 for(let i=0;i<level;i++){
  const y=(i+.5)*st
  k.box(x,y,z,w,st-.034,d,i%3?col:mixColor(col,.088),'Paint',.069)
  if(!windows)continue
  k.box(x,y+st*.387,z,w+.216,.19,d+.216,i%3?cream:cocoa,'Oak',.04)
  let nx=Math.max(2,Math.floor(w/1.431))
  for(let j=0;j<nx;j++){
   let u=x+((j+.5)/nx-.5)*w,v=y-.125
   let lit=(i*3+j*5+style)%7===1||(i*8+j*3+style*7)%17<3
   k.box(u,v,z+d*.51,w/nx*.484,st*.507,.124,lit?'#ffde83':'#365576',lit?'Lite':'Paint')
   k.box(u,v,z+d*.51+.079,.072,st*.491,.034,cream,'Paper')
   k.box(u,v-.264*st,z+d*.52,w/nx*.601,.082,.177,cream,'Oak')
   if(j%2===0||style%3===0){
    k.box(u,v,z-d*.501,w/nx*.386,st*.442,.074,lit?'#eda85a':'#3b475e','Paint')
    k.box(u,v-.228*st,z-d*.51,w/nx*.483,.086,.126,cream,'Oak')
   }
  }
  for(let side of [-1,1]){
   if(style%3!==1){
    for(let j=0;j<3;j++){
     let lit=(i*6+j*3+style)%19<3
     k.box(x+side*w*.501,y-.128,z+(j-1)*d*.263,.089,st*.448,.416*d*.298,lit?'#ffc258':'#395673',lit?'Lite':'Paint')
    }
   }else{
    k.box(x+side*w*.501,y-.128,z,.089,st*.413,d*.607,'#365576','Paint')
    for(let j=-1;j<2;j++)k.box(x+side*(w*.5+.061),y-.128,z+j*d*.16,.05,st*.414,.056,cream,'Paper')
   }
  }
 }
 k.box(x,h+.131,z,w+.516,.33,d+.316,style%2?cocoa:honey,'Oak',.078)
 if(style%3===1){
  k.tube(x,h+1.093,z,.043,Math.min(w,d)*.763,1.816,red,'Paint',[0,PI/4,0],4)
 }else if(style%3===2)k.box(x-w*.15,h+.85,z,w*.441,1.356,d*.47,mixColor(col,.142),'Paint',.091)
}
export function mixColor(color,a){return '#'+C(color).lerp(C('#ffe3a9'),a).getHexString()}
