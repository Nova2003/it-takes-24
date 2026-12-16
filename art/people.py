"""Turnaround-guided reconstruction of the two handmade parents."""
import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from studio import *
from tailor import *
import acro,portraits
who=opt.only
if who=='rose':
 import daughter
 daughter.main()
 raise SystemExit()
reset(who)
f=who=='may';m=not f
sk='c3884b' if f else 'c28b67';skin='Wood' if f else 'Skin'
wood='e2ad6e';nose='d47e50' if f else 'ad674b'
yarn='1f4783';yarn2='315d99';gold='f9b223'
cloth='df8c0d' if f else '9c351d';cloth2='ffd05a' if f else 'c9593a'
pants='465f79' if f else '584635';pants2='324259' if f else '4b4826'
rope='c38747' if f else '88653d'
glass='3a2526';olive='666d23'
# Heights from the front and side photos, excluding the bun / sprout.
headbase=1.511 if f else 1.528
zeye=1.761 if f else 1.75
zlip=1.603 if f else 1.633
ex=.080 if f else .074
hip=.785 if f else .651
knee=.455 if f else .374
ankle=.133 if f else .101
tx=.124 if f else .18
sp=.192 if f else .296
shoulder=1.397 if f else 1.416
elbow=1.066 if f else 1.049
wrist=.776 if f else .772
eh=.291 if f else .454
wh=.334 if f else .485
hx=.168 if f else .156
neck=1.537 if f else 1.54
raw=([(1.511,.018,.03,0,-.042),(1.521,.057,.069,0,-.039),(1.555,.105,.111,0,-.027),(1.603,.138,.14,0,-.011),
 (1.666,.159,.16,0,-.002),(1.729,.168,.171,0,.003),(1.808,.169,.176,0,.008),(1.896,.166,.165,0,.012),
 (1.956,.129,.139,0,.013),(1.992,.077,.093,0,.014),(2.01,.009,.022,0,.013)] if f else
 [(1.528,.02,.027,0,-.064),(1.535,.066,.085,0,-.051),(1.559,.115,.126,0,-.031),(1.6,.145,.149,0,-.012),
 (1.65,.154,.16,0,-.001),(1.725,.154,.166,0,.006),(1.787,.151,.166,0,.009),(1.871,.148,.158,0,.011),
 (1.932,.124,.137,0,.017),(1.994,.069,.088,0,.017),(2.006,.021,.022,0,.017)])
smoothprofile=interp(raw,5);facepower=.966 if f else .786
def faceY(x,z):
 z,a,b,x0,y=profile(smoothprofile,z)
 return y-b*max(.0,1-(abs(x)/a)**(2/facepower))**(facepower/2)
def skin_tint(p,i):
 x,y,z=p;x=abs(x)
 a=exp(-((x-.106)/.048)**2-((z-(zeye-.072))/.047)**2)*clamp(-y*10)
 b=exp(-((x-ex)/.05)**2-((z-zeye-.009)/.043)**2)*clamp(-y*11)
 base=dye(sk,'c45238' if f else 'c25946',a*(.48 if f else .29));base=dye(base,'623923',b*.43)
 base=mul(base,1-.14*clamp((1.624-z)*10)-.13*ease((z-1.83)*9))
 if f:return draw_grain(p,i,base)
 return mul(base,1+sin(137*x+18*sin(z*12))*sin(192*y-65*z)*.025+sin(38*y+64*z)*.026)
def face():
 layer("02 · 木雕与五官" if f else "02 · 陶泥与五官")
 part('Body');bind("Head")
 def shape(v,t,a):
  x,y,z=v;g=clamp(-y*9)
  # carve a shallow socket and a lower lip
  y+=g*(.008*exp(-((abs(x)-ex)/.047)**2-((z-zeye)/.038)**2)+.004*exp(-(x/.038)**2-((z-zlip+.022)/.009)**2))
  if m:y+=.0019*sin(t*7+z*31)*sin(t*13-z*11)
  return x,y,z
 loft('木纹 · 脸' if f else '手捏陶土 · 脸',raw,skin_tint,skin,n=72,steps=5,e=facepower,warp=shape)
 for s in both():
  tag='L' if s>0 else 'R'
  x=(hx+.011)*s;z=1.71 if f else 1.73
  ear=V((x,-.002,z))
  ball('耳朵',ear,(.044 if f else .05,.029,.055),sk,skin,(0,20*s,21*s),n=16,k=12)
  ball('耳窝',ear+V((.008*s,-.023,.003)),(.028,.009,.034),dye(sk,'90402f',.47),skin,(0,22*s,15*s),n=14,k=8)
  sweep('耳廓',[(x-.015*s,-.023,z+.011),(x+.001*s,-.029,z+.035),(x+.032*s,-.017,z+.033),(x+.031*s,-.016,z+.002),(x+.013*s,-.026,z-.019),(x-.008*s,-.028,z-.021)],[.004,.008,.009,.009,.007,.003],mul(sk,1.14),skin,n=7)
  portraits.eyes(s,f,ex,zeye,faceY,sk,skin)
  bind('Brow'+tag)
  xs=(.042,.061,.088,.112,.123) if f else (.046,.054,.071,.093,.116)
  zs=(1.828,1.829,1.83,1.829,1.828) if f else (1.808,1.811,1.814,1.811,1.801)
  points=[(xx*s,faceY(xx,zz)-.005,zz) for xx,zz in zip(xs,zs)]
  sweep("眉",points,[.007,.013,.013,.012,.006] if f else [.007,.015,.017,.015,.007],"3d3950" if f else '643d2c','Felt',n=10,guide=Z,flat=.63)
  for j in range(4):
   sweep('眉纹',[(a,b-.007,c-.007+j*.004) for a,b,c in points[1:]],.00069,'514c69' if f else '815136','Thread',n=4,steps=2)
 bind("Head")
 # tapered carved wedge with visibly longitudinal woodgrain
 if f:
  noseRows=[(1.655,.008,.015,0,-.172),(1.659,.026,.024,0,-.174),(1.666,.025,.028,0,-.175),(1.689,.019,.021,0,-.171),(1.725,.009,.011,0,-.164),(1.74,.004,.004,0,-.162)]
 else:
  noseRows=[(1.661,.007,.01,0,-.178),(1.67,.032,.042,0,-.183),(1.687,.039,.057,0,-.19),(1.716,.033,.048,0,-.184),(1.765,.021,.025,0,-.171),(1.793,.012,.01,0,-.158)]
 loft('雕刻鼻尖',noseRows,lambda p,i:mul(draw_grain(V((p.x*2.4,p.y*.3,p.z)),i,dye(sk,nose,clamp((-p.y-.154)*20))),1+.138*sin(p.x*483+p.z*26)),'Wood',n=24,steps=2,e=.56 if f else .73)
 if m:
  for j in range(9):
   t=(j-4)/5;ps=[]
   for z,rx,ry,x,y in noseRows[1:]:
    ps.append((rx*t,y-ry*max(0,1-abs(t)**2.73)**.365-.0002,z))
   sweep("木纹细线",ps,.0009 if j%3 else .0016,dye('824332','b6795d',random.random()),'Wood',n=4,steps=2)
  tor('下巴旋纹',(0,-.16,1.57),(.021,.007),.0018,'b8805c','Skin',(70,0,0),n=21,m=6,start=35,end=321)
 portraits.lips(f,zlip,faceY,sk,skin)
 if f:
  layer("03 · 弯丝眼镜");part("Specs")
  for s in both():
   p=(.086*s,-.205,1.752)
   A=rot('Z',9*s)@rot('X',90)
   tor('弯丝镜框',p,(.068,.069),.0059,glass,'Steel',A,n=38,m=8)
   tor('镜框亮边',(.086*s,-.208,1.754),(.071,.0715),.0016,'af7d53','Brass',A,n=36,m=4)
   sweep('镜腿',[(.151*s,-.196,1.745),(.179*s,-.177,1.752),(.183*s,-.092,1.753),(.18*s,-.01,1.757),(.177*s,.029,1.729)],.0056,glass,'Steel',n=8)
   tor('绕丝扣',(.153*s,-.204,1.755),.0121,.0038,'5e4230','Steel',A,n=15,m=6)
   ball('镜框铆钉',(.159*s,-.204,1.758),.0065,'d5b682','Brass',n=9,k=6)
  sweep('鼻梁支架',[(-.019,-.21,1.747),(-.009,-.21,1.76),(0,-.21,1.762),(.013,-.21,1.759),(.019,-.21,1.748)],.0058,glass,'Steel',n=8)
  part('Body')
def hairdo():
 layer('04 · 三股毛线与发髻' if f else '04 · 叶片、叶脉与新芽')
 part('Crown');bind('Locks')
 if f:
  # deep felt interior below the laid yarn. No hair cards.
  ball("发芯",(0,.036,1.907),(.18,.172,.147),'244572','Felt',n=24,k=14)
  ball("后发芯",(0,.127,1.801),(.164,.1,.162),'234069','Felt',n=20,k=15)
  for j in range(14):
   a=(j-6.5)*.221
   u=a+.093
   pts=[(.036*sin(a),.026,2.062),(.116*sin(u),-.078*cos(a)+.011,2.035),(.17*sin(u),-.139*cos(a)+.008,1.991),(.194*sin(a),-.177*cos(a),1.93),(.209*sin(a-.126+(.195 if j>7 else -.073)),-.187*cos(a),1.881-.016*cos(j*4.3))]
   if j==6:pts[-1]=(.006,-.191,1.871)
   if j in (0,13):
    pts=pts[:4]+[(.201*sin(a),-.036,1.829),(.195*sin(a),-.048,1.692)]
   cotton('前额线穗',pts,[.02]+[.0315]*(len(pts)-2)+[.022],dye(yarn,yarn2,random.random()),'Felt',n=10,steps=7,pitch=1.34,fray=int(j%3==0))
  for j in range(9):
   a=(j-4)/4
   p=[(.043*a,.063,2.063),(.139*a,.154,2.024),(.18*a,.222-.066*a*a,1.943),(.191*a,.255-.105*a*a,1.842),(.182*a,.248-.117*a*a,1.742),(.162*a,.214-.127*a*a,1.646)]
   cotton("垂线",p,.028,dye(yarn,yarn2,.32+.36*random.random()),"Felt",n=9,steps=7,pitch=1.52,fray=j%2)
  for j in range(4):
   pts=[]
   for i in range(13):
    a=pi*i/12;pts.append((.198*cos(a),.081+.205*sin(a),1.828+.049*j-.171*sin(a)))
   cotton("盘发",pts,.025,dye(yarn,'6996d7',j*.093),"Felt",steps=4,pitch=1.3,n=9)
  for s in both():
   p=[(.116*s,.017,2.026),(.181*s,.053,1.964),(.213*s,.066,1.85),(.217*s,.059,1.703),(.211*s,.075,1.609)]
   cotton('鬓线',p,.031,yarn2,"Felt",n=10,steps=9,pitch=1.42,fray=2)
   if s<0:ball("黄色发珠",(-.219,.071,1.653),(.048,.051,.034),gold,'Plastic',n=16,k=10,e=.62)
  bind('Tuft')
  ball("发团",(0,.034,2.222),(.151,.151,.148),yarn,"Felt",n=22,k=14)
  for j in range(12):
   a=pi*2*j/12
   pts=[]
   for h,r,k in [(2.061,.05,-.13),(2.121,.119,-.1),(2.241,.161,0),(2.341,.128,.15),(2.389,.051,.39),(2.374,-.021,.4)]:
    pts.append((r*sin(a+k),.034-r*cos(a+k),h+.008*cos(2*a)))
   cotton("发团经线",pts,.0325,dye(yarn,yarn2,random.random()),"Felt",n=10,steps=7,pitch=1.49,fray=j%3==0)
  for j in [0,1,2]:
   pts=[(.18*cos(a),.034+.182*sin(a),2.159+j*.044+.057*cos(a+.96*j)) for a in [i*2*pi/21 for i in range(21)]]
   cotton("发团横线",pts,.0295,dye(yarn,yarn2,.38),"Felt",n=10,steps=3,pitch=1.65,loop=True,fray=1)
  for j in range(4):
   s=1 if j%2 else -1
   cotton("线头",[(.104*s,.04,2.195),(.17*s,.066*j-.036,2.185+.021*j),((.224+.012*sin(j*24))*s,.074*j-.047,2.165+.04*j)],.026,yarn2,"Felt",n=9,steps=7,pitch=1.31)
  tor('后发红环',(.066,.177,2.295),(.059,.049),.018,'cf5439','Plastic',(44,40,0),n=22,m=7)
  for j in range(3):tor('发带',(0,.019,2.056+.014*j),(.084+.004*j,.089),.014,('de8d1b','ffbb29','f3a41c')[j],'Leather',(1,3-j*2,0),n=28,m=7)
  for j in [0,1]:
   pts=[(.077,-.044,2.073),(.139,-.06,2.093+j*.021),(.228,-.035,2.06+j*.07),(.272,-.033,2.003+j*.115)]
   sweep("缎带",pts,[.014,.016,.021,.016],gold,'Knit',n=8,steps=4,guide=V((.14,.57,1)),flat=.22)
 else:
  ball("底叶",(0,.021,1.913),(.157,.164,.115),'40451b','Hair',n=26,k=14)
  ball("后脑发叶",(0,.102,1.864),(.146,.102,.137),'424a19','Hair',n=24,k=14)
  # successive leafy layers; all strands taper, curl and have an embossed midrib
  for ring in [0,1]:
   for j in range(14):
    a=rad(66+j*(226/13)+ring*7)
    h=1.711+.101*abs(sin(a))**3+.012*cos(j*5)
    if ring:h+=.075
    ps=[(.056*sin(a-.68),.029-.054*cos(a-.68),1.994+ring*.026),(.131*sin(a-.42),.021-.143*cos(a-.42),1.96+.026*ring),
     ((.166+.012*ring)*sin(a-.19),.021-(.18+.011*ring)*cos(a-.19),mix(1.922,h,.16)+.021*ring),
     ((.163+.009*ring)*sin(a),.021-(.182+.007*ring)*cos(a),mix(1.917,h,.69)),
     ((.14+.017*ring)*sin(a+.047),.025-(.17+.019*ring)*cos(a+.047),h)]
    leaf("层生短叶",ps,.036+random.uniform(-.006,.011),dye('25360b','56601c',random.uniform(.19,.94)),(sin(a),-cos(a),.16),1,.01)
  for j in range(6):
   v=j/5
   ps=[(.08-.029*v,.005+.077*v,2.002),(.061-.038*v,-.087+.09*v,2.008+.026*v),(-.023-.033*v,-.139+.092*v,1.968+.06*v),
    (-.114-.034*v,-.119+.078*v,1.91+.08*v),(-.157-.033*v,-.06+.077*v,1.812+.143*v)]
   leaf("斜刘海",ps,.046,dye('39450e','818330',random.random()),(-.22,-.88,.51),1,.012)
  for j in range(4):
   v=j/3
   leaf("翻翘叶",[(.094,-.01+v*.061,1.972),(.073,-.11+.07*v,1.939+.06*v),(.034,-.158+.058*v,1.921+.088*v),(-.062+.024*v,-.177+.063*v,1.893+.109*v),(-.142+.088*v,-.143+.057*v,1.921+.128*v)],.04,dye('2b3b0d','666d23',random.random()),(0,-1,.45),1,.012)
  for j in range(4):
   v=j/3
   leaf("发旋",[(.063,.009,2.006),(.113,-.077+.13*v,1.987+.02*v),(.147,-.106+.125*v,1.932+.007*v),(.151,-.08+.112*v,1.831+.03*v)],.037,dye('525719','585d21',v),(.94,-.53,.1),1,.011)
  bind('Tuft')
  sweep("新枝",[(.052,.024,1.989),(.058,.022,2.07),(.057,.023,2.115),(.051,.023,2.17)],[.01,.006,.004,.0015],"525420",'Wood',n=9)
  sweep("新枝侧茎",[(.055,.02,2.074),(.085,.021,2.134),(.149,.024,2.173)],[.004,.003,.0015],"576020",'Wood',n=7)
  leaf('大叶',[(.056,.02,2.094),(.033,.014,2.174),(-.042,-.004,2.238),(-.157,-.016,2.257),(-.24,-.027,2.206),(-.273,-.043,2.114)],[.004,.046,.079,.066,.046,.002],'415019',(0,-.77,.69),2,.006)
  leaf('小叶',[(.102,.022,2.14),(.136,.018,2.174),(.177,.035,2.203),(.21,.048,2.19)],.028,'4f6316',(0,-1,.42),2,.003)
 bind('Head');part('Body')
def sew(rows,N,color,r,ycount=8,vneck=False,hem=True):
 """Lay a pair of intersecting loops in each column over a fitted sweater shell."""
 rows=interp([(*row,0,0)[:5] for row in rows],2)
 start=rows[1][0];end=rows[-2][0]
 for i in range(N):
  a=2*pi*i/N
  top=end-(.152*max(0,1-abs(sin(a))*1.7)*max(cos(a),0) if vneck else 0)
  bot=start+r*.23*sin(i*1.47)
  for side in both():
   pts=[]
   for j in range(ycount*4+1):
    t=j/(4*ycount)
    z=mix(bot,top,t)
    u=r*(.628-.34*cos(t*ycount*pi*2))*(1 if side>0 else -1)
    v=r*(.306*sin(t*ycount*pi*2)+.342)
    radius=profile(rows,z)[1]
    pts.append(onrim(rows,a+u/max(.041,radius),z,v))
   c=mul(color,random.uniform(.86,1.19))
   cotton("双股针织",pts,r*.738,c,"Knit",n=7,steps=1,pitch=2.63,tw=side,fray=1 if random.random()<.89 else 0)
  if hem:
   p=[onrim(rows,a+(j-2)*pi/N*.67,bot+r*(.23-.61*sin(j*pi/4)),r*(.25+.72*abs(sin(j*pi/3)))) for j in range(5)]
   cotton("翻边线圈",p,r*.67,mul(color,1.26),"Knit",n=7,steps=3,pitch=1.53)
def knitwear():
 layer("05 · 针织衫与麻绳");part("Body")
 nw=lambda p,i:weighted("Spine","Head",ease((p.z-(1.481 if f else 1.404))/(.081 if f else .155)))
 if f:
  neckrows=[(1.351,.096,.089),(1.412,.071,.068),(1.527,.065,.062),(1.586,.07,.065)]
  loft('木颈',neckrows,lambda p,i:draw_grain(p,i,wood),'Wood',w=nw)
  shirt=[(.982,.149,.128),(.994,.166,.137),(1.056,.158,.137),(1.173,.167,.143),(1.288,.188,.155,0,-.009),(1.376,.196,.14),(1.432,.154,.107),(1.455,.09,.091),(1.461,.075,.07)]
 else:
  neckrows=[(1.246,.135,.144,0,-.049),(1.299,.225,.205),(1.394,.211,.185),(1.484,.146,.149,0,.01),(1.581,.137,.141,0,.013),(1.711,.129,.135,0,.01)]
  loft('脖颈和胸口',neckrows,sk,skin,w=nw,n=28)
  shirt=[(.706,.308,.256),(.736,.333,.263),(.814,.34,.278,0,-.012),(.929,.345,.299,0,-.019),(1.065,.323,.291,0,-.009),(1.21,.306,.278),(1.342,.323,.247),(1.462,.292,.19),(1.498,.211,.155),(1.51,.131,.136)]
 zbase=shirt[0][0]
 weight=lambda p,i:weighted("Hips","Spine",ease((p.z-zbase+.014)/(.14 if f else .285)))
 bind(weight)
 def taper(v,t,u):
  x,y,z=v
  if m:z-=ease((u-.54)/.34)*.249*max(0,1-abs(cos(t))*1.51)*max(0,-sin(t))
  return x,y,z
 loft("上衣内衬",shirt,mul(cloth,.71),'Knit',n=38,steps=2,warp=taper)
 sew(shirt,19 if f else 22,cloth,.024 if f else .036,8 if f else 10,m)
 if f:
  bind("Spine")
  rings=[(1.421,.119,.105),(1.433,.12,.103),(1.461,.083,.084),(1.536,.083,.082),(1.549,.075,.077)]
  loft('高领',rings,cloth,'Knit',n=20)
  sew(rings,12,cloth,.016,3,False,False)
  # three strands of rope wrap the torso diagonally, and cross on the rear.
  for j in range(3):
   xoff=(j-1)*.028
   p=[(-.179+xoff,-.035,1.068),(-.14+xoff,-.121,1.136),(-.045+xoff,-.174,1.242),(.061+xoff,-.187,1.35),(.135+xoff,-.097,1.428),(.109+xoff,.025,1.46),(.074+xoff,.127,1.413),(-.009+xoff,.167,1.302),(-.107+xoff,.149,1.17),(-.153+xoff,.114,1.09)]
   cotton("斜挎绳带",p,.0149,rope,'Thread',n=9,steps=9,pitch=1.74)
  for j in range(7):
   p=V((-.026-j*.018,.183-j*.006,1.281-.022*j))
   block('背带纸环',p,(.099,.028,.019),'cc6746' if j%2 else '9466cf','Leather',R=(0,36,15),bevel=.004)
  bind(weight)
  for j in [0,1]:
   p=ellipse((0,0,1.029+j*.031),.188,.161,n=35)
   cotton("收腰绳",p[:-1],.017,rope,"Thread",n=9,steps=3,pitch=1.93,loop=True)
  p=[(-.156,.107,1.059),(-.154,.165,1.023),(-.137,.196,.964),(-.109,.211,.93),(-.091,.19,.955),(-.107,.183,.984)]
  cotton("结绳",p,.017,rope,"Thread",n=9,steps=5,pitch=1.9)
  ball("蓝珠",(-.131,.19,.978),(.048,.042,.046),'246cba','Plastic',n=16,k=10,e=.69)
  bind("Spine");medallion((-.106,-.169,1.309),(84,13,-27),.092,'285ab0','eabc73')
  for j in range(4):
   x=-.058+j*.014;z=1.106+j*.063
   cotton("穿针",[(x-.041,-.136,z-.027),(x-.02,-.169,z-.013),(x+.022,-.179,z+.011),(x+.039,-.158,z+.029)],.0106,'eebe75','Thread',n=8,steps=4)
 else:
  # deliberately uneven v neck and small leaves under the collar
  bind('Spine')
  for s in both():
   p=[(.008*s,-.269,1.296),(.071*s,-.252,1.346),(.148*s,-.195,1.425),(.214*s,-.141,1.486),(.194*s,.003,1.485)]
   cotton("领缘",p,.026,'ae4029','Knit',n=9,steps=6,fray=4)
   for i in range(3):
    a=i*.42
    leaf("领口嫩叶",[(s*.043,-.245,1.338),(s*(.083+.028*i),-.28,1.392+a*.03),(s*(.089+.051*i),-.262,1.437-.033*i)],.025,dye(olive,'7b8136',random.random()),(0,-1,.3),0)
   for i in range(3):
    y=-.185+.086*i;z=1.369+i*.054
    cotton("肩缝",[(s*.216,y,z),(s*.253,y-.025,z+.042),(s*.315,y,z+.021),(s*.348,y+.024,z-.004)],.018,rope,'Thread',n=9,steps=6)
  for j in range(2):
   p=[(.134,-.334,1.218),(.062,-.348,1.154),(-.021,-.369,1.091),(-.109,-.362,1.018)] if not j else [(.119,-.323,1.206),(.09,-.353,1.119),(.064,-.354,1.054),(.019,-.368,.969)]
   leaf("胸前毛毡叶",p,.077,"909121" if not j else '727221',(0,-1,.1),0,.014)
  medallion((.122,-.316,1.224),(81,33,21),.104,'6c731b','a68853')
  # pin and enamel rings crossing the back
  def pinpt(u,v,h=0):
   x=.106+.49*v+.87*u;z=1.417+.874*v-.47*u
   return(x,.29+.051*(-v)-x*x*.99+h,z)
  p=[pinpt(.028,.016),pinpt(-.004,.045),pinpt(-.053,.013),pinpt(-.053,-.058),pinpt(-.026,-.125),pinpt(.006,-.369),pinpt(.033,-.449),pinpt(.093,-.459),pinpt(.118,-.42),pinpt(.092,-.366),pinpt(.047,-.383),pinpt(.041,-.452),pinpt(.088,-.451),pinpt(.099,-.396),pinpt(.035,-.139),pinpt(.02,-.056)]
  sweep("黄铜别针",p,.0101,'dbc48f','Steel',n=9,steps=4)
  sweep("扣舌",[pinpt(-.036,-.133),pinpt(-.058,-.049),pinpt(-.043,.021),pinpt(.002,.039),pinpt(.038,.005),pinpt(.029,-.074)],[.007,.026,.026,.026,.024,.012],'64554b','Steel',n=10)
  for i in [.139,.335]:rod("蓝珐琅圈",pinpt(.022,-i),pinpt(.022,-i+.056),.035,'2965c1','Plastic',n=16)
  ball("木珠",pinpt(.018,-.189,.011),.032,'80502e','Wood',n=14,k=9)
  # knotted hemp tie on his right hip
  bind("Hips")
  for j in range(3):
   pts=[(-.297,-.172,.82),(-.337,-.184,.781),(-.348,-.139,.722),(-.335,-.104,.693),(-.329,-.143,.731),(-.35,-.168,.591),(-.347,-.148,.471+j*.021),(-.321-j*.009,-.139,.435+j*.013)]
   cotton("垂结",[(x+.011*j,y-.008*j,z) for x,y,z in pts],.014,'b78548','Thread',n=8,steps=7,pitch=1.76)
  tor("绳结",(-.335,-.153,.709),(.041,.037),.016,'9d6c3a','Thread',(19,9,0),n=17,m=7)
def armpoint(s,z):
 k=clamp((shoulder-z)/(shoulder-elbow))
 if z>=elbow:return V((s*mix(sp,eh,k),.007*k,z))
 k=clamp((elbow-z)/(elbow-wrist))
 return V((s*mix(eh,wh,k),mix(.007,-.054,k),z))
def arms():
 layer("06 · 袖口、手和活动轴")
 for s in both():
  tag='L' if s>0 else 'R';A='Arm'+tag;B='Fore'+tag;C='Hand'+tag
  bind(A)
  if f:rows=[(1.2,.071,.071),(1.212,.085,.084),(1.261,.078,.079),(1.339,.084,.084),(1.391,.089,.093),(1.43,.072,.07),(1.442,.036,.038)]
  else:rows=[(.996,.123,.123),(1.023,.135,.136),(1.121,.117,.121),(1.255,.137,.143),(1.355,.147,.155),(1.444,.127,.124),(1.485,.069,.072),(1.49,.028,.029)]
  if m:rows=[(z+.13*(1-clamp((z-1.03)/.4)),rx,ry) for z,rx,ry in rows]
  rows=[(z,rx,ry,armpoint(s,z).x,0) for z,rx,ry in rows]
  loft("袖",rows,mul(cloth,.68),'Knit',n=19,steps=2)
  sew(rows,9 if f else 10,cloth,.024 if f else .034,4 if f else 5)
  if f:
   p=armpoint(s,elbow)
   sweep('上臂木节',[armpoint(s,z) for z in (1.275,1.23,1.138,1.08,1.052,1.039)],[.036,.042,.04,.038,.033,.029],lambda p,i:draw_grain(p,i,wood),'Wood',n=13,steps=2)
   ball("铰接轴",p,(.042,.044,.044),wood,"Wood",n=16,k=9)
   rod("肘钉",p-.044*X,p+.044*X,.021,'47322a','Steel',n=13,bevel=.002)
   sweep("一字槽",[p+X*.044*s+Y*.013-Z*.011,p+X*.044*s-Y*.013+Z*.011],.0024,'c3ab96','Steel',n=5,steps=1)
   bind(B)
   ps=[armpoint(s,z) for z in (1.057,1.026,.991,.843,.794,.778)]
   sweep("桦木小臂",ps,[.026,.042,.048,.041,.036,.027],lambda p,i:draw_grain(p,i,wood),'Wood',n=14,steps=2)
   if s==-1:
    pts=[]
    for j in range(46):
     a=j/45*2*pi*2.6
     pts.append(armpoint(s,mix(.804,1.016,j/45))+V((.048*cos(a),.048*sin(a),0)))
    cotton("缠腕麻绳",pts,.012,'9f6b38','Thread',n=8,steps=2,pitch=1.83)
  else:
   rows2=[(wrist-.046,.076,.086),(wrist,.091,.096),(.875,.093,.109),(.973,.102,.112),(1.047,.1,.108),(1.134,.091,.106),(1.239,.105,.108),(1.28,.093,.094)]
   from clay import finish_hand
   clayArm=loft("陶塑前臂",[(z,a,b,*armpoint(s,z)[:2]) for z,a,b in rows2],sk,skin,n=19,steps=2,w=lambda p,i:weighted(B,A,ease((p.z-elbow+.084)/.172)))
   bind(A)
   for j in range(3):
    a=-pi/2+j*pi/3;u=V((cos(a)*s,sin(a),0))
    p=armpoint(s,1.146)+u*.094
    leaf("袖口新叶",[p,p+u*.038-Z*.046,p+u*.059-Z*.107],.027,olive,(0,-1,.12) if j else (0,-1,.34),0)
   if s==-1:
    bind(B)
    p=[armpoint(s,.967-j*.00141)+V((.107*cos(j*.324),.115*sin(j*.324),.003*sin(j*.511))) for j in range(42)]
    cotton("绕臂绳",p,.0124,rope,'Thread',n=8,steps=2,pitch=1.85)
  bind(C)
  p=armpoint(s,wrist)
  def palm(x,y,z):return p+V((s*x,y,z))
  # Joint lines follow the carved wooden joints on May and the fleshy folds
  # on Cody. Three digits share a tendon, but the ends curl separately.
  def tendon(r,i):
   depth=p.z-r.z
   bend=ease((depth-(.125 if f else .129))/(.012 if f else .059))
   fold=ease((depth-(.159 if f else .198))/(.012 if f else .043))
   return {C:1-bend,'Curl'+tag:bend*(1-fold),'Tip'+tag:bend*fold}
  def oppose(r,i):
   return weighted(C,'Thumb'+tag,ease((p.z-r.z-.056)/.051) if f else ease((i//12)/4.57))
  if f:
   ball("腕轴",p,(.031,.031,.03),wood,'Wood',n=13,k=8)
   loft("掌块",[(-.139,.044,.064,-.007,0),(-.124,.049,.067,-.004,0),(-.082,.043,.057,0,0),(-.017,.034,.037,0,0),(-.005,.023,.025,0,0)],lambda p,i:draw_grain(p,i,wood),"Wood",n=14,steps=2,e=.68,p=p)
   for j in range(3):
    y=(j-1)*.041;dy=y*.23
    pts=[palm(0,y,-.129),palm(-.01,y+dy*.6,-.174+.008*j),palm(-.033,y+dy,-.202+.008*j),palm(-.064,y+dy*.54,-.214+.008*j)]
    for a,b in zip(pts,pts[1:]):
     sweep("指节",[a,a.lerp(b,.24),a.lerp(b,.76),b],[.014,.019,.018,.014],wood,'Wood',n=8,steps=1,w=tendon)
     ball("指轴",b,.0155,wood,'Wood',n=8,k=6,w=tendon)
   sweep("拇指",[palm(-.021,-.022,-.048),palm(-.051,-.054,-.089),palm(-.067,-.039,-.138),palm(-.066,-.026,-.148)],[.02,.024,.018,.004],wood,'Wood',n=9,w=oppose)
  else:
   index=len(g["objects"])
   ball("手掌",palm(.006,-.001,-.062),(.091,.116,.122),sk,skin,(5,s*5,0),n=27,k=21,e=.911)
   for j in range(3):
    y=(j-1)*.071;l=[.306,.318,.29][j]
    pts=[palm(.008,y*.58,-.069),palm(.021,y*.802,-.103),palm(.026,y,-.143),
         palm(.029,y-.003,-.201),palm(.019,y*1.029-.003,-l+.068),palm(.007,y*1.04,-l+.036),palm(-.014,y*1.038+.002,-l+.019)]
    sweep("陶指",pts,[.031,.042,.046,.037,.033,.031,.026],sk,skin,n=16,steps=4)
    ball("指腹",pts[-1],.026,sk,skin,n=14,k=11)
    ball("掌指关节",palm(.057,y-.003,-.172),(.018,.026,.024),sk,skin,n=15,k=10)
   thumb=[palm(-.032,-.047,-.045),palm(-.081,-.069,-.079),palm(-.116,-.077,-.097),palm(-.149,-.065,-.111),palm(-.168,-.052,-.128)]
   sweep("拇指",thumb,[.042,.044,.039,.031,.027],sk,skin,n=17,steps=5)
   ball("大指腹",thumb[-1],.027,sk,skin,n=13,k=10)
   finish_hand([clayArm]+g["objects"][index:],p,s,tag,elbow,sk)
def trousers():
 part("Body");layer("07 · 补丁、阔腿裤与鞋")
 bind("Hips")
 if f:
  rows=[(.582,.107,.102),(.602,.163,.125),(.66,.212,.167),(.724,.231,.192),(.82,.218,.186),(.927,.187,.165),(1.031,.156,.135)]
 else:
  rows=[(.509,.137,.141),(.527,.214,.178),(.568,.271,.225),(.653,.332,.248),(.745,.337,.258),(.802,.325,.248)]
 def wrinkle(p,t,u):
  x,y,z=p;d=.007*sin(6*t+u*9)*sin(u*11+t)*(.46+.45*cos(4*t))
  return x+d*cos(t),y+d*sin(t),z+.004*sin(11*t+5*u)
 def tw(p,i):
  a=clamp((abs(p.x)-.026)/.13)*.57*ease((hip+.052-p.z)/.21)
  return weighted("Hips","Leg"+("L" if p.x>0 else "R"),a)
 loft("拼接裤身",rows,lambda p,i:mul(pants,.75+.23*sin(clamp((p.z-hip+.151)/.34)*pi)+.034*sin(34*p.z+48*p.x)),'Denim',n=36,steps=3,w=tw,warp=wrinkle)
 if not f:
  loft("翻折裤腰",[(.675,.336,.273),(.686,.38,.319),(.76,.388,.322),(.78,.374,.319),(.79,.354,.29)],'887255','Denim',n=38,steps=2,warp=lambda p,t,u:(p.x,p.y,p.z+.03*sin(t)+.018*sin(t*3)))
  block("叠襟",(-.034,-.323,.713),(.043,.021,.098),'897054','Denim',R=(0,9,-4),bevel=.006)
 for s in both():
  tag='L' if s>0 else 'R';bone='Leg'+tag;shin='Calf'+tag
  if f:
   rows=[(.186,.069,.082),(.205,.083,.084),(.233,.073,.084),(.316,.098,.109),(.39,.103,.119),(.429,.108,.128),(.46,.111,.114),(.51,.114,.13),(.576,.127,.143),(.651,.131,.154),(.721,.121,.15),(.766,.105,.113),(.811,.069,.08)]
  else:
   rows=[(.135,.089,.101),(.156,.111,.127),(.179,.114,.124),(.249,.121,.131),(.345,.127,.142),(.373,.134,.146),(.426,.143,.141),(.53,.158,.165),(.604,.166,.182),(.694,.153,.162),(.76,.114,.103)]
  rows=[(z,a,b,s*(tx+.012*sin(6*z)),.004-.014*sin(4*z)) for z,a,b in rows]
  def weights(p,i):
   c=ease((p.z-knee+.081)/.166);k=ease((p.z-hip+.086)/.155)*.62
   return {bone:c*(1-k),shin:1-c,'Hips':c*k}
  bind(weights)
  def panels(p,i):
   x,y,z=p
   noise=.95+.061*cos(47*z+x*13)*sin(x*31-y*45)
   if f:
    base=dye(pants2,pants,ease((z-.336)/.21))
    if s>0 and z>.534+.065*sin(x*12) and y<.069:base=dye(base,'6387a6',.54)
    if s<0 and z<.44:base=dye(base,'7b98af',.1)
   else:base='59592d' if s>0 and z<.568+.094*sin(x*19) else ('42302b' if s<0 and z<.353 else '665136')
   return mul(base,noise)
  loft('裤腿',rows,panels,'Denim',n=25,steps=3,w=weights,warp=wrinkle)
  smooth=interp(rows,4)
  levels=[.42,.638] if f else ([.335,.554] if s<0 else [.349])
  for l,lev in enumerate(levels):
   def point(a,d=0,h=0):return onrim(smooth,a,lev+.021*cos(2*a+1.2*l+s)+d,h)
   ps=[point(i*pi/16,0,.002) for i in range(32)]
   sweep("布边",ps,.0056,'465c6c' if f else '514333','Denim',n=5,steps=1,loop=True)
   n=8 if f else 5
   for j in range(n):
    a=j*2*pi/n+.235*l*s;k=(1 if j%2 else -1)
    pts=[point(a-.144*k,-.032,-.004),point(a-.088*k,-.023,.011),point(a+.079*k,.012,.015),point(a+.156*k,.038,-.006)]
    cotton("大针脚",pts,.0115 if f else .013,'7990ac' if f else '423126','Thread',n=7,steps=4,pitch=1.46)
  for j,z in enumerate([.259,.344,.521,.623]):
   a=s*(pi/2+.21*cos(j))
   pts=[onrim(smooth,a+t*.266,z+t*.011,.016*(1-t*t)-.003) for t in [-1,-.46,0,.46,1]]
   cotton("横缝",pts,.011 if f else .012,'748eac' if f else rope,'Thread',n=7,steps=3)
  if f:
   bind('Hips')
   for j,z in enumerate([.72,.805,.913]):
    a=(.38 if s>0 else 3.77)+(.23 if j==0 else 0)
    ps=[onrim([(*r,0,0) for r in [(v[0],v[1],v[2]) for v in [( .582,.107,.102),(.66,.212,.167),(.724,.231,.192),(.82,.218,.186),(.927,.187,.165),(1.031,.156,.135)]]],a+t*.205,z+t*.011,.017*(1-t*t)-.002) for t in [-1,-.5,0,.5,1]]
    cotton("裆缝",ps,.0119,'7e97af','Thread',n=7,steps=3)
  elif s==-1:
   bind(bone)
   q=V((s*.21,.156,.612))
   block("斜方补丁",q,(.181,.021,.134),'5e6026','Denim',(9,14,6),bevel=.008)
   for x,z in [(-.066,.056),(.078,.036),(.048,-.063)]:
    block("铁丝订扣",q+V((x,.018,z)),(.018,.013,.083),'b5ab96','Steel',(0,44 if x<0 else -36,4),bevel=.004)
  bind(shin)
  p=V((tx*s,0,0))
  if f:
   loft("脚踝",[(.08,.047,.041),(.104,.054,.052),(.185,.046,.048),(.225,.053,.049)],lambda p,i:draw_grain(p,i,wood),'Wood',p=p,n=13)
  else:ball("脚踝",p+Z*.135,(.073,.074,.086),sk,'Skin',n=13,k=8)
  bind("Foot"+tag)
  if f:
   loft("旧木鞋",[(.003,.063,.134,0,-.052),(.012,.076,.151,0,-.059),(.044,.078,.16,0,-.062),(.078,.073,.134,0,-.045),(.103,.059,.081,0,-.008),(.116,.05,.061)],lambda p,i:mul('413537',.96+.163*sin(p.x*432+p.y*54+p.z*44)),'Wood',p=p,n=21,steps=2,e=.81,R=(0,0,7*s))
   tor("鞋口",p+Z*.108,(.054,.069),.0055,'6c5041','Wood',n=18,m=6)
  else:
   loft("泥雕赤足",[(.002,.053,.102,0,-.028),(.008,.076,.133,0,-.041),(.033,.08,.137,0,-.042),(.071,.078,.119,0,-.036),(.103,.069,.083,0,-.008),(.128,.06,.064)],sk,'Skin',p=p,n=19,steps=2,e=.8,R=(0,0,8*s))
   for j in range(2):
    a=p+V((s*(.001+j*.038),-.151,.056))
    sweep("刻痕",[a+Y*.021+Z*.011,a-Y*.012,a-Y*.023-Z*.033],[.001,.0027,.001],'af7657','Skin',n=5)
def buildbody():
 face();hairdo();knitwear();arms();trousers()
def pilot():
 layer('08 · 可拆卸飞行帽和风镜');part('Gear');bind('Head')
 leather='703326' if f else '5c3325'
 brim='391e18';copper='d48736';cream='ffd496'
 rx=.197 if f else .186;ry=.209 if f else .201
 rings=[]
 def shell(a,t,d=0):
  h=mix(1.647,1.871,ease((cos(a)+.02)*1.7))+.031*sin(a*2)*sin(a)-.038*abs(sin(a))**8
  base=h+.006*cos(a*4)
  u=t*t*pi/2
  z=base+(2.065-base)*sin(u)
  r=(1.-.08*max(0,1.86-z)*5)*cos(asin(clamp((z-1.853)/.216,0,.999)))**.87
  return V(((rx*r+d)*sin(a),.016-(ry*r+d)*cos(a),z+d*t))
 for j in range(18):rings.append([shell(i*2*pi/48,j/17) for i in range(48)])
 vs,fs=__import__("studio").skin(rings)
 mesh("牛皮飞行帽",vs,fs,leather,"Leather")
 pts=[shell(i*2*pi/50,0) for i in range(50)]
 sweep("羊羔绒衬里",pts,.016,cream,'Felt',n=8,steps=2,loop=True)
 sweep("翻边",[shell(i*2*pi/50,.16,.006) for i in range(50)],.007,brim,"Leather",n=7,steps=1,loop=True)
 thread('帽围线迹',[shell(i*2*pi/50,.224,.005) for i in range(51)],.0017,cream,dash=.012,gap=.007,steps=1)
 for i in range(8):
  a=pi*i/4
  pts=[shell(a,j/20,.002) for j in range(2,21)]
  sweep("皮片拼缝",pts,.004,brim,'Leather',n=6,steps=1)
  thread("帽顶线迹",[shell(a+.035,j/20,.005) for j in range(3,21)],.0015,cream,dash=.01,gap=.009,steps=1)
 ball("帽钉",(0,.016,2.063),(.034,.034,.012),copper,"Brass",n=14,k=8)
 for s in both():
  # leather earpads, press-studs, stripe
  x=s*(rx+.011)
  ball("护耳",(x,.021,1.733),(.048,.102,.132),brim,"Leather",n=18,k=12)
  A=rot('Y',90*s)
  tor("耳包铜圈",(x+.034*s,.021,1.736),.081,.009,copper,'Brass',A,n=26,m=6)
  ball("耳包",(x+.042*s,.021,1.736),(.024,.076,.076),'85442b',"Leather",n=17,k=10)
  star("铜星",(x+.067*s,.021,1.736),.049,cream,'Brass',A@rot('Z',-90),bevel=.002,depth=.008)
  ptx=s*.086;pt=(ptx,-.215,zeye)
  A=rot('Z',s*12)@rot('X',90)
  tor("风镜皮垫",pt,(.082,.078),.019,brim,'Leather',A,n=32,m=10)
  tor("风镜金属镜架",V(pt)-Y*.018,(.076,.071),.01,copper,'Brass',A,n=30,m=7)
  tor("镜架细圈",V(pt)-Y*.024,(.069,.064),.004,'ffe3a6','Steel',A,n=30,m=6)
  ball("风镜玻璃",V(pt)-Y*.023,(.071,.067,.017),'58c2e4' if f else '85ddfa','Glass',A,n=22,k=10)
  def gp(x,z,y):return V(pt)+A@V((x,z,y))
  sweep("镜片柔光",[gp(-.044,.015,.036),gp(-.028,.039,.038),gp(.004,.048,.036)],[.0003,.0047,.0004],'fff1d8','Glint',n=6)
  block("镜扣",(s*.179,-.187,zeye),(.034,.046,.04),copper,'Brass',R=(0,0,25*s),bevel=.006)
  ps=[(s*.175,-.189,zeye),(s*(rx+.009),-.131,zeye+.011),(s*(rx+.024),-.048,zeye+.018),(s*(rx+.02),.021,zeye+.024),(s*rx*.701,.168,zeye+.029),(0,.232,zeye+.035)]
  sweep("镜带",ps,.026,'432322','Leather',n=8,steps=4,flat=.41,guide=Z)
  thread("镜带线迹",[(x*1.033,y*1.061,z+.011) for x,y,z in ps],.00175,'e3b372',dash=.018,gap=.009)
 sweep("鼻梁搭扣",[(-.023,-.233,zeye+.027),(0,-.236,zeye+.035),(.023,-.233,zeye+.027)],.009,copper,'Brass',n=9)
 part("Body")
def parentrig():
 b=[("Hips",None,(0,0,hip),(0,0,hip+.198)),("Spine","Hips",(0,0,hip+.094),(0,0,shoulder)),
    ("Head","Spine",(0,0,neck),(0,0,1.977)),("Locks","Head",(0,.015,1.846),(0,.015,2.021)),("Tuft","Locks",(0,.02,2.048 if f else 1.99),(0,0,2.311)),
    ('Mouth','Head',(0,-.158,zlip),(0,-.158,zlip+.05))]
 for s in both():
  tag='L' if s>0 else 'R'
  a=armpoint(s,shoulder);p=armpoint(s,elbow);q=armpoint(s,wrist)
  knuckle=q+V((0 if f else s*.008,0,-.13 if f else -.144))
  tip=q+V((s*(-.01 if f else .022),0,-.166 if f else -.224))
  thumb=q+V((s*(-.04 if f else -.059),-.041 if f else -.076,-.076 if f else -.116))
  b.extend([('Eye'+tag,'Head',(s*ex,-.161,zeye),(s*ex,-.161,zeye+.04)),
    ('Lid'+tag,'Head',(s*ex,-.157,zeye),(s*ex,-.157,zeye+.042)),
    ('Gaze'+tag,'Eye'+tag,(s*ex,-.177,zeye),(s*ex,-.177,zeye+.026)),
    ('Brow'+tag,'Head',(s*ex,-.157,zeye+.063),(s*ex,-.157,zeye+.101)),
    ('Arm'+tag,'Spine',a,p),('Fore'+tag,'Arm'+tag,p,q),('Hand'+tag,'Fore'+tag,q,(s*wh,-.054,wrist-.14)),
    ('Curl'+tag,'Hand'+tag,knuckle,knuckle-Z*.037),('Tip'+tag,'Curl'+tag,tip,tip-Z*.043),
    ('Thumb'+tag,'Hand'+tag,thumb,thumb-Z*.053),
    ('Leg'+tag,'Hips',(tx*s,0,hip),(tx*s,-.018,knee)),('Calf'+tag,'Leg'+tag,(tx*s,-.018,knee),(tx*s,0,ankle)),
    ('Foot'+tag,'Calf'+tag,(tx*s,0,ankle),(tx*s,-.134,.036))])
 armature(b)
def pose(k,t):
 # Local rotations are evaluated in the rest axes. Positive pitch sends the head
 # down, the straight leg back. Arms/knees keep a preferred bend to avoid popping.
 tt=t*2*pi;c=cos(tt);u=sin(tt);wave=sin(t*pi)
 d={'Hips@':(.006*u,0,.008*(1-c)), 'Spine':(1.8+1.3*u,1.15*c,1.5*u),'Head':(-2-1.5*u,1.8*u,2*c),'Tuft':(-3*u,3*c,2*u)}
 for s in both():
  T='L' if s>0 else 'R'
  def arm(rot,rot2,rot3=zero):
   d['Arm'+T]=rot;d['Fore'+T]=rot2;d['Hand'+T]=rot3
  def leg(a,b,r,y=0):
   d['Leg'+T]=(a,y,0);d['Calf'+T]=(b,0,0);d['Foot'+T]=(r,0,3*s)
  arm((5+2*c*s,(-1-2*c)*s,1.5*s),(-8-3*c,1*s,0),(2,-3*s,0))
  leg(-2,4,-2)
  if k in ['Run','Walk']:
   run=k=='Run';rate=1 if run else .68;step=s*c;plant=s*u
   # Contact → load → push off → airborne. Separate timings per parent.
   d['Hips@']=(.022*u*rate,0,(-.028+.071*(.5-.5*cos(tt*2-.2))) if run else -.015+.027*(1-c*c))
   d['Hips']=(0,-3*u,-6.7*c*rate);d['Spine']=(13 if run else 5,4*u,17*c*rate)
   d['Head']=(-10+2*cos(tt*2) if run else -3,-1.4*u,-7*c*rate);d['Tuft']=(sin(2*tt+.8)*10,5*u,6*c)
   a=(-18-42*step+11*plant if run else -9-25*step+6*plant)
   b=14+(81 if run else 41)*max(0,-plant*.86-step*.49)**1.6
   b+=(13 if run else 7)*max(0,plant*step*2)
   leg(a,b,(-a-b)*(.81 if plant>=0 else .51)+14*max(0,-plant),s*-3)
   arm(((39 if run else 27)*step+(12 if run else 7),(-7-4*plant)*s,-step*7*s),((-46 if run else -18)+(15 if run else 8)*step,4*s,-7*s),(9*plant,3*s,-12*s))
  if k=='Jump':
   # starts at launch, extends for the apex and prepares for landing
   d['Hips@']=(0,0,.064*wave);d['Spine']=(14-8*wave,5*c,3*u);d['Head']=(-23+22*t,-5*c,2)
   d['Tuft']=(-12*u,5*c,10*u)
   leg((-54 if s>0 else 8)*wave-11,28+wave*(54 if s>0 else 72),-28+24*t,-6*s)
   arm((-26*wave*s-13,-s*(17+40*wave),-s*8),(-19-15*wave,11*s,0),(-3,-7*s,0))
  if k=='Land':
   q=sin(t*pi)**1.4;d['Hips@']=(0,.016*q,-.171*q);d['Spine']=(33*q,2,0);d['Head']=(-14*q,0,0);d['Tuft']=(18*u,0,0)
   leg(-41*q-2,82*q+4,-41*q-2,s*-4);arm((31*q,(-4-q*18)*s,2),(-9-29*q,0,0))
  if k=='Roll':
   # rotation of the entire character is supplied by the physics pivot in JS
   q=ease(min(t/.24,(1-t)/.22));d['Spine']=(46*q,0,0);d['Head']=(38*q,0,0);d['Tuft']=(18*q,0,0)
   leg(-103*q,127*q,-25*q,-s*9)
   arm((-76*q,-s*11*q,-4*s*q),(-61*q,19*s*q,-5*s*q),(12*q,0,0))
  if k=='Wave':
   d['Head']=(-11+2*u,-8+3*u,6*c);d['Tuft']=(7*u,5*c,0)
   if s>0:arm((-27,-92,13),(-36,-57+17*sin(2*tt),0),(-7,19*c,0))
  if k=='Wonder':
   d['Head']=(-32+4*c,3*u,9*u);d['Spine']=(-7+u,1.3,-3);d['Tuft']=(-9+4*c,5*u,0)
   arm((-18,-13*s,s*3),(-17+4*u,2*s,0))
  if k=='Lift':
   q=ease(min(1,t*3.5,(1-t)*3.5));j=sin(pi*t)
   d['Hips@']=(0,.027*q,-.187*q+.033*j);d['Spine']=(34*q-19*q*t,0,0);d['Head']=(11*q-26*q*t,0,0)
   leg(-44*q,85*q,-41*q,-4*s*q)
   arm((-q*(58+30*t),9*s*q,s*6),(-(15+34*t)*q,5*s,8*s))
  if k=='Work':
   d['Head']=(9+2*u,4,3*c);d['Spine']=(9+3*c,1,5*u);d['Tuft']=(8*u,5*c,0)
   arm((-51+16*c*s,6*s,9*s),(-34+9*u*s,2*s,0),(7*c,3*u*s,0))
  if k=='Talk':
   d['Spine']=(4*u,1,4*c);d['Head']=(-6*u+3*sin(3*tt),4*c,5*u);d['Tuft']=(4*u,4*c,0)
   arm((-13+10*s*c,-4*s,0),(-31+19*u*s,4*s,4*s),(5*c,0,s*31))
  if k=='Dress':
   q=wave**.66;d['Spine']=(6*q,0,0);d['Head']=(19*q,0,0)
   arm((-113*q,-37*q*s,14*q*s),(-79*q,19*q*s,6*q*s),(13*q,21*q*s,0))
  if k in ['Fly','Start','Alarm']:
   leg(-91+2*u,84,-1,s*-4)
   d['Hips@']=(0,0,.004*u);d['Spine']=(6+c,2*u,0);d['Head']=(-6+2*sin(2*tt),1.4*c,7*u)
   if k=='Fly':
    if f:arm((-59+1.8*c,6*s,3*s),(-48+2*u,8*s,5*s),(-4,-4*s,0))
    else:arm((-52+1.7*c,4*s,6*s),(-53+2*u,29*s,6*s),(-4,-9*s,0))
   elif k=='Start':
    d['Head']=(12+3*u,-2,4*u);d['Spine']=(11+6*u,2*c,2*u)
    arm((-52+21*c,4*s,6*s),(-41+17*u,4*s,8*s))
   else:
    d['Head']=(-11+10*u,6*c,12*u)
    arm((-99+13*c,-42*s,0),(-32+9*u,1,4*s))
  # Baseline grip poses are also visible in the Blender Action editor.
  hold={'Roll':.77,'Run':.54,'Walk':.24,'Talk':.1,'Jump':.262,'Haul':.876,'Pry':.27,'Heave':.59,'Dangle':.97,'Scramble':.67,'Brace':.67,'Fly':.91,'Ready':.73,'Start':.89,'Flinch':.43,'Reload':.46}.get(k,0)
  d['Curl'+T]=(0,s*(32 if f else 26)*hold,0)
  d['Tip'+T]=(0,s*(42 if f else 35)*hold,0)
  d['Thumb'+T]=(0,s*13*hold,0)
  if k=='Buckle':
   # The wool compresses under the advancing cap. The sprout bends first.
   snug=ease((t-.564)/.214)
   squash=ease((t-.445)/.243)
   d['Tuft']=(-27*squash,12*squash,0)
   d['Tuft*']=(1-.57*squash,1-.933*squash,1-.58*squash)
   d['Locks*']=(1-.26*snug,1-.286*snug,1-.32*snug)
  portraits.animate(k,d,t,s,T)
  if k in {p[0] for p in acro.clips}:acro.newPose(k,t,d,s,T,f,arm,leg)
 # Solve planted feet analytically from the sole points, preserving a short
 # airborne interval and keeping the heavier gait closer to the floor.
 if k in ('Run','Walk','Land','Idle','Talk','Wave','Wonder','Lift','Dress','Work',*acro.groundClips):
  root=V((0,0,hip));H=orient(d.get('Hips',zero)); low=1
  for s in both():
   name='L' if s>0 else 'R'
   thigh=V((s*tx,0,hip));shin=V((s*tx,-.018,knee));foot=V((s*tx,0,ankle))
   R=H@orient(d['Leg'+name]);S=R@orient(d['Calf'+name]);F=S@orient(d['Foot'+name])
   anklepos=root+H@(thigh-root)+R@(shin-thigh)+S@(foot-shin)
   for x,y in [(-.049,-.138),(.049,-.138),(-.049,.051),(.049,.051),(0,-.182 if f else -.133),(0,.068)]:
    low=min(low,(anklepos+F@V((x,y,.005-ankle))).z)
  zz=(.107 if f else .078)*max(0,cos(2*tt+.38))**1.33 if k=='Run' else 0
  offset=d['Hips@']
  d['Hips@']=(offset[0],offset[1],zz-low+.002)
 return d
def finish():
 buildbody();pilot();parentrig()
 for key,frames in [('Idle',94),('Walk',30),('Run',20 if f else 22),('Jump',24),('Land',12),('Roll',20),('Wave',36),('Wonder',60),('Lift',38),('Work',38),('Talk',62),('Dress',38),('Start',34),('Fly',50),('Alarm',28)]+acro.clips:
  keyaction(key,frames,lambda t:pose(key,t))
 bake_occlusion(12,.076,.55)
 studio((0,0,1.2),2.695)
 save("Idle");useclip(opt.clip,opt.frame)
 preview({'glove':(55,12,4.46,(.492,-.05,.724)),'face':(0,2,3.76,(0,-.056,1.736)),'portrait':(-27,4,2.5,(0,0,1.717)),'detail':(16,4,1.62,(0,0,1.62)),'gear':(-24,9,1.83,(0,0,1.56)),'run':(-47,9,.98,(0,0,1.171))})
 export()
if __name__=="__main__":finish()
