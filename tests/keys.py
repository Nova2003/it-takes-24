"""Tidy the recorded steering into deliberate key holds and single taps.
All coordinates below are elapsed times of keystrokes, in milliseconds."""
import json
from pathlib import Path
f=Path(__file__).resolve().parent
def movement(a,key,start,end):
 if len(key)==1:key='Key'+key
 a.extend([[start,key,1],[end,key,0]])
def taps(a,start,n=1,step=162,key='Enter'):
 for i in range(n):movement(a,key,start+step*i,start+step*i+51)
def sequence(a,items):
 for when,held,keys in items:
  for k in keys:movement(a,k,when,when+held)
def pirate():
 a=[]
 # Wait until the first volley to break away. The brief pause in firing
 # under the funnel lets the full eight seconds play out on camera.
 taps(a,164,6,181)
 taps(a,2117,8,163)
 taps(a,4231,12,171)
 taps(a,6904,410,143)
 movement(a,'Space',5061,33773)
 movement(a,'Space',41886,69262)
 sequence(a,[(3896,7287,'D'),(6531,319,'W'),(9003,355,'S'),
  (11312,3541,'A'),(12117,352,'S'),(14021,349,'W'),
  (14952,18371,'D'),(17641,471,'W'),(18921,467,'S'),
  (30473,769,'W'),(33191,423,'S'),(33477,6845,'D'),
  (35041,482,'S'),(37232,344,'W'),(40492,25822,'D')])
 for j in range(23):
  sequence(a,[(45128+j*1027,749,'S' if j%2==0 else 'W')])
 return sorted(a,key=lambda e:e[0])
def tower():
 a=[]
 sequence(a,[(1875,371,'W'),(7281,858,'W'),(7602,8389,'D'),
  (13724,529,'W'),(16181,8401,'A'),(16398,618,'W'),
  (24972,17665,'D'),(25331,3658,'W'),
  (28773,2119,'W'),(30794,348,'S'),(31828,490,'W'),(33838,292,'S'),(35429,479,'W')])
 taps(a,6766,11,163)
 taps(a,10110,224,143)
 movement(a,'Space',8319,41931)
 return sorted(a,key=lambda e:e[0])
def dinosaur():
 a=[]
 movement(a,'Space',238,47533)
 taps(a,15817,160,146)
 sequence(a,[(3262,5371,'D'),(5911,266,'S'),(7562,268,'W'),
  (9299,4015,'A'),(11761,348,'W'),(12991,337,'S'),
  (15017,6522,'D'),(18241,328,'S'),(19309,318,'W'),
  (22698,7765,'D'),(24432,759,'W'),(25511,819,'S'),(26666,772,'W'),
  (27876,776,'S'),(29027,365,'W'),(30631,5914,'A')])
 return sorted(a,key=lambda e:e[0])
def approach():
 a=[]
 sequence(a,[(572,297,'S'),(968,389,'W'),(1509,865,'A'),(2477,317,'W')])
 taps(a,701,key='Space')
 taps(a,1656,key='ShiftLeft')
 taps(a,3642,key='E')
 return sorted(a,key=lambda e:e[0])
def together(t):
 a=[]
 movement(a,'A',619,1463)
 movement(a,'ArrowLeft',705,1550)
 taps(a,1923,1,154,'E')
 t[1]['a']=sorted(a,key=lambda e:e[0])
 for i,start,n in [(2,827,38),(3,421,12),(6,570,7)]:
  a=[]
  taps(a,start,n,154,'E')
  taps(a,start+(123 if i!=6 else 445),n,171,'Enter')
  t[i]['a']=sorted(a,key=lambda e:e[0])
 return t
def controls():
 t=json.loads((f/'inputs.json').read_text())
 for i,fn in [(1,approach),(14,pirate),(20,tower),(26,dinosaur)]:t[i]['a']=fn()
 # Keep tapping only while a ring is still on screen. The driver's scene
 # transition immediately releases the keys and replaces this list.
 for i in [2,3]:
  a=t[i]['a']
  taps(a,a[-1][0]+181,14,170,'E')
 return t
