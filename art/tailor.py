"""Handmade textile/leaf detailing for the supplied turnarounds. All coordinates in metres."""
from studio import *

def profile(rows,z):
 for i in range(1,len(rows)):
  if rows[i][0]>=z:
   a,b=rows[i-1],rows[i];k=clamp((z-a[0])/(b[0]-a[0]))
   return [mix(x,y,k) for x,y in zip(a,b)]
 return rows[-1]
def onrim(rows,a,z,extra=0,e=1):
 z,r,d,x,y=profile(rows,z)
 return V((x+signpow(sin(a),e)*(r+extra),y-signpow(cos(a),e)*(d+extra),z))
def cotton(name,pts,r,c,mat="Knit",n=9,steps=3,w=None,pitch=2.1,tw=1,loop=False,fray=0):
 """Helical three-ply yarn in a single watertight surface, with a periodic twist
 and strand occlusion encoded into each ring. Supports arbitrary centre lines."""
 if type(r)==list:rr=r
 else:rr=[r]*len(pts)
 vals=interp([(*p,rr[i]) for i,p in enumerate(pts)],steps,loop)
 if loop:vals=vals[:-1]
 ps=[V(x[:3]) for x in vals]
 arc=[0]
 for a,b in zip(ps,ps[1:]):arc.append(arc[-1]+(b-a).length)
 length=arc[-1]+((ps[-1]-ps[0]).length if loop else 0)
 wav=round(length/(max(rr)*pitch))*2*pi
 rings=[];colors=[];t=None
 for j,p in enumerate(ps):
  d=((ps[(j+1)%len(ps)] if j<len(ps)-1 or loop else ps[-1])-(ps[j-1] if j or loop else ps[0])).normalized()
  if t==None:u=d.cross(Z if abs(d.z)<.97 else Y).normalized()
  else:u=t.rotation_difference(d)@u
  b=d.cross(u).normalized();t=d;row=[]
  phase=tw*wav*arc[j]/max(.0001,length);ri=vals[j][3]
  for i in range(n):
   a=i*2*pi/n
   ridge=cos(3*a+phase)
   amp=1+.097*ridge+.016*sin(a+2*phase)
   col=mul(c,.93+.139*ridge+.037*cos(a+phase*.26))
   if j==0 or j==len(ps)-1:
    if not loop:amp*=.88
   row.append(p+ri*amp*(cos(a)*u+sin(a)*b));colors.append(col)
  rings.append(row)
 vs,fs=skin(rings,not loop)
 if loop:
  for i in range(n):fs.append((len(vs)-n+i,len(vs)-n+(i+1)%n,(i+1)%n,i))
 mesh(name,vs,fs,lambda p,i:colors[i],mat,w=w)
 if fray:
  for i in range(fray):
   j=random.randrange(1,len(ps)-1);d=(ps[j+1]-ps[j-1]).normalized()
   a=random.choice(rings[j]);u=a-ps[j];h=random.uniform(.7,1.9)
   sweep("绒丝",[a-.22*u,a+h*u-.76*d*u.length,a+h*u+.46*d*u.length,a-.2*u+1.8*d*u.length],.00062,mul(c,1.43),"Thread",n=3,steps=2,w=w)
def leaf(name,pts,width,c='586024',normal=(0,-1,0),detail=1,thickness=.007,w=None):
 line=interp([(*p,(width if type(width)!=list else width[j])) for j,p in enumerate(pts)],3)
 ps=[V(v[:3]) for v in line];n=len(ps);rings=[];tint=[];ribs=[]
 for j,p in enumerate(ps):
  v=j/(n-1);d=(ps[min(n-1,j+1)]-ps[max(0,j-1)]).normalized()
  N=V(normal);B=d.cross(N).normalized();A=B.cross(d).normalized()
  if B.length<.1:B=d.cross(X).normalized();A=B.cross(d).normalized()
  ww=line[j][3]*(max(.015,sin(v*pi))**.82 if type(width)!=list else 1)
  ring=[]
  for i in range(10):
   a=i*2*pi/10;k=sin(a);h=.92*thickness*cos(a)-.32*abs(k)**1.5*ww+.08*sin(4*v*pi+k*2)*ww
   ring.append(p+ww*k*B+h*A)
   tint.append(mul(c,.68+.42*v+.28*cos(a)**3+.15*sin(6*v)))
  rings.append(ring);ribs.append(ring[0])
 vs,fs=skin(rings)
 mesh(name,vs,fs,lambda p,i:tint[i],"Hair",w=w)
 if detail:
  sweep('中脉',ribs,[.0004+.0015*sin(pi*j/n) for j in range(n)],dye(c,'f9df83',.26),'Thread',n=4,steps=1,w=w)
  if detail>=2:
   for i in range(2,n-3,2):
    for s in [1,-1]:sweep('细叶脉',[ribs[i],rings[i+1][s],rings[i+2][s*2]],[.00065,.00081,.00039],mul(c,1.62),'Thread',n=4,steps=1,w=w)
def patch(name,points,r,col,mat="Denim",w=None):
 vs=[V(x) for x in points]
 center=sum(vs,V(zero))/len(vs);vs.append(center)
 fs=[(i,(i+1)%(len(vs)-1),len(vs)-1) for i in range(len(vs)-1)]
 mesh(name,vs,fs,col,mat,w=w,norm=True)
 sweep('包边',points,r,mul(col,.72),mat,n=6,steps=1,w=w,loop=True)
def medallion(p,R,r,face,floss):
 p=V(p);A=orient(R)
 def at(x,y,z):return p+A@V((x*r,y*r,z*r))
 rod("大扣子",at(0,0,-.16),at(0,0,.13),r,face,"Plastic",30,.006)
 tor("磨光圆边",at(0,0,.11),r*.88,r*.1,mul(face,1.08),'Plastic',A,n=32,m=8)
 for i in range(4):
  a=pi*.5*i
  ball("穿线孔",at(.419*cos(a),.419*sin(a),.134),(r*.185,r*.18,r*.012),'372529','Lash',A,n=12,k=6)
 for j in [0,1]:
  ps=[at(x*(1-j),x*j,z+j*.081) for x,z in [(-.401,.14),(-.256,.28),(.119,.31),(.321,.28),(.401,.14)]]
  cotton("交叉棉线",ps,r*.141,floss,'Thread',n=9,steps=4,pitch=1.6)
def draw_grain(p,i,tone):
 x,y,z=p
 phase=280*x+134*y+2.9*sin(z*16+x*10)+sin(y*83-x*21+z*3)
 return mul(tone,1.+.043*sin(phase)+.047*cos(phase*2.87)+.082*sin(phase*.376)+.024*sin((x+y)*706))
