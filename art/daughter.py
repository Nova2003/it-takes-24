"""Rose. A continuous forehead, cheek, nose and jaw surface, eyelids and a
separate smile. The hug is solved for the hand positions around Cutie."""
from studio import *
from tailor import *
skin='e9a37a'; lips='b34d45'; freckle='b9694c'
bronze='cb8840'; hair='3b2020';hairmid='512c22';hairhi='723624'
shirt='eee0c7';red='d35948';jean='253652';indigo='19263e'
profile0=[(2.27,.019,.029,0,-.074),(2.281,.072,.074,0,-.06),(2.308,.12,.127,0,-.041),
 (2.359,.172,.17,0,-.025),(2.43,.21,.207,0,-.009),(2.523,.228,.23,0,-.001),
 (2.608,.222,.243,0,.003),(2.732,.225,.24,0,.014),(2.828,.19,.206,0,.019),
 (2.888,.119,.142,0,.018),(2.918,.047,.069,0,.019),(2.925,.01,.035,0,.019)]
pr=interp(profile0,8)
def G(x,z,ux,uz,a,b):return exp(-((x-ux)/a)**2-((z-uz)/b)**2)
def relief(x,z):
 x=abs(x)
 return (-.043*G(x,z,0,2.471,.035,.04)-.017*G(x,z,0,2.534,.025,.089)
 -.011*G(x,z,.026,2.464,.019,.017)+.008*G(x,z,0,2.44,.023,.014)
 +.018*G(x,z,.094,2.558,.07,.052)-.008*G(x,z,.091,2.631,.078,.034)
 -.016*G(x,z,.136,2.473,.063,.061)-.009*G(x,z,0,2.317,.083,.025)
 -.011*G(x,z,0,2.406,.068,.056)+.005*G(x,z,.091,2.413,.02,.014))
def yface(x,z):
 _,rx,ry,_,cy=profile(pr,z)
 return cy-ry*(max(.0,1-(abs(x)/rx)**2.183))**.458+relief(x,z)
def sculpt(p,a,v):
 return (p.x,p.y+relief(p.x,p.z)*clamp(-p.y*7),p.z)
def tint(p,i):
 x,y,z=p;x=abs(x)
 a=G(x,z,.138,2.477,.062,.054)*.58+G(x,z,0,2.47,.041,.038)*.37+G(x,z,0,2.39,.087,.037)*.32
 b=.27*G(x,z,.088,2.583,.076,.046)+.44*G(x,z,.028,2.452,.027,.011)
 return mul(dye(dye(skin,'df6556',a*clamp(-y*6)),'a34831',b*clamp(-y*6)),1-.12*ease((2.37-z)*10)-.21*ease((z-2.745)*14))
def ellipatch(name,origin,A,rx,rz,depth,c,mat,N=26):
 rings=[]
 for r in [1,.875,.69,.44,.29,.151,.003]:
  rings.append([origin+A@V((cos(t)*rx*r,-depth*(1-r*r),sin(t)*rz*r)) for t in [2*pi*i/N for i in range(N)]])
 vs,fs=__import__("studio").skin(rings,False);mesh(name,vs,fs,c,mat,norm=True)
def features():
 layer("02 · 面部、眼睑和微笑");bind("Head")
 loft('脸部雕刻',profile0,tint,'Skin',n=110,steps=7,e=.916,warp=sculpt)
 for s in both():
  tag='L' if s>0 else 'R'
  p=V((.223*s,.012,2.492));A=rot('Z',s*32)@rot('Y',s*8)
  ball("耳廓",p,(.047,.028,.077),skin,'Skin',A,n=18,k=12)
  ball('耳甲',p+A@V((.006*s,-.022,.006)),(.026,.01,.043),'c87157','Skin',A,n=15,k=9)
  sweep('耳轮',[p+A@V((x*s,-.026,z)) for x,z in [(-.025,.024),(.009,.052),(.032,.035),(.031,-.007),(.003,-.042)]],[.004,.008,.007,.006,.001],skin,'Skin',n=7,steps=4)
  ball('小耳钉',p+A@V((.008*s,-.024,-.048)),.009,'ffe592','Brass',n=12,k=8)
  for j in range(15):
   x=s*random.uniform(.023,.17);z=random.uniform(2.463,2.508)
   y=yface(x,z)-.0007
   r=random.uniform(.0008,.0026)
   ball('浅雀斑',(x,y,z),(r,r*.61,r*.77),dye(skin,freckle,random.uniform(.38,.78)),'Skin',(0,0,s*18),n=6,k=4)
  # eye socket is outlined by upper and lower lid strips which follow the skull
  eye=V((.091*s,yface(.091,2.553)-.0032,2.553));A=rot('Z',s*22)
  def at(x,y,z):return eye+A@V((x,y,z))
  bind('Eye'+tag)
  def edge(t,high):
   x=t*.061;z=(.033 if high else -.022)*(1.-abs(t)**2.18)**.82+.003*t
   return at(s*x,-.004-.009*(1-t*t),z)
  rings=[]
  for i in range(25):
   t=i/12-1
   a=edge(t,True);b=edge(t,False)
   rings.append([a.lerp(b,j/8)-A@Y*(.009*sin(j*pi/8)*(1-t*t)) for j in range(9)])
  vs,fs=__import__("studio").skin(rings,False,False);mesh('白睛',vs,fs,lambda p,i:dye('fbf1e3','c48474',.31*abs((i//9-12)/12)),'Eye',norm=True)
  pos=at(-s*.002,-.019,.001)
  ellipatch('深色虹膜缘',pos,A,.0305,.031,.005,'321f20','Eye')
  ellipatch('琥珀色虹膜',pos-A@Y*.002,A,.027,.029,.0055,lambda p,i:dye('8f4d2c','301820',clamp((p.z-2.519)*18)),'Eye')
  for i in range(12):
   k=pi+i*pi/12
   p=pos-A@Y*.006+A@V((cos(k)*.022,0,sin(k)*.022))
   sweep('虹膜纹',[p,p+A@V((cos(k)*.004,.001,sin(k)*.004))],.00072,'ae673b','Eye',n=4,steps=1)
  ellipatch("瞳孔",pos-A@Y*.007,A,.0188,.0199,.0037,'150f16','Eye')
  for x,z,r in [(-.016,.014,.0063),(.01,-.011,.0026)]:
   ball('眼神光',pos+A@V((x,-.011,z)),(r,.0023,r),'fffaf0','Glint',A,n=12,k=7)
  for hi in [True,False]:
   ps=[edge(i/12-1,hi) for i in range(25)]
   ps2=[];ps3=[]
   for i,p in enumerate(ps):
    q=V(p);q.z+=(.017 if hi else -.009)*sin(i*pi/24)**.6
    q.y=yface(q.x,q.z)+.001
    ps2.append(q);ps3.append((p+q)*.5-Y*.0024)
   vs,fs=__import__("studio").skin([ps,ps3,ps2],False,False)
   mesh("眼睑",vs,fs,'d38664' if hi else 'e39a70','Skin',norm=True)
   if hi:
    sweep('长睫',ps,[.001+.004*sin(pi*i/24)**.58 for i in range(25)],'39181b','Lash',n=7,steps=1)
    for j in range(5):
     a=ps[j+17]
     sweep("睫梢",[a,a+V((s*.005,-.005,.002)),a+V((s*.011,-.009,.009))],[.0019,.0015,.00014],hair,'Lash',n=5,steps=2)
   else:sweep('眼睑高光',ps,.0018,'ecac87','Skin',n=6,steps=1)
  bind('Lid'+tag)
  closed=[]
  for j in range(17):
   tt=j/8-1;cx=(.091+tt*.061)*s;cz=2.558-.014*(1.-tt*tt)+.005*tt
   closed.append((cx,yface(cx,cz)-.004,cz))
  sweep("闭眼睫毛",closed,[.001+.003*sin(pi*i/16)**.48 for i in range(17)],'422025','Lash',n=6,steps=1)
  for p in closed[-4:-1]:sweep('闭眼睫梢',[p,V(p)+V((.008*s,-.006,-.003))],[.0019,.0004],'291b1b','Lash',n=4,steps=1)
  bind("Brow"+tag)
  pts=[(s*x,yface(x,z)-.004,z) for x,z in [(.038,2.63),(.061,2.632),(.112,2.631),(.15,2.623),(.17,2.61)]]
  sweep("眉",pts,[.0037,.009,.009,.006,.0005],hairmid,'Felt',n=10,steps=4,guide=Z,flat=.53)
  for j in range(8):
   t=j/8;x=.043+.093*t;z=2.628+.006*sin(t*pi-.5)
   sweep("细眉",[(s*x,yface(x,z)-.009,z-.006),(s*(x+.016),yface(x+.016,z)-.008,z+.007)],[.0014,.00021],hair,'Lash',n=5,steps=1)
  bind("Head");x=.018*s;z=2.453
  ball('鼻孔',(x,yface(x,z)-.0004,z),(.008,.003,.0037),'a35645','Skin',(-24,0,s*12),n=12,k=7)
 bind("Mouth")
 def pt(t,h,k=0):
  x=.086*t;z=2.391+.028*t*t+h*(1-t*t)
  return V((x,yface(x,z)-.0035-k*(1-t*t),z))
 ts=[i/16-1 for i in range(33)]
 def line(h,k):return [pt(t,h,k) for t in ts]
 for name,u,c in [('笑口',[line(.004,.004),line(-.012,.004),line(-.022,.004)],'71252b'),
   ('牙齿',[line(.004,.006),line(-.007,.006)],'fff1d9'),
   ('下唇',[line(-.02,.005),line(-.029,.008),line(-.036,-.002)],'d36b5e')]:
  vs,fs=__import__("studio").skin(u,False,False);mesh(name,vs,fs,c,'Skin',norm=True)
 top=[pt(t,.011+.007*exp(-((abs(t)-.23)/.2)**2),.001) for t in ts]
 vs,fs=__import__("studio").skin([line(.004,.006),line(.009,.008),top],False,False);mesh("上唇",vs,fs,'bb524e','Skin',norm=True)
 for s in both():ball("酒窝",pt(s,0,0),(.005,.003,.004),'b95d46','Skin',n=10,k=6)
 bind("Head")
def hairstyle():
 layer('03 · 梳发与马尾')
 rings=[]
 for j in range(19):
  h=j/18
  ring=[]
  for i in range(60):
   a=i*pi/30
   low=2.457+.344*ease((cos(a)+.13)/1.122)+.009*sin(3*a)
   t=mix(asin(clamp((low-2.625)/.335,-1,1)),1.564,h)
   ring.append((.24*sin(a)*cos(t)**.79,.03-.247*cos(a)*cos(t)**.81,2.625+.322*sin(t)))
  rings.append(ring)
 vs,fs=__import__("studio").skin(rings)
 mesh("发芯",vs,fs,hair,'Hair')
 # A fitted hairline follows the same superelliptic sections as the face.
 # It stays immediately below the swept locks, even as the head turns.
 def rimline(a):
  x=signpow(sin(a),.916)
  front=2.784-.155*abs(x)**2.53+.006*sin(23*x)+.011*sin(3.28*x)
  return mix(2.449+.023*abs(x),front,ease((cos(a)+.21)/.577))
 def roots(a,t,puff=0):
  z=mix(rimline(a),2.921,t)
  p=onrim(pr,a,z,.005+.011*sin(t*pi)**.47+puff,.916)
  return V(sculpt(p,a,t))+Z*(.007*t)
 under=[]
 for j in range(25):
  t=j/24
  under.append([roots(2*pi*i/124,t) for i in range(124)])
 vs,fs=__import__("studio").skin(under,False)
 mesh("贴合发际",vs,fs,lambda p,i:dye(hair,'26161c',.4*(1-i/3100)),'Hair',norm=True)
 for j in range(53):
  a=(j-26)*.051+.014*sin(19*j)
  t=.115+.089*sin(j*3.513)**2
  points=[roots(a+(.025*sin(j*3.5)+.061*sin(a))*k/4,t*k/4,.002) for k in range(5)]
  points[0].z-=.003+.003*sin(13*j)**2
  sweep("柔软发梢",points,[.00036,.00178,.00221,.00204,.0007],dye(hair,hairmid,.66+.33*sin(14*j)),'Hair',n=5,steps=2)
 def lock(pts,r,c,small=False):
  sweep("束发",pts,r,c,"Hair",n=10 if not small else 8,steps=3)
  for i in [-1,1]:
   pts2=[]
   for p,h in zip(pts,r):
    v=V(p);d=(v-V((0,.038,2.62))).normalized()
    pts2.append(v+d*h*.966+V((h*i*.238,0,0)))
   sweep('高光丝',pts2,[min(.0023,a*.091) for a in r],dye(c,hairhi,.49 if i==1 else .28),'Hair',n=4,steps=2)
 for i in range(33):
  a=(i-16)/16
  x=.211*a;z=2.788-.159*abs(a)**2.28+.006*sin(24*a)+.014*sin(a*3.4)
  ps=[(x,yface(x,z)+.005,z),(x*.992,yface(x,z)+.001,z+.047),(.246*a-.004,-.085+.047*a*a,2.941-.203*abs(a)**2.45),(.248*a,.068,2.931-.205*abs(a)**2.71),(.216*a,.183,2.88-.219*a*a),(.132*a,.276,2.733-.089*a*a),(.041*a,.297,2.549)]
  lock(ps,[.003,.018+.003*abs(a),.023+.002*abs(a),.028,.031,.024,.011],dye(hair,hairmid,random.uniform(.06,1)),True)
 for s in both():
  for j in range(8):
   q=j*.027
   lock([(.195*s,-.09+q,2.681),(.233*s,-.049+q,2.634+.71*q),(.238*s,.041+q*.7,2.578+.67*q),(.196*s,.179+q*.31,2.524+.598*q),(.113*s,.255,2.506+.32*q),(.016*s,.29,2.523+.09*q)],[.009,.021,.025,.028,.021,.006],dye(hair,hairmid,.5))
  sweep("鬓边碎发",[(.183*s,-.147,2.747),(.218*s,-.104,2.65),(.226*s,-.067,2.541),(.232*s,-.073,2.445)],[.005,.011,.008,.0005],hairmid,"Hair",n=6,steps=5)
  for j in range(7):
   a=s*(.825+.096*j);ps=[roots(a,.041,.003),roots(a,.235,.007),roots(a+s*.287,.527,.007),roots(a+s*.73,.552,.012),(.197*s,.146+.011*j,2.74-.026*j),(.127*s,.231,2.625-.012*j),(.036*s,.287,2.544)]
   lock(ps,[.0025,.009,.011,.012,.018,.012,.009],dye(hair,hairmid,.42+j*.071),True)
  for i in range(5):
   a=s*(1.15+.044*i);p=roots(a,.125,.005)
   sweep("耳前细绒",[p, (.224*s,-.1+.009*i,2.632),(.233*s,-.065+.005*i,2.555),(.232*s,-.048-.004*i,2.509-.015*i)],[.0039,.0046,.0031,.00021],dye(hair,hairmid,.2+i*.15),"Hair",n=6,steps=4)
 tor("发圈",(0,.297,2.535),(.079,.091),.019,'35636b','Knit',(59,0,0),n=21,m=7)
 bind("Pony")
 for j in range(12):
  a=j*pi/6
  ps=[(.015*cos(a),.237,2.596),(.061*cos(a),.309+.026*sin(a),2.528),(.078*cos(a),.4+.045*sin(a),2.418),(.093*cos(a)-.032,.416+.067*sin(a),2.215),(.073*cos(a)-.009,.415+.057*sin(a),2.034),(.033*cos(a)+.042,.423+.042*sin(a),1.92+.064*sin(a*3)),(.046*cos(a)+.077,.454+.037*sin(a),1.893+.081*sin(a))]
  lock(ps,[.018,.032,.042,.047,.04,.021,.0012],dye(hair,hairmid,random.random()))
 bind("Head")
def body():
 layer("04 · 红白条纹棉衫");bind('Spine')
 loft("颈",[(2.05,.148,.148),(2.165,.122,.121),(2.23,.109,.109),(2.368,.104,.109,0,.02),(2.445,.117,.117,0,.012)],skin,'Skin',n=24,steps=2,w=lambda p,i:weighted("Spine","Head",ease((p.z-2.227)/.152)))
 rows=[(1.363,.288,.18),(1.516,.27,.196),(1.703,.256,.189),(1.886,.275,.19),(2.008,.315,.207),(2.092,.339,.192),(2.154,.326,.151),(2.185,.244,.125),(2.219,.17,.154)]
 rr=interp([(*a,0,0) for a in rows],5)
 def seam(z,ang,t):
  v=onrim(rr,ang,z,.003)
  return (v.x,v.y,v.z-(.061*max(cos(ang),0)**3+.016*max(-cos(ang),0)**3)*t**3)
 for i in range(12):
  rings=[]
  for j in range(4):
   h=(i+j/3)/12;z=mix(1.412,2.219,h)
   rings.append([seam(z,k*2*pi/42,h) for k in range(42)])
  vs,fs=__import__('studio').skin(rings,False)
  mesh("条纹",vs,fs,shirt if i%2==0 else red,'Knit',norm=True)
 sweep('领圈',[seam(2.219,k*2*pi/42,1) for k in range(42)],.012,red,'Knit',n=7,steps=1,loop=True)
 layer("05 · 水洗背带裤")
 loft('腰腹',[(1.214,.275,.194),(1.275,.308,.223),(1.392,.315,.228),(1.512,.303,.213),(1.627,.291,.212),(1.668,.28,.205)],jean,'Denim',n=24,steps=2,e=.824,w=lambda p,i:weighted("Hips","Spine",ease((p.z-1.385)/.234)))
 for j in [1.584,1.633]:thread("双针车线",ellipse((0,0,j),.298,.221),.0019,'d39e65',dash=.014,gap=.006)
 for j in [1,-1]:
  rings=[]
  for i in range(13):
   t=i/12
   row=[]
   for k in range(13):
    x=k/6-1
    z=mix(1.598,2.007,t)+.009*x
    row.append((x*mix(.269,.187,t),-j*(.223-.061*x*x-.011*sin(t*pi)+.01*t),z))
   rings.append(row)
  vs,fs=__import__('studio').skin(rings,False,False)
  mesh("背带胸兜",vs,fs,jean,'Denim',norm=True)
  sweep('折边',rings[-1],.007,indigo,'Denim',n=6,steps=1)
  thread('包边车线',[(x,y-.003*j,z-.011) for x,y,z in rings[-1]],.0016,'deb174',dash=.011,gap=.006)
  for k in [0,-1]:
   sweep('滚边',[r[k] for r in rings],.005,indigo,'Denim',n=5,steps=1)
   thread('车线',[(r[k][0]*.96,r[k][1]-.009*j,r[k][2]) for r in rings],.0017,'d19759',dash=.017,gap=.006)
 block('前袋',(0,-.23,1.866),(.227,.016,.171),indigo,'Denim',bevel=.008)
 pts=[(-.104,-.24,1.93),(-.104,-.24,1.811),(0,-.24,1.79),(.104,-.24,1.811),(.104,-.24,1.93)]
 thread('袋线',pts,.0018,'d7a264',dash=.009,gap=.005,steps=1)
 for s in both():
  strap=[(s*.152,-.204,1.957),(s*.167,-.202,2.022),(s*.193,-.171,2.136),(s*.21,-.074,2.208),(s*.208,.038,2.213),(s*.173,.151,2.152),(s*.142,.215,1.982)]
  sweep("肩带",strap,.041,jean,'Denim',guide=X,flat=.237,n=12,steps=4)
  for k in both():thread("肩线",[(x+.028*k,y*1.048,z+.008) for x,y,z in strap],.00175,'ce965f',dash=.012,gap=.005)
  tor("铜扣",(s*.155,-.224,2.018),(.035,.027),.005,bronze,'Brass',(84,5*s,s*16),n=18,m=6)
  ball("铆钉",(s*.154,-.224,1.974),(.018,.009,.019),bronze,'Brass',n=14,k=9)
  tor("扣缘",(s*.154,-.233,1.974),.013,.002,'ffcd82','Brass',(90,0,0),n=16,m=5)
  bind("Hips")
  x=.154*s
  loft("腿",[(.121,.062,.068,x,0),(.282,.071,.075,x,0),(.521,.099,.102,x,.008),(.771,.097,.104,x,-.021),(1.109,.123,.129,x,.008),(1.35,.133,.142,x,.012)],skin,'Skin',n=18)
  loft("短裤",[(.963,.148,.146,x,0),(1.016,.151,.151,x,0),(1.08,.141,.149,x,0),(1.229,.166,.173,x,0),(1.365,.145,.169,x,0)],jean,'Denim',n=21)
  loft("翻边",[(.972,.151,.154,x,0),(1.002,.154,.157,x,0),(1.052,.149,.156,x,0)],'364b64','Denim')
  loft("棉袜",[(.117,.081,.088,x,0),(.245,.08,.083,x,0),(.296,.077,.08,x,0),(.317,.078,.087,x,0)],'d9cfb5','Knit',n=16)
  ball("布鞋",(x,-.071,.104),(.124,.208,.102),'d76d66','Denim',n=18,k=10,e=.65)
  ball("鞋底",(x,-.071,.044),(.124,.218,.044),'ead7b7','Sole',n=18,k=9,e=.49)
  for i in [1,2]:block('魔术贴',(x,-.074*i,.184),(.236,.048,.023),'c3645c','Denim',(14,0,4),bevel=.01)
  bind("Spine")
def joints(s):
 return [V((s*.328,0,2.104)),V((s*.399,-.014,1.657)),V((s*.404,-.039,1.249))]
def arms():
 layer("06 · 双臂和手")
 for s in both():
  a,b,c=joints(s);tag='L' if s>0 else 'R'
  bind('Arm'+tag)
  def at(t):return a.lerp(b,t)
  rows=[]
  for u,r in [(-.191,.021),(-.174,.065),(-.09,.099),(.013,.109),(.29,.103),(.616,.094),(.848,.081),(.981,.077),(1.048,.078),(1.206,.078),(1.28,.076),(1.514,.068),(1.799,.051),(1.907,.05),(1.966,.046)]:
   p=a.lerp(b,u) if u<=1 else b.lerp(c,(u-1))
   rows.append((p.z,r,r*.978,p.x,p.y))
  def w(p,i):
   r=ease((1.763-p.z)/.194);k=ease((1.307-p.z)/.097)
   return {'Arm'+tag:1.-r,'Fore'+tag:r*(1-k),'Hand'+tag:r*k}
  loft('手臂',rows[::-1],skin,'Skin',n=20,steps=3,w=w)
  for j,(lo,hi,r,rr) in enumerate([(-.249,-.166,.0005,.093),(-.166,-.039,.093,.122),(-.039,.1,.122,.125),(.1,.232,.125,.121),(.232,.37,.121,.118),(.37,.479,.118,.121)]):
   rings=[]
   for k in range(4):
    t=k/3;u=mix(lo,hi,t);p=at(u)
    rad=mix(r,rr,t)+(.013 if j<=1 else .002)*sin(pi*t)
    rings.append([p+V((cos(q)*rad,sin(q)*rad,cos(q)*s*.016)) for q in [i*2*pi/24 for i in range(24)]])
   vs,fs=__import__('studio').skin(rings,False)
   if j==0:fs.append(tuple(range(24)))
   mesh("横条袖",vs,fs,red if j%2 else shirt,'Knit',norm=True)
  sweep("袖口",rings[-1],.0062,'f3ba9a','Thread',n=6,steps=1,loop=True)
  bind("Hand"+tag)
  # fingers point down and curve towards the surface of the toy
  def palm(x,y,z):return c+V((s*x,y,z))
  ball("手掌",palm(0,0,-.074),(.043,.074,.107),skin,"Skin",n=18,k=13,e=.836)
  for i in range(4):
   y=(i-1.5)*.031
   l=(.252,.268,.251,.216)[i]
   x=.011+.004*cos(i)
   pts=[palm(.003,y,-.129),palm(x,y*1.13,-.169),palm(x-.008,y*1.21,-l+.037),palm(x-.023,y*1.23,-l+.01),palm(x-.031,y*1.21,-l)]
   sweep("手指",pts,[.021,.017,.015,.012,.0031],skin,"Skin",n=10,steps=3)
   ball("指甲",palm(x-.009,y*1.21,-l+.015),(.006,.01,.015),'f6b69b','Skin',(0,s*26,0),n=11,k=7)
  sweep("拇指",[palm(.001,-.034,-.056),palm(-.021,-.069,-.082),palm(-.045,-.093,-.122),palm(-.067,-.093,-.155),palm(-.07,-.095,-.166)],[.036,.03,.023,.016,.004],skin,'Skin',n=11,steps=3)
  bind('Spine')
def rig():
 bones=[('Hips',None,(0,0,1.385),(0,0,1.548)),('Spine','Hips',(0,0,1.55),(0,0,2.178)),('Head','Spine',(0,0,2.284),(0,0,2.782)),('Mouth','Head',(0,-.214,2.392),(0,-.214,2.449)),('Pony','Head',(0,.28,2.52),(0,.4,2.018))]
 for s in both():
  t='L' if s>0 else 'R'
  a,b,c=joints(s)
  bones.extend([('Arm'+t,'Spine',a,b),('Fore'+t,'Arm'+t,b,c),('Hand'+t,'Fore'+t,c,c-Z*.172),('Eye'+t,'Head',(s*.091,-.214,2.552),(s*.091,-.214,2.601)),('Lid'+t,'Head',(s*.091,-.214,2.552),(s*.091,-.214,2.601)),('Brow'+t,'Head',(s*.091,-.21,2.626),(s*.091,-.21,2.663))])
 armature(bones)
def pose(k,t):
 phase=t*2*pi
 hug=ease((t-.33)/.6) if k=='Hug' else (1 if k=='Hold' else 0)
 if k=='Hug':reach=ease(t/.32)
 elif k=='Hold':reach=1
 else:reach=0
 sway=sin(phase) if k in ('Idle','Hold') else 0
 happy=hug
 h=12.2+reach*18-21*hug+sway*1.24
 r=orient((h,hug*5,0));p=V((0,0,1.55))
 out={'Spine':r,'Head':(7.5-2*reach+9*happy+1.48*sway,2-21*happy,2+4*happy+2.3*sway),'Pony':(-5+sway*5,4*happy,0)}
 for s in both():
  tag='L' if s>0 else 'R'
  a,b,c=joints(s);a1=p+r@(a-p)
  end=V((s*.49,-.582,1.598))
  mid=V((s*.162,-.849,1.607));last=V((s*.148-.136,-.548-.016*s,1.978+s*.057+.009*sway))
  target=end.lerp(mid,reach).lerp(last,hug)
  D=target-a1;ab=(b-a).length;bc=(c-b).length
  length=clamp(D.length,.09,ab+bc-.005);d=D.normalized();target=a1+d*length
  elbowguide=V((s*(.91-.3*reach),-.16,-1.02))
  u=(elbowguide-d*elbowguide.dot(d)).normalized()
  axial=(length*length+ab*ab-bc*bc)/(2*length)
  b1=a1+d*axial+u*sqrt(max(0,ab*ab-axial*axial))
  A=(b-a).normalized().rotation_difference((b1-a1).normalized()).to_matrix()
  B=(c-b).normalized().rotation_difference((target-b1).normalized()).to_matrix()
  idir=V((-.42*s,-.76,-.2)).lerp(V((-.28*s,-.864,-.18)),reach).lerp(V((-.96*s,-.339,.066*s)),hug).normalized()
  side=V((s*.5,-.77,.27));axis=side-idir*side.dot(idir);axis.normalize()
  C=M((axis*s,(-idir).cross(axis*s),-idir)).transposed()
  out['Arm'+tag]=r.transposed()@A;out['Fore'+tag]=A.transposed()@B;out['Hand'+tag]=B.transposed()@C
  out['Eye'+tag+'*']=(1,1-.914*ease((happy-.49)/.41),1)
  shut=ease((happy-.5)/.44)
  out['Eye'+tag+'@']=(-s*.009*shut,.059*shut,0)
  out['Lid'+tag+'@']=(0,.031*(1-shut),0)
  out['Brow'+tag]=(0,s*(4-2*happy),0)
  out['Brow'+tag+'@']=(0,0,.017*reach-.021*happy)
 return out
def main():
 reset('rose');features();hairstyle();body();arms();rig()
 for k,n in [('Idle',86),('Hug',118),('Hold',86)]:keyaction(k,n,lambda t:pose(k,t))
 bake_occlusion(10,.073,.47)
 studio((0,0,1.49),3.34)
 save('Idle');useclip(opt.clip,opt.frame)
 preview({'face':(-3,5,3.41,(0,0,2.534)),'detail':(24,7,2.31,(0,-.005,2.39)),'hug':(0,7,1.86,(0,-.263,2.108))})
 export()
