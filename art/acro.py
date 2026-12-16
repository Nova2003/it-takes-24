"""Action passes for the stranded pilots. Local forward is -Y, up is Z.
Hand and shoulder contact targets on the moving hull are pinned in the player.
Vault is a single-arm speed vault with two feet clearing on the same side.
"""
from studio import *
groundClips=['Pry','Heave','Haul','Recoil','Beckon']
clips=[('Recoil',33),('Beckon',37),('Pry',28),('Heave',24),('Haul',34),('Vault',54),('Ready',48),('Buckle',74),('Flinch',27),('Reload',30),('Reach',35),('Dangle',37),('Scramble',39),('Brace',26)]
def phase(a,b,t):return ease((t-a)/(b-a))
def newPose(k,t,d,s,tag,f,arm,leg):
 u=sin(2*pi*t);v=cos(2*pi*t);q=sin(pi*t);h=phase
 if k=='Recoil':
  d['Head']=(-12*q,5*u,12*u);d['Spine']=(-8*q,-2*v,12*u)
  leg(-9*q+s*15*u,16*q,-7*q)
  arm((-46*q-13,-16*s*q,0),(-41*q,13*s,0),(-11*q,3*s,6*q))
 if k=='Beckon':
  d['Spine']=(14*q,-4*q,16*q);d['Head']=(-12*q,4*u,11*q)
  leg(-7*q+3*s*u,14*q,-7*q)
  arm((-22-(78 if s<0 else 0)*q,-24*s*q,13*s*q),(-12-(39 if s<0 else 14)*q+18*u,2*s,0),(-15*q,4*s,3*s))
 if k=='Pry':
  d['Spine']=(21+7*v,6*u,-14+9*u);d['Head']=(-15+2*u,-5,14-8*u)
  d['Tuft']=(9*v,6*u,0);d['Hips@']=(.041*u,.017*v,0)
  leg(-28+s*17+10*v,53-s*14-7*v,-26-.5*s,-7*s)
  arm((-56-14*s*v,3*s,7*s),(-22-11*u,6*s,0),(-13,3*s,-11*s))
 if k=='Heave':
  grab=h(0,.32,t);throw=h(.29,.76,t);loose=h(.74,1,t);lift=grab-throw
  d['Spine']=(8+31*lift-17*throw+9*loose,-11*u,21*grab-48*throw+22*loose)
  d['Head']=(-13-4*u,-4*u,-13+29*throw-13*loose);d['Tuft']=(21*sin(2*pi*t-.41),7*u,0)
  leg(-18-29*lift+11*s,29+51*lift-7*s,-15-21*lift,-7*s)
  arm((-36-34*grab-53*throw+78*loose,6*s-32*s*(throw-loose),3*s+14*lift),(-23+5*lift,8*s,7*lift*s),(5+11*u,-6*s,9*s*u))
 if k=='Haul':
  # With feet pushing backward, keep the shoulders down and wrists in front.
  d['Hips@']=(.036*u,.023*v,0);d['Hips']=(0,-2*u,7*v)
  d['Spine']=(-15+4*cos(4*pi*t),4*u,-13*v);d['Head']=(14+2*u,3*v,7*v)
  d['Tuft']=(11*sin(4*pi*t+.41),7*u,0)
  leg(-24+24*s*v,34+26*max(0,-s*u)-8*s*v,-14+4*s*v,-4*s)
  arm((-96+7*v*s,3*s,0),(-15+8*v,6*s,0),(7*u,1,0))
 if k=='Vault':
  # crouch against the skid, thrust from outside leg, bear weight on left
  # palm. Hips rotate over the coaming before settling into the saddle.
  foot=h(.05,.221,t)-h(.217,.41,t);leave=h(.198,.463,t);sit=h(.596,.871,t);fall=h(.69,.88,t)-h(.88,1,t)
  twist=h(.233,.481,t)-h(.534,.813,t);kick=h(.18,.487,t)-h(.539,.829,t)
  d['Hips@']=(.022*twist,0,-.13*foot-.056*fall)
  d['Hips']=(7*foot,(-38 if f else -32)*twist,-17*twist)
  d['Spine']=(6+27*foot+15*twist+14*fall,14*twist,20*twist)
  d['Head']=(-4-11*foot-14*twist+6*fall,14*twist,15*twist)
  d['Tuft']=(-18*u-7*fall,11*twist,0)
  if s>0:arm((-22-54*h(0,.205,t)+52*leave-37*sit,(-12-24*twist)*s,18*twist),(-22-16*q-18*sit,5*s,4*s),(-48*twist,0,9*s))
  else:arm((-26-54*q-30*sit,(9+68*twist),-18*q),(-15-15*twist-32*sit,0,-16),(-11*twist,5*s,14*twist))
  a=-6-32*foot+(-91 if s>0 else -63)*kick
  leg(mix(a,-91,sit),mix(7+68*foot+(106 if s>0 else 119)*kick,84,sit),mix(-2-31*foot-21*kick,-1,sit),-s*7-16*twist)
 if k in ['Ready','Buckle','Flinch','Reload','Reach','Brace']:
  d['Hips@']=(0,0,.005*u);d['Spine']=(7+1.8*u,2*v,0);d['Head']=(-6+2*u,4*u,5*v)
  leg(-91+2*u,84,-1,-4*s)
  arm((-51+3*u,6*s,4*s),(-46+3*v,6*s,6*s),(-4,-4*s,0))
  if k=='Ready':
   d['Spine']=(11+4*v,-3*u,3*u);d['Head']=(6+3*u,3,-6*v)
   arm((-46+6*v,6*s,3*s),(-53+8*u,6*s,6*s),(-5,4*s,0))
  elif k=='Buckle':
   reach=h(0,.219,t);up=h(.239,.544,t);seat=h(.567,.833,t);tuck=h(.88,1,t)
   d['Spine']=(8+19*(reach-up)-4*(up-seat),-4*q,7*(reach-up))
   d['Head']=(-6+18*(reach-up)+12*(up-seat),6*wave(t),-6*q)
   d['Tuft']=(14*u,0,0)
   arm((-62-56*(up-tuck)-11*reach,-s*(14+26*(up-tuck)),8*s),(-26-26*(up-tuck),10*s,6*s),(-11,0,-6*s))
  elif k=='Flinch':
   d['Spine']=(-17*q+7,14*u,11*q);d['Head']=(-6+21*q,11*u,-22*q)
   arm((-54-46*q,-s*(7+29*q),6*s),(-38-28*q,6*s,4*s),(4*q,13*s*q,0))
  elif k=='Reload':
   # One loop lasts exactly one second. Gather a coil, push, recover.
   hit=h(.015,.211,t)-h(.236,.479,t);feed=h(.168,.516,t)-h(.611,.964,t)
   d['Spine']=(5-11*hit+17*feed,-21*feed,-32*feed);d['Head']=(-5+23*feed,5*u,-12*feed)
   if s<0:arm((-49+31*hit-18*feed,10+21*feed,-8),(-48+29*feed,3,-11),(9,9,0))
   else:arm((-57-11*feed,11,18),(-42-21*feed,7,17),(2,0,0))
  elif k=='Reach':
   d['Hips@']=(-.083,.038,-.026);d['Spine']=(21+7*v,-34+4*u,-24+5*v);d['Head']=(8+5*u,16,-8+3*v)
   arm((-57+16*v,-11*s,13*s),(-41+22*u,9*s,8*s),(13*v,0,0))
   leg(-87+3*u,73+9*v,-3,-s*8)
  elif k=='Brace':
   d['Spine']=(28+4*u,11*v,-7*v);d['Head']=(20+7*v,-11*v,19*u)
   arm((-88-9*v,-12*s,16*s),(-66+12*u,2*s,4*s),(9,-3*s,12*s))
 if k in ['Dangle','Scramble']:
  grip=k=='Dangle';rise=0 if grip else h(.048,.78,t)
  d['Spine']=(-5+3*u+33*rise,6*v,4*u)
  d['Head']=(-26+7*u+35*rise,3*u,11*v)
  d['Hips@']=(.046*u,.01,0);d['Tuft']=(8*u,-8*v,0)
  arm((-154+112*rise+8*u,-s*(21-4*u),2*s),(-17-31*rise+6*v,2*s,-7*s),(9,14*s,2*s))
  leg(-24+25*s*v-(68 if s>0 else 46)*rise,37+23*u*s+39*rise,-8+15*s*u,-s*11)
def wave(t):return sin(pi*t)

