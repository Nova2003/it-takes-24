"""Cutie, a soft elephant with an unbroken seam from the first shot to the last."""
import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from studio import *
from tailor import *
reset('cutie')
base='a89e8e';shade='7b706d';rim='776345';ivory='ffebbe';inner='ef9d86';blue='7786ab';cherry='c33338';gold='e29424'
def grey(p,i):
 x,y,z=p
 return mul(base,.969+.036*sin(x*18-z*17)*cos(y*14)+.028*sin(y*71-13*z)*cos(x*83+7))
def face():
 layer("01 · 棉布头与接缝");bind('Head')
 raw=[(1.191,.125,.117,0,-.054),(1.223,.32,.279,0,-.038),(1.29,.44,.414,0,-.029),
 (1.41,.525,.474,0,-.005),(1.566,.541,.506),(1.789,.512,.487),(1.982,.465,.442),(2.138,.384,.371),(2.228,.245,.263),(2.269,.105,.116),(2.277,.023,.025)]
 def warp(p,t,u):
  x,y,z=p
  return x,y*(1.-.016*exp(-(x/.022)**2)-.042*exp(-((abs(x)-.332)/.071)**2-((z-1.64)/.079)**2)*clamp(-y*5)),z
 loft("布面与脸颊",raw,grey,"Felt",n=68,steps=4,e=.871,warp=warp)
 smooth=interp([(*v,0,0)[:5] for v in raw],4)
 def stitch(x,back=False):
  pts=[]
  for z,a,b,x0,y in smooth:
   if z<1.901 and not back:continue
   pts.append((x,y+(b+.0025)*(1 if back else -1),z))
  return pts
 for b in [True,False]:
  sweep('拼接中缝',stitch(0,b),.0055,rim,'Thread',n=6,steps=1)
  for s in both():sweep("缝边",stitch(.011*s,b),.0064,'b0a492','Felt',n=6,steps=1)
  thread('外露针脚',stitch(-.007,b),.0027,'564739',dash=.017,gap=.018,steps=1)
 for s in both():
  tag='L' if s>0 else 'R'
  ax=s*.322;z=1.641;A=rot('Z',35*s)
  def at(x,y,z1):return V((ax,-.413,z))+A@V((x,y,z1))
  bind("Eye"+tag)
  ball("眼窝",at(0,.012,0),(.064,.015,.079),rim,"Suede",A,n=17,k=9)
  ball("黑亮树脂眼",at(0,-.003,0),(.052,.035,.067),'291c22','Eye',A,n=24,k=14)
  ball("瞳仁",at(0,-.024,.009),(.043,.02,.05),'100c13','Eye',A,n=16,k=10)
  ball("窗反光",at(-.014,-.042,.025),(.01,.004,.013),'fff4dd','Glint',A,n=10,k=6)
  ball("点光",at(.015,-.042,-.008),.0044,'ffcf8f','Glint',n=8,k=5)
 bind("Head")
 # tiny smile sits underneath the raised trunk
 sweep('笑弧',[(x,-.485+.46*x*x,1.356+.71*x*x) for x in [-.167,-.123,0,.123,.167]],[.002,.01,.013,.01,.002],'653731','Felt',n=9,steps=4)
 sweep('嘴角粉边',[(x,-.473+.48*x*x,1.337+.59*x*x) for x in [-.124,-.068,0,.068,.124]],[.001,.009,.01,.009,.001],'d88570','Felt',n=8)
 layer("02 · 卷鼻绒布与金冠")
 # nose segment hierarchy permits an articulated S bend
 nosepath=[(0,-.408,1.688),(0,-.511,1.689),(0,-.623,1.639),(-.014,-.744,1.513),(-.102,-.845,1.43),(-.234,-.927,1.388),(-.367,-.981,1.414),(-.484,-.997,1.505),(-.551,-.986,1.639),(-.572,-.958,1.758)]
 def nw(p,i):
  z=clamp((-p.y-.45)*1.9-p.x*.87)
  a=ease((z-.055)/.34);b=ease((z-.365)/.41);c=ease((-p.x-.109)*2.68+(p.z-1.44)*.88)
  return {'Head':1-a,'Nose':a*(1-b),'Curl':a*b*(1-c),'Tip':a*b*c}
 rs=[.205,.201,.181,.16,.142,.127,.112,.098,.084,.073]
 sweep('卷鼻',nosepath,rs,grey,"Felt",n=34,steps=5,w=nw)
 # Stitches laid along the outside of the bend, sewn into the same weights.
 ps=interp([(*p,rad) for p,rad in zip(nosepath,rs)],5)
 edge=[]
 for i,entry in enumerate(ps):
  x,y,z,r=entry
  t=(V(ps[min(i+1,len(ps)-1)][:3])-V(ps[max(i-1,0)][:3])).normalized()
  n=(t.cross(V((0,-1,.073)))).normalized()
  if n.z>0:n=-n
  n=(n*.441+V((0,-1,0))).normalized()
  n=(n-t*n.dot(t)).normalized()
  edge.append(V((x,y,z))+n*(r+.0014))
 edge=edge[8:]
 thread('卷鼻细针脚',edge,.00213,'dfc690',dash=.019,gap=.019,steps=1,w=nw)
 p=V(nosepath[-1]);d=(p-V(nosepath[-2])).normalized();A=Z.rotation_difference(d).to_matrix()
 bind("Tip")
 ball("鼻尖",p,(.079,.08,.035),base,"Felt",A,n=22,k=10)
 tor("鼻尖绣线",p+d*.023,.061,.0059,rim,'Thread',A,n=24,m=6)
 for s in both():
  ball("鼻孔",p+A@V((.026*s,0,.032)),(.014,.023,.0047),'624f4a','Suede',A,n=13,k=7)
 bind('Head')
 A=rot('X',86)
 tor("接鼻滚边",(0,-.478,1.694),(.205,.213),.0084,rim,'Thread',A,n=38,m=6)
 pts=[V((0,-.478,1.694))+A@V((.202*cos(i*pi/20),.21*sin(i*pi/20),0)) for i in range(41)]
 thread("鼻根针脚",pts,.0039,'eee0bc',dash=.024,gap=.016,steps=1)
 # serrated gold foil circlet: outer rim and darker inner lining
 for j in [0,1]:
  rings=[]
  for k in [0,1,2,3,4]:
   ring=[]
   for i in range(60):
    a=2*pi*i/60
    high=(1-min(i%10,10-i%10)/5)**1.36
    r=.104+k*.004-.006*j+.009*high*(k/4)**3
    ring.append((r*cos(a),.022+r*sin(a),2.254+.015*k+(k/4)**3*(.052+.119*high)+.008*cos(a)))
   rings.append(ring)
  vs,fs=skin(rings,False)
  mesh('金冠外壁' if not j else '冠内反光',vs,fs if not j else [tuple(reversed(face)) for face in fs],'ed9c26' if not j else '976724','Brass',norm=True)
  if not j:
   sweep("金箔卷边",rings[-1],.0046,'ffca5a','Brass',n=5,steps=1,loop=True)
   for p in rings[-1][::10]:ball("金珠",p,.013,'fdc65d','Brass',n=9,k=6)
 tor("冠箍",(0,.022,2.277),.11,.012,'f4b844','Brass',n=31,m=7)
def ears():
 layer('03 · 双层飞耳与粉缎')
 for s in both():
  tag='L' if s>0 else 'R'
  def wt(p,i):
   a=ease((s*p.x-.272)/.24);b=ease((s*p.x-.689)/.39)
   return {'Head':1-a,'Ear'+tag:a*(1-b),'Lobe'+tag:a*b}
  bind(wt)
  # irregular oval sewn from two surfaces; concavity and forward-fold at top
  def at(t,r,front=1):
   x=r*cos(t);z=r*sin(t)
   xx=.775+.475*x+.072*z+.029*sin(t*2)*r
   zz=1.694+.361*z-.152*x+.048*x*z+.021*cos(t*3)*r-.068*max(0,x)**2+.043*z*z
   yy=-.038+.096*(1-r*r)+.055*x-.067*z-.034*x*x
   yy-=.021*sin(7*t+1)*r**4+.031*sin(t*3)*r*r
   # Curved gathers fan out from the point where the two fabrics meet.
   theta=atan2(z-.048,x+1.142)
   q=.96*r*r+.096
   yy+=.018*sin(10.739*theta+.921*x)*(.29+.63*max(0.,-x)+q*.44)
   yy+=.012*cos(22.871*theta+2.735*r)*(.223+.72*max(0.,-x)+.05*r)
   yy+=.0063*cos(16.341*t+.8)*r**5
   if front>0:yy-=.017+.079*r**3+.147*max(z,0)**3
   else:yy+=.036+.075*(1-r**3)-.058*r**3-.095*max(z,0)**3
   return V((s*xx,yy,zz))
  for fi in [1,-1]:
   N=72;rings=[[at(2*pi*i/N,j/23 if j>0 else .002,fi) for i in range(N)] for j in range(24)]
   vs,fs=skin(rings,False)
   if fi*s<0:fs=[tuple(reversed(t)) for t in fs]
   def shade(p,i):
    rr=(i//N)/23
    ang=(i%N)*2*pi/N
    if fi==1:
     c=dye(inner,'ffd1a0',.11+.23*sin(ang*2+2.4)**2+.13*sin(ang*8+rr*2)*rr)
     return mul(c,.714+.331*sin(rr*pi*.95)+.057*sin(11.316*ang+rr*2)*rr)
    return mul(base,.744+.246*sin(rr*pi))
   mesh("耳内粉色缎面" if fi==1 else "耳背布",vs,fs,shade,"Suede" if fi==1 else "Felt",norm=True)
  outer=[at(j*pi/36,1.0) for j in range(72)]
  back=[at(j*pi/36,1.0,-1) for j in range(72)]
  vs,fs=skin([outer,back],False)
  mesh("耳缘厚度",vs,fs if s==1 else [tuple(reversed(a)) for a in fs],base,"Felt",norm=True)
  sweep("双层包边",outer,.024,base,'Felt',n=9,steps=2,loop=True)
  sweep("耳缘滚线",[p+V((0,-.021,0)) for p in outer],.0048,'c4a884','Thread',n=7,steps=2,loop=True)
  sweep("后耳边",back,.013,base,'Felt',n=7,steps=2,loop=True)
  thread("耳缘线",[at(j*pi/36,.906)-V((0,.0043,0)) for j in range(73)],.0043,'ffd1a8',dash=.021,gap=.019,steps=2)
  # rolled top band
  ps=[at(i*pi/20,.954,-1) for i in range(21)]
  sweep("耳朵翻折",ps,[.011+.087*sin(pi*i/20)**1.1 for i in range(21)],grey,'Felt',n=10,steps=2)

def torso():
 layer("04 · 蓝边机芯与心形按键");bind("Chest")
 rows=[(.335,.301,.215),(.349,.396,.299),(.378,.46,.346),(.439,.478,.361),(.576,.468,.349),(.895,.411,.297),(1.117,.34,.24),(1.228,.282,.214),(1.233,.213,.187)]
 loft('蓝色包布',rows,blue,'Denim',n=44,steps=2,e=.46)
 rows2=[(.381,.278,.056,0,-.318),(.408,.343,.056,0,-.324),(.461,.361,.056,0,-.325),(.562,.355,.058,0,-.314),(.891,.312,.059,0,-.264),(1.101,.252,.051,0,-.218),(1.193,.196,.039,0,-.189)]
 loft("奶油面板",rows2,'f1dcb4','Plastic',n=34,steps=3,e=.492)
 for s in both():
  p=[(s*(x+.002),y-.019,z) for z,x,d,_,y in rows2]
  sweep("机芯蓝边",p,.012,'d3bd9d',"Plastic",n=8,steps=3)
 # working music, flower and star buttons
 for i,(z,c) in enumerate([(.578,'92c739'),(.795,'ffaa22'),(.999,'7d72c1')]):
  p=V((-.17,-.376+.154*(z-.574),z));A=rot('X',81)
  tor("按键圈",p,.086,.008,'967962','Plastic',A,n=24,m=6)
  ball("按键",p,(.085,.085,.038),c,"Plastic",A,n=22,k=12)
  p+=A@V((0,0,.039))
  if i==0:star("星光标记",p,.043,'f7ffc3','Plastic',A,bevel=.001,depth=.0025)
  if i==1:
   for j in range(5):
    a=j*pi*2/5;ball("花瓣",p+A@V((.026*cos(a),.026*sin(a),0)),(.015,.016,.002),'ffed9b','Plastic',A,n=8,k=5)
  if i==2:
   for u in [-1,1]:
    v=p+A@V((u*.023,-.023,.001));ball("小音符",v,(.014,.013,.003),'e7ddeb','Plastic',A,n=9,k=6)
    sweep("音符杆",[v+X*.009,v+X*.009+A@Y*.054,v+X*.009+A@Y*.054-X*(.023*u)],.004,'e7ddeb','Plastic',n=5,steps=1)
 # raised rounded heart
 hxy=[(16*sin(2*pi*j/48)**3*.0076,(13*cos(2*pi*j/48)-5*cos(4*pi*j/48)-2*cos(6*pi*j/48)-cos(8*pi*j/48))*.0074) for j in range(48)]
 A=rot('X',82);p=V((.097,-.322,.986))
 solid("爱心嵌边",[(a*1.09,b*1.09) for a,b in hxy],.032,'a37b61','Plastic',p,A,.006)
 solid("爱心",hxy,.059,'dc3736','Plastic',p+A@Z*.015,A,.014,3)
 sweep("心形高光",[p+A@V((x,z,.046)) for x,z in [(-.093,.026),(-.073,.054),(-.042,.061)]],[.001,.006,.001],'ffad8b','Glint',n=7)
 block('紫色拨杆',(.126,-.37,.781),(.209,.024,.036),'ae6e9d','Plastic',(8,0,0),bevel=.011)
 block("扬声器",(.127,-.374,.596),(.282,.031,.197),'e8d3ae','Plastic',(9,0,0),bevel=.014)
 for i in range(4):
  for j in range(5-i%2):
   p=V((.023+.051*j+.022*(i%2),-.406+i*.0048,.539+i*.036))
   ball('孔',p,(.0083,.0046,.0083),'75543f','Leather',n=8,k=6)
 # pleated ruff
 rings=[]
 for j in range(6):
  row=[]
  for i in range(112):
   a=i*pi/56;b=cos(a*22);r=.273+j*.035+.022*b*(j/5)**.79
   row.append((sin(a)*r,-cos(a)*r*.85,1.251-.031*j+.024*sin(a*22)+.008*cos(3*a)))
  rings.append(row)
 vs,fs=skin(rings,False);mesh("百褶领",vs,fs,ivory,"Knit",norm=True)
 sweep("金滚边",rings[-1],.0063,'d4a458','Thread',n=5,steps=1,loop=True)
 tor("颈带",(0,0,1.208),(.283,.232),.039,'cc3935','Suede')
def limbs():
 layer("05 · 软腿与绣趾")
 for s in both():
  tag='L' if s>0 else 'R'
  bind("Leg"+tag)
  x=s*.246
  rows=[(.006,.094,.115,x,-.036),(.027,.15,.17,x,-.034),(.084,.162,.189,x,-.028),(.209,.149,.163,x,-.016),(.367,.139,.144,x*.94,0),(.413,.111,.109,x*.9,0)]
  loft("填棉短腿",rows,grey,"Felt",n=20,steps=3,e=.911)
  tor("脚心拼接",(x,-.028,.048),(.147,.172),.007,'796657','Thread',n=22,m=6)
  for j in range(3):
   t=rad((j-1)*29)
   p=(x+.151*sin(t),-.036-.179*cos(t),.084)
   ball("浅绿小趾",p,(.036,.015,.047),'a6cfc1','Knit',(0,0,(j-1)*29),n=13,k=8)
  bind("Arm"+tag)
  p=V((s*.311,-.018,1.013));q=V((s*.716,-.127,.853))
  A=Z.rotation_difference((q-p).normalized()).to_matrix()
  ring=[(-.019,.084,.087),(.026,.112,.116),(.16,.122,.124),(.298,.14,.144),(.412,.15,.154),(.463,.141,.142),(.49,.111,.114),(.512,.048,.049),(.513,.021,.02)]
  loft("前臂",ring,grey,'Felt',n=23,steps=2,R=A,p=p)
  tor("掌缝",p+A@Z*.465,.138,.0094,rim,"Thread",A,n=28,m=6)
  ball("掌心",p+A@Z*.484,(.131,.131,.04),'e0c5a3','Knit',A,n=20,k=9)
  thread("手臂缝线",[p+A@V((.122+.02*(j/9),.02,j*.039+.07)) for j in range(10)],.0044,rim,dash=.022,gap=.012)
  # Small felt fingers fold away inside the existing mitten. Direction of
  # the sewn cuff follows the arm, the gesture has its own wrist joint.
  bind('Sign'+tag)
  origin=p+A@Z*.461
  def at(x,y,z):return origin+V((x,y,z))
  if s>0:
   for j in [-1,1]:
    a=.049*j
    pts=[at(a,-.054,.053),at(a*1.031,-.063,.151),at(a*.961,-.073,.315),at(a*.892,-.067,.377 if j<0 else .406)]
    sweep('Twin felt fingers',pts,[.054,.053,.049,.046],grey,'Felt',n=11,steps=4)
    ball('Round tip',pts[-1],(.046,.046,.057),grey,'Felt',n=12,k=7)
    sweep('Inner seam',[u+V((.034*j,-.029,0)) for u in pts],.005,rim,'Thread',n=5,steps=3)
   for i in range(2):
    pt=at(.09-.08*i,-.13,.029)
    ball('Tucked finger',pt,(.056,.051,.076),grey,'Felt',n=12,k=9)
   sweep('Thumb',[at(-.098,-.012,-.063),at(-.146,-.115,-.033),at(-.049,-.166,.012)],[.052,.046,.038],grey,'Felt',n=10,steps=4)
   ball('Thumb tip',at(-.049,-.166,.012),.039,grey,'Felt',n=10,k=7)
   # The point is foreshortened from the pursuing pilot's perspective.
   bind('Pointer')
   pts=[at(-.013,-.029,.061),at(-.056,-.151,.104),at(-.13,-.252,.151),at(-.211,-.325,.178)]
   sweep('Stitched index finger',pts,[.064,.058,.053,.047],grey,'Felt',n=14,steps=5)
   ball("Index pad",pts[-1],(.048,.049,.05),grey,"Felt",n=16,k=9)
   sweep("Rolled seam",[p+V((.036,-.024,-.02)) for p in pts],.005,rim,'Thread',n=6,steps=4)
   for j in range(3):
    x=.083-j*.081
    sweep('Curled mitten',[at(x,-.011,.015),at(x-.014,-.134,.018),at(x-.009,-.144,-.039),at(x-.007,-.098,-.074)],[.057,.049,.048,.038],grey,'Felt',n=11,steps=4)
   sweep('Curled thumb',[at(.084,.017,-.003),at(.137,-.079,.067),at(.079,-.141,.073),at(.031,-.153,.051)],[.052,.052,.046,.042],grey,'Felt',n=12,steps=5)
   ball('Thumb pad',at(.03,-.153,.051),.043,grey,'Felt',n=14,k=9)
  else:
   for i in range(4):
    x=(i-1.5)*.071
    pts=[at(x,-.058,-.023),at(x*1.094,-.161,-.089),at(x*1.082,-.182,-.211+.029*abs(i-1.4)),at(x*1.032,-.139,-.292+.036*abs(i-1.22))]
    sweep('Downturned felt fingers',pts,[.046,.043,.038,.034],grey,'Felt',n=10,steps=3)
    ball("Tip",pts[-1],(.034,.036,.042),grey,'Felt',n=10,k=7)
   sweep("Folded thumb",[at(.086,-.038,.021),at(.142,-.087,-.029),at(.165,-.077,-.146)],[.06,.051,.037],grey,'Felt',n=9,steps=4)
   ball('End',at(.165,-.077,-.146),.037,grey,'Felt',n=10,k=7)
 layer('06 · 红绒披风')
 def wt(p,i):return weighted("Chest","Cape",ease((1.14-p.z)/.308))
 bind(wt)
 def cape(a,t):
  return V((a*(.321+.206*t),.276+.224*ease(t*1.77)+.043*cos(a*3.7*pi)*(.31+.66*t)-.086*a*a,1.192-1.008*t+.056*(1-t)*a*a+.026*sin(a*6)*t))
 rings=[[cape(i/23-1,j/18) for i in range(47)] for j in range(19)]
 vs,fs=skin(rings,False,False)
 mesh("披风",vs,fs,lambda p,i:dye('8f1725','c33736',.5+.37*sin(p.x*21+p.z*.4)),'Suede',norm=True)
 sweep("金边",[r[0] for r in rings]+rings[-1][1:-1]+[r[-1] for r in rings[::-1]],.0094,'e8ac57','Thread',n=6,steps=1)
 thread("缝边",[p+Y*.002 for p in rings[-2]],.0033,'ec9468',dash=.016,gap=.009)
def rig():
 b=[('Chest',None,(0,0,.455),(0,0,1.188)),('Head','Chest',(0,0,1.219),(0,0,2.136)),('Nose','Head',(0,-.448,1.681),(-.014,-.744,1.516)),('Curl','Nose',(-.014,-.744,1.516),(-.241,-.94,1.39)),('Tip','Curl',(-.241,-.94,1.39),(-.572,-.958,1.758)),('Cape','Chest',(0,.227,1.084),(0,.514,.243))]
 for s in both():
  T='L' if s>0 else 'R'
  b.extend([('Leg'+T,'Chest',(s*.222,0,.374),(s*.25,0,.037)),('Arm'+T,'Chest',(s*.329,-.018,1.024),(s*.744,-.14,.843)),('Ear'+T,'Head',(s*.341,0,1.884),(s*.803,0,1.771)),('Lobe'+T,'Ear'+T,(s*.803,0,1.771),(s*1.181,0,1.661)),('Eye'+T,'Head',(s*.322,-.412,1.64),(s*.322,-.412,1.699))])
  p=V((s*.311,-.018,1.013));q=V((s*.716,-.127,.853))
  tip=p+(q-p).normalized()*.461
  b.append(('Sign'+T,'Arm'+T,tip,tip+Z*.171))
  if s>0:b.append(('Pointer','ArmL',tip,tip+Z*.152))
 armature(b)
def action(key,t):
 a=t*2*pi;u=sin(a);v=cos(a)
 d={'Chest@':(0,0,.012*(1-v)),'Head':(-3+4*v,6*u,3*v),'Nose':(-4*u,7*v,6*u),'Curl':(3*u,-6*v,4*v),'Tip':(8*v,9*u,5*v),'Cape':(4+3*u,0,-2*v)}
 if key in ['Passenger','Dodge']:
  d['Chest']=(10+5*v,5*u,2*v);d['Chest@']=(0,0,.038*u)
  d['Head']=(-21+6*u,4*v,7*u);d['Nose']=(8*u,-9*v,6*u);d['Curl']=(-9-10*u,-6*v,4*u);d['Tip']=(13*sin(a-1),18*v,7*u);d['Cape']=(34+9*u,4*v,8*u)
 if key=='Trot':
  d['Chest']=(7+3*cos(2*a),-5*u,8*v)
  d['Chest@']=(.029*u,.012*cos(2*a),.012+.113*(.5+.5*cos(2*a-.37))**1.55)
  d['Head']=(-8-3*cos(2*a+.57),3*u,-11*v)
  d['Nose']=(-9*cos(2*a-.54),7*u,9*v)
  d['Curl']=(10*sin(2*a),10*v,11*u);d['Tip']=(11*cos(2*a-1.14),9*u,8*v)
  d['Cape']=(24+11*cos(2*a-.45),7*v,7*u)
 if key=='Pilot':
  d['Chest']=(1.8+2*u,1.5*u,1.3*v);d['Chest@']=(0,0,.008*v)
  d['Head']=(1.4+4*u,4*v,9*u);d['Nose']=(6+6*u,-9*v,9*u)
  d['Curl']=(11,14,5*u);d['Tip']=(6+14*u,-19,14*v);d['Cape']=(3,0,0)
 if key=='Dodge':d['Chest']=(14+5*u,32*sin(t*pi),17*u);d['Head']=(-9,-17*u,17*v)
 if key=='Cuddle':
  d['Head']=(6,-12,7*u);d['Nose']=(-24,2,21);d['Tip']=(2,15,12);d['Cape']=(5,0,0)
 if key=='Wave':d['Head']=(-4,-8,7*u);d['Nose']=(-12,-11,22*u);d['Curl']=(-7,-7,9*u)
 for s in both():
  tag='L' if s>0 else 'R'
  high=key in ['Passenger','Dodge']
  d['Leg'+tag]=(s*10*v+16 if high else -5+2*s*u,s*-5,0)
  d['Arm'+tag]=(6+5*u,s*(-22+8*v) if high else s*(23+7*u),s*(-12+3*v))
  if key=='Cuddle':d['Arm'+tag]=(-12,7*s,58*s)
  if key=='Wave' and s<0:d['Arm'+tag]=(8,42+22*u,21)
  d['Ear'+tag]=(4*v,s*((-9-12*u) if high else 9-4*u),-s*(4*v+2))
  if key=='Cuddle':d['Ear'+tag]=(4*v,s*(48 if s>0 else 12),-s*9)
  d['Lobe'+tag]=(4*u,s*((-21*sin(a-1.2)) if high else 7-4*v),-s*4*v)
  if key=='Trot':
   d['Leg'+tag]=(-7-39*s*v+7*s*u,4*s,3*s)
   d['Arm'+tag]=(8-6*v,s*(18+12*cos(2*a-.33)),s*(-11-27*s*v))
   d['Ear'+tag]=(5*v,-s*(3+13*cos(2*a-.81)),-s*(7*v+3))
   d['Lobe'+tag]=(5*u,-s*(-6+14*cos(2*a-1.5)),-s*7*v)
  if key=='Pilot':
   d['Arm'+tag]=(-8+6*u,3*s,38*s)
   d['Ear'+tag]=(4*v,-s*(31+6*u),-s*8)
   d['Lobe'+tag]=(3*u,-s*(14+5*v),-s*2*v)
  d['Sign'+tag+'*']=(.004,.004,.004)
  if s>0:d['Pointer*']=(.001,.001,.001)
  if key=='Strike':
   r=ease((t-.033)/.326);press=ease((t-.684)/.116)
   palm=V((s*.329,-.018,1.024))
   old=(V((s*.716,-.127,.853))-V((s*.311,-.018,1.013))).normalized()
   # left hand presents two parallel fingers, right wrist flexes down.
   want=V((.242,-1,.141)) if s>0 else V((.413,-1,.162-.394*press))
   rotation=Q().slerp(old.rotation_difference(want.normalized()),r)
   d['Arm'+tag]=rotation
   d['Sign'+tag]=rotation.to_matrix().transposed()@rot('X',-6 if s>0 else 9)
   g=ease((r-.21)/.57)+.003
   d['Sign'+tag+'*']=(g,g,g)
   d['Arm'+tag+'@']=(0,-(.09 if s==1 else .203)*r,(.043 if s==1 else .002)*r)
   d['Head']=(-9*r+5*press,4*r,5*v)
   d['Nose']=(-14*r,14*r,14*r);d['Curl']=(-14*r,3*r,5*r);d['Tip']=(14*r,-7*r,6*r)
   d['Ear'+tag]=(5*u,-s*(18+4*u),-s*9);d['Lobe'+tag]=(3*u,-s*14,0)
  if key in ['Fear','LookBack','Panic']:
   high=key=='Panic';back=key=='LookBack'
   trem=sin(3*a);held=1 if high or back else ease(t*3.4)
   d['Chest']=(-9+2*trem,4*v,-16 if back else 4*u)
   d['Chest@']=(.028*u,.034*held,.018+.014*trem)
   d['Head']=(6+7*v,9*u,-51 if back else 14*u)
   d['Nose']=(16+4*v,11*u,14*v);d['Curl']=(24,13,-15*u)
   d['Tip']=(-18+12*u,17,9*v)
   d['Arm'+tag]=(-17,(-51+10*trem)*s,(-48+11*u)*s)
   d['Ear'+tag]=(5*v,(26 if not high else -21)*s,(-17+8*u)*s)
   d['Lobe'+tag]=(8*trem,(15+7*v)*s,(-21+8*u)*s)
   d['Leg'+tag]=(-16*u*s,-6*s,0)
   if high:
    d['Chest']=(7+4*trem,5*u,9*v)
    d['Head']=(-5+3*trem,6*v,19*u);d['Arm'+tag]=(-9,s*(-28+24*trem),-56*s)
  if key=='Point':
   r=ease((t-.052)/.318)*(1-ease((t-.763)/.224))
   d['Chest']=(4*r,-3*r,-7*r);d['Head']=(-7*r,11*r,-17*r)
   d['Nose']=(-13*r,-7,14*r);d['Curl']=(-5*r,11*r,0)
   d['Ear'+tag]=(2*u,-s*27,-s*9)
   d['Lobe'+tag]=(11*u,-s*18,5*v)
   d['Arm'+tag]=(-1,3*s,33*s)
   if s>0:
    old=V((.405,-.109,-.16)).normalized()
    rotation=Q().slerp(old.rotation_difference(V((.312,-.894,.159)).normalized()),r)
    d['Arm'+tag]=rotation;d['Pointer']=rotation.inverted()
    mag=ease((r-.05)/.664)+.001
    d['Pointer*']=(mag,mag,mag)
    d['Arm'+tag+'@']=(.028*r,-.074*r,.024*r)
  if key=='Plush':
   d['Chest']=(0,0,0);d['Chest@']=(0,0,0);d['Head']=(3,-7,-1)
   d['Nose']=(9,2,0);d['Curl']=(7,-12,0);d['Tip']=(-9,5,-2)
   old=V((.405*s,-.109,-.16)).normalized()
   d['Arm'+tag]=old.rotation_difference(V((.229*s,.062,-.932)).normalized())
   d['Leg'+tag]=(-15,0,2*s)
   d['Ear'+tag]=(-3,11*s,7*s);d['Lobe'+tag]=(-2,16*s,5*s);d['Cape']=(-3.62,0,0)
 # Keep the soles planted while the upper body breathes and tilts.
 # The soft pads can compress a little where they meet the cutting mat.
 if key in ['Idle','Wave','Fear','LookBack']:
  root=V((0,0,.455));move=V(d.get("Chest@",zero))
  c=orient(d.get('Chest',zero))
  for s in both():
   tag='L' if s>0 else 'R'
   leg=V((s*.222,0,.374));R=c@orient(d['Leg'+tag])
   pivot=root+move+c@(leg-root)
   low=1.
   for w,h,z in [(.093,.112,.006),(.133,.161,.02),(.157,.172,.046)]:
    for j in range(20):
     x=.246*s+w*cos(pi*j/10)
     y=-.036+h*sin(pi*j/10)
     val=pivot+R@(V((x,y,z))-leg)
     low=min(low,val.z)
   d['Leg'+tag+'@']=c.transposed()@V((0,0,-.0035-low))
 return d
face();ears();torso();limbs();rig()
for key,n in [('Idle',86),('Trot',17),('Pilot',58),('Passenger',36),('Wave',42),('Dodge',28),('Cuddle',70),('Fear',31),('LookBack',26),('Point',54),('Strike',87),('Panic',27),('Plush',30)]:keyaction(key,n,lambda t:action(key,t))
bake_occlusion(12,.115,.53);studio((0,0,1.249),2.98)
save('Idle');useclip(opt.clip or 'Idle',opt.frame)
preview({'detail':(9,9,1.52,(0,-.2,1.658))})
export()
