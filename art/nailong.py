"""A continuous skin for the yellow visitor.
Dimensions fitted independently to the user's front, three-quarter and side
turnarounds. One blended volume through throat, shoulders, feet and digits.
The iris symbol is drawn on a copy of the cornea. Never stack the two eyes.
"""
import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from studio import *
from tailor import profile
import numpy as np
reset('nailong')
def ramp(a,b,v):return ease((v-a)/(b-a))
matcfg['Skin']=(.515,0,.042,.001,284)
layer("01 · Continuous sculpt")
# 560 px from crown to sole in the supplied neutral view. The shift of the
# centre of each cross-section is as important as the width of the ellipse.
body=[(.901,.003,.013,0,-.025),(.913,.169,.268,0,-.033),(.941,.312,.456,0,-.038),
 (1.017,.476,.656,0,-.034),(1.109,.595,.769,0,-.032),(1.279,.727,.876,0,-.028),
 (1.463,.784,.926,0,-.022),(1.67,.805,.931,0,-.025),(1.822,.792,.892,0,-.023),
 (2.024,.746,.815,0,-.011),(2.227,.674,.696,0,.005),(2.411,.638,.591,0,.032),
 (2.566,.525,.533,0,.046),(2.717,.444,.483,0,.033),(2.824,.407,.482,0,.016),
 (2.925,.393,.501,0,-.027),(3.011,.388,.532,0,-.081),(3.049,.383,.535,0,-.089),
 (3.106,.374,.509,0,-.09),(3.202,.361,.465,0,-.066),(3.287,.336,.41,0,-.039),
 (3.369,.292,.33,0,-.025),(3.436,.214,.238,0,-.021),(3.479,.118,.132,0,-.017),
 (3.495,.059,.067,0,-.016),(3.499,.009,.01,0,-.015)]
dense=interp(body,7)
def sculpt(p,t,j):
 x,y,z=p
 if sin(t)<-.24:
  y-=.017*exp(-(x/.187)**2-((z-3.052)/.069)**2)
  y+=.021*exp(-((abs(x)-.211)/.103)**2-((z-3.23)/.113)**2)
 return x,y,z
def lipBase(x,z):
 _,a,b,_,oy=profile(dense,z)
 return sculpt((x,oy-b*sqrt(max(.00001,1-(x/a)**2)),z),-pi/2,0)[1]
base=loft('Body, muzzle and crown',body,'ffce2b','Skin',n=104,steps=7,warp=sculpt)
bones=[('Root',None,(0,0,.011),(0,0,.54)),('Pelvis','Root',(0,.052,.988),(0,.052,1.449)),('Chest','Pelvis',(0,.014,1.452),(0,.051,2.38)),('Head','Chest',(0,.042,2.637),(0,-.069,3.339)),('Jaw','Head',(0,-.629,3.049),(0,-.629,3.26))]
bones.append(('Lids','Head',(0,-.425,3.169),(0,-.425,3.315)))
limbs={}
for s in both():
 side='L' if s>0 else 'R'
 upper='Flipper'+side;lower='Fore'+side;hand='Hand'+side
 leg='Leg'+side;toe='Foot'+side
 shoulder=(.585*s,.051,2.419);elbow=(.908*s,.067,1.991);wrist=(.98*s,-.087,1.484)
 end=(.981*s,-.113,1.184)
 bones.extend([(upper,'Chest',shoulder,elbow),(lower,upper,elbow,wrist),(hand,lower,wrist,end),
  (leg,'Pelvis',(.395*s,.069,1.093),(.376*s,.123,.247)),(toe,leg,(.376*s,.123,.247),(.388*s,-.326,.092))])
 # Calves bow out subtly and taper to a continuous narrow ankle.
 calf=[(.062,.069,.06,.396,.088),(.127,.11,.129,.382,.096),(.185,.089,.087,.375,.112),
 (.254,.071,.074,.374,.128),(.322,.094,.113,.373,.137),(.466,.156,.181,.382,.143),(.651,.216,.245,.403,.133),
 (.823,.249,.288,.411,.116),(.961,.275,.308,.402,.099),(1.151,.268,.327,.382,.072),
 (1.287,.244,.311,.37,.071),(1.349,.132,.211,.369,.053),(1.396,.025,.074,.364,.042)]
 limbs[leg]=[loft('Tapered leg',[(z,a,b,s*x,y) for z,a,b,x,y in calf],'ffce2b','Skin',n=39,steps=4)]
 # Feet point outwards, with a continuous sole and three short split toes.
 A=rot('Z',s*20.8);foot=V((s*.382,.124,.0))
 def placed(vec):return foot+A@V(vec)
 def sole(u):return (u.x,u.y,max(-.806,u.z+.174*u.y))
 limbs[leg]+=[ball('Foot pad',placed((0,-.151,.095)),(.202,.368,.109),'ffce2b','Skin',A,n=37,k=22,e=.862,warp=sole)]
 limbs[leg]+=[ball('Bridge',placed((0,-.081,.134)),(.121,.213,.094),'ffce2b','Skin',A,n=32,k=19)]
 for j in [-1,0,1]:
  limbs[leg]+=[ball('Toes',placed((j*.13,-.449+.041*abs(j),.074)),(.09,.153,.087),'ffce2b','Skin',A@rot('Z',6*j),n=23,k=15,e=.776,warp=lambda u:(u.x,u.y,max(-.763,u.z+.093*u.y)))]
 # Low broad shoulder roots rise continuously into the curve of the neck.
 arm=[(1.377,.034,.052,.978,-.095),(1.458,.094,.115,.977,-.089),(1.543,.126,.154,.971,-.061),
 (1.685,.143,.182,.956,-.034),(1.811,.156,.205,.939,.002),(1.955,.159,.204,.909,.049),
 (2.071,.157,.212,.855,.083),(2.245,.155,.222,.717,.088),(2.397,.163,.231,.585,.072),
 (2.509,.139,.211,.466,.062),(2.591,.122,.152,.397,.04),(2.668,.034,.042,.292,.038)]
 limbs[upper]=[loft('Shoulder elbow and wrist',[(z,a,b,s*x,y) for z,a,b,x,y in arm],'ffce2b','Skin',n=43,steps=4)]
 limbs[upper]+=[ball('Palm',(.99*s,-.094,1.414),(.091,.134,.127),'ffce2b','Skin',n=25,k=16)]
 for j in [-1,0,1]:
  y=-.092+j*.085
  ps=[(1.001*s,y*.918,1.432),(1.011*s,y,1.351),(1*s,y+.008*j,1.284),(.976*s,y+.009*j,1.222),(.94*s,y+.003*j,1.186+.013*abs(j))]
  limbs[upper]+=[sweep('Curved finger',ps,[.051,.048,.044,.037,.034],'ffce2b','Skin',n=16,steps=5)]
  limbs[upper]+=[ball('Rounded pad',ps[-1],.034,'ffce2b','Skin',n=16,k=11)]
 thumb=[(.971*s,-.161,1.499),(.93*s,-.191,1.443),(.874*s,-.204,1.374),(.848*s,-.184,1.307)]
 limbs[upper]+=[sweep('Curved thumb',thumb,[.048,.055,.05,.039],'ffce2b','Skin',n=15,steps=6),ball('Thumb pad',thumb[-1],.039,'ffce2b','Skin',n=15,k=11)]

def tree(items):
 vs=[];fs=[]
 for ob in items:
  n=len(vs);me=ob.data;vs.extend([v.co.copy() for v in me.vertices]);fs.extend([tuple(n+i for i in q.vertices) for q in me.polygons])
 return BVHTree.FromPolygons(vs,fs)
regions={'body':tree([base]),**{name:tree(items) for name,items in limbs.items()}}
# Sculpt as one piece, then fair the surface before applying the deformation
# field. A dense uniform remesh preserves finger splits and the lip ridge.
for ob in g['objects']:ob.select_set(True)
bpy.context.view_layer.objects.active=base
bpy.ops.object.join()
g['objects']=[base]
base.name='奶龙 · one continuous skin'
base.data.remesh_voxel_size=.0107
base.data.remesh_voxel_adaptivity=0.0
bpy.ops.object.voxel_remesh()
def modifier(kind,**kw):
 m=base.modifiers.new(kind,kind)
 for k,v in kw.items():setattr(m,k,v)
 bpy.ops.object.modifier_apply(modifier=m.name)
modifier("SMOOTH",factor=.832,iterations=13)
# Fair the shoulder cuts more strongly than the mouth and small digits.
joint=base.vertex_groups.new(name='transition')
for v in base.data.vertices:
 x,y,z=v.co;x=abs(x)
 if 2.29<z<2.8 and x>.304 or .82<z<1.34 and x<.769 and abs(y)<.569:
  w=ramp(.22,.404,x)*ramp(2.78,2.56,z) if z>2 else 1
  joint.add([v.index],w,'REPLACE')
modifier("SMOOTH",factor=.81,iterations=102,vertex_group=joint.name)
base.vertex_groups.clear()
modifier("DECIMATE",ratio=clamp(85740/(len(base.data.polygons)*2),.021,.973),use_collapse_triangulate=True)
me=base.data
me.polygons.foreach_set("use_smooth",[True]*len(me.polygons))
log("Connected sculpt",len(me.vertices),"verts",len(me.polygons),"faces")
if len(me.materials)==0:me.materials.append(material('Skin'))
for a in list(me.color_attributes):me.color_attributes.remove(a)
# Shape a shallow eye seat under the surface instead of projecting the
# pupil at the steep slope of the forehead. Fade into the old normal field.
for v in me.vertices:
 x,y,z=v.co
 if z>2.96 and y<-.009:
  a=abs(x)-.216;b=z-3.23
  d=sqrt((a/.082)**2+(b/.1)**2)
  fit=ramp(2.144,.866,d)*ramp(-.019,-.194,y)
  v.co.y=mix(y,-.438+.623*a+.254*b+1.587*a*a+2.61*b*b,fit)
me.update()
tree0=tree([base])
def actual(x,z):
 q=tree0.ray_cast((x,-1.481,z),(0,1,0),2.346)[0]
 return q.y if q else lipBase(x,z)
cols=[]
names=[k[0] for k in bones]
weights=np.zeros((len(me.vertices),len(names)))
for vid,v in enumerate(me.vertices):
 x,y,z=v.co;s=1 if x>0 else -1;x=abs(x)
 side='L' if s>0 else 'R';upper='Flipper'+side;leg='Leg'+side
 d=regions['body'].find_nearest(v.co)[3]
 armZone=x>.314 and z>1.064 and z<2.731 and regions[upper].find_nearest(v.co)[3]<d
 legZone=z<1.389 and regions[leg].find_nearest(v.co)[3]<d
 if armZone:
  if z>2.341:w=weighted(upper,'Chest',ramp(2.34,2.72,z))
  elif z>1.689:w=weighted('Fore'+side,upper,ramp(1.833,2.152,z))
  else:w=weighted('Hand'+side,'Fore'+side,ramp(1.36,1.624,z))
 elif legZone:
  if z>.801:w=weighted(leg,'Pelvis',ramp(.82,1.254,z))
  else:w=weighted('Foot'+side,leg,ramp(.166,.348,z))
 elif z<1.71:w=weighted('Pelvis','Chest',ramp(1.163,1.72,z))
 else:w=weighted('Chest','Head',ramp(2.39,2.914,z))
 for name,vv in w.items():weights[vid,names.index(name)]=vv
 # Diffuse pigment and the soft feathered boundary of the belly.
 col=dye('e99917','ffd42a',ramp(.76,2.48,z))
 if z>2.56:col=dye(col,'ffce32',ramp(2.634,3.52,z))
 if not armZone and 1.274<z<2.51 and y<0:
  rel=(z-1.817)/.619
  dd=sqrt((x/(.791-.195*rel))**2+rel**2)
  t=ramp(-.066,-.445,y)*ramp(1.058,.955,dd)*ramp(1.298,1.441,z)
  col=dye(col,dye('e8ab55','ffda98',ramp(1.156,1.989,z)),t)
 if z<.576:col=dye(dye('4a3517','ad691b',ramp(.018,.256,z)),col,ramp(.142,.511,z))
 if armZone and z<1.674:
  col=dye(dye('42301a','74531a',ramp(1.2,1.504,z)),col,ramp(1.417,1.598,z))
 if z>2.76 and y<-.269:
  l=exp(-((x-.216)/.117)**2-((z-3.229)/.128)**2)
  col=dye(col,'eb9e27',.223*l)
 cols.extend((*col,1))
if len(me.color_attributes):
 for a in list(me.color_attributes):me.color_attributes.remove(a)
attr=me.color_attributes.new(name='Tint',domain='POINT',type='FLOAT_COLOR')
attr.data.foreach_set('color',cols)
edges=np.zeros(2*len(me.edges),dtype=np.int32)
me.edges.foreach_get('vertices',edges)
src=np.concatenate([edges[::2],edges[1::2]]);dst=np.concatenate([edges[1::2],edges[::2]])
cnt=np.bincount(src).clip(1)
for i in range(57):
 for j in range(weights.shape[1]):
  weights[:,j]=.37*weights[:,j]+.63*np.bincount(dst,weights=weights[src,j],minlength=len(cnt))/cnt
# Fair out the transition from the raised shoulder to the neck. Keep the
# weights at the face, finger tips and ankle unchanged.
rest=np.empty(len(me.vertices)*3,dtype=np.float32)
me.vertices.foreach_get('co',rest)
xx,yy,zz=rest.reshape((-1,3)).T
smear=np.minimum(np.clip((zz-1.973)/.344,0,1),np.clip((2.926-zz)/.274,0,1))*.686
for i in range(62):
 for n in ['Chest','FlipperL','FlipperR','Head','ForeL','ForeR']:
  j=names.index(n)
  weights[:,j]+=smear*(np.bincount(dst,weights=weights[src,j],minlength=len(cnt))/cnt-weights[:,j])
weights[weights<.002]=0
weights/=np.maximum(.0001,weights.sum(axis=1))[:,None]
for i,name in enumerate(names):
 a=weights[:,i]
 if not a.any():continue
 group0=base.vertex_groups.new(name=name)
 data=np.rint(a*500).astype(np.int32)
 for v in np.unique(data):
  if v:group0.add(np.where(data==v)[0].tolist(),int(v)/500,'REPLACE')
log("Soft weights and pigments done")

layer("02 · Inset irises")
def iris(s,red=False):
 # Every ring conforms to the ray-cast skin. Maximum relief at the pupil
 # is under 0.015 units including the limbus, paint and the lacquered surface.
 part('Red' if red else 'Green' if s>0 else 'Face');bind('Head')
 cx=.217*s;cz=3.235
 def site(u,v,plus=.0):
  r2=u*u+v*v
  x=cx+u*.079
  z=cz+v*.096+.002*u*s
  dy=.00238+.01157*max(0,1.-r2)**1.176
  return (x,actual(x,z)-dy-plus,z)
 irisRadii=[.002,.091,.125,.142,.159,.252,.319,.423,.527,.561,.581,.598,.662,.677,.71,.733,.745,.765,.811,.881,.932,.958,.97,.978,.986,1]
 # The iris and eyelid share the same tessellation and diagonals. Their
 # intersection stays smooth at every phase, including a half-closed blink.
 def sheet(name,paint,mat,depth=None):
  m=64;rows=[];colors=[];weights=[]
  for r in irisRadii:
   row=[]
   for j in range(m):
    a=j*2*pi/m;u=r*cos(a);v=r*sin(a)
    if depth:
     shift,q=depth(u,v,r)
     weights.append(weighted('Head','Lids',q))
    else:shift=0.
    row.append(site(u,v,shift));colors.append(paint(u,v,r,a))
   rows.append(row)
  vs,qs=skin(rows,False)
  fs=[tri for i,j,k,l in qs for tri in [(i,k,j),(i,l,k)]]
  fs.append(tuple(range(m)))
  mesh(name,vs,fs,lambda p,i:colors[i],mat,norm=True,w=(lambda p,i:weights[i]) if depth else 'Head')
 def green(u,v,r,t):
  if r>.97:return dye('566625','d1ac30',ramp(.974,1,r))
  a=dye('6c9444','bed88a',clamp(.42-.61*v+.052*sin(t*31)+.021*sin(t*73)))
  if red and r<.764:
   a=dye('8e0718','f23c2a',clamp(.8+.319*v-.411*r+.07*sin(18*t)))
   if r>.677:a=dye(a,'230f1c',ramp(.678,.733,r))
  if r<(.592 if not red else .158):a=dye('0a1112',a,ramp(.566,.599,r) if not red else ramp(.123,.158,r))
  return a
 sheet('Inset iris'+(' · scarlet' if red else ' · green'),green,'Eye')
 if red:
  # Six curved petals are painted on the same eye surface.
  for j in range(6):
   t=j*(pi*2)/6
   vs=[]
   for k in range(19):
    f=k/18;l=mix(.056,.721,f)
    for side in [-1,1]:
     theta=t+.317*sin(f*pi)-.182*f+.284*sin(pi*f)**.76*side
     vs.append(site(l*cos(theta),l*sin(theta),.00063))
   mesh('Printed iris petal',vs,[(i*2,i*2+1,i*2+3,i*2+2) for i in range(18)],'1d111a','Eye')
 # Follow the local slope so even the outside edge of a catchlight is
 # covered when the eyelid closes. No glints above the closed skin.
 catch=[]
 for f in [.003,.59,1.]:
  catch.append([site(-.219+.054*f*cos(j*pi/8),.316+.043*f*sin(j*pi/8),.00057+.00063*(1-f*f)) for j in range(16)])
 vs,fs=skin(catch,False);fs.append(tuple(reversed(range(16))))
 mesh('Surface glint',vs,fs,'f6f8dd','Glint')
 if not red:
  # A pair of wafer-thin lids conforms to the ray-cast eye surface. The
  # weights progress from the outer margin towards a curved meeting seam.
  # In the rest pose the whole patch lies behind the open iris.
  part('Face')
  def slide(u,v,r):
   e=sqrt(max(.000001,1-u*u));meet=-.137*e*e
   d=clamp(abs(v-meet)/max(.001,e-meet if v>meet else e+meet))
   lift=.00238
   q=lift/(.0032+.022*d)
   return lift-.031*q,q
  sheet('Fitted eyelids',lambda u,v,r,t:dye('ffca31','ffce32',ramp(-.97,.225,v)),'Skin_Lid',slide)
  stripe=[]
  for j in range(43):
   d=j/42;u=(2*d-1)*.886;v=-.137*(1-u*u)
   radius=.041*sin(d*pi)**.697+.001
   stripe.append([site(u,v+radius*t,.00319-.031*.969) for t in [-1.,1.]])
  vs,fs=skin(stripe,False,False)
  mesh('Eyelid seam',vs,fs,'672c19','Skin_Lid',w=weighted('Head','Lids',.969))
for s in both():iris(s)
iris(1,True)
for ob in g['objects']:
 if ob.get('part')=='Red':ob.hide_set(True);ob.hide_render=True
layer("03 · Expression seam")
part('Face');bind('Jaw')
def lip(x,d):
 return V((x,actual(x,3.051)-.0056,3.049+d-.239*x*x))
rings=[]
for j in range(1,19):
 row=[]
 for i in range(68):
  t=i*2*pi/68;u=cos(t);v=sin(t);f=j/18
  row.append(lip(.166*signpow(u,.917)*f,(.053 if v>0 else .204)*v*f))
 rings.append(row)
vs,fs=skin(rings,False);fs.append(tuple(reversed(range(68))))
mesh('Open smile',vs,fs,lambda p,i:dye('792735','270e18',ramp(2.85,3.09,p.z)),'Skin')
tube=[]
for j in range(14):
 f=j/13;row=[]
 for v in rings[-1]:
  a=clamp((3.046-v.z)/.209)
  row.append(V((v.x*(1+.229*sin(f*pi)),v.y+.001+f*.414,v.z-.052*a*sin(f**.71*pi)+.044*f)))
 tube.append(row)
vs,fs=skin(tube,False)
mesh('Stretching chin',vs,fs,lambda p,i:dye('f7b629','ffce3d',ramp(2.811,3.051,p.z)),'Skin')
sweep('Fine lip rim',rings[-1],.006,'c38536','Skin',n=8,steps=1,loop=True)
def tongue(p):
 return V((p.x,actual(p.x,3.051)-.0083+.005*p.y,p.z))
ball('Rose tongue',(0,0,2.891),(.093,.015,.041),'fc7d79','Skin',n=31,k=13)
for v in g['objects'][-1].data.vertices:
 v.co.y=actual(v.co.x,3.051)-.0084+.128*v.co.y
armature(bones)
def motion(k,t):
 d={};u=sin(2*pi*t);v=cos(2*pi*t);p=sin(pi*t)
 walk=k=='Waddle';jaw=.041;reach=0;roar=0
 d['Chest']=(.92*u,.35*u,1.1*u);d['Head']=(-1.64*u,.934*u,1.773*u)
 # Lid motion is baked with the action in Blender and in the exported GLB.
 blink=ramp(.495,.538,t)*ramp(.606,.551,t) if k=='Idle' else 0
 if k=='Cackle':blink=(.37+.196*sin(6*pi*t))*ramp(.08,.247,t)*ramp(1,.825,t)
 if k=='Tumble':
  # A reflex at contact, then a drowsy final closure after the rebound.
  blink=.584*ramp(.668,.704,t)*ramp(.808,.736,t)+ramp(.846,.966,t)
 if k=='Charge':blink=.39*ramp(.122,.284,t)*ramp(.623,.437,t)
 d['Lids@']=(0,-.031*blink,0)
 if walk:
  d['Pelvis@']=(.071*u,0,.052*abs(u));d['Pelvis']=(0,-3*u,-6*v)
  d['Chest']=(4,-2*u,8*v);d['Head']=(-4+3*u,-2*u,-5*v)
 if k=='Cackle':
  beat=sin(t*6*pi);roar=ramp(0,.21,t)*ramp(1,.887,t)
  tilt=(.754+.26*beat)*roar;jaw+=tilt
  d['Chest']=(-10*tilt+5*v,4*u,7*u);d['Head']=(-12*tilt+7*beat,4*beat,6*u);d['Pelvis@']=(0,0,.064*tilt)
 if k=='Glare':
  reach=ramp(.032,.342,t)*ramp(.982,.788,t)
  d['Head']=(8*reach,6*reach,-4*reach);d['Chest']=(4*reach,-6*reach,-3*reach)
  jaw+=.036*reach
 if k=='Charge':
  roar=ramp(.081,.694,t)
  d['Chest']=(5-22*roar,3*u,4*u);d['Head']=(-19*roar,3*roar,0)
  jaw+=.91*roar
 if k=='Breath':
  roar=1;jaw=1+.035*u
  d['Chest']=(7+1.1*v,3*u,0);d['Head']=(-10+1.3*u,2*u,4*u)
 if k=='Tumble':
  # The weight shifts behind the heels before gravity takes over. Chest,
  # chin and wrists settle at different times. The last pose stays put.
  fall=clamp((t-.068)/.619)
  h=fall*fall*(1.37-.37*fall)
  bounce=sin(clamp((t-.721)/.148)*pi)
  brace=ramp(.377,.689,t)
  reach0=sin(pi*ramp(.112,.714,t))
  load=ramp(.637,.696,t)*ramp(.758,.707,t)
  settle=ramp(.831,.875,t)*ramp(.961,.885,t)
  squash=.074*load-.015*bounce+.026*settle
  d['Root*']=(1+.53*squash,1+.222*squash,1-squash)
  d['Root@']=(0,-.761*h,.914*h+.149*p+.081*bounce)
  d['Root']=(94*h-4*reach0-2.69*bounce-3.27*sin(pi*clamp(t/.227)),2.5*reach0,-3*h)
  d['Chest']=(4*reach0+14.94*brace-2.07*bounce,-1.4*reach0,3.1*reach0)
  d['Head']=(-9*reach0+1.16*h-3.96*bounce+1.78*settle,2*reach0,-37*h-24*ramp(.454,.756,t)+2.73*bounce)
  jaw+=.214*reach0
 d['Jaw*']=(1.+min(jaw,1)*.061,jaw,1)
 for s in both():
  side='L' if s>0 else 'R'
  d['Leg'+side]=(-14*s*v if walk else 0,-2*s*u if walk else 0,0)
  d['Foot'+side]=(13*v*s if walk else 0,0,0)
  a=1.4*u*s
  if walk:a+=s*23*v
  d['Flipper'+side]=(a+8*roar,-s*(2*p+14*roar),3*u)
  d['Fore'+side]=(-1.4*u-23*roar-7*walk,4*s*roar,s*u)
  d['Hand'+side]=(3*u,s*4*u,3*u)
  if k=='Tumble':
   d['Leg'+side]=(-43.78*h+10.176*bounce-1.74*settle,-14*s*h,0);d['Foot'+side]=(31*h+6*bounce,0,21*s*h)
   d['Flipper'+side]=(-24-94*p-19*h,-s*(15+43*h),-7*s);d['Fore'+side]=(-12-6*h,0,0)
   release=ramp(.387,.669,t)
   arm=V((s*.323,.016,-.428)).normalized().rotation_difference(V((.410*s,-.309,-.133)).normalized())
   fore=V((s*.072,-.154,-.507)).normalized().rotation_difference(V((.285*s,-.118-.109*(1-brace),.334)).normalized())
   palm=V((s*.001,-.026,-.3)).normalized().rotation_difference(V((.19*s,-.024,.212)).normalized())
   for key,rot0 in [('Flipper',arm),('Fore',arm.inverted()@fore),('Hand',fore.inverted()@palm)]:
    d[key+side]=orient(d.get(key+side,(0,0,0))).to_quaternion().slerp(rot0,release)
  if k=='Glare' and s>0:
   uu=(V(elbow)-V(shoulder)).normalized().rotation_difference(V((.279,-.963,.096)).normalized())
   ff=(V(wrist)-V(elbow)).normalized().rotation_difference(V((-.553,-.269,.8)).normalized())
   toward=V((-.181,.021,.978)).normalized()
   hand=Q(toward,rad(84))@(V(end)-V(wrist)).normalized().rotation_difference(toward)
   for bone,mat in [('FlipperL',uu),('ForeL',uu.inverted()@ff),('HandL',ff.inverted()@hand)]:d[bone]=orient(d[bone]).to_quaternion().slerp(mat,reach)
 return d
for k,n in [('Idle',82),('Waddle',49),('Cackle',49),('Glare',61),('Charge',54),('Breath',42),('Tumble',61)]:keyaction(k,n,lambda t:motion(k,t))
# Resolve the actual deformed skin against the floor on each keyed pose.
# While he tips, hold his foremost toe on the rug. Follow through at impact.
useclip('Tumble',1)
mesh0=base.data
zz=np.empty(len(mesh0.vertices)*3,dtype=np.float32)
mesh0.vertices.foreach_get('co',zz)
toe=(zz.reshape(-1,3)[:,2]<.36)
rootBone=g['rig'].pose.bones['Root']
first=None;trace=[]
for i in list(range(0,61,2))+[61]:
 g['sc'].frame_set(1+i);bpy.context.view_layer.update()
 ob=base.evaluated_get(bpy.context.evaluated_depsgraph_get())
 ob.data.vertices.foreach_get('co',zz);nodes=zz.reshape(-1,3)
 foot=nodes[toe];cy=float(np.min(foot[:,1]))
 if first is None:first=cy
 t=i/61
 phase=clamp((t-.717)/.153)
 # Parabolic travel, with a tiny overshoot on the second contact.
 height=-float(np.min(nodes[:,2]))-.004-.007*ramp(.62,.717,t)+.093*4*phase*(1-phase)
 height-=.013*ramp(.656,.699,t)*ramp(.751,.701,t)
 along=(first-cy)*(1-ramp(.42,.91,t))-.178*ramp(.424,.706,t)
 trace.append((1+i,rootBone.location.copy()+g['bones']['Root'].transposed()@V((0,along,height))))
for fr,w in trace:
 rootBone.location=w;rootBone.keyframe_insert('location',frame=fr,group='Root')
useclip()
studio((0,0,1.751),3.899)
sc=g['sc'];sc.camera.data.type='ORTHO';sc.camera.data.ortho_scale=3.891
# Neutral turnaround with a white cyclorama and wide fill.
sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.92,.942,1.,1)
sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.42
nt=sc.world.node_tree
bg=nt.nodes.get('Background')
input=nt.nodes.new('ShaderNodeLightPath')
mux=nt.nodes.new('ShaderNodeMath');mux.operation='MULTIPLY_ADD';mux.inputs[1].default_value=6.82;mux.inputs[2].default_value=.404
nt.links.new(input.outputs['Is Camera Ray'],mux.inputs[0]);nt.links.new(mux.outputs[0],bg.inputs[1])
fill=bpy.data.lights.new('Bounce','AREA')
wrap=bpy.data.objects.new('Bounce',fill);collection('90 · 柔光棚（不导出）').objects.link(wrap)
wrap.location=(0,-3,-.91);wrap.rotation_euler=(V((0,0,.814))-wrap.location).to_track_quat('-Z','Y').to_euler()
fill.shape='DISK';fill.energy=128;fill.size=4.7;fill.color=rgb('fff4da')
sc.objects.get('柔光背景').hide_render=True
for light in sc.objects:
 if light.type=='LIGHT':
  light.data.size*=1.227
  if '逆光' in light.name:light.data.energy*=.54
  if '主光' in light.name:light.data.color=rgb('fff4df')
sc.view_settings.exposure=-.224
def vis(alt):
 for ob in g['objects']:
  if ob.get('part') in ['Green','Red']:
   off=ob.get('part')==('Red' if not alt else 'Green')
   ob.hide_set(off);ob.hide_render=off
vis(False);save('Idle');useclip(opt.clip or 'Idle',opt.frame);vis(opt.clip=='Glare')
if 'face' in opt.render:sc.camera.data.ortho_scale=1.46
if 'profile' in opt.render:sc.camera.data.ortho_scale=1.052
if 'floor' in opt.render:sc.camera.data.ortho_scale=4.916
preview({'front':(0,0),'side':(90,0),'turn':(36,0),'face':(5,6,2.633,(.03,-.12,2.928)),
 'floor':(-59,19,.82,(0,-2,.941)),'floorLow':(-42,5,.82,(0,-2,.875)),'floorSide':(-92,8,.87,(0,-2.141,1.04)),'profile':(72,3,3.6,(.018,-.175,3.124))})
for ob in g['objects']:ob.hide_set(False);ob.hide_render=False
export()
