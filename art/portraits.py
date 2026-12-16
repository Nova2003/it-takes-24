"""Socket-fitted eyes, lips and secondary expression channels for both parents.
All distances here are in rest pose, in the same units as people.py.
"""
from studio import *
def eyes(s,f,ex,zeye,faceY,sk,skin):
 tag='L' if s>0 else 'R'
 bind("Eye"+tag)
 # Small almond of warm ivory under the upper lid.
 rx=.0385 if f else .0327
 rz=.0334 if f else .0263
 y0=faceY(ex*s,zeye)
 def pt(u,v,e=0):
  a=ex*s+rx*u;z=zeye+rz*v+u*.0016*s
  front=faceY(a,z)
  tuck=.0017 if f else .0021
  b=1.-u*u-v*v
  y=front-tuck-.0158*max(0.,b)**.793-e
  return V((a,y,z))
 def coat(label,points,paint,kind):
  n=56
  pts=[];cols=[]
  for r in points:
   row=[]
   for j in range(n):
    t=2*pi*j/n
    u=cos(t)*r;v=sin(t)*r
    p,c=paint(u,v,r,t)
    row.append(p);cols.append(c)
   pts.append(row)
  vs,fs=skinSurface(pts,False);fs.append(tuple(reversed(range(n))))
  return mesh(label,vs,fs,lambda p,i:cols[i],kind,norm=True)
 def sclera(u,v,r,t):
  col=dye('fff2d7' if f else 'f6d2ad','af7852',clamp(.42*v+.57*r**3-.138))
  return pt(u,v),col
 coat('象牙色眼白',[.002,.18,.33,.46,.64,.76,.857,.924,.964,.989,1],sclera,'Eye')
 bind('Gaze'+tag)
 def iris(u,v,r,t):
  # A dark limbus, honey flecks in the lower iris and a deep pupil.
  v0=.036+v*.846;u0=(-.039 if f else -.032)*s+u*(.671 if f else .682)
  c=dye('462818','ad642e',clamp(.34-.533*v+.136*sin(t*33)+.099*sin(t*19+2*r)))
  c=dye(c,'201017',clamp((r-.81)*7))
  c=dye('120e16',c,clamp((r-.618)*19))
  return pt(u0,v0,.00135+.00216*(1-r*r)),c
 coat('虹膜与深瞳',[.001,.159,.27,.427,.571,.618,.649,.667,.704,.751,.816,.873,.93,.956,1],iris,'Eye')
 ball('窗光',pt(-.281,.377,.00335),(.0057,.00198,.0052) if f else (.0046,.00166,.0041),'fff0d6','Glint',n=13,k=7)
 ball('微光',pt(.163,-.19,.0031),(.00193,.0015,.0018),'efb974','Glint',n=9,k=6)
 bind('Eye'+tag)
 xs=[i/20 for i in range(21)]
 def edge(p,upper):
  t=(p if upper else -p)*pi
  return pt(cos(t)*1.021,sin(t)*1.019,-.0007)
 for top in [True,False]:
  r=.00513 if top else .00383
  sweep("上眼皮" if top else "下眼皮",[edge(u,top) for u in xs],
   [r*(.57+.51*sin(pi*u)**.71) for u in xs],dye(sk,'eeae7d',.33),skin,n=9,steps=2)
 sweep("眼线",[pt(cos(pi*u)*.98,sin(pi*u)*.966,.0013) for u in xs],
  [(.00343 if f else .00282)*(.49+.617*sin(pi*u)**.47) for u in xs],'36201a','Lash',n=7,steps=2)
 if f:
  for j in range(3):
   x=.878-.117*j;z=.506+.145*j
   sweep('睫毛',[pt(x*s,z,.0018),pt((x+.238)*s,z+.033,.004),pt((x+.385)*s,z+.148+j*.053,.007)],[.00287,.0023,.00043],'251518','Lash',n=6)
 bind("Head")
 # A sewn, closed upper lid with a curved lash seam. At rest the lid is
 # recessed into the head. Its own channel brings the arc forward as the
 # eye flattens into the socket.
 bind('Lid'+tag)
 def cover(u,v,r,t):
  X=rx*u+ex*s;Z=zeye+rz*v+u*s*.0016
  Y=faceY(X,Z)-.0018-.012*max(.0,1.-r*r)**.812+.024
  return V((X,Y,Z)),dye(sk,'904931',clamp(.12+.22*r*r-.12*v))
 coat('合眼弧面',[.001,.113,.179,.346,.522,.671,.74,.856,.921,.954,1],cover,skin)
 def clasp(u,off=0):
  v=-.218+.163*u*u
  x=ex*s+rx*u;z=zeye+rz*v+.0016*s*u+off
  return V((x,faceY(x,z)-.0032-.01274*max(0.,1.-u*u-v*v)**.812+.024,z))
 sweep("闭眼弧线",[clasp(j/14) for j in range(-14,15)],[.0011+.00196*(1.-(j/14)**2) for j in range(-14,15)],'361c1c','Lash',n=8,steps=2)
 if f:
  for j in range(3):
   x=.903-.164*j
   sweep("眼尾",[clasp(x*s),clasp((x+.194)*s,-.0021),clasp((x+.257)*s,-.006)],[.0022,.0019,.0004],'28141a','Lash',n=6)
 bind('Head')
 # A few tiny carved flecks and pressure marks over the cheeks.
 marks=[(.058,-.058,.0013),(.072,-.048,.00145),(.095,-.062,.00238),(.125,-.052,.0019),(.11,-.073,.0011),(.108,-.049,.00165)]
 for i,(x,z,r) in enumerate(marks):
  if not f and i%2:continue
  z+=zeye+.004*sin(i*2.645+s);x+=.002*cos(i+.762*s)
  ball("细斑",(x*s,faceY(x*s,z)-.00064,z),(r,r*.613,r*.874),dye(sk,'62332b',.45),skin,(0,0,s*22),n=9,k=5)
def lips(f,zlip,faceY,sk,skin):
 bind("Mouth")
 width=.0512 if f else .063
 def point(u,v,d=0):
  x=width*u
  z=zlip+.0031*(u*u)+(.00387 if v>0 else .00632)*v
  return (x,faceY(x,z)-.00438-d,z)
 # A shallow inset that stretches as the lip bone opens.
 def patch(name,start,stop,c,depth):
  rows=[]
  for j in range(4):
   row=[]
   for i in range(33):
    u=(i-16)/16;w=max(.00002,(1.-u*u))**.665
    row.append(point(u,w*mix(start,stop,j/3),depth))
   rows.append(row)
  vs,fs=skinSurface(rows,cap=False,wrap=False)
  mesh(name,vs,fs,c,'Lash',norm=True)
 patch('口腔',-1,1,'491c20',.00018)
 patch('上齿',.428,1,'ffe3bd',.00064)
 patch('舌尖',-.951,-.614,'b85951',.00063)
 for s in [-1,1]:
  us=[(i-15)/15 for i in range(31)]
  sweep("唇缘",[point(u,s*max(0.,1-u*u)**.67,.0007) for u in us],
   [(.00122 if s>0 else .00153)*(.69+.36*(1-u*u)) for u in us],
   dye(sk,'623129',.873 if s==1 else .427),skin,n=7,steps=2)
  bind('Head')
  ball('嘴角',point(s,0),(.00369,.002,.00268),'723c2d',skin,n=11,k=7)
  bind('Mouth')
 bind('Head')
def animate(k,d,t,s,tag):
 u=sin(t*2*pi)
 v=cos(t*2*pi)
 surprise=k in ['Wonder','Alarm','Flinch','Dangle']
 effort=k in ['Heave','Pry','Haul','Brace','Scramble','Reach','Roll']
 a=(.018+.004*u if surprise else -.006+.002*u if effort else .003+.004*u*s if k in ['Talk','Wave','Beckon'] else .0011*u)
 brow=15 if surprise else -14 if effort else (2+7*v*s if k in ['Talk','Wave','Beckon'] else 1.73*u)
 blink=0.
 if k in ['Idle','Talk','Beckon','Wonder','Ready','Fly']:
  blink=ease(clamp(1.-abs(t-.575)/(.069 if k=='Idle' else .101)))
 d['Eye'+tag+'*']=(1,1-.96*blink,1)
 d['Eye'+tag+'@']=(0,.021*blink,-.004*blink)
 d['Lid'+tag+'@']=(0,-.024*blink,0)
 d['Gaze'+tag+'@']=(.00137*u,.00037*s*u,.0011*v)
 d['Brow'+tag+'@']=(0,-.0012 if a<0 else -.0026,a)
 d['Brow'+tag]=(0,s*brow,0)
 if surprise:d['Mouth*']=(.683,3.062+.454*u,1)
 elif effort:d['Mouth*']=(.812,.651+.18*v,1)
 elif k=='Talk':d['Mouth*']=(.941+.073*v,1.44+.87*cos(t*10*pi),1)
 else:d['Mouth*']=(1,.562,1)
skinSurface=skin
