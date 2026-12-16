"""Cardboard craft. Separate die-cuts with fluted edges, pins and tape.
These are actual meshes. Hull masks and all rig pivots survive glTF export."""
import sys,os
sys.path.insert(0,os.path.dirname(__file__))
from studio import *
from tailor import *
name=opt.only;reset(name)
card='cc884b';lining='e2af72';biscuit='edc58b';flute='b3733d';dark='75402b';fold='945733'
coral='df4431';brick='a7362c';teal='2a8d8a';cool='14576a';cream='fff0bd'
honey='ffb31c';plum='8035ac';pink='f2666e';lilac='ca84e2';brass='d89940';steel='847068'
YZ=M((Y,Z,X)).transposed();XZ=rot('X',90)
def flim(p,i):
 x,y,z=p
 return mul(card,.998+.035*sin(x*17+y*5-z*3)*cos(y*7+5*z))
def pin(p,r=.03,axis=Y,clr=brass,w=None):
 p=V(p);A=Z.rotation_difference(V(axis).normalized()).to_matrix()
 ball("圆头纸钉",p,(r,r,r*.427),clr,"Brass",A,n=11,k=7,w=w)
def fluteedge(p,q,u,b,wid=.078,beig=flute,outer=biscuit):
 """Witness the liners and the wavy paper between them along a cut edge."""
 p=V(p);q=V(q);u=V(u).normalized();b=V(b).normalized()
 l=(q-p).length
 if l<.072:return
 for s in both():
  sweep("牛卡衬纸",[p+u*wid*.441*s,q+u*wid*.441*s],.0064,outer,"Paper",n=5,steps=1)
 n=2*max(1,round(l/.089))
 wave=[p.lerp(q,i/n)+u*(wid*.366*(-1 if i%2 else 1))+b*.0045 for i in range(n+1)]
 sweep('瓦楞芯',wave,.0064,beig,'Edge',n=5,steps=2)
def trim(poly,p,A,width=.075,edges=(),clr=biscuit):
 p=V(p)
 for i in edges:
  a=p+A@V((*poly[i],0));b=p+A@V((*poly[(i+1)%len(poly)],0));n=(b-a).normalized().cross(A@Z).normalized()
  fluteedge(a+n*.004,b+n*.004,A@Z,n,width,clr,clr)
def cardpoly(n,poly,p,A,wid=.074,col=card,edges=(),edge=flute,trimcol=biscuit):
 # dark sandwich with two separate paper liners
 p=V(p);N=A@Z
 solid(n+" · 坑芯",poly,wid,edge,"Edge",p,A,.003)
 for s in both():
  solid(n+" · 面纸",poly,.011,col,"Paper",p+N*s*(wid*.5+.003),A,.003)
 trim(poly,p,A,wid,edges,trimcol)
def patchTape(p,A,w=.164,h=.41,c='efd296',rotZ=0):
 poly=[]
 for j in range(11):poly.append(((j/10-.5)*w,-h*.5-.009*(j%2)))
 for j in range(10,-1,-1):poly.append(((j/10-.5)*w,h*.5+.009*(j%2)))
 solid("纸胶带",poly,.006,c,"Paper",p,A@rot("Z",rotZ))
def rocket():
 layer("01 · 小象的纸板火箭")
 part('Rocket');bind('Base')
 pts=[(-.951,-.823),(.951,-.823),(.951,.823),(-.951,.823)]
 cardpoly("舱底",pts,(0,0,.413),orient(zero),.094,lining,range(4))
 block("后背板",(0,.786,1.587),(1.893,.084,2.35),card,'Paper',bevel=.017)
 for z in [.486,2.738]:
  block("衬板",(0,.68,z),(1.83,.144,.075),fold,'Paper')
 for s in both():
  block("侧片",(s*.929,0,1.613),(.083,1.625,2.343),flim,'Paper',bevel=.016)
  fluteedge((s*.928,-.818,.461),(s*.928,-.818,2.773),X,-Y,.082,'8f512c','e4bc7a')
  for y in [-.662,.672]:
   for z in [.605,2.661,1.94]:
    patchTape((s*.976,y,z),YZ,.109,.263,'f0b870',-37)
  tor("侧窗框",(s*.988,-.062,1.934),.315,.038,'ffe5ab','Paper',YZ,n=38,m=7)
  rod("侧窗底",(s*.981,-.062,1.934),(s*1.004,-.062,1.934),.294,cool,"Paper",n=32)
  star("舷侧星",(s*1.016,-.062,1.934),.234,honey,'Paper',YZ,depth=.012,bevel=.004)
  block("接缝套",(s*.834,-.837,2.68),(.218,.087,.248),lining,'Paper')
 # Four scored paper faces rocket top
 tip=V((0,.037,3.565))
 collar=[V((x*1.094,y*1.132,2.702)) for x,y in pts]
 for j,(u,v) in enumerate(zip(collar,collar[1:]+collar[:1])):
  sides=[u,v,tip];normal=(v-u).cross(tip-u).normalized();vs,fs=skin([sides,[p-normal*.033 for p in sides]])
  mesh("折纸尖顶",vs,fs,coral if j%2 else 'ec5a31',"Paper",smooth=False)
  sweep("折痕",[u,v],.023,brick,"Paper",n=6,steps=1)
  sweep("锥角",[u,tip],[.014,.009],'f28647','Paper',n=6,steps=1)
  mid=(u+v)*.5;uu=(v-u).normalized();vv=(tip-mid).normalized()
  for k in [-1,0,1]:
   solid("补强白胶布",[(-.11,-.041),(.11,-.041),(.106,.042),(-.11,.04)],.009,cream,'Paper',mid+uu*.56*k+vv*.095+normal*.012,M((uu,vv,normal)).transposed())
 rod("帽针",(0,.036,3.522),(0,.036,3.593),.045,brass)
 layer('02 · 折翼与着陆垫')
 for s in both():
  fins=[(.861,.507),(1.096,.419),(1.29,.044),(1.566,.042),(1.513,1.237),(.974,1.86),(.87,1.71)]
  for y in [-.47,.462]:
   poly=[(s*x,z) for x,z in fins]
   if s<0:poly.reverse()
   cardpoly("着陆纸翼",poly,(0,y,0),XZ,.104,coral,range(len(poly)),brick,'ff965c')
   for side in both():
    solid("折翼白线",[(x*s,z) for x,z in [(1.493,.809),(1.499,.946),(.994,1.54),(.994,1.375)]],.009,cream,'Paper',(0,y+.064*side,0),XZ)
    for x,z in [(1.061,.766),(1.078,1.205),(1.392,.173)]:pin((s*x,y+.064*side,z),.035,axis=Y)
   block('垫脚',(1.422*s,y,.051),(.307,.178,.1),brick,'Felt',bevel=.029)
  block("折翼接缝",(s*1.014,-.007,1.121),(.115,1.059,.94),'c54429','Paper')
  block("舱边条",(s*.9,-.822,1.561),(.063,.121,2.254),cream,"Paper")
 # Door is hinged. The porthole is an actual opening, leaving the pilot visible.
 layer('03 · 可打开的舷窗门');part("Door");bind("Door")
 cy=1.596;cy0=-.837;n=72
 rings=[]
 for which in [0,1,2,3]:
  row=[]
  for i in range(n):
   a=pi*2*i/n;u=sin(a);v=cos(a)
   r=min(.856/max(.0001,abs(u)),1.108/max(.0001,abs(v))) if which in (0,3) else .637
   row.append((u*r,cy0-.057*(which in (0,1)),cy+v*r))
  rings.append(row)
 vs,fs=skin(rings,False)
 fs+=[(3*n+i,3*n+(i+1)%n,(i+1)%n,i) for i in range(n)]
 mesh("舱门圆孔",vs,fs,flim,"Paper",smooth=False)
 for rr,t,col,mat in [(.731,.068,'318182','Paper'),(.715,.039,'379ea1','Paper'),(.648,.021,'175264','Leather'),(.8,.012,lining,'Paper')]:
  tor("叠纸窗框",(0,cy0-.081,cy),rr,t,col,mat,XZ,n=58,m=7)
 for i in range(16):
  a=2*pi*i/16
  pin((.734*sin(a),cy0-.147,cy+.734*cos(a)),.032,Y,'fed48d')
 for s in both():
  for z in [.616,2.571]:
   patchTape((.695*s,-.901,z),XZ,.135,.31,lining,28*s)
  for z in [.701,2.442]:pin((s*.739,-.912,z),.03)
  for j in range(2):
   star("剪纸星",(.534*s,-.909,[.709,2.421][j]),.096,honey,"Paper",XZ,depth=.012)
 star("航行徽章",(0,-.913,2.524),.149,cream,"Paper",XZ,depth=.014)
 for j in range(5):
  block("星带",((j-2)*.132,-.91,.637),(.083,.02,.079),[coral,cream,honey,cream,teal][j],'Paper',R=(0,10,0))
 for z in [.91,2.325]:
  rod("胶布转轴",(-.862,-.919,z-.13),(-.862,-.919,z+.13),.04,brass)
  block("铰链",(-.802,-.916,z),(.166,.021,.125),brass,'Brass',bevel=.016)
 layer("04 · 纸条尾焰");part('Rocket');bind('Base')
 for r,z,k,col in [(.61,.157,.301,cool),(.644,.19,.075,teal),(.485,.315,.116,fold)]:
  rod("发条底座",(0,0,z-k*.5),(0,0,z+k*.5),r,col,'Paper',n=16,bevel=.011)
 tor("引擎卷边",(0,0,.046),.571,.041,'57c8cd','Plastic')
 for j in range(16):
  a=j*pi/8
  pin((sin(a)*.59,cos(a)*.59,.051),.048,Z,brass)
 part("Streamers");bind("Stream")
 for j in range(15):
  a=j*pi*2/15
  L=random.uniform(.61,1.146);rings=[]
  for i in range(8):
   t=i/7;w=.127*(1-t**1.22)+.001
   p=V((cos(a)*(.381-.311*t)+.069*sin(6*a+t*7),sin(a)*(.381-.32*t)+.05*sin(t*6+2*a),.089-L*t))
   u=V((-sin(a),cos(a),0));rings.append([p-u*w,p+u*w])
  vs,fs=skin(rings,False,False)
  mesh('尾焰彩纸',vs,fs,['ff7236','ffb227','ffc735','ff5933'][j%4],'Paper',norm=True)
 armature([("Base",None,(0,0,.42),(0,0,1.05)),("Door","Base",(-.869,-.892,.462),(-.869,-.892,2.46)),("Stream","Base",(0,0,.04),(0,0,-.69))])
 keyaction("DoorOpen",40,lambda t:{"Door":(0,0,-114*ease(t))})
 keyaction("Trail",24,lambda t:{"Stream":(9*sin(t*4*pi),12*sin(2*pi*t),18*cos(2*pi*t))})
 bake_occlusion(10,.174,.47)
 studio((0,0,1.769),4.42)
 save();useclip(opt.clip,opt.frame)
 for o in g['objects']:
  if o['part']=='Streamers':o.hide_render=True
 preview({'open':(-12,5)})
 export()
if name=='rocket':rocket()

# --------------------------- No. 24 ----------------------------------------
# Same cut-line data is used for the mask atlas in the game.
side=[(-2.008,.867),(-1.819,.547),(-1.319,.371),(.893,.403),(1.39,.63),(1.616,1.038),(1.584,1.54),(1.346,1.673),(.537,1.633),(.243,1.489),(-.891,1.475),(-1.217,1.593),(-1.503,1.566),(-1.844,1.313),(-1.986,1.137)]
band=[(-1.762,.596),(-1.304,.425),(.876,.452),(1.357,.667),(1.522,1.005),(.975,.825),(.247,.657),(-.538,.568)]
rudder=[(1.263,.933),(3.714,1.388),(4.088,1.045),(4.548,1.139),(4.433,1.642),(4.661,2.763),(4.108,2.801),(3.628,2.007),(1.286,1.525)]
mainProp=[(-.18,.048),(.172,.048),(.209,2.482),(.161,3.543),(-.112,3.691),(-.218,3.559),(-.238,2.56)]
paintbounds={'Honey':[-2.09,.312,1.689,1.73],'Stripe':[-2.09,.312,1.689,1.73],'Grape':[1.219,.855,4.716,2.873]}
def paint(poly,tag,x,mirror=False):
 # Independent skin over an undecorated piece of paper. Authored directly in UV.
 x0,y0,x1,y1=paintbounds[tag]
 name=tag+('B' if mirror else 'A')
 def UV(v):return((v.y-x0)/(x1-x0),(v.z-y0)/(y1-y0))
 def tint(p,i):
  if tag=='Stripe':return dye('ffb422','ffe276',.45+.34*sin(p.y*3.23))
  if tag=='Grape':return dye('501382','9a44bd',clamp((p.z-.96)*.66))
  return dye('512082','8633bd',clamp((p.z-.34)*.773))
 solid("Wax pigment · "+name,poly,.008,tint,'Paper',(x,0,0),YZ,.001,uvfunc=UV)
def lettering(a,b,scale,place):
 # Painted and cut by hand. Both sides have their own readable relief.
 paths=[[(.088,.65),(.127,.812),(.266,.924),(.461,.918),(.563,.839),(.571,.699),(.509,.561),(.374,.431),(.113,.195),(.069,.094),(.601,.101)],
        [(1.013,.941),(.749,.363),(1.312,.374)],
        [(1.19,.86),(1.152,.064)]]
 for i,pts in enumerate(paths):
  if i==0:pts=interp(pts[:10],3)+pts[10:]
  for thick,dz,clr,drop in [(.111,0,'39214a',-.016),(.095,.014,'ffe9a2',0),(.067,.028,'ffbf21',.003)]:
   track=[place(a+scale*(x-.69+.092*y),b+scale*(y-.5+drop),scale*dz) for x,y in pts]
   sweep("24 · silk screen",track,scale*thick*.187,clr,'Paper',guide=place(0,0,1)-place(0,0,0),flat=5.35,n=10,steps=1)
   for pos in [track[0],track[-1]]:
    normal=(place(0,0,1)-place(0,0,0)).normalized()
    ball("Soft corners",pos,(scale*thick,scale*thick,scale*thick*.207),clr,'Paper',Z.rotation_difference(normal).to_matrix(),n=12,k=7)

def cabin():
 layer("01 · 机舱与瓦楞侧板");bind('Hull');part("Hull")
 for s in both():
  bind('Cheek'+('L' if s>0 else 'R'))
  cardpoly("机舱侧面",side,(s*.642,0,0),YZ,.094,card,range(len(side)),fold,lining)
  paint(side,"Honey",s*.706,s<0)
  paint(band,"Stripe",s*.714,s<0)
  pos=lambda y,z:V((s*.726,y,z))
  place=lambda x,z,d:V((s*(.721+d),x*s,z))
  lettering(-.63*s,1.031,.619,place)
  for a,z,r in [(1.248,1.274,.086),(-1.527,.879,.093),(.026,.796,.048),(.289,1.291,.061)]:
   star("Gold leaf",pos(a,z),r,honey,"Paper",YZ@rot('Z',-8),depth=.009)
  # Soft pulling handle on the coaming, an actual handhold during the haul.
  for y in [-.778,.752]:
   z=1.516 if y<0 else 1.651
   for v in [-1,1]:pin(pos(y+.226*v,z-.082),.046,X,brass)
   sweep('Grip',[pos(y-.246,z-.082),pos(y-.189,z-.091)+X*s*.093,pos(y,z-.097)+X*s*.113,pos(y+.189,z-.091)+X*s*.093,pos(y+.246,z-.082)],.031,'ecaf55','Thread',n=8,steps=3)
  # metal fasteners and a stitched paper lining
  for i,(y,z) in enumerate([(-1.838,1.103),(-1.65,.699),(-1.309,.513),(-.489,.474),(.138,.494),(.746,.534),(1.252,.727),(1.475,1.133),(1.397,1.459),(.652,1.502),(.215,1.399),(-.561,1.398),(-1.323,1.46)]):
   pin(pos(y,z),.031,X,brass)
  for y,z,a in [(-1.617,1.381,-38),(.368,1.491,31),(1.227,.655,18)]:patchTape(pos(y,z),YZ,.168,.238,'f9d58e',a)
  # accent band and die-cut wing badge on the aft shoulder
  thread("裙边车线",[pos(y,z) for y,z in [(-1.49,.53),(-.521,.496),(.475,.53),(.91,.58),(1.39,.836)]],.0076,'ffefbf',dash=.055,gap=.032)
  A=YZ
  for j in range(3):
   y=.654+j*.023
   solid("贴纸小翅膀",[(y,1.199-j*.065),(y+.499-.079*j,1.199-j*.065),(y+.554-.083*j,1.252-j*.065),(y,1.252-j*.065)],.009,cream,'Paper',pos(0,0),A,.002)
  rod("徽记",pos(.68,1.15),pos(.68,1.15)+X*s*.027,.18,cool,'Paper',n=24)
  tor("徽记边",pos(.68,1.15)+X*s*.031,.165,.011,cream,'Paper',YZ,n=24,m=7)
  star("星星",pos(.68,1.15)+X*s*.044,.138,honey,'Paper',YZ@rot('Z',-8),depth=.016)
  # raised rolled top, canvas leather cockpit rim
  sweep("护边条",[(s*.631,y,z+.019) for y,z in side[6:14]],.044,'773729','Leather',n=9,steps=2)
  thread("护边缝线",[(s*.661,y,z+.047) for y,z in side[6:14]],.0051,'efd29d',dash=.045,gap=.026)
 bind('Hull')
 for i in [0,1,2,3,4,5,6,12,13,14]:
  a=V((0,*side[i]));b=V((0,*side[(i+1)%len(side)]));u=b-a;w=u.normalized();n=X.cross(w).normalized();A=M((X,w,n)).transposed()
  p=(a+b)*.5+n*.026
  block("折底",p,(1.286,u.length+.026,.081),card if i!=2 else fold,'Paper',A,bevel=.012)
  if i in [1,4,5,13,14]:
   for s in both():patchTape(p+X*s*.49-n*.046,A,.098,min(.335,u.length*.89),lining,s*9)
 block("机舱地板",(0,-.076,.534),(1.243,2.858,.202),dark,'Paper',bevel=.049)
 for j in range(-3,4):block("舱底木条",(j*.164,-.032,.653),(.154,2.678,.032),'b17641','Wood',bevel=.011)
 # Rear-facing corrugated panel and two spinning button tail lights
 for j in range(5):
  block("通风口",(0,1.639,.939+.089*j),(.627,.04,.043),dark,'Leather',R=(8,0,0),bevel=.014)
 for s in both():
  tor("尾灯座",(s*.448,1.624,1.18),.105,.024,steel,'Steel',XZ,n=24,m=7)
  ball("尾灯",(s*.448,1.64,1.18),(.089,.049,.089),'ff4825','Glint',n=15,k=10)
 # A numbered luggage label visible from the chase camera.
 block("24 · badge",(0,1.689,1.127),(.668,.041,.411),'542486','Leather',(0,0,0),.029)
 lettering(0,1.127,.337,lambda x,z,d:V((-x,1.727+d,z)))
 for s in both():pin((.281*s,1.728,1.117),.023,Y)
 # cardboard smile under a pair of brassy taxi lights
 for s in both():
  x=s*.375
  A=rot('X',82)
  tor("灯座",(x,-1.993,1.028),.136,.028,dark,'Leather',A,n=24,m=8)
  tor("探照灯铜环",(x,-2.041,1.038),.108,.022,brass,'Brass',A,n=30,m=7)
  ball("灯泡",(x,-2.056,1.039),(.097,.059,.097),'fff0aa','Glint',n=18,k=11)
 for j in range(4):block("前风口",(0,-2.011,.918+j*.058),(.262+j*.014,.033,.024),fold,'Leather',R=(0,0,0),bevel=.008)
 layer("02 · 双座、操纵杆和座舱罩")
 for j,(y,z) in enumerate([(-.783,1.047),(.762,1.213)]):
  # seat level · Hips sits 0.17 above seat
  block("牛卡支座",(0,y,(.662+z)*.5),(.786,.646,z-.662),flute,"Paper",bevel=.052)
  block("坐垫",(0,y,z),(.946 if j else .81,.659,.139),'5d392a','Leather',bevel=.068,segs=3)
  block("靠背",(0,y+.345,z+.332),(.919 if j else .799,.172,.763),teal if j else cool,'Leather',(-10,0,0),.078,3)
  for s in both():
   sweep("边衽",[(s*(.411 if j else .336),y+.278+u*.12,z+.13+u*.514) for u in [0,.36,1]],.011,lining,"Thread",n=6,steps=2)
  rod("拉杆基座",(0,y-.48,z-.26),(0,y-.517,z+.09),.032,brass)
  bind("Stick" if not j else "Load")
  # Keep the controls clear of both the dashboard and the helmet pockets.
  gy,gz=(.278,1.723) if j else (-1.114,1.543)
  ext,radius=(.351,.048) if j else (.274,.036)
  pos=V((0,gy,gz))
  boot=V((0,y-.517,z+.09))
  rod("金属操纵杆",boot,pos,.023,steel)
  rod("固定套",boot,boot.lerp(pos,.291),.036,brass,'Brass')
  ball("操纵球轴",pos,.042,brass,"Brass",n=14,k=8)
  rod("把手",pos-X*ext,pos+X*ext,.023,steel)
  for s in both():
   c0=.132 if j else .121
   rod("皮把",pos+X*(c0*s),pos+X*(ext*s),radius,coral if j else cool,'Leather',n=18,bevel=.006)
   for u in (c0,.005+ext):
    rod("套环",pos+X*((u-.008)*s),pos+X*((u+.008)*s),radius+.004,brass,'Brass')
   for u in range(6):
    pt=pos+X*(s*mix(c0+.016,ext-.016,u/5))
    tor("握把凸纹",pt,radius,.0029,brick if j else '22677c','Leather',rot('Y',90),n=11,m=5)
   pin(pos+X*((ext+.01)*s),.024,X)
  bind("Hull")
  # A bent leather sling against the inside wall. The cap stays here until
  # the actor lifts it. The lip and stitch line remain when airborne.
  sy,sz=(.537,1.432) if j else (-.871,1.259)
  edge=[V((.567,sy-.203,sz+.196)),V((.478,sy-.202,sz+.061)),V((.368,sy-.172,sz+.012)),V((.317,sy,sz)),V((.368,sy+.172,sz+.012)),V((.478,sy+.202,sz+.061)),V((.567,sy+.203,sz+.196))]
  sling=[[(p.x+.02*v,p.y,p.z+.06*v) for v in range(2)] for p in edge]
  vs,fs=skin(sling,False,False)
  mesh("飞行帽侧袋",vs,fs,'873b27','Leather')
  sweep("帽袋翻边",edge,.013,'ad5d31','Leather',n=6,steps=2)
  thread("帽袋针脚",[p+Z*.033+X*.009 for p in edge],.0034,cream,dash=.028,gap=.013)
  for s in both():
   block("帽袋扣件",(.575,sy+.211*s,sz+.211),(.051,.083,.1),dark,"Leather",bevel=.012)
   pin((.546,sy+.211*s,sz+.217),.025,X)
 block("软木仪表台",(0,-1.355,1.398),(1.107,.289,.329),fold,'Paper',(9,0,0),.066)
 for j,x in enumerate([-.321,0,.321]):
  p=V((x,-1.202,1.449));a=rot('X',-72)
  tor("仪表铜圈",p,.113,.015,brass,"Brass",a,n=25,m=7)
  rod("表底",p,p+a@Z*.012,.101,cool,'Leather',n=23)
  for i in range(9):
   ang=mix(-.91,4.2,i/8)
   sweep('刻度',[p+a@V((r*cos(ang),r*sin(ang),.015)) for r in [.074,.093]],.0045,cream,'Paper',n=4,steps=1)
  t=1.14+j*.7;sweep("表针",[p+a@V((0,0,.022)),p+a@V((.066*cos(t),.066*sin(t),.022))],[.009,.004],coral,'Plastic',n=6,steps=1)
 rings=[]
 for j in range(9):
  t=j/8;row=[]
  for k in range(25):
   u=k/12-1
   row.append((u*.606*(1.-.116*t),-1.667+.298*u*u+.263*t,1.479+t*(.423-.108*u*u)))
  rings.append(row)
 vs,fs=skin(rings,False,False);mesh("包装片挡风玻璃",vs,fs,'a9eafd','Glass',norm=True)
 sweep("金属挡风圈",[r[0] for r in rings]+rings[-1][1:-1]+[r[-1] for r in rings[::-1]],.023,brass,'Brass',n=8,steps=1)
 sweep("玻璃框中梁",[r[12] for r in rings],.014,'daae69','Brass',n=6,steps=1)
 layer("03 · 回形针滑橇")
 for s in both():
  bind('Ski'+('L' if s>0 else 'R'))
  # two bent rods run the length of the hull
  pts=[(s*.881,-2.098,.282),(s*.865,-1.969,.137),(s*.85,-1.669,.069),(s*.852,1.251,.069),(s*.872,1.612,.143)]
  sweep("滑橇",pts,.066,cool,'Plastic',n=13,steps=5)
  for j in [0,4]:ball("橇端帽",pts[j],.067,coral,'Plastic',n=12,k=8)
  for y in [-1.076,.936]:
   sweep("铁丝支脚",[(s*.315,y,.47),(s*.638,y,.347),(s*.848,y,.116)],.043,'af7544','Brass',n=10,steps=3)
   for k in range(3):tor("缠绕",(.852*s,y+k*.041-.036,.077),.073,.017,lining,'Thread',XZ,n=15,m=6)
def party():
 # a festive striped paper cone on Cody's side, visibly filled with curled streamers
 layer('04 · 彩纸筒与彩带卷');part("Hull");bind("Hull")
 # Four paper coils in a foil-edged carton. The first is rigged to travel
 # with the hand. A new coil is lifted through the slot at the end of the cue.
 block("彩卷盒",(-.81,1.067,1.394),(.366,.807,.484),cool,"Paper",bevel=.061)
 block("纸盒翻边",(-.814,1.067,1.576),(.379,.822,.095),'268585',"Paper",bevel=.028)
 for y in [.766,1.369]:
  block('棕色皮扣',(-.995,y,1.398),(.039,.074,.363),fold,"Leather",bevel=.009)
  for z in [1.286,1.531]:pin((-1.017,y,z),.018,X)
 for k in range(3):
  star('彩纸标记',(-.994,.943+.123*k,1.411),.047,[pink,honey,lilac][k],'Paper',YZ,depth=.011)
 for i,c in enumerate([honey,pink,teal,lilac]):
  x=-.815+.021*sin(i*3);y=.797+i*.18
  if not i:bind("Ribbon")
  a=V((x,y,1.737))
  rod("卷纸",a-Z*.143,a+Z*.119,.078,c,'Paper',n=21)
  rod("彩卷封条",a-Z*.019,a+Z*.026,.0795,'ffdfa0' if i else 'fd6953','Paper',n=20,bevel=.001)
  tor("卷边",a+Z*.119,.07,.007,cream,"Paper",n=21,m=6)
  for z in [-.103,.085]:
   tor("折线",a+Z*z,.077,.004,'e67e37' if not i else cream,"Paper",n=19,m=5)
  rod('纸芯',a+Z*.117,a+Z*.121,.024,'6d332e','Paper',n=14,bevel=0)
  sw=[]
  for j in range(64):
   t=j/63;th=t*pi*6+.29*i;sw.append(a+Z*.122+V((cos(th),sin(th),0))*(.024+t*.041))
  sweep("卷心纸线",sw,.00262,cream,"Paper",n=5,steps=1)
  bind("Hull")
 rod("铜托",(-.895,.243,1.337),(-.895,.243,1.863),.057,brass,'Brass')
 bind("Party")
 def p(k):return V((-.9,.535-k,1.795+.12*k))
 # Dark folded rim where the coloured paper disappears into the roll.
 rod("卷筒内侧",p(-.014),p(.001),.098,'4d243b','Paper',n=25)
 tor("卷筒翻纸",p(-.014),.108,.011,'f79d58','Paper',rot('X',83),n=27,m=7)
 for i in range(7):
  r=.115+.016*i;z=i*.153
  rod("彩条",p(z),p(z+.156),r,[coral,cream,teal,cream,coral,cream,teal][i],'Paper',n=25,bevel=.016)
  if i in [0,2,4,6]:tor("纸圈",p(z+.134),r,.012,brass,'Brass',rot('X',83),n=26,m=6)
 for j,(r,z,c) in enumerate([(.221,1.089,brass),(.199,1.102,lining),(.165,1.112,dark)]):
  rod("筒沿",p(z-.045),p(z),r,c,'Brass' if not j else 'Paper',n=28)
 for j in range(9):
  a=j*2*pi/9
  v=V((cos(a),0,sin(a)))
  ps=[p(1.13+k*.022)+v*(.086+.026*sin(j+k)) for k in range(5)]
  sweep("彩条丝",ps,[.018,.019,.016,.011,.001],[pink,honey,lilac,teal][j%4],"Paper",n=5,steps=2,flat=.36)
 for j in [-1,1]:star("筒面贴纸",p(.622)+X*.178*j,.081,cream,'Paper',YZ,depth=.012)
def boom():
 layer("05 · 尾架 · 紫色绘制表面");part('Tail');bind('Boom')
 cardpoly("折叠尾架",rudder,(0,0,0),YZ,.283,card,range(len(rudder)),fold,lining)
 # folded exposed facets
 for s in both():
  paint(rudder,'Grape',s*.157,s<0)
  x=.172*s
  for y,z in [(1.727,1.197),(2.729,1.409),(3.341,1.517),(4.149,1.279),(4.422,2.649)]:
   pin((x,y,z),.029,X)
  for y,z,ang,l in [(2.016,1.365,-15,.428),(3.16,1.596,-12,.311),(4.347,2.65,88,.497)]:
   patchTape((x,y,z),YZ,.113,l,cream,ang)
  star("航向星",(x,4.19,2.277),.212,'ffda53','Paper',YZ,depth=.016)
  sweep("承力带",[(s*.54,1.502,.817),(s*.254,2.397,1.189),(s*.169,3.672,1.522)],.039,'aa7040','Wood',n=10,steps=2)
  # horizontal tail
  poly=[(.103*s,3.349),(1.019*s,3.583),(1.072*s,3.901),(.108*s,3.932)]
  if s<0:poly.reverse()
  cardpoly("平尾",poly,(0,0,1.594),orient(zero),.088,card,[0,1,2],fold)
  block("平尾彩带",(.886*s,3.713,1.649),(.075,.283,.014),coral,'Paper',R=(0,0,6*s),bevel=.004)
 # rear pennant with the handwritten registration
 p=V((0,1.831,1.302))
 for s in both():sweep("旗撑",[(s*.28,1.553,1.084),(s*.407,1.779,1.589)],.024,cool,'Wood',n=8,steps=1)
 block('机尾铭牌',(0,1.805,1.424),(.979,.082,.625),fold,'Paper',bevel=.036)
 block('铭牌底',(0,1.859,1.424),(.934,.034,.586),biscuit,'Paper',bevel=.016)
 for s in both():
  for j in both():pin((s*.421,1.884,1.424+j*.224),.021,Y)
 p0=V((0,4.08,1.751))
 rod("尾部转轴",p0-X*.362,p0+X*.371,.117,brass,'Brass')
 bind('Fan')
 # Blades are repurposed ice-cream sticks around a button.
 for j in range(4):
  A=YZ@rot('Z',90*j+17)
  poly=[(-.045,.076),(.063,.052),(.116,.456),(.068,.612),(-.067,.607),(-.132,.475)]
  solid("冰棒棍尾桨",poly,.047,'ecb869','Wood',p0+.333*X,A,bevel=.013)
  solid("尾桨彩纸",[(x,y) for x,y in [(-.105,.449),(.113,.449),(.068,.605),(-.067,.6)]],.05,[coral,honey,coral,honey][j],'Paper',p0+X*.333,A,bevel=.006)
 medallion(p0+X*.391,YZ,.149,teal,cream)
def propeller():
 layer("06 · 旋翼塔与纸板桨");part("Rotor");bind('Mast')
 # two crossed struts and a reused spool
 for s in both():
  poly=[(-.271,1.478),(.112,1.478),(.091,2.821),(-.103,2.821)]
  cardpoly("支架",poly,(s*.541,0,0),YZ,.071,flim,[1,3],fold)
  for j in range(3):
   pin((s*.591,-.059,1.631+j*.487),.047,X)
  sweep("金属斜杆",[(s*.638,-.561,1.499),(s*.533,-.159,2.334),(s*.154,-.03,2.755)],.034,brass,'Brass',n=9,steps=2)
  patchTape((s*.585,-.034,2.254),YZ,.108,.243,'e8c487',92)
 block("塔梁",(0,.005,2.723),(1.211,.314,.162),fold,'Paper',bevel=.034)
 for j,(z,h,r,c) in enumerate([(2.799,.108,.338,teal),(2.887,.189,.238,lining),(2.99,.076,.328,teal),(3.041,.155,.123,brass)]):
  rod("线轴",(0,0,z-h*.5),(0,0,z+h*.5),r,c,"Wood" if j<3 else "Brass",n=25,bevel=.015)
 for j in range(5):tor("绕线",(0,0,2.856+.023*j),.241,.019,'f3cb6f','Thread',n=24,m=6)
 bind("Rotor")
 for i in range(4):
  bind('Blade'+str(i))
  A=rot('Z',90*i+18)@rot('Y',-7)
  p=V((0,0,3.148+.047*(i%2)))
  cardpoly("主旋翼",mainProp,p,A,.054,'662885',range(len(mainProp)),fold)
  for a,z in enumerate([.521,2.793,3.107,3.344]):
   # strong alternating bands, legible during rotation
   col='e09c30' if a==0 else 'ffb21e' if a==1 or a==3 else 'ffefba'
   w=.144 if a!=1 else .192
   for k in both():
    block("警示色贴",p+A@V((-.018,z,.043*k)),(.371 if z<2 else .334,w,.011),col,'Paper',A@rot('Z',-7),.003)
  for k in both():sweep("竹签",[(p+A@V((.114*k,z,.046))) for z in [.139,.418,1.508,2.592]],.021,biscuit,'Wood',n=7,steps=1)
 bind('Rotor')
 rod("旋翼毂",(0,0,3.052),(0,0,3.257),.307,fold,'Paper',n=15,bevel=.016)
 medallion((0,0,3.287),orient(zero),.24,coral,cream)
def heli():
 cabin();party();boom();propeller()
 armature([("Keel",None,(0,0,0),(0,0,.31)),("Hull","Keel",(0,0,.511),(0,0,1.473)),
 ("Stick","Hull",(0,-1.301,1.128),(0,-1.226,1.459)),("Load","Hull",(0,.239,1.318),(0,.332,1.62)),
 ("Ribbon","Hull",(-.815,.797,1.737),(-.815,.797,1.853)),
 ("Party","Hull",(-.9,.11,1.79),(-.9,-.4,1.904)),
 ("Boom","Keel",(0,1.226,1.174),(0,3.59,1.542)),("Fan","Boom",(.048,4.08,1.751),(.279,4.08,1.751)),
 ("Mast","Keel",(0,0,1.449),(0,0,2.765)),("Rotor","Mast",(0,0,3.175),(0,0,3.311))]+[("Blade"+str(i),"Rotor",(0,0,3.177),(0,0,3.386)) for i in range(4)]+[(tag+("L" if s>0 else "R"),"Hull",(s*.662,0,z),(s*.662,0,z+.223)) for s in both() for tag,z in [('Cheek',1.063),('Ski',.286)]])
 def scatter(t):
  d={}
  for i in range(4):
   a=pi*i/2+.31;u=ease((t-.09*i)/.893)
   d['Blade'+str(i)+'@']=(-3.112*sin(a)*u,3.112*cos(a)*u,1.19*u)
   d['Blade'+str(i)]=(98*u,36*u,116*u*(-1)**i)
  for s in both():
   z=ease((t-.269)/.721);n='Cheek'+('L' if s>0 else 'R')
   d[n+'@']=(s*z*2.16,z,.163*z);d[n]=(21*z,71*z*s,14*z*s)
  d["Boom@"]=(0,1.633*t,.613*t);d["Boom"]=(22*t,27*t,-38*t)
  return d
 keyaction("BreakAway",54,scatter)
 def wind(t):
  def u(a,b):return ease((t-a)/(b-a))
  lift=u(.243,.405);seat=u(.419,.556);forward=u(.486,.712)
  pitch=u(.293,.52);vanish=u(.689,.743)
  if t<.755:
   pos=(-.085*u(.294,.477),.038*lift-.458*forward,.332*lift-.296*seat+.04*forward)
   angle=83*pitch
   size=1-.997*vanish
  else:
   pos=(0,0,-.299*(1-u(.806,.992)));size=.003+.997*u(.781,.844);angle=0
  return {"Ribbon@":pos,"Ribbon":(angle,0,0),"Ribbon*":(size,)*3}
 keyaction("Wind",30,wind,1)
 keyaction("Spin",42,lambda t:{"Rotor":(0,0,360*t),"Fan":(720*t,0,0),"Stick":(7*sin(2*pi*t),0,0),"Load":(17*cos(2*pi*t),0,0)})
 bake_occlusion(7,.113,.41)
 studio((0,.851,1.633),9.3)
 save();useclip(opt.clip,opt.frame)

 preview({'turn':(60,15,1.23,(0,.962,1.659)),'side':(90,4,1.154,(0,.61,1.689)),'inside':(-28,51,1.65,(0,0,1.532)),'rear':(-160,14,1.21,(0,.536,1.661)),'full':(58,18,.966,(0,.522,1.53)),'profile':(90,6,1.02,(0,.478,1.55)),'spool':(-118,24,6.91,(-.778,.726,1.747)),'cockpit':(-38,45,2.33,(0,-.36,1.46)),'plan':(89,79,.991,(0,.56,1.93))})
 export()
if name=='heli':heli()
