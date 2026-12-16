import {T,V,$,PI,TAU,abs,clamp,range} from './engine.js'
import {icon,logo} from './logo.js'
import {LINES} from './lines.js'
export const speaker={may:'May',cody:'Cody',rose:'Rose',pearl:'Oriental Pearl',nailong:'Nailong',cutie:'Cutie'}
export const kbd=s=>'<kbd>'+s+'</kbd>'
export const guide=(...cells)=>'<div class="guide">'+cells.filter(x=>x).map(x=>'<span>'+x.replace(/\[([^\]]+)\]/g,(_,k)=>kbd(k))+'</span>').join('')+'</div>'
export const chip=(name,extra)=>'<span>'+name+(extra!=null?' <b>'+extra+'</b>':'')+'</span>'
export const player=(name)=>'<b class="'+name+'">'+speaker[name]+'</b>'
const ubutton=(id,lbl,type)=>'<button id="'+id+'" type="button" title="'+lbl+'" aria-label="'+lbl+'">'+icon(type)+'</button>'
function html(el,s){let o=$(el);if(o._last!==s){o._last=s;o.innerHTML=s}o.hidden=!s}
const show=(id,b=true)=>{$(id).hidden=!b}
const tools=['menu','guides','caption','toast','last']
export class Controls{
 constructor(app){
  this.app=app;this.k=new Set();this.tap=new Set();this.taps=[];this.points=[];this.pt={x:0,y:0,down:false,has:false}
  window.addEventListener('keydown',e=>{
   let k=e.code;if(e.metaKey||e.ctrlKey||e.altKey)return
   if(k==='Escape'){e.preventDefault();if(!e.repeat)app.pause(!app.paused);return}
   if(e.target.tagName==='BUTTON'&&['Space','Enter'].includes(k))return
   if(!/^((Key[WASDQERFPJLMKZY])|(Arrow.+)|(Shift.+)|Space|Enter|Slash|NumpadEnter|Backspace|Digit[12])$/.test(k))return
   e.preventDefault();if(e.repeat)return
   if(k==='KeyP'){app.pause(!app.paused);return}
   if(k==='KeyM'){app.mute();return}
   if(k==='KeyF'){fullscreen();return}
   if(app.paused){if(k==='Enter'||k==='Space')app.pause(false);return}
   if(app.mode==='menu'){
    if(k==='Space'||k==='Enter')app.start()
    if(['Digit1','ArrowLeft'].includes(k))app.setDuo(false)
    if(['Digit2','ArrowRight'].includes(k))app.setDuo(true)
    return
   }
   if(app.mode==='end'&&k==='Enter'){app.home();return}
   if(app.mode==='broken'&&(k==='Enter'||k==='Space'||k==='KeyR')){app.route.retry();return}
   if(!this.k.has(k)){this.tap.add(k);this.taps.push(k)}
   this.k.add(k)
  })
  window.addEventListener('keyup',e=>this.k.delete(e.code))
  let canvas=$('scene')
  const sample=(ev,type)=>{
   let pt=this.pt
   if(!ev.isPrimary||app.paused)return
   if(type==='down'){
    if(ev.button!==0)return
    ev.preventDefault();pt.down=true;this.tap.add('Mouse0');this.taps.push('Mouse0')
    try{canvas.setPointerCapture(ev.pointerId)}catch{}
    if(document.activeElement?.tagName==='BUTTON')document.activeElement.blur()
   }
   if(type==='up'||type==='cancel'){if(!pt.down)return;pt.down=false}
   let points=type==='move'&&ev.getCoalescedEvents?.()
   for(let e of points?.length?points:[ev]){
    pt.x=e.clientX;pt.y=e.clientY;pt.has=true
    if(type!=='move'||pt.down)this.points.push({x:pt.x,y:pt.y,type,down:pt.down})
   }
  }
  for(let type of ['down','move','up','cancel'])canvas.addEventListener('pointer'+type,e=>sample(e,type))
  canvas.addEventListener('pointerleave',()=>{if(!this.pt.down)this.pt.has=false})
  canvas.addEventListener('lostpointercapture',ev=>{if(this.pt.down)sample(ev,'cancel')})
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  window.addEventListener('blur',()=>{this.clear();app.pause(true)})
  document.addEventListener('visibilitychange',()=>{if(document.hidden){this.clear();app.pause(true)}})
 }
 is(...codes){return codes.some(code=>this.k.has(code))}
 hit(...codes){return codes.some(code=>this.tap.has(code))}
 axis(negative,positive){return Number(this.is(...positive))-Number(this.is(...negative))}
 stick(side=0){
  let h=side===0?['KeyA','ArrowLeft']:side===1?['KeyA']:['ArrowLeft'],v=side===0?['KeyW','ArrowUp']:side===1?['KeyW']:['ArrowUp'];
  let r=side===0?['KeyD','ArrowRight']:side===1?['KeyD']:['ArrowRight'],d=side===0?['KeyS','ArrowDown']:side===1?['KeyS']:['ArrowDown']
  return V(this.axis(h,r),0,this.axis(v,d)).normalize()
 }
 count(...codes){return this.taps.reduce((n,q)=>n+Number(codes.includes(q)),0)}
 finish(){this.taps.length=0;this.tap.clear();this.points.length=0}
 clear(){this.finish();this.k.clear();this.pt.down=false;this.pt.has=false}
}
async function fullscreen(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else document.documentElement.webkitRequestFullscreen?.()}catch{}
}
export class HUD{
 constructor(app){
  this.app=app;this.c=$('overlay').getContext('2d');this.resize()
  $('ui').innerHTML=`
   <div id="menu"><div id="left">${logo}<div id="credit"><span><em>by</em> Acerola</span></div>
    <div class="mode" role="group" aria-label="Players">
     <button id="solo" aria-pressed="true">${icon('single')}Solo</button><button id="duo" aria-pressed="false">${icon('duo')}Two players</button>
    </div><button class="mainbtn" id="start"><span>Play</span>${icon('arrow')}</button>
   </div></div><div id="letterbox"></div>
   <div id="stage">
    <div id="guides" hidden></div><div id="caption" hidden></div>
    <div id="toast" hidden></div>
    <div id="retry" hidden><div id="cause"></div><h2>Mayday!</h2><button id="try" class="mainbtn">Try again ${icon('redo')}</button><small>Enter &nbsp; / &nbsp; Space</small><button id="quit" class="back">Back to title</button></div>
    <div id="last" hidden><div><h2>Safe at home</h2><button id="again" class="frost">${icon('redo')}Play again</button></div></div>
   </div>
   <div id="tools">
    ${ubutton('sound','Turn sound off (M)','sound')}${ubutton('screen','Full screen (F)','screen')}${ubutton('pause','Pause (Esc)','pause')}
   </div>
   <div id="veil"></div>
   <div id="halt" hidden><div id="pauseCard"><h2>Paused</h2>
    <div id="pauseNote"></div>
    <button id="resume" class="mainbtn"><span>Resume</span>${icon('play')}</button><button id="home" class="back">${icon('back')}Back to title</button>
   </div></div>`
  for(let [id,fn] of Object.entries({
   solo:()=>app.setDuo(false),duo:()=>app.setDuo(true),start:()=>app.start(),try:()=>app.route.retry(),quit:()=>app.home(),resume:()=>app.pause(false),
   home:()=>app.home(),again:()=>app.home(),sound:()=>app.mute(),screen:fullscreen,pause:()=>app.pause(true)
  })){
   $(id).onclick=e=>{e.currentTarget.blur();fn()}
   $(id).onmouseenter=()=>app.sound.fx('hover')
  }
 }
 resize(){
  this.w=innerWidth;this.h=innerHeight;this.dpr=Math.min(devicePixelRatio||1,2)
  this.s=clamp(Math.min(innerHeight/793,innerWidth/1250),.689,2.6)
  this.c.canvas.width=Math.round(this.w*this.dpr);this.c.canvas.height=Math.round(this.h*this.dpr)
  this.c.setTransform(this.dpr,0,0,this.dpr,0,0)
 }

 prepareText(){
  // Resolve the East Asian fallback runs and symbol glyphs under the boot curtain.
  // The fixed-width line underneath the typewriter uses these exact metrics.
  const line=Object.values(LINES).filter(x=>/[^\x00-\x7F]/.test(x.line)&&/[\u3040-\u9fff]/.test(x.line)).map(x=>x.line).join(' ')
  if(!line)return
  this.text({line,who:'pearl'},line.length)
  const e=$('caption'),font=getComputedStyle(e.querySelector('strong'))
  e.getBoundingClientRect()
  const c=this.c
  c.save();c.font=font.fontWeight+' '+font.fontSize+' '+font.fontFamily
  c.measureText(line);c.restore()
  this.text(null);this.prevCount=-1
 }
 mode(m){
  $('stage').dataset.scene=m
  for(let k of tools)show(k,false)
  show('retry',m==='broken');show('menu',m==='menu');show('last',m==='end')
  let film=['intro','haul','board','buckle','launch','vista','pass','reveal','victory','fall','wake'].includes(m)
  $('letterbox').classList.toggle('on',film);$('tools').classList.toggle('dim',film)
  $('caption').classList.toggle('low',film||['sight','rival','orbit'].includes(m))
  $('caption').classList.toggle('air',m==='fly'||m==='orbit'||m==='sight'||m==='rival')
  show('pause',!['menu','end','broken'].includes(m))
  this.veil(0);this.noteUntil=0;this.clear();this.cursor()
  this.title='';this.view=this.app.view
 }
 select(duo){$('solo').setAttribute('aria-pressed',!duo);$('duo').setAttribute('aria-pressed',duo)}
 pause(value){
  show('halt',value)
  const duo=this.app.duo,bind=(kind,keys)=>'<div class="binding"><span>'+kind+'</span><span>'+keys.map(kbd).join(' ')+'</span></div>'
  $('pauseNote').innerHTML='<p>Tap repeatedly to fill a gold ring.</p>'+
    bind(player('may')+' Move · Jump · Roll · Use',['WASD','Space','Shift','E'])+
    (duo?bind(player('cody')+' Move · Jump · Roll · Use',['↑↓←→','R Shift','/','↵']):bind('Switch leader on foot',['Q']))+
    bind('Start · Load',['E','↵'])+bind('Steer / Orbit · Up / Down',['A D','W S'])+bind('Confetti · Hold in boss fights',['Space','Click'])+bind('Repair · Climb back · Put out fire',['↵'])+bind('Spray water',['Hold Space'])+bind('Sound · Full screen',['M','F'])
 }
 mute(value){let b=$('sound');b.innerHTML=icon(value?'quiet':'sound');b.title=value?'Turn sound on (M)':'Turn sound off (M)';b.setAttribute('aria-label',b.title)}
 guide(s=''){html('guides',s)}
 note(text,len=1.8){
  this.noteUntil=this.app.time+len;html('toast','<span>'+text+'</span>')
 }
 veil(alpha=0){let f=$('veil');f.style.opacity=clamp(alpha)}
 text(entry,count){
  let cap=$('caption')
  if(!entry){if(this.lastLine)html('caption','');this.lastLine=null;return}
  if(this.lastLine!==entry||this.prevCount>count){
   cap._last=null
   html('caption','<div>'+player(entry.who)+'<span class="phrase"><i>'+entry.line+'</i><strong></strong></span></div>')
   this.lastLine=entry
  }
  if(cap.hidden)cap.hidden=false
  if(this.prevCount!==count||count<=1)cap.querySelector('strong').textContent=entry.line.slice(0,count)
  this.prevCount=count
 }
 cursor(c='default'){if($('scene').style.cursor!==c)$('scene').style.cursor=c}
 clear(){this.c.clearRect(0,0,this.w,this.h);if(this.noteUntil&&this.app.time>this.noteUntil){html('toast','');this.noteUntil=0}}

 point(pos){
  let u=this.view.project(pos)
  const r=this.s*34
  return {x:clamp(u.x,r,this.w-r),y:clamp(u.y,r,this.h-r),ok:u.visible}
 }
 dot(pos,opacity=1){
  let {x,y,ok}=this.point(pos);if(!ok)return
  let s=this.s,c=this.c;c.save();c.globalAlpha=opacity;c.translate(x,y);c.scale(s,s)
  c.shadowColor='#28112acc';c.shadowBlur=4*s;c.shadowOffsetY=1
  c.beginPath();c.arc(0,0,9,0,TAU);c.fillStyle='#19101fc2';c.fill();c.strokeStyle='#fcd557';c.lineWidth=1.7;c.stroke()
  c.shadowBlur=0;c.shadowOffsetY=0;c.fillStyle='#fffbce';c.beginPath();c.arc(0,0,2.83,0,TAU);c.fill();c.restore()
 }
 dial(pos,key,value=0,pop=0,label='',scale=1,options={}){
  let {x,y,ok}=pos.isVector3?this.point(pos):{...pos,ok:true};if(!ok)return
  let c=this.c,s=this.s*scale,b=Math.min(1,pop)
  const col=options.color||'#fbd450',done=value>=1,r=key.length>2?26:20
  x=clamp(x,r*s+4,this.w-r*s-4);y=clamp(y,(r+6)*s,this.h-(r+(label?36:6))*s)
  c.save();c.translate(x,y);c.scale(s,s)
  c.shadowColor='#1c0c23';c.shadowBlur=6*s;c.shadowOffsetY=1.6*s
  if(label){
   c.font='750 14px "Avenir Next","Trebuchet MS",sans-serif'
   c.textAlign='center';c.textBaseline='middle';let w=c.measureText(label).width+24
   c.fillStyle='#201625b9';c.beginPath();c.roundRect(-w/2,r+10,w,24,13);c.fill();c.fillStyle=options.tint||'#fff5cc';c.fillText(label,0,r+22.5)
  }
  let a=value>0||options.repeat
  if(b>0){c.beginPath();c.arc(0,0,r+6+13*(1-b),0,TAU);c.strokeStyle='rgba(255,227,116,'+b*.83+')';c.lineWidth=1+2*b;c.stroke()}
  c.scale(1-.139*b,1-.139*b)
  c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=done?'#ddfff2':b>.73?'#5d4131':'#221429b5';c.fill()
  c.lineWidth=2.15;c.strokeStyle=done?'#94ffdc':col;c.stroke()
  c.shadowColor='transparent'
  if(a){
   c.beginPath();c.arc(0,0,r+4.5,0,TAU);c.strokeStyle='#18122594';c.lineWidth=4.82;c.stroke()
   if(value>.0001){
    c.beginPath();c.arc(0,0,r+4.5,-PI*.5,-PI*.5+TAU*clamp(value));c.strokeStyle=done?'#7dffce':'#ffec87';c.lineWidth=4.6;c.lineCap='round';c.stroke()
   }
  }
  c.fillStyle=done?'#143b3d':'#fffbed';c.textBaseline='middle';c.textAlign='center'
  c.font=(key.length>2?'700 13px':key==='↵'?'600 24px':'560 23px')+' "Avenir Next","Trebuchet MS",Arial,sans-serif'
  if(done){
   c.strokeStyle='#1a694e';c.beginPath();c.moveTo(-8,0);c.lineTo(-1,6);c.lineTo(10,-7);c.lineWidth=3;c.lineCap='round';c.lineJoin='round';c.stroke()
  }else c.fillText(key,0,key==='↵'?-.4:1)
  c.restore()
 }
}
