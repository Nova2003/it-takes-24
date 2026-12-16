import {T,PI,TAU,V,cos,sin,abs,pick,rnd,group,Kit,glow,mesh,materialArt,canvas} from './engine.js'
import {honey,red,cream,blue,mint,lilac,pink,tan,cocoa,plum,gold,chalk,ink,tones,flat,front,book,reel,yarnBall,caseBox,button,garland,bunting,crayon,ruler,paperStar,stamp,ellipse,cutieSign,windowPane} from './decor.js'

export function faceBack(root){
 let k=new Kit(root);k.shadows=false
 const sky=['#343052','#48345a','#383052','#4d3b63']
 k.at(1,-1.217,15.3,PI,b=>{
  b.box(0,2.621,0,40,17,.416,'#6f4567','Oak',.08)
  for(let i=-17;i<18;i++)b.box(i*1.23,3,.283,1.227,18,.142,i%2?'#504367':'#584669','Wall')
  for(let i=-36;i<=36;i++)for(let j=0;j<7;j++){
   let x=i*.519+rnd(-.15,.16),y=j*1.698+rnd(-.3,.415)
   if(i%3)b.star(x,y,.362,rnd(.053,.18),pick(['#c78875','#bf9180','#f0c888']),rnd(-.39,.38),.029,'Paint',i%3===1?5:4)
  }
  for(let i=-2;i<3;i++){
   let x=i*6.426
   b.box(x,2.868,.671,.342,17,1.653,'#824427','Wood',.08)
   b.box(x-3.236,.813,.91,6.31,.292,2.168,'#cb8857','Oak',.074)
   b.box(x-3.236,5.51,.91,6.31,.307,2.168,'#cb8857','Oak',.074)
   if(i===1){
    b.box(x-3.813,1.814,1.018,4.124,1.692,1.43,'#c65668','Linen',.141)
    b.box(x-3.813,2.67,1.018,4.249,.261,1.631,'#ed9979','Linen',.079)
    b.ring(x-3.813,1.961,1.74,.326,.041,cream,'Leather',[0,0,0])
    b.star(x-3.813,1.961,1.776,.211,honey,0,.042)
    for(let j=0;j<4;j++)reel(b,x-5.214+j*.899,2.814,1.041,tones[j],rnd(.751,1.542),.402)
    reel(b,x-.784,1,.81,cream,2.651,.557)
   }else{
    for(let j=0;j<8;j++){
     let w=.551,h=rnd(2.2,4.181),cx=x-5.79+j*.71,col=pick(['#426071','#904065','#218381','#ce734a','#628960','#993449','#d99140'])
     b.at(cx,.949,1.07,[0,0,j===7?-.127:0],a=>{
      a.box(0,h*.5,0,w,h,1.251,col,'Linen',.074)
      a.box(0,h*.667,.631,w*.776,h*.43,.014,cream,'Paper')
      a.star(0,h*.679,.645,w*.27,col,0,.027)
      for(let s of [.18,.205,.914])a.box(0,h*s,.636,w*.857,.06,.037,gold,'Brass')
     })
    }
   }
   if(i%2){
    for(let j=0;j<3;j++)book(b,x-3.24,5.66+j*.766,.931,4.752,1.79,.766,pick(tones),rnd(-.22,.212))
   }else {
    for(let j=0;j<3;j++)b.ball(x-5+j*1.748,6.51,.865,.848,.868,.848,pick(tones),'Linen')
    b.plane(x-2.682,8.966,.417,3.5,3.5,0xffffff,cutieSign())
   }
  }
 })
 garland(k,root,[V(-14,6.62,11),V(-7.168,3.031,10.66),V(-5,3.743,10.771),V(.396,1.878,10.331),V(2.633,2.043,10.105),V(6.69,4.547,10.19),V(13,2.333,10.183)],45,['#ff9d63','#ffc66b','#ffe1a5','#ff82ad'],.099,true)
 bunting(k,V(-13,7.781,9.76),V(11,6.29,8.891),15,1.67)
 // Folded-paper mobiles on fine gold thread above the table.
 for(let [x,y,z,r] of [[-3.62,15.866,-2.771,2.551],[8.613,16.801,-3.961,2.275],[8.235,20.786,3.407,2.7],[-7.453,11.517,4.36,2.661]]){
  k.rod(V(x,27,z),V(x,y,z),.036,gold,'Thread')
  k.ring(x,y,z,r,.063,cream,'Thread')
  for(let i=0;i<7;i++){
   let a=i*TAU/7,c=x+cos(a)*r,d=z+sin(a)*r,h=rnd(.962,2.89)
   k.rod(V(c,y,d),V(c,y-h,d),.016,cream,'Thread')
   k.star(c,y-h,d,rnd(.226,.486),pick([red,honey,'#f8e39b',mint,pink]),a,.065)
  }
 }
 for(let i=-9;i<=9;i++){
  k.box(i*2.81,27,0,2.81,.142,44,i%2?'#947260':'#89634e','Oak')
  if(i%4===0)k.box(i*2.81,26.494,0,.72,.901,43,'#65453e','Oak',.101)
 }
 for(let i=0;i<5;i++)k.box(3.717,26.338,-18+i*8.864,43,.526,.381,'#915739','Oak',.081)
 for(let j=0;j<5;j++){
  let x=-12.72+j*6.031
  k.box(x,1.441,8.922,2.613,3,.149,'#9b4b6d','Wall',.041)
  k.box(x,1.446,8.821,2.377,2.774,.051,'#d28372','Paper',.02)
  for(let t=0;t<4;t++){
   let u=t*PI*.5
   k.star(x+.796*cos(u),1.327+.929*sin(u),8.757,.167,honey,PI,.048)
  }
  k.plane(x,1.498,8.681,1.697,1.697,0xffffff,cutieSign(),PI)
 }
 for(let j=-1;j<2;j++){
  let x=6.055*j+2.343-(j<0?2.954:0)
  k.at(x,0,8.176,.042,b=>{
   for(let t=0;t<4;t++)b.box(0,.18+t*.42,0,2.45,.421,1.414,pick(['#8c447a','#bb726a','#50827c','#eda856']),'Paper',.05,t*.058)
   for(let t=0;t<3;t++)reel(b,-.93+.847*t,1.641,0,pick(tones),1.381+(t%2)*.406,.366)
  })
 }
 return k.end()
}
