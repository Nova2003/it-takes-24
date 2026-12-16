"""it takes 24 · The tide visitor. Blender 5.
Y runs from snout to fork. The stall, stroke and turn are coupled to a
travelling spine wave. Surface marks use the very same skin weights."""
import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from studio import *
from bisect import bisect_left
reset('duke')
matcfg['Hide']=(.394,0,.082,.004,118)
matcfg['Fin']=(.383,.051,.061,.003,133)
matcfg['Shell']=(.342,.035,0,.0022,142)
def ramp(a,b,x):return ease((x-a)/(b-a))
def gauss(x,y=0):return exp(-x*x-y*y)
def clamp01(x):return max(.0001,min(.9999,x))
def between(v,anchors):
 if v<=anchors[0][0]:return {anchors[0][1]:1}
 for (a,l),(b,r) in zip(anchors,anchors[1:]):
  if v<b:return weighted(l,r,ramp(a,b,v))
 return {anchors[-1][1]:1}
def sblend(p,i):return between(p.y,[(-1.18,'Head'),(-.336,'Root'),(.451,'Loin'),(1.444,'Peduncle'),(2.455,'Fluke')])
mint='24d3ab';teal='069b8a';light='7af0c4';blue='1459a3';ink='092a43';gold='ffde7e'
# Main cross sections (longitudinal station, half breadth, half height, centre).
rows=[(-2.581,.032,.026,-.238),(-2.554,.28,.172,-.226),(-2.455,.444,.317,-.19),
 (-2.289,.636,.535,-.109),(-2.111,.826,.72,-.036),(-1.928,.972,.832,-.017),
 (-1.724,1.106,.958,-.006),(-1.477,1.216,1.067,-.014),(-1.136,1.299,1.151,-.018),
 (-.65,1.373,1.263,-.024),(-.138,1.364,1.301,.012),(.325,1.276,1.279,.05),
 (.717,1.116,1.141,.087),(1.102,.921,.918,.102),(1.458,.621,.656,.106),
 (1.791,.411,.471,.111),(2.137,.277,.34,.104),(2.391,.185,.264,.101),(2.652,.049,.078,.114)]
dense=interp(rows,8)
ys=[x[0] for x in dense]
def section(y):
 j=min(len(dense)-1,max(1,bisect_left(ys,y)))
 a,b=dense[j-1],dense[j]
 return tuple(mix(u,v,clamp((y-a[0])/(b[0]-a[0]))) for u,v in zip(a[1:],b[1:]))
def shape(y,a):
 w,h,z=section(y)
 x=w*signpow(cos(a),.964)
 z+=h*signpow(sin(a),.964)
 # Sweep the cheeks into the bridge. Preserve the superciliary ledge.
 inset=gauss((y+1.999)/.384,(z-.306)/.213)
 brow=gauss((y+1.976)/.477,(z-.562)/.163)
 cheek=gauss((y+1.76)/.565,(z+.143)/.276)
 jowl=gauss((y+1.33)/.448,(z+.461)/.317)
 dx=.12*cheek-.116*inset+.086*brow+.046*jowl
 # Three grooves in the surface, between the eye and shoulder.
 for j in range(3):
  q=(y+1.229-j*.242+.355*(z-.289)+.152*(z-.286)**2)/.047
  dx-=.034*gauss(q)*ramp(-.129,.091,z)*ramp(.729,.537,z)
 return V((x+dx*cos(a),y,z))
def flank(s,y,z,amount=0):
 w,h,c=section(y)
 a=asin(signpow(clamp((z-c)/h,-.999,.999),1/.964))
 p=shape(y,a);p.x=(p.x+amount)*s
 return p
def surface(p,i):
 x,y,z=p
 w,h,c=section(y);u=(z-c)/h
 top=ramp(.078,.976,u)
 a=dye('06a882','016174',top*.941)
 a=dye(a,'16ddae',.254+.329*gauss((y+.841)/1.554,(u-.113)/.44))
 a=dye(a,'87d7af',ramp(-.467,-.89,u+.061*sin(3*y))*.764)
 a=dye(a,'d8f3cb',ramp(-.817,-1,u)*.636)
 a=dye(a,'236985',ramp(1.027,2.638,y)*.694)
 a=dye(a,'0d3556',.638*gauss((y+2.033)/.399,(z-.332)/.202))
 # Hand-painted tide bars along the back and pearlescent flecking.
 q=y*10.62+u*1.751+.33*sin(6*u)
 stripe=max(0,cos(q))**3*ramp(.4,.81+.12*sin(6.73*y),u)*ramp(-1.81,-.08,y)
 a=dye(a,'064764',.532*stripe)
 return mul(a,1+.029*cos(y*34.16+z*23)*sin(z*16.13-y*11.5))
layer("01 · Lagoon / 蒙皮与肩线")
bind(sblend)
vs,fs=skin([[shape(r[0],2*pi*j/96) for j in range(96)] for r in dense])
body=mesh("Breakwater · continuous sculpt",vs,fs,surface,"Hide")
# Skin-bound scales, receding toward the peduncle. A ridge catches only
# grazing light, keeping the front thirds simple enough for a small screen.
for s in both():
 for j in range(3):
  ps=[(-1.229+j*.242-.355*(z-.289)-.152*(z-.286)**2,z) for z in [.693,.57,.414,.241,.031,-.133]]
  sweep("Gill · incision",[flank(s,y,z,.005) for y,z in ps],[.002,.039,.055,.054,.037,.003],'064450','Hide',n=10,guide=X,flat=1.09)
  sweep("Raised operculum",[flank(s,y+.058,z-.009,.004) for y,z in ps],[.003,.037,.047,.039,.022,.002],mint,'Hide',n=9)
  sweep("Gill · reflected edge",[flank(s,y-.062,z+.011,.009) for y,z in ps],[.001,.011,.016,.014,.009,.001],'71e6b5','Hide',n=6)
 for row in range(5):
  for j in range(8-row//2):
   y=-.46+j*.274+.137*(row%2)+.071*row
   w,h,c=section(y);z=c+h*(.667-row*.25)
   if row<2 and y<.627:continue
   a=clamp(h*.146,.05,.164)
   points=[flank(s,y+.12*sin(t),z+a*cos(t),.0045) for t in (0,.617,1.31,2.046,2.58,pi)]
   sweep('Crescent scale',points,[.001,.012,.017,.015,.009,.001],dye('067672','78dfae',row*.197),'Hide',n=5,steps=2)
   if (j+row)%3==1:
    p=flank(s,y+.039,z+.026,.007)
    ball('Mica fleck',p,(.01,.03,.027),'b0f4bf','Shell',n=8,k=5)
 # Subtle broken highlights along the lateral line.
 for j in range(8):
  y=.149+j*.278;w,h,c=section(y)
  p=flank(s,y,c-.081*h,.011)
  ball('Lateral line',p,(.013,.053-j*.003,.019),dye('caf5c3','38ceb6',j/9),'Shell',n=9,k=6)
layer("02 · Boar / 鼻镜、颌、獠牙")
bind('Head')
def muzzle(p,i):
 x,y,z=p
 return dye(dye('058b78','21cd9c',ramp(-.448,-.067,z)),'79e9b0',ramp(-.088,.157,z)*.83)
# Rounded bridge and a rolled, scooped nose pad with two true inset pits.
def snout():
 rings=[]
 for y,w,h,z in [(-1.824,.749,.371,-.173),(-2.192,.743,.405,-.191),(-2.446,.624,.37,-.187),(-2.612,.61,.336,-.186),(-2.736,.677,.382,-.167),(-2.864,.681,.381,-.177),(-2.926,.617,.329,-.179)]:
  rings.append([V((w*signpow(cos(a),.864)*(1-.103*sin(a)),y-.06*sin(a),z+h*signpow(sin(a),.83))) for a in [i*pi/32 for i in range(64)]])
 vs,fs=skin(rings)
 mesh('Bridge · pear shaped muzzle',vs,fs,muzzle,'Hide')
snout()
ball("Velvet pad",(0,-2.893,-.189),(.649,.114,.339),lambda p,i:dye('04776d','2dba94',ramp(-.51,.158,p.z)),'Hide',(9,0,0),n=48,k=22,e=.808)
for s in both():
 p=(s*.274,-2.991,-.178)
 R=(8,-s*16,s*7)
 ball("Nostril · shadow",p,(.141,.036,.185),'083d41','Leather',R,n=25,k=12,e=.922)
 ball("Nostril · hollow",(s*.274,-3.021,-.166),(.099,.018,.138),'061e32','Lash',R,n=23,k=11)
 tor('Raised nose rim',p,(.141,.189),.022,'279d79','Hide',R=orient(R)@rot("X",90),n=34,m=7)
 # The smile curves round the jaw and widens at the tusk sockets.
 arc=[(s*x,y,z) for x,y,z in [(0,-2.734,-.493),(.288,-2.69,-.486),(.538,-2.495,-.439),(.779,-2.232,-.346),(1.002,-1.984,-.276),(1.129,-1.811,-.301),(1.14,-1.76,-.36)]]
 sweep('Rictus · charcoal',arc,[.038,.039,.041,.054,.067,.045,.007],'203239','Lash',n=11)
 sweep('Rictus · gum',[(x,y,z-.029) for x,y,z in arc],[.016,.024,.032,.027,.042,.026,.003],'743c49','Hide',n=9)
 sweep('Smile line',[(x,y+.021,z+.078) for x,y,z in arc[2:]],[.001,.028,.038,.032,.002],'47d6a6','Hide',n=9)
 base=V((s*.824,-2.134,-.372))
 ball('Ivory · socket',base,(.229,.233,.152),'4c7062','Hide',n=24,k=13)
 curve=[(.813,-2.137,-.299),(.862,-2.193,-.436),(.902,-2.208,-.69),(.934,-2.169,-1.009),(.936,-2.063,-1.324),(.892,-1.884,-1.602),(.817,-1.666,-1.842),(.767,-1.562,-1.918)]
 def ivory(p,i):
  a=dye('977043','f8d28b',ramp(-.374,-.731,p.z))
  a=dye(a,'ffefc0',ramp(-.536,-1.357,p.z))
  t=gauss((p.z+.571)/.015)+.68*gauss((p.z+.616)/.014)
  return mul(a,1-.114*t+.016*sin(107*p.z))
 sweep('Tusk · curved ivory',[(s*x,y,z) for x,y,z in curve],[.117,.201,.184,.154,.117,.074,.029,.003],ivory,'Shell',n=23,steps=4)
 for j in range(2):
  tor('Enamel line',(s*(.88+.009*j),-2.2,-.553-j*.055),(.195-.004*j,.198-.004*j),.0067,'b5814c','Shell',R=(0,-s*7,0),n=28,m=5)
bind('Jaw')
ball('Underjaw · chin',(0,-1.973,-.592),(.811,.723,.305),lambda p,i:dye('187869','6ad5a5',ramp(-.413,-.842,p.z)),'Hide',(0,0,0),n=40,k=20,e=.81)
ball('Mouth · depth',(0,-2.084,-.472),(.752,.539,.273),'342439','Lash',n=34,k=18)
ball('Tongue · petal',(0,-2.457,-.525),(.448,.199,.097),'de8977','Skin',n=26,k=12)
sweep('Lower lip',[(x,-2.676+x*x*.81,-.542+x*x*.219) for x in [-.726,-.511,-.222,0,.222,.511,.726]],[.001,.048,.064,.067,.064,.048,.001],'35bb91','Hide',n=12)
for s in both():
 for j in range(2):
  x=.468+.142*j
  sweep('Tooth',( (s*x,-2.576+.119*j,-.551+.081*j),(s*(x+.008),-2.62+.125*j,-.488+.072*j),(s*(x+.004),-2.625+.133*j,-.396+.051*j) ),[.067,.076,.004],'ffe9b9','Shell',n=11)
layer('03 · Storm eyes / 眉弓与瞳')
bind('Head')
for s in both():
 # The eye is a lenticular black socket fitted just below a heavy swept lid.
 p=flank(s,-2.076,.327,.016)
 ax=V((s*.718,-.673,.187)).normalized()
 horiz=V((.688,s*.735,0)).normalized()
 A= M((horiz,-ax,horiz.cross(-ax))).transposed()@rot('Y',-s*19)
 def site(x,y,z):return p+A@V((s*x,y,z))
 ball('Socket · dark teal',p,(.426,.118,.222),'062f3b','Hide',A,n=36,k=17)
 ball('Eye glass',site(-.009,-.048,.006),(.352,.124,.166),'06263c','Eye',A,n=36,k=18)
 part('Iris')
 ball('Lantern · iris',site(-.062,-.126,-.018),(.189,.069,.149),'ffbb35','Eye',A,n=30,k=17)
 ball('Lantern · ring',site(-.062,-.158,-.017),(.149,.054,.121),'ffe88d','Shell',A,n=27,k=14)
 part('Body')
 ball('Cat slit',site(-.076,-.199,-.021),(.042,.019,.111),'09152c','Eye',A,n=23,k=12)
 ball('Catchlight',site(-.132,-.216,.027),(.041,.018,.039),'fff8db','Glint',A,n=14,k=8)
 ball('Glint',site(.002,-.217,-.056),.016,'fff3ac','Glint',A,n=9,k=6)
 sweep('Lower eyelid',[site(x,y,z) for x,y,z in [(-.399,0,.037),(-.256,-.095,-.136),(.037,-.075,-.189),(.251,-.025,-.141),(.429,.087,-.036)]],[.002,.031,.042,.028,.003],'37bf9e','Hide',n=11)
 lid=[(-.475,.092,.045),(-.36,-.041,.079),(-.093,-.127,.161),(.155,-.115,.204),(.343,.027,.211),(.563,.198,.225)]
 sweep('Brow · wave',[site(x,y,z) for x,y,z in lid],[.014,.107,.166,.179,.139,.002],lambda p,i:dye('087966','24c8a1',ramp(.178,.673,p.z)),'Hide',n=16,steps=4)
 sweep('Lid · shadow',[site(x,y-.046,z-.116) for x,y,z in lid],[.002,.035,.054,.059,.04,.001],'0b4e4c','Hide',n=9)
 for j,(y,z,r) in enumerate([(-2.057,.071,.038),(-1.94,.026,.047),(-1.856,.106,.04),(-1.775,.028,.027),(-1.734,.15,.021)]):
  ball('Freckle',flank(s,y,z,.005),(.014,r,r*.716),'b1e4a7','Hide',n=9,k=6)


# Fins are double curved closed membranes. Each station is (leading edge,
# trailing edge, half thickness); the lip, piping and rays deform together.
def membrane(name,knots,normal,weight,color,edge,barbs=True,lip=.073,stitch=False):
 normal=V(normal);bind(weight)
 dense=interp([(*p,*q,t) for p,q,t in knots],6)
 def site(i,u,v=0):
  row=dense[i];p,q=V(row[:3]),V(row[3:6])
  return p.lerp(q,u)+normal*(row[6]*(.383*sin(u*pi)+v))
 rails=[];cols=[]
 for j,station in enumerate(dense):
  ring=[]
  for k in range(32):
   a=2*pi*k/32;u=.5-.5*cos(a)
   ring.append(site(j,u,sin(a)))
   tone=dye(color[0],color[1],ramp(.037,.834,u))
   tone=dye(tone,color[2],ramp(.552,1,j/len(dense))*.763)
   tone=mul(tone,.876+.17*abs(sin(a))+.046*cos(11*u))
   cols.append(tone)
  rails.append(ring)
 vs,fs=skin(rails)
 mesh(name+' · sail',vs,fs,lambda p,i:cols[i],'Fin')
 lane=list(range(0,len(dense),2))
 for end in [0,1]:
  ps=[site(i,end) for i in lane]
  rr=[max(.004,lip*min(1.2,dense[i][-1]*9+.066)*(1.16-.47*i/len(dense))*(1-.658*end)) for i in lane]
  sweep(name+' · piping',ps,rr,edge if not end else color[1],'Hide',n=10,steps=2)
  if not end:
   ps=[site(i,.037,.831) for i in lane[1:-1]]
   sweep(name+' · sidelight',ps,[r*.199 for r in rr[1:-1]],light,'Shell',n=6,steps=2)
   if stitch:thread(name+' · welt',[site(i,.096,.691) for i in lane[:-1]],.008,'8eebcf',dash=.056,gap=.033,steps=2)
 if barbs:
  for j in [1,2,3]:
   stop=round((len(dense)-1)*(.271+j*.162))
   ps=[];rad0=[]
   for ii in range(14):
    t=ii/13;k=round(mix(2,stop,t));u=mix(.084+.092*j,.989,t**1.29)
    ps.append(site(k,u,sqrt(max(0,1-(1-2*u)**2))+.011))
    rad0.append(.004+.016*sin(pi*t)**.761)
   sweep(name+' · ray',ps,rad0,dye(color[0],edge,.422),'Fin',n=6,steps=2)
   if name.startswith('Wing') or name.startswith('Fork'):
    reverse=[]
    for ii in range(14):
     t=ii/13;k=round(mix(2,stop,t));u=mix(.084+.092*j,.989,t**1.29)
     reverse.append(site(k,u,-sqrt(max(0,1-(1-2*u)**2))-.009))
    sweep(name+' · reverse ray',reverse,[r*.73 for r in rad0],dye('1261a6','1e9cac',.39),'Fin',n=6,steps=2)
def swing(s,stations):return [((s*p[0],*p[1:]),(s*q[0],*q[1:]),t) for p,q,t in stations]
deep=('0858ac','071d4b','1c83b9')
shallow=('18b9a4','075c78','2bd6aa')
for s in both():
 side='L' if s==1 else 'R'
 layer('04 · Folded ears / 翻耳')
 # Cupped cartilage. Interior is a continuous blue-to-jade recessed bowl.
 def cup(p,i):return weighted('Head','Ear'+side,ramp(.654,1.234,p.z))
 bind(cup)
 opening=V((s*.149,-.989,.014)).normalized()
 rim=interp([(.388,-1.434,.776),(.618,-1.461,1.21),(1.041,-1.315,1.529),(1.271,-1.166,1.616),(1.238,-1.156,1.465),(1.119,-1.145,1.188),(.946,-1.193,.759),(.842,-1.312,.636),(.613,-1.397,.656)],5,True)[:-1]
 rim=[V((x*s,y,z)) for x,y,z in rim]
 hub=V((.846*s,-1.301,1.051))
 rings=[];paints=[]
 for scale,offset,col in [(0.012,-.147,'137e7b'),(.483,-.14,teal),(.839,-.101,mint),(1,0,'18bd90'),(.966,.062,'49dba7'),(.829,.087,'31d1a5'),(.771,.054,'1b9faa'),(.684,.029,'107ca3'),(.487,.006,'105686'),(.211,-.026,'12406e'),(.002,-.061,'112f51')]:
  rings.append([hub.lerp(q,scale)+opening*offset for q in rim])
  paints.extend([col]*len(rim))
 vs,fs=skin(rings)
 mesh('Tide ear · cupped',vs,fs,lambda p,i:paints[i],'Hide')
 sweep('Helix',[(s*x,y,z) for x,y,z in [(.694,-1.524,.87),(.832,-1.457,1.127),(1.033,-1.371,1.318),(1.136,-1.257,1.492)]],[.021,.049,.023,.002],'1b8d9f','Fin',n=9)
 layer('05 · Wing fins / 蓝色胸鳍')
 def wing(p,i):
  return between(abs(p.x),[(.885,'Root'),(1.537,'Wing'+side),(2.854,'Tip'+side)])
 stations=[
 ((.954,-.598,.489),(.831,1.294,.271),.122),
 ((1.339,-.493,.605),(1.35,1.269,.409),.171),
 ((1.685,-.154,.813),(1.718,1.432,.507),.158),
 ((2.062,.231,1.096),(1.97,1.729,.651),.127),
 ((2.322,.785,1.337),(2.148,1.667,.843),.099),
 ((2.553,1.327,1.462),(2.436,1.763,1.171),.08),
 ((2.771,1.861,1.508),(2.693,2.031,1.318),.059),
 ((2.933,2.359,1.45),(2.861,2.431,1.362),.032),
 ((2.997,2.661,1.466),(2.982,2.679,1.451),.009)]
 membrane('Wing '+side,swing(s,stations),(-.331*s,-.132,.934),wing,deep,'12b58e',True,.119,True)
 # Lower, swept pectoral fins and posterior pair.
 def skim(p,i):return weighted('Root','Skate'+side,ramp(.817,1.429,abs(p.x)))
 membrane('Skater '+side,swing(s,[
 ((.927,-1.054,-.463),(.996,.306,-.792),.101),
 ((1.27,-.773,-.637),(1.284,.253,-.914),.154),
 ((1.558,-.421,-.811),(1.486,.431,-1.064),.119),
 ((1.825,.138,-1.02),(1.712,.695,-1.073),.093),
 ((2.096,.834,-1.135),(1.99,1.024,-1.162),.053),
 ((2.175,1.361,-1.097),(2.134,1.384,-1.114),.018),
 ((2.189,1.526,-1.066),(2.179,1.532,-1.069),.006)]),(.444*s,-.172,.879),skim,shallow,'23cca3',False,.047)
 membrane('Pelvic '+side,swing(s,[
 ((.51,.497,-.514),(.497,1.454,-.232),.069),
 ((.874,.736,-.449),(.84,1.407,-.327),.092),
 ((1.043,1.222,-.527),(1.03,1.62,-.453),.077),
 ((1.254,1.811,-.621),(1.216,1.949,-.563),.04),
 ((1.321,2.101,-.596),(1.317,2.109,-.583),.006)]),(.3*s,-.043,.956),sblend,shallow,'29c39c',False,.04)
layer('06 · Dorsal and fork / 镰状背鳍与叉尾')
membrane('Keel',[
 ((0,-.021,1.109),(0,1.434,.728),.16),
 ((0,.08,1.337),(0,1.119,1.087),.161),
 ((0,.269,1.711),(0,.914,1.425),.137),
 ((0,.62,2.068),(0,.951,1.796),.099),
 ((0,1.125,2.333),(0,1.231,2.166),.062),
 ((0,1.696,2.47),(0,1.711,2.379),.026),
 ((0,1.974,2.474),(0,1.98,2.457),.004)],(1,0,0),lambda p,i:weighted('Loin','Keel',ramp(1.18,1.81,p.z)),shallow,'059473',True,.077)
def fluke(p,i):return weighted('Peduncle','Fluke',ramp(1.516,2.237,p.y))
for s in both():
 def tail(y,z):return (0,y,.107+s*z*(1 if s>0 else .818))
 membrane('Fork'+str(s),[
 (tail(1.727,-.044),tail(2.721,-.054),.176),
 (tail(1.949,.326),tail(2.768,.275),.136),
 (tail(2.264,.766),tail(2.779,.59),.131),
 (tail(2.671,1.165),tail(2.906,.967),.106),
 (tail(3.146,1.452),tail(3.193,1.332),.066),
 (tail(3.617,1.593),tail(3.646,1.508),.034),
 (tail(3.827,1.636),tail(3.832,1.629),.006)],(1,0,0),fluke,deep,'0bac8c',True,.059)
# Central ridge merges into a short, flattened, lanceolate point.
bind(fluke)
loft('Lateral keel',[(1.54,.431,.119),(1.93,.445,.157),(2.411,.287,.145),(2.96,.187,.094),(3.612,.093,.061),(4.02,.008,.008)],teal,'Hide',n=25,steps=3,R=(-90,0,0),p=(0,0,.115))
for s in both():
 sweep("Tail · pearl edge",[(s*.396,1.778,.079),(s*.389,2.126,.104),(s*.246,2.62,.117),(s*.147,3.276,.122),(s*.026,3.936,.12)],[.006,.034,.032,.024,.007],'47e3bb','Shell',n=9)
bake_occlusion(9,.168,.534)
bones=[
 ('Root',None,(0,0,0),(0,-.65,0)),
 ('Head','Root',(0,-.65,0),(0,-2.527,-.126)),
 ('Jaw','Head',(0,-1.525,-.391),(0,-2.59,-.523)),
 ('Loin','Root',(0,0,0),(0,.891,.09)),
 ('Peduncle','Loin',(0,.891,.09),(0,1.942,.11)),
 ('Fluke','Peduncle',(0,1.942,.11),(0,3.231,.13)),
 ('Keel','Loin',(0,.595,1.052),(0,1.132,2.164))]
for s in both():
 side='L' if s==1 else 'R'
 bones.extend([
  ('Ear'+side,'Head',(.694*s,-1.386,.784),(1.055*s,-1.235,1.372)),
  ('Wing'+side,'Root',(1.011*s,.151,.522),(1.953*s,.712,.899)),
  ('Tip'+side,'Wing'+side,(1.953*s,.712,.899),(2.844*s,2.213,1.411)),
  ('Skate'+side,'Root',(.953*s,-.192,-.672),(1.92*s,.681,-1.111))])
armature(bones)
def posing(mode,t):
 fast=mode in ('Dart','Breach')
 w=2*pi*t;v=2*w if fast else w;wave=lambda p:sin(v-p)
 strain=1.167 if fast else .852
 balloon=mode=='Bubbles'
 down=mode=='Sink'
 turn=mode=='Vortex'
 flap=wave(.056)
 jaw=4+2.83*wave(1.721)
 if balloon:jaw=13+19*(.5+.5*sin(3*w-.361))
 elif mode=='Breach':jaw=4+21*sin(pi*t)**2
 elif fast:jaw+=4.21
 if down:strain*=1-ease(t);jaw=4+13*sin(t*pi)
 d={'Root':(1.91*wave(1.846),-3.1*flap,3.3*wave(-.712)),
    'Root@':(0,0,.049*sin(w)),'Head':(-2.22*wave(.341),0,-4.711*wave(-.818)*strain),
    'Loin':(1.21*wave(.912),0,7.6*wave(.421)*strain),'Peduncle':(2.32*wave(1.322),0,15.51*wave(1.291)*strain),
    'Fluke':(2.631*wave(1.839),2.621*wave(.636),26.62*wave(2.381)*strain),'Jaw':(jaw,0,0),
    'Keel':(-4.32*wave(.777),-8.788*flap,1.46*flap)}
 if down:
  d['Root']=(18*ease(t),13*sin(2*pi*t),0)
  d['Root@']=zero
 if turn:d['Loin']=(-8,0,11+8*wave(.214));d['Peduncle']=(5,0,16+11*wave(1.152))
 for s in both():
  side='L' if s==1 else 'R'
  up=wave(.21*s)*(18 if fast else 31)
  tip=wave(.88+.21*s)*(13 if fast else 19)
  if down:up=mix(up,43,ease(t));tip=mix(tip,14,ease(t))
  d['Wing'+side]=(6.576*wave(.451),s*(up+(14 if fast else 0)),s*(2.871*flap+(8 if fast else 0)))
  d['Tip'+side]=(4.1*flap,s*tip,3.113*wave(1.261)*s)
  d['Skate'+side]=(6.109*wave(.316),-s*11.441*wave(.896),7.317*s*wave(2.178))
  d['Ear'+side]=(-5.719*wave(.514)-6*fast,4.117*s*flap,s*5.2*wave(.329))
 return d
for name,frames in [('Idle',40),('Breach',52),('Dart',34),('Bubbles',42),('Vortex',32),('Sink',48)]:
 keyaction(name,frames,lambda t:posing(name,t))
studio((0,.21,.101),7.91)
sc=g['sc']
sc.objects['柔光背景'].location.z=-2.396
for light0 in sc.objects:
 if light0.type=='LIGHT':
  light0.data.energy*=.81
  if '逆光' in light0.name:light0.data.color=rgb('99faff')
  elif '主光' in light0.name:light0.data.color=rgb('fff1dc')
sc.view_settings.exposure=-.326
sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.086,.186,.284,1)
sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.466
aim(48,12)
save('Idle');useclip(opt.clip or 'Idle',opt.frame)
preview({'front':(0,3,.921,(0,-.51,.088)),'turn':(41,7,.95),'side':(88,4,.954,(0,.211,.103)),
 'face':(23,3,1.663,(0,-1.678,-.021)),'brow':(-53,11,1.591,(0,-1.131,.284)),
 'back':(145,23,.93),'top':(6,76,.954,(0,.237,.234))})
export()
