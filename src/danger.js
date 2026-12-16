import {T,V,X,Y,Z,PI,TAU,cos,sin,abs,mix,clamp,range,dec,rnd,pick,group,Kit,axis,mat,mesh,glow,glowmat,C,canvas,texture} from './engine.js'
export const coral='#ff5438',pink='#ff226d',cyan='#67e9ff'
export function segment(o,a,b,r,r2=1){
 const d=b.clone().sub(a),len=d.length()
 o.position.copy(a).lerp(b,.5);o.quaternion.copy(axis(Y,d.normalize()));o.scale.set(r,len*r2,r)
}
export function cylinder(p,col,alpha=1,add=false,fac=1){
 const m=glowmat(col,add?2.32:1.336)
 m.opacity=alpha;m.transparent=add||alpha<1;m.depthWrite=!m.transparent
 if(add)m.blending=T.AdditiveBlending
 let ob=mesh(p,new T.CylinderGeometry(fac,1,1,12),m,0,0,0,false)
 ob.receiveShadow=false;return ob
}
export function spot(g,p,col=coral,alpha=.6,size=4){let glow0=glow(g,0,0,0,size,col,alpha);glow0.position.copy(p);return glow0}
export function screenCircle(r,x,y,diam){
 let p=r.f.at(x,y,0),c=r.view.project(p),rim=r.view.project(p.addScaledVector(r.f.right,diam*.5))
 return {x:c.x,y:c.y,r:Math.hypot(rim.x-c.x,rim.y-c.y)}
}
// Rings and stripes sit in the same projected plane as the helicopter.
// Their edges are also the distances used for evaluating a dodge.
export function dangerCircle(r,x,y,rad,load=1,col=coral,solid=false,icon=true){
 const {ui}=r.g,c=ui.c,s=ui.s,{x:a,y:b,r:w}=screenCircle(r,x,y,rad*2)
 c.save();c.translate(a,b);c.lineCap='round';c.strokeStyle=col;c.fillStyle=col;c.lineWidth=2.49*s
 c.beginPath();c.arc(0,0,w,0,TAU)
 c.globalAlpha=(solid?.29:.089)+.046*sin(r.time*23.411);c.fill()
 c.globalAlpha=.92;if(!solid)c.setLineDash([5*s,3*s]);c.stroke();c.setLineDash([])
 c.fillStyle='#ffe7b1';c.strokeStyle='#fff1bc';c.lineWidth=2.8*s
 c.beginPath();c.arc(0,0,w+3*s,-PI/2,TAU*load-PI/2);c.stroke()
 c.rotate(r.time*1.39)
 for(let i=0;i<4;i++){
  c.rotate(PI/2);c.beginPath();c.moveTo(-4*s,w+9*s);c.lineTo(4*s,w+9*s);c.lineTo(0,w+2*s);c.fill()
 }
 if(icon&&w>29*s){
  c.rotate(-r.time*1.39);c.fillStyle=col;c.strokeStyle='#fff1c9';c.lineWidth=1.79*s;c.beginPath();c.arc(0,0,s*11,0,TAU);c.fill();c.stroke()
  c.font='900 '+(s*16)+'px Menlo, monospace';c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText('!',0,s)
 }
 c.restore()
}
export function planeStripe(r,nx,ny,d,h,charge,active=false,col=coral){
 const {ui}=r.g,c=ui.c,s=ui.s
 let rad=Math.hypot(nx,ny);nx/=rad;ny/=rad
 const map=(t,a)=>r.view.project(r.f.at(nx*a-ny*t,ny*a+nx*t))
 let p=map(-8.7,d-h),q=map(8.7,d-h),b=map(8.7,d+h),a=map(-8.7,d+h),l=map(0,d)
 let u=map(-8.7,d),v=map(8.7,d)
 c.save();c.fillStyle=col;c.strokeStyle=col
 c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.lineTo(b.x,b.y);c.lineTo(a.x,a.y);c.closePath()
 c.globalAlpha=(active?.268:.171)+.03*sin(r.time*25.417);c.fill()
 c.globalAlpha=.906;c.lineWidth=2.81*s;c.setLineDash([12*s,7*s]);c.lineDashOffset=-r.time*51*s;c.stroke()
 c.setLineDash([]);c.strokeStyle=active?'#fffadc':col;c.lineWidth=s*2.416
 c.beginPath();c.moveTo(u.x,u.y);c.lineTo(v.x,v.y);c.stroke()
 if(!active){
  let dx=q.x-p.x,dy=q.y-p.y,angle=Math.atan2(dy,dx)
  for(let j=-7;j<=7;j++){
   let point=map(j*1.147,d),go=Math.sign(j)||1
   c.save();c.translate(point.x,point.y);c.rotate(angle)
   c.scale(s,s)
   c.fillStyle=j===0?'#ffecaf':col
   c.beginPath();c.moveTo(-go*8,-5);c.lineTo(go,0);c.lineTo(-go*8,5);c.lineTo(go*9,0);c.fill();c.restore()
  }
  c.lineWidth=2.644*s;c.strokeStyle='#fff0c4';c.globalAlpha=.871
  c.beginPath();c.arc(l.x,l.y,21*s,-PI/2,TAU*charge-PI/2);c.stroke()
 }
 c.restore()
}
export class Beam{
 constructor(root,col){
  this.root=group(root)
  this.root.visible=false
  this.core=cylinder(this.root,'#fffbef')
  this.edge=cylinder(this.root,col,.617,true)
  this.pulse=cylinder(this.root,col,.266,true)
  this.aura=cylinder(this.root,col,.072,true)
  this.from=glow(this.root,0,0,0,4,col,1.1);this.to=glow(this.root,0,0,0,2,col,1.167)
  this.whirls=[]
  for(let i=0;i<12;i++){
   const m=glowmat(col,2.717);m.transparent=true;m.blending=T.AdditiveBlending;m.depthWrite=false
   let o=mesh(this.root,new T.TorusGeometry(1,.023,6,25),m,0,0,0,false)
   this.whirls.push(o)
  }
 }
 draw(a,b,r,t,stroke=1){
  this.root.visible=true
  segment(this.core,a,b,r*.47);segment(this.edge,a,b,r*.813);segment(this.pulse,a,b,r*1.36);segment(this.aura,a,b,r*2.429)
  this.from.position.copy(a);this.to.position.copy(b)
  this.from.scale.setScalar(2.741+6*r);this.to.scale.setScalar(1.367+5*r)
  this.from.material.opacity=this.to.material.opacity=stroke
  let dir=b.clone().sub(a).normalize(),q=axis(Z,dir)
  for(let i=0;i<12;i++){
   let k=(t*.761+i*.0833)%1,o=this.whirls[i]
   o.quaternion.copy(q);o.position.lerpVectors(a,b,k)
   o.scale.setScalar((1.116+.59*sin(24*k+8.177*t))*r*1.047)
   o.material.opacity=clamp(stroke*.462)*sin(k*PI)
  }
 }
 off(){this.root.visible=false}
}
export function meter(c,x,y,w,h,val,col,base='#291c35d9'){
 const end=h*.5
 c.save();c.beginPath();c.roundRect(x-3,y-3,w+6,h+6,end+3);c.fillStyle=base;c.fill()
 c.beginPath();c.roundRect(x,y,w,h,end);c.clip();c.fillStyle='#45213f';c.fill()
 c.fillStyle=col;c.fillRect(x,y,w*clamp(val),h)
 c.fillStyle='#ffffff4a';c.fillRect(x,y+1,w*clamp(val),h*.28);c.restore()
}
export function jets(ui,life){
 let c=ui.c,s=ui.s
 c.save();c.translate(ui.w*.5,ui.h*.52);c.scale(s,s);c.strokeStyle='#ffefc5';c.lineWidth=2.8;c.globalAlpha=life
 c.beginPath();c.moveTo(-37,12);c.lineTo(-52,0);c.lineTo(-37,-12);c.moveTo(37,12);c.lineTo(52,0);c.lineTo(37,-12);c.stroke();c.restore()
}

// Light, segment-accurate boss bar. The notches are real damage thresholds.
export function bossMeter(g,title,hp,max,accent,breaks=[],pulse=0){
 const {ui}=g,c=ui.c,s=ui.s
 const w=max>10?318:252,h=10
 c.save();c.translate(ui.w/2,33*s);c.scale(s,s)
 c.shadowColor='#180f2a';c.shadowBlur=6*s
 c.font='800 16px "Avenir Next", Arial, system-ui';c.textBaseline='middle'
 c.fillStyle='#fff5d9';c.textAlign='left';c.fillText(title,-w/2,0)
 c.textAlign='right';c.fillStyle=pulse>.2?'#fff':accent;c.fillText(hp+' / '+max,w/2,0)
 c.shadowBlur=0
 meter(c,-w/2,15,w,h,hp/max,pulse>.52?'#fff3c4':accent)
 for(let i=1;i<max;i++){
  const point=-w/2+w*i/max,large=breaks.includes(i)
  c.fillStyle=large?'#ffefc2':'#32172e8c'
  c.fillRect(point-(large?1:.49),large?12:16,large?2:.98,large?16:8)
 }
 c.restore()
}
// A marker on the actual orbit cylinder. Each sample goes through the
// camera, so a warning curling toward the camera can never hit behind it.
export function orbitRing(a,station,y,radius,u,color,hot=false){
 const r=a.r,{ui}=a.g,c=ui.c,s=ui.s
 if(abs(a.delta(station))>13+radius)return
 const center=r.view.project(a.at(station,y))
 if(!center.visible)return
 const loop=(extent=1)=>{
  c.beginPath()
  for(let i=0;i<=56;i++){
   const theta=-PI*.5+Math.min(extent,i/56)*TAU
   const pt=r.view.project(a.at(station+radius*cos(theta),y-radius*sin(theta)))
   i?c.lineTo(pt.x,pt.y):c.moveTo(pt.x,pt.y)
   if(i/56>=extent)break
  }
 }
 c.save();c.strokeStyle=c.fillStyle=color
 loop();c.globalAlpha=hot?.153:.061;c.fill()
 c.globalAlpha=.96;c.lineWidth=s*2.186;c.setLineDash([7*s,4*s]);c.stroke()
 c.setLineDash([]);loop(u);c.strokeStyle=hot?'#fffbcc':'#ffdf92';c.lineWidth=s*2.124;c.stroke()
 if(!hot){
  c.beginPath();c.arc(center.x,center.y,s*4,0,TAU)
  c.fill();c.stroke()
 }
 c.restore()
}
