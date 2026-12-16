import {T,V,$,PI,range,mix,clamp,Actor,assets} from './engine.js'
import {View} from './lens.js'
import {HUD,Controls} from './hud.js'
import {Effects} from './fx.js'
import {Sound} from './sound.js'
import {Route} from './flight.js'
import {Desk} from './desk.js'
import {Stage} from './stage.js'
class Adventure{
 constructor(view,store){
  this.view=view;this.actors={};this.time=this.t=this.prev=0;this.paused=false;this.duo=false
  this.sound=new Sound(this);this.ui=new HUD(this);this.input=new Controls(this);this.fx=new Effects(view.scene,view)
  for(let id in store){
   let a=this.actors[id]=new Actor(store[id],view.scene,id)
   a.g.rotation.order='YXZ';a.play('Idle',0);a.part('Streamers',false)
  }
  this.stage=new Stage(this);this.desk=new Desk(this);this.route=new Route(this)
  this.speed=1;this.freeze=false
  window.addEventListener('resize',()=>{this.view.resize();this.ui.resize();if(this.paused)this.view.draw(this.time)})
  $('scene').addEventListener('webglcontextlost',ev=>{ev.preventDefault();this.pause(true)})
  this.home()
 }
 fitFov(f,aspect=1.564){return this.view.cam.aspect<aspect?Math.min(79,Math.atan(Math.tan(f*PI/360)*aspect/this.view.cam.aspect)*360/PI):f}
 cue(time){return this.prev<time&&this.t>=time}
 change(m){
  this.mode=m;this.t=0;this.prev=-.001;this.input.clear();this.ui.mode(m)
  if(m==='approach')this.stage.enter()
  else if(['clear','pull','haul','board','preflight','buckle','launch'].includes(m))this.desk.enter(m)
  else if(['vista','fly','sight','pass','reveal','orbit','victory','rival','fall','wake','end','broken','crash'].includes(m))this.route.enter(m)
 }
 setDuo(duo){this.duo=duo;this.ui.select(duo);this.sound.fx('clack')}
 start(){
  if(this.mode!=='menu'||!this.loaded)return
  this.sound.init();this.sound.setMood('hurry');this.sound.fx('start');this.input.clear();this.change('intro')
 }
 home(){
  this.pause(false);this.sound.reset();this.fx.reset();this.route?.reset();this.desk?.reset();this.stage.reset()
  this.view.sun.shadow.camera.far=80;this.view.sun.shadow.normalBias=.016;this.view.cam.up.set(0,1,0);this.stage.pilotLight.intensity=.951;this.view.iris=1;this.view.dream=0;this.view.cam.near=.045;this.view.cam.far=144;this.view.cam.updateProjectionMatrix()
  this.change('menu');this.stage.menu()
 }
 pause(on){
  if(on&&(this.mode==='menu'||this.mode==='end'||this.mode==='broken')||on===this.paused)return
  this.input.clear();this.paused=on;this.sound.pause(on);this.ui.pause(on)
  if(!on)this.last=performance.now()
 }
 mute(){this.sound.toggle();this.ui.mute(this.sound.muted)}
 update(dt){
  this.time+=dt;this.prev=this.t;this.t+=dt;this.ui.clear();this.fxRate=1
  if(this.stage.room.root.visible)this.stage.room.tick(this.time)
  switch(this.mode){
   case 'menu':this.stage.menu();break
   case 'intro':this.stage.intro(dt);break
   case 'approach':this.stage.approach(dt);break
   case 'clear':case 'pull':case 'haul':case 'board':case 'preflight':case 'buckle':case 'launch':this.desk.tick(dt);break
   default:this.route?.tick(dt)
  }
  for(let a of Object.values(this.actors))if(a.g.visible)a.tick(dt*this.fxRate)
  this.desk.mechanics(dt*this.fxRate)
  this.desk.after()
  this.route.after?.()
  this.stage.updateLight()
  this.fx.tick(dt*this.fxRate,this.mode==='fall'&&this.t>=2.187&&this.t<3.351);this.sound.tick(dt);this.input.finish()
 }
 frame(now){
  if(!this.paused&&!this.freeze){
   let raw=Math.max(.001,(now-this.last)/1000)
   this.view.adaptive(raw)
   let dt=clamp(raw,.001,.059)*this.speed
   for(let n=Math.ceil(dt/.04);n>0;n--){let ds=dt/n;this.update(ds);dt-=ds}
   this.view.draw(this.time)
  }
  this.last=now;requestAnimationFrame(tm=>this.frame(tm))
 }
}
async function boot(){
 let view=new View($('scene')),store=await assets(p=>{$('bar').style.width=p*65+'%';$('loadtext').innerText=p<.4?'Stitching the sweaters':'Folding the castle'})
 $('bar').style.width='72%';$('loadtext').innerText='Switching on the fairy lights'
 let app=new Adventure(view,store)
 if(__DEV__){
  window.game=app;app.V=V;app.T=T
  app.to=(advance=.016,draw=true)=>{
   let n=Math.ceil(advance*60);for(let j=0;j<n;j++)app.update(advance/n)
   if(draw)app.view.draw(app.time)
  }
 }
 app.ui.prepareText()
 app.sound.prepare()
 await app.route.warmup(async i=>{
  $('bar').style.width=(74+i*2.74)+'%'
  $('loadtext').innerText=i<4?'Hoisting the sails':i<7?'Lighting the skyline':'Warming up the engine'
  await new Promise(resolve=>requestAnimationFrame(resolve))
 })
 app.loaded=true
 app.last=performance.now();app.frame(app.last+.01)
 $('bar').style.width='100%'
 requestAnimationFrame(()=>{$('load').style.opacity='0';setTimeout(()=>$('load').remove(),490)})
}
boot()
