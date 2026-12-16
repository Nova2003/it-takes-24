"""Captain Clack. Carved blocks, a paper tricorn and a painted coral beard."""
import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from studio import *
from tailor import *
reset('captain')
navy='18345c';ink='261d2b';scarlet='d34538';coral='ce5735'
ash='df9754';sun='ffc45b';bone='fff1bc';wood='984626'
front=rot('X',90)
layer('01 · Pegs and breeches')
bind('Base')
for s in both():
 x=s*.209
 ball("Painted boot",(x,-.047,.103),(.182,.232,.099),ink,'Leather',n=16,k=8,e=.591)
 block("Sole",(x,-.059,.048),(.352,.439,.063),wood,'Wood',bevel=.024)
 rod("Foot",(x,0,.113),(x,0,.427),.134,ink,'Wood',n=14,bevel=.014)
 rod("Cuff",(x,0,.204),(x,0,.284),.157,wood,'Wood',n=14,bevel=.009)
 block("Blue slacks",(x,0,.421),(.354,.417,.274),navy,'Paper',bevel=.052)
bind('Body');layer('02 · Brass and braid')
block("The captain",(0,0,.813),(.868,.557,.678),navy,'Wood',bevel=.072,segs=4)
block("Cotton fronts",(0,-.274,.975),(.304,.044,.367),bone,'Knit',bevel=.018)
for i in range(3):
 block("Stripes",(0,-.296,.861+i*.103),(.257,.013,.041),scarlet,'Knit',bevel=.005)
block("Belt",(0,0,.662),(.902,.599,.156),'592d2a','Leather',bevel=.029)
block("Buckle",(0,-.317,.662),(.219,.037,.174),sun,'Brass',bevel=.013)
block("Tongue",(0,-.345,.662),(.154,.029,.091),ink,'Wood',bevel=.01)
for s in both():
 block("Red lapels",(s*.237,-.291,.953),(.176,.043,.437),scarlet,'Suede',R=(0,s*16,0),bevel=.014)
 for j in range(3):
  ball("Gilded buttons",(s*(.311+.017*j),-.316,.789+.115*j),(.034,.018,.034),sun,'Brass',n=12,k=6)
layer('03 · The bellowing captain')
bind('Head')
block("Maple",(0,0,1.51),(.996,.772,.841),ash,'Wood',bevel=.138,segs=5)
for s in both():
 x=s*.519
 ball("Ears",(x,-.04,1.414),(.093,.078,.114),ash,'Wood')
 block("Whiskers",(s*.397,-.371,1.346),(.134,.142,.327),coral,'Wood',R=(0,7*s,0),bevel=.037)
tor("Earring",(.551,-.117,1.299),.074,.018,sun,'Brass',front,n=18,m=6)
for i in range(7):
 x=(i-3)*.112
 block("Carved beard",(x,-.368+.011*abs(i-3),1.135+.018*abs(i-3)),(.131,.196,.337-.02*abs(i-3)),dye(wood,coral,.49+(i%3)*.14),'Wood',R=(0,5*(3-i),0),bevel=.038)
ball("Open mouth",(0,-.484,1.201),(.164,.039,.096),'472226','Leather')
ball("Tongue",(.018,-.516,1.167),(.084,.018,.033),scarlet,'Thread')
block("Tooth",(.051,-.52,1.259),(.069,.04,.063),bone,'Paper',bevel=.008)
for s in both():
 sweep("Curl",[(s*.006,-.487,1.365),(s*.123,-.517,1.34),(s*.282,-.501,1.303),(s*.397,-.434,1.369),(s*.398,-.442,1.433)],[.036,.071,.049,.033,.005],'773527','Wood',n=10,steps=4)
ball("Blocky nose",(0,-.426,1.426),(.116,.102,.089),'e07950','Wood',n=16,k=10,e=.714)
ball("Eye, white",(-.181,-.397,1.555),(.117,.022,.124),bone,'Felt',n=16,k=11)
ball("Black ink",(-.164,-.417,1.547),(.069,.021,.076),ink,'Eye',n=14,k=9)
ball("Catchlight",(-.144,-.433,1.584),.023,bone,'Glint',n=8,k=6)
sweep("Bushy brow",[(-.357,-.383,1.727),(-.234,-.422,1.688),(-.067,-.43,1.632)],[.011,.047,.032],ink,'Felt',n=8,steps=4)
sweep("Patch strap",[(-.489,-.309,1.833),(-.332,-.396,1.782),(.117,-.407,1.608),(.448,-.362,1.536),(.506,-.218,1.514)],.035,ink,'Leather',n=8,steps=3)
ball("Eyepatch",(.205,-.422,1.555),(.161,.05,.133),ink,'Leather',n=19,k=10,e=.751)
star("Patch decoration",(.21,-.475,1.567),.056,sun,'Brass',front,depth=.015,bevel=.003)
layer('04 · Folded tricorn')
block("Bandana",(0,0,1.847),(1.012,.802,.186),scarlet,'Suede',bevel=.058)
ball("Blue cap",(0,.011,1.991),(.572,.466,.294),navy,'Felt',e=.763,n=23,k=14)
brim=[(-.756,2.082),(-.697,2.236),(-.443,2.213),(-.154,2.485),(-.06,2.51),(.06,2.51),(.154,2.485),(.443,2.213),(.697,2.236),(.756,2.082),(.514,1.868),(-.514,1.868)]
for s in both():
 solid("Brim",brim,.064,navy,'Felt',(0,.403*s,0),front,.018)
 pts=[(x,.451*s,z) for x,z in brim]
 sweep("Gold braid",pts,.024,sun,'Thread',n=7,steps=1,loop=True)
 thread("Brim stitch",[(x*.936,.454*s,2.117+(z-2.117)*.855) for x,z in brim+[brim[0]]],.008,bone,dash=.031,gap=.024,steps=1)
for s in both():
 rod("Crossed chalk",(-.19,-.468,2.111-.106*s),(.19,-.468,2.111+.106*s),.021,bone,'Paper')
 for j in both():ball("Round end",(j*.19,-.468,2.111+.106*s*j),.031,bone,'Paper',n=9,k=6)
ball("Skull",(0,-.477,2.192),(.136,.021,.117),bone,'Paper')
block("Jaw",(0,-.492,2.09),(.164,.02,.063),bone,'Paper',bevel=.01)
for s in both():ball('Eyes',(s*.054,-.502,2.184),(.031,.011,.041),navy,'Paper',n=13,k=7)
for j in [0,1,2]:
 x=.598+.074*j;z=2.172+.087*j
 ball("Feather",(x,.001,z),(.074,.047,.211),[scarlet,sun,scarlet][j],'Felt',(0,51,0),n=14,k=8)
layer("05 · Signal arms")
bones=[('Base',None,(0,0,.205),(0,0,.409)),('Body','Base',(0,0,.533),(0,0,1.067)),('Head','Body',(0,0,1.077),(0,0,1.909))]
for s in both():
 tag='Arm'+('L' if s>0 else 'R')
 bind(tag);x=s*.522
 bones.append((tag,'Body',(x,0,1.057),(x,0,.456)))
 rod('Blue sleeve',(x,0,1.027),(x,0,.717),.153,navy,'Wood',n=16,bevel=.019)
 ball("Shoulder",(x,0,1.042),(.176,.193,.084),sun,'Suede',n=16,k=9)
 for i in range(6):
  ang=pi*i/5
  rod("Gold fringes",(x+.148*s*sin(ang),.133*cos(ang),1.051),(x+.176*s*sin(ang),.151*cos(ang),.961),.017,sun,'Thread',n=6)
 rod('Scarlet cuffs',(x,0,.781),(x,0,.656),.171,scarlet,'Wood',n=15,bevel=.01)
 tor('Gold piping',(x,0,.756),.166,.015,sun,'Brass',n=16,m=5)
 ball("Carved mitten",(x,-.011,.544),(.124,.144,.143),ash,'Wood')
 ball("Thumb",(x-.094*s,-.082,.565),(.068,.066,.086),ash,'Wood')
armature(bones)
def action(k,t):
 u=sin(t*2*pi);c=cos(t*2*pi);strike=ease(t*4.2)-ease((t-.35)/.53) if k=='Command' else 0
 return {'Body':(6+4*u-19*strike,6*c,6*u),'Head':(-4+6*c-7*strike,6*u,17*c),'ArmL':(-21-110*strike,-12-15*u-17*strike,7*u),'ArmR':(-32+17*u,13-7*c,5+4*u)}
for k,n in [('Watch',53),('Command',33)]:keyaction(k,n,lambda t:action(k,t))
bake_occlusion(9,.147,.49)
studio((0,0,1.258),2.964)
save('Watch');useclip(opt.clip,opt.frame);preview();export()

