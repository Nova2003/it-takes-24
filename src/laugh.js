// A voiced reed, shaped into a rising and falling series of "ha" bursts.
// It only produces the toy's laugh. Dialogue has a separate per-character blip.
export function laugh(ctx,id){
 const fs=32000,n=Math.floor(fs*1.623),audio=ctx.createBuffer(1,n,fs),y=audio.getChannelData(0)
 const pattern=[
  [[0,.182,359,454],[.174,.198,423,362],[.364,.167,443,357],[.542,.147,424,318],[.689,.143,391,302],[.836,.253,356,221]],
  [[0,.199,225,351],[.173,.237,313,442],[.384,.218,416,369],[.59,.181,407,342],[.741,.169,387,301],[.932,.324,347,203]],
  [[0,.283,277,493],[.26,.203,476,364],[.436,.147,418,336],[.571,.172,407,323],[.718,.168,368,273],[.89,.263,339,204]]
 ][id%3]
 const U=2*Math.PI
 for(let [index,b] of pattern.entries()){
  let [t,d,f0,f1]=b,start=Math.floor(t*fs),len=Math.floor(d*fs),phase=0
  let data=new Float32Array(len)
  let old=0,wind=0
  for(let i=0;i<len;i++){
   let u=i/len,dt=i/fs
   let f=f0+(f1-f0)*u+Math.sin(u*Math.PI)*(id===1?36:59)+8*Math.sin(dt*U*21)+3*Math.cos(dt*U*43)
   phase+=f/fs;phase-=Math.floor(phase)
   let x=phase<.328?.5-.5*Math.cos(Math.PI*phase/.328):phase<.665?Math.cos((phase-.328)*Math.PI*.5/.337)**2:0
   const noise=Math.random()*2-1
   wind=.276*wind+.724*noise
   let vel=x-old;old=x
   let breath=Math.min(1,u*46)*Math.exp(-u*7.51)
   let voice=Math.sin(Math.PI*Math.min(1,u*1.01))**.826*Math.min(1,u*14)
   data[i]=vel*voice*6.1+.244*wind*breath+.014*voice*noise
  }
  let gain=(index===0?.723:1)*(1-.046*index)
  for(let [fr,w,p] of [[846+index*11,147,1],[1417-index*9,223,.719],[2528,372,.331],[3737,552,.146]]){
   let r=Math.exp(-Math.PI*w/fs),a=2*r*Math.cos(U*fr/fs),b=-r*r,z1=0,z2=0
   for(let k=0;k<len;k++){
    let cur=data[k]*(1-r)+a*z1+b*z2
    y[k+start]+=cur*p*gain*Math.min(1,(len-k)/351)
    z2=z1;z1=cur
   }
  }
 }
 let peak=.001
 for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(y[i]))
 for(let i=0;i<n;i++)y[i]=Math.tanh(y[i]*1.624/peak)*.924
 return audio
}
