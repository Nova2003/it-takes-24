import {T,V,Y,C,PI,TAU,cos,sin,rnd,pick,abs,clamp,mix,range,dec,resetSeed,group,Kit,canvas,texture,mat,mesh,glow,shade,axis,glowmat} from './engine.js'
import {honey,red,mint,lilac,cream,gold,blue,pink,tan,chalk,cocoa,ink,tones,flat,front,woodSheet,runner,cutieSign,book,button,yarnBall,reel,caseBox,cookie,ruler,bunting,garland,motes,rays,windowPane,paperStar,ellipse,patchShadow} from './decor.js'
import {decal,poster,print,cloud,pencil,cup,alarm,lamp,housePlant,quilt,wallpaper} from './scenic.js'

export const top=13.524
export const wallHit=V(-2.288,22.641,-42.754)
export const cupBase=V(43.242,top,-25.106)
export const cupHit=cupBase.clone().add(V(-2.059,4.341,.019))
const walls='#b8caca',ivory='#f9deb0',chestnut='#83472e',ocean='#235883',ruby='#d35045',linen='#f2dab6'
const blockColors=['#69aaaa','#384e93','#d55f47','#ffd665','#844b91','#dc7b8a','#5e8a53']
function cd(k,x,y,z,w,d,h,col,shell){
 k.box(x,y+h*.5,z,w,h,d,col,'Oak',.13)
 for(let i=0;i<3;i++){
  let v=(i+.5)*h/3
  k.box(x,y+v,z+d*.5,w-.62,h/3-.19,.194,shell,'Paint',.099)
  for(let t of [-1,1]){
   k.tube(x+t*w*.342,y+v,z+d*.5+.277,.279,.248,.416,cocoa,'Oak',front)
   k.ball(x+t*w*.342,y+v,z+d*.5+.492,.368,.382,.164,gold,'Brass')
  }
 }
}
function cabinet(k,x,y,z,w,d,h,yaw,mode=0){
 k.at(x,y,z,yaw,b=>{
  b.box(0,h*.5,0,w,h,d,'#7e4531','Oak',.146)
  b.box(0,h*.5,d*.502,w-.294,h-.25,.136,'#503047','Linen')
  for(let s of [-1,1]){
   b.box((w*.5-.36)*s,h*.5,d*.566,.712,h,1.736,'#c68956','Oak',.09)
   b.box(0,h*(s<0?.021:.978),d*.098,w+.761,.819,d+2.66,'#d29458','Oak',.148)
  }
  let height=(h-1.93)/3
  for(let j=0;j<3;j++){
   let shelf=1.236+j*height
   b.box(0,shelf-.228,d*.5,w-.58,.407,2.545,'#bd754d','Oak',.056)
   let x=-w*.5+.836
   if((mode+j)%3===1){
    for(let i of [-1,1]){
     b.box(i*w*.221,shelf+height*.325,d*.47,w*.372,height*.666,d*.42,i===1?'#b95965':'#559399','Linen',.23)
     b.box(i*w*.221,shelf+height*.633,d*.47,w*.381,.531,d*.47,i===1?'#efad78':'#98bfac','Linen',.133)
     b.box(i*w*.221,shelf+height*.339,d*.689,2.545,1.253,.129,'#ffe9ae','Paper',.05)
     b.star(i*w*.221,shelf+height*.337,d*.72,.489,i<0?ocean:ruby,0,.176)
    }
    continue
   }
   while(x<w*.5-1.994){
    let v=rnd(1.014,1.952),t=rnd(.577,.889)*height,c=pick(blockColors)
    let middle=x+v*.5
    b.box(middle,shelf+t*.5,d*.421,v,t,d*.428,c,'Linen',.112)
    b.box(middle,shelf+t*.661,d*.638,v*.714,t*.4,.046,'#e8c895','Paper',.02)
    b.box(middle,shelf+t*.68,d*.649,v*.569,t*.314,.041,c,'Paper')
    b.star(middle,shelf+t*.694,d*.677,v*.215,cream,0,.093)
    for(let q of [.131,.191,.903])b.box(middle,shelf+t*q,d*.638,v*.864,.108,.06,gold,'Paint')
    x+=v+.041
   }
  }
 })
}
function bed(k,root){
 // Headboard and turned wood spindles on the left side of the room.
 let x=-36.34,z=-11.381
 k.at(x,0,z,0,b=>{
  b.box(0,6.037,0,21,2.782,39.85,'#efcf90','Oak',.507)
  b.box(0,8.246,0,20.65,3.463,39.583,'#ffeddb','Linen',1.434)
  b.box(.29,10.566,-14.28,15.256,2.568,8.241,'#f1e9d8','Linen',1.277,[-.114,.107,0])
  b.box(-2.78,11.942,-14.119,9.276,1.971,6.876,'#f2a3a6','Linen',.941,[.176,-.313,.051])
  for(let s of [-1,1])for(let t of [-1,1]){
   let a=10.452*s,q=19.711*t,h=t>0?12.887:16.871
   b.tube(a,h*.5,q,.533,.697,h,ivory,'Oak',0,18)
   for(let v of [.953,4.875,h-1.292,h-.273])b.tube(a,v,q,.824,.808,.336,'#f2cd94','Wood',0,19)
   b.ball(a,h+.458,q,.934,1.076,.934,'#ffebbc','Oak')
  }
  for(let t of [-1,1]){
   let q=t*19.773,h=t>0?11.505:14.47
   let points=[]
   for(let j=-7;j<=7;j++){
    let nx=j*1.473,y=h+1.38*cos(nx*.15)
    points.push(V(nx,y,q))
    b.tube(nx,(y+6.06)*.5,q,.245,.233,y-6.082,'#ffe3ad','Oak',0,11)
   }
   b.rope(points,.519,ivory,'Oak',42,12)
  }
 })
 quilt(root,-34.273,10.14,-6.337,25.479,29.046)
 patchShadow(k,x,.045,z,29.4,49)
 cd(k,-39.863,0,-36.657,13.691,7.811,9.16,ivory,'#dd8768')
 alarm(k,-36.526,9.168,-36.174,1.611,.44)
 lamp(k,-43.051,9.185,-36.643,1.418,.025,mint)
}
function rug(){
 return decal('flightCarpet',1600,1024,(c,w,h)=>{
  c.fillStyle='#26878e';c.fillRect(0,0,w,h)
  for(let i=0;i<h;i+=4){c.fillStyle=i%8?'#fff8c918':'#351c4419';c.fillRect(0,i,w,2.11)}
  for(let j=0;j<w;j+=5){c.fillStyle=j%10?'#fff8c918':'#351c4419';c.fillRect(j,0,2.367,h)}
  for(let i=1;i<4;i++){
   c.strokeStyle='#ffefae83';c.lineWidth=i%2?8:2.91;c.strokeRect(i*23,i*23,w-i*46,h-i*46)
  }
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
   let x=108+233*i,y=97+j*211
   c.fillStyle=['#e49e4d','#da6768','#c4a0df','#57b7a1','#607fc4'][(i+j*2)%5]
   c.beginPath();c.roundRect(x,y,211,192,27);c.fill()
   if(i%2===j%2)paperStar(c,x+103,y+91,67,'#fff0d3a9',.145)
   else{c.font='900 129px Georgia';c.fillStyle='#fff0d3a9';c.fillText('ABCDE'[i%5],x+62,y+131)}
  }
 })
}
function sandbox(k,root){
 k.box(2,.096,9,51,.183,36,'#2b747f','Linen',.068)
 k.plane(2,.202,9,50.942,35.896,0xffffff,rug(),flat)
 // A winding toy railway beneath the flight path.
 for(let side of [-1,1]){
  let pts=[]
  for(let i=0;i<92;i++){
   let a=i*TAU/92;pts.push(V(3.6+(16.44+side*.395)*cos(a),.394,8.367+(12.675+side*.414)*sin(a)))
   if(side>0)k.box(3.6+16.44*cos(a),.26,8.367+12.675*sin(a),1.569,.104,.391,'#8e5434','Oak',.041,-a)
  }
  k.rope(pts,.084,'#db8960','Steel',166,6,true)
 }
 for(let i=0;i<4;i++){
  let a=.339+i*.25,u=3.6+16.44*cos(a),z=8.367+12.675*sin(a)
  k.at(u,.52,z,-a,b=>{
   b.box(0,.56,0,1.59,.368,2.941,mint,'Paint',.076)
   for(let s of [-1,1])for(let j of [-1,1])b.tube(s*.613,.238,j*.912,.397,.397,.416,'#6d2f2c','Oak',[0,0,PI*.5],18)
   b.box(0,1.363,0,1.542,1.448,2.655,i%2?red:blue,'Paint',.072)
   for(let s of [-1,1])b.box(s*.791,1.523,0,.066,.623,1.959,ivory,'Paper',.028)
   b.box(0,2.18,0,1.88,.317,2.879,honey,'Oak',.071)
   if(!i){b.tube(0,2.781,-.686,.353,.291,1.115,tan,'Paint');b.ring(0,3.311,-.684,.337,.082,gold,'Brass')}
  })
 }
 for(let [x,z,h,r] of [[-15.732,30.42,4,2.02],[-12.462,30.244,2,2.22],[32.872,26.736,5,2.08],[35.316,7.486,3,1.77],[17.579,-9.41,3,2.32],[-28.21,14.1,3,1.756],[-22.737,13.29,4,2.067],[25.573,28.54,2,1.77],[9.684,35.752,4,2.23]]){
  for(let i=0;i<h;i++){
   k.at(x,i*r+.202,z,.12*i+.13,b=>{
    b.box(0,r*.497,0,r,r,r,pick(blockColors),'Paint',.089)
    for(let j of [0,1,2,3])b.at(0,r*.5,0,j*PI/2,a=>{
     a.box(0,0,r*.508,.75*r,.72*r,.043,ivory,'Oak')
     a.star(0,0,r*.527,r*.28,blockColors[(j+i)%7],0,.088)
    })
   })
  }
  patchShadow(k,x,.237,z,r*2.45,r*2)
 }
 // Scattered balls, toy storage and wooden spinning tops
 for(let i=0;i<42;i++){
  let x=rnd(-28,39),z=rnd(16.227,34.41),s=rnd(.341,1.537)
  k.ball(x,s+.131,z,s,s,s,pick(tones),'Wax',0,19)
  if(i%3===0)k.ring(x,s+.131,z,s,.074,cream,'Thread',[.641,0,.235],24)
  patchShadow(k,x,.214,z,s*3.049,s*2.62)
 }
 for(let [x,z,sz] of [[-18.681,-9.603,2.48],[36.644,-4.742,1.939],[18.918,30.77,2.266],[-20.449,21.773,1.556]]){
  k.at(x,.209,z,.461,b=>{
   for(let t of [0,1,2,3,4,5,6])b.tube(0,.291+t*.296,0,1.131-t*.117,1.19-t*.114,.273,tones[t],'Paint')
   b.ball(0,2.446,0,.302,.367,.309,red,'Paint')
  },sz)
 }
}
function skyRoom(k,root){
 k.shadows=false
 k.box(0,-.347,0,122,.64,98,'#ba794f','Oak')
 for(let i of [-1,1])for(let j of [-1,1])k.plane(29*i,.002,22*j,58,44,0xffffff,woodSheet(),flat)
 for(let [x,z,yaw,len] of [[0,-43,0,114],[57,0,-PI/2,86],[0,43,PI,114],[-57,0,PI/2,86]]){
  k.at(x,0,z,yaw,a=>{
   a.box(0,24,-.33,len,48,.616,'#5e7c9c','Wall')
   for(let s of [-1,1])a.plane(s*len*.25,21,0,len*.5,42,0xffffff,wallpaper())
   for(let u of [1.592,35.844])a.box(0,u,.126,len,.772,.747,'#f8d09b','Oak',.101)
   for(let j=0;j<9;j++){
    a.box((j-4)*len/9,1.013,.159,len/9-.117,1.949,.383,'#f0d9b5','Oak')
    if(j%2===1)cloud(a,(j-4)*len/9,33.712,.24,rnd(4.552,7.345),'#b7d6d2')
   }
  })
 }
 for(let i=-17;i<=17;i++){
  k.box(i*3.5,43.713,0,3.488,.39,91,i%2?'#caa773':'#b58e5f','Oak',.177)
  if(i%5===0)k.box(i*3.5,42.811,0,.976,1.638,93,'#80503d','Oak',.143)
 }
 for(let i=-3;i<=3;i++)k.box(0,42.356,i*14.6,119,1.249,1.12,'#975e3d','Oak',.09)
 windowPane(k,root,-55.692,20.046,-9.692,32,26.442,PI*.5)
 windowPane(k,root,-55.693,19.348,26.706,24.7,24.913,PI*.5)
 windowPane(k,root,19.748,27.45,-42.474,24.311,22.731,0)
 for(let i of [-1,1]){
  let z=-8.81+i*16.229
  for(let j=0;j<11;j++){
   let x=-54.171+.291*cos(j*1.421),d=j*.557*i
   k.tube(x,19,z+d,.521,.664,31.427,j%2?'#cb715e':'#e78369','Linen',0,12)
  }
  k.box(-53.671,19,z+2.39*i,.37,1.214,6.883,honey,'Linen',.152)
 }
 // A tall central door with a round brass handle.
 k.at(56.213,0,25.312,-PI/2,b=>{
  b.box(0,16,0,17,32,.911,'#f8d9ac','Oak',.164)
  b.box(0,15.33,.484,15.557,30.364,.128,'#ac5e4a','Oak')
  for(let s of [-1,1])for(let j of [0,1]){
   b.box(s*3.734,7.721+15.24*j,.684,6.364,12.793,.293,'#d38c60','Oak',.076)
   b.box(s*3.734,7.721+15.24*j,.91,5.49,11.86,.328,'#c67653','Oak',.081)
  }
  b.ball(-6.001,14.02,1.022,.823,.841,.911,gold,'Brass')
 })
 for(let [x,y,z,w,id,t,a] of [[-38.026,24.52,-42.28,9.833,1,.084,0],[-26.352,25.781,-42.279,8.59,4,-.112,0],[1.29,26.807,-42.281,7.313,3,.116,0],[43.37,26.55,-42.275,10.635,0,-.032,0],[56.591,29,-3.117,10.121,5,.088,-PI*.5],[56.64,25,8.313,7.419,2,-.122,-PI*.5],[-2.614,29.687,42.674,8.629,4,.09,PI],[-31.729,25.666,42.647,11.426,5,-.037,PI],[21.413,28.431,42.119,9.671,1,-.046,PI],[-56.39,23.613,-35.152,8.199,3,.065,PI/2]]){
  poster(k,x,y,z,w,id,t,a)
 }
 bunting(k,V(-53,35.614,-36.628),V(5.761,36.339,-38.613),17,5.265)
 bunting(k,V(54.491,31.79,-34.117),V(52.118,34.473,34.911),21,6.137)
 bunting(k,V(-48.322,33.04,39.117),V(41.342,37.18,38.72),25,5.545)
}
function mobiles(k,root){
 let glows=[]
 for(let [x,y,z,r] of [[-21,27,5,1.629],[16.366,27.561,13.176,2.351],[6.33,29.781,-6.78,2.061],[33.22,25.39,-11.1,1.479],[-29.117,28,-12.86,2.394],[-9.841,19.532,32.221,1.851],[39.428,27.61,21.372,1.971]]){
  k.rod(V(x,y,z),V(x,43.54,z),.026,'#f0b46e','Thread')
  k.at(x,y,z,r,a=>{
   a.box(0,0,0,1.19,.746,.974,'#bc6037','Linen',.122)
   for(let j of [-1,1])for(let s of [-1,1])a.rod(V(.517*j,.324,.437*s),V(.946*j,2.411,.88*s),.028,cream,'Thread',6)
   a.ball(0,3.13,0,1.715,2.165,1.736,cream,'Linen',0,26)
   let col=pick([red,mint,pink,lilac,'#f6ac27'])
   for(let j=0;j<8;j++){
    let u=j*TAU/8
    a.ball(cos(u)*.899,3.13,sin(u)*.904,.927,2.029,.652,j%2?col:cream,'Linen',-u,17)
   }
   a.tube(0,1.314,0,.853,.612,.612,gold,'Paint')
   a.star(0,0,.522,.317,cream,0,.041)
  },r)
 }
 for(let [a,b,q] of [[V(-47,17,18),V(-12,23.1,32.713),5.43],[V(-33.287,19.363,-6.58),V(4.53,23.94,28.961),3.14],[V(-9.147,26.217,-37.289),V(43.942,31,-35.917),4.513],[V(44.86,23.314,-38.463),V(49,24.211,28.142),6.77],[V(6.207,26.773,32.711),V(42.84,25.23,2.113),7.817]]){
  let pts=[]
  for(let j=0;j<8;j++)pts.push(a.clone().lerp(b,j/7).add(V(0,-sin(j*PI/7)*q,0)))
  glows.push(...garland(k,root,pts,Math.ceil(a.distanceTo(b)/1.86),['#ffb9ea','#ffe185','#ff975c','#a3baff'],.148,true))
 }
 return glows
}
export function classroom(view){
 resetSeed(259733)
 let root=group(view.scene);root.name='Rose’s bedroom'
 let k=new Kit(root)
 skyRoom(k,root);k.end()
 k=new Kit(root)
 cabinet(k,-3.243,0,39.16,28,6.215,21.332,PI)
 cabinet(k,51.615,0,-15.007,23.51,7.18,22.719,-PI/2,1)
 cabinet(k,26.121,0,38.937,21.47,6.256,19.703,PI,2)
 cd(k,-36.14,0,35.934,24.557,9.143,9.71,'#d29765','#b76e46')
 housePlant(k,37.645,0,32.182,4.373)
 housePlant(k,44.524,0,12.881,2.809)
 alarm(k,23.72,19.702,39.772,1.702,-2.792)
 bed(k,root)
 sandbox(k,root)
 k.end()
 let work=new Kit(root)
 work.box(13.32,top-.602,-31.454,65.591,1.199,22.683,'#ba7445','Oak',.231)
 work.plane(13.32,top,-31.454,65.331,22.394,0xffffff,woodSheet(),flat)
 work.box(13.32,top-.451,-20.081,65.435,.764,.287,'#df954d','Oak',.121)
 cd(work,36.714,0,-31.267,14.146,20.86,top-1.121,'#e5be80','#efa668')
 cd(work,-9.714,0,-31.267,13.166,20.86,top-1.121,'#e5be80','#e8a477')
 lamp(work,-15.982,top,-34.717,2.023,.181,'#df603c')
 alarm(work,34.533,top,-38.464,1.561,-.31)
 housePlant(work,43.275,top,-38.894,2.614)
 // A drawing pad and a row of pencils under the path.
 work.at(6.938,top,-27.976,-.027,b=>{
  b.box(0,.135,0,14.123,.262,11.655,'#d15a4a','Linen',.071)
  b.box(0,.34,0,13.61,.285,11.31,'#fff1cb','Paper',.077)
  b.plane(0,.494,0,8.712,10.8,0xffffff,print(6),flat)
  for(let j=0;j<15;j++)b.ring(-6.626,.421,(j-7)*.719,.373,.042,gold,'Steel',[0,0,0],14)
 })
 for(let i=0;i<7;i++)pencil(work,16.57,top+.246,-23.194-i*.788,9.147,.226,tones[i],-.02,-1.448+.231*sin(i))
 for(let j=0;j<3;j++)book(work,23.724,top+1.138*j,-37.514,12.578,6.622,1.133,blockColors[(j+2)%6],.144*sin(j*4))
 reel(work,-4.146,top,-38.541,pink,4.216,1.841)
 reel(work,-.234,top,-38.961,mint,2.658,1.369)
 patchShadow(work,cupBase.x,top+.031,cupBase.z,7.561,7.453)
 for(let i=0;i<23;i++)button(work,rnd(-13.13,42.412),top+.042,rnd(-21.339,-20.426),rnd(.219,.506),pick(tones))
 work.end()
 let rocker=new Kit(root,cupBase.x,cupBase.y,cupBase.z);cup(rocker,0,0,0,1.634);let pencilCup=rocker.end()
 // Star borders and pinboard around the first paper splash.
 let board=new Kit(root)
 board.box(-11.376,23.222,-42.669,15.364,12.991,.513,'#c57e52','Oak',.144)
 board.box(-11.376,23.222,-42.359,14.683,12.322,.191,'#b87b57','Wall',.039)
 for(let s of [-1,1])for(let i=0;i<6;i++){
  board.star(-11.388+6.649*s,18.026+1.986*i,-42.143,.331,i%2?cream:honey,0,.092)
  board.star(-16.441+i*2.09,23.377+5.532*s,-42.137,.284,pick(tones),.641,.081)
 }
 poster(board,-15.838,25.332,-42.136,2.336,5,.118)
 poster(board,-7.237,21.127,-42.116,3.159,6,-.104)
 board.end()
 // A shallow basket filled with white tissue below the final hover.
 let basket=new Kit(root)
 basket.at(-5.36,.17,-11.237,-.026,b=>{
  b.box(0,1.074,0,10.337,2.131,8.528,'#b17042','Oak',.136)
  for(let t of [-1,1]){
   b.box(5.019*t,2.548,0,.34,2.998,8.531,'#d39a57','Paper',.091)
   b.box(0,2.548,4.219*t,10.297,2.999,.267,'#bd8153','Paper',.09)
   b.box(0,2.911,4.376*t,3.746,.879,.088,cream,'Paper',.04)
   for(let j=0;j<3;j++)b.star((j-1)*.823,2.873,4.452*t,.326,honey,0,.077)
  }
  for(let n=0;n<115;n++)b.ball(rnd(-4.589,4.571),rnd(3.242,4.423),rnd(-3.5,3.5),rnd(.667,1.41),rnd(.327,.691),rnd(.374,1.099),pick(['#fff3dc','#ffddaa','#e1ebee','#ffefe6']),'Paper',[rnd(-.881,.766),rnd(0,PI),rnd(-.61,1.4)],8)
 })
 basket.end()
 let decorations=new Kit(root);decorations.shadows=false
 let lights=mobiles(decorations,root);decorations.end()
 // One cone of warm lamplight and independent late-afternoon shafts.
 let lampLight=new T.PointLight('#ffc058',139,13,1.7);lampLight.position.set(-11.901,21.228,-35.641);root.add(lampLight)
 let lampGlare=glow(root,-11.9,22.356,-35.653,8.67,'#ff9d4c',.586)
 for(let i=0;i<8;i++){
  let a=V(-52.42,28.264-rnd(0,4),-24.251+i*6.844),b=V(-8.347+i*.441,-.233,a.z+17.329)
  rays(root,a,b,rnd(2.742,11.89),rnd(.087,.234),'#ffd68c')
 }
 for(let i=0;i<5;i++)rays(root,V(10+i*4.766,32.431,-40.339),V(1+i*4.24,5.54,11.739),i%2?3.236:9.616,.149,'#ffeab1')
 let dust=motes(root,0,17.1,0,52.7,16.92,41.2,2804);dust.material.uniforms.power.value=1.234
 let sunOrb=glow(root,-44.351,26.42,-12.85,56.354,'#ffd491',.745)
 let lampFlare=glow(root,22.484,27.6,-39.535,47.288,'#ffcd8d',.766)
 root.visible=false
 return {root,pencilCup,basket:basket.group,lit(){
  root.visible=true;view.lightV.set(-27.145,34.134,-21.529);view.lightAt(V(0,14,0),16)
  view.sun.color.set('#ffe1a4');view.sun.intensity=4.197;view.sun.shadow.normalBias=.021
  view.fill.position.set(17,16,11);view.fill.color.set('#91b9ff');view.fill.intensity=.737
  view.front.position.set(-1,5,12);view.front.color.set('#ffdde2');view.front.intensity=.391
  view.hemi.color.set('#dbe3ff');view.hemi.groundColor.set('#e29f85');view.hemi.intensity=.655
  view.scene.environmentIntensity=.339;view.scene.fog.color.set('#8a809f');view.scene.fog.density=.01395;view.scene.background.set('#ffe3b9')
  view.exposure=.86;view.bloom=.374;view.blur=3.537;view.cam.far=188;view.cam.updateProjectionMatrix()
  view.applied='flight'
 },tick(t,wobble=0){
  dust.material.uniforms.time.value=t
  pencilCup.rotation.z=wobble;pencilCup.rotation.x=.28*wobble;pencilCup.position.y=top+Math.abs(wobble)*1.977
  for(let i=0;i<lights.length;i++)lights[i].material.opacity=.717+.223*sin(i*8.674+2*t)
  lampGlare.material.opacity=.697+.056*sin(t*5)
 }}
}
