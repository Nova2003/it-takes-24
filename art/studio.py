"""Paper Sky 24 | Blender 5.3. Commands run in Blender background mode.
Local modeling frame: X screen right, Y away from the viewer, Z up.
Meshes stay separate in the saved .blend. Only the export copy is batched."""
import bpy, bmesh, sys, os, math, random, json, time, argparse
from math import sin,cos,tan,pi,sqrt,exp,radians as rad, atan2,asin
from mathutils import Vector as V, Matrix as M, Quaternion as Q, Euler
from mathutils.bvhtree import BVHTree
from pathlib import Path
from collections import defaultdict
ROOT=Path(__file__).resolve().parent.parent
ASSETS=ROOT/"glb"
PICS=ROOT/"qa"/"render"
PICS.mkdir(parents=True,exist_ok=True)
SOURCE=ROOT/'blender'
argv=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
opts=argparse.ArgumentParser()
opts.add_argument("--only",default="qing")
opts.add_argument("--render",default="") # views comma-separated
opts.add_argument("--size",type=int,default=800)
opts.add_argument("--samples",type=int,default=7)
opts.add_argument("--skip-save",action="store_true")
opts.add_argument("--skip-export",action="store_true")
opts.add_argument("--skip-ao",action="store_true")
opts.add_argument("--clip",default="")
opts.add_argument("--frame",type=int,default=1)
opt=opts.parse_args(argv)
def log(*s): print("STUDIO",*s,flush=True)
def clamp(v,a=0,b=1):return min(b,max(a,v))
def mix(a,b,t):return a+(b-a)*t
def ease(t):t=clamp(t);return t*t*(3.-2.*t)
def signpow(x,e):return (1 if x>=0 else -1)*abs(x)**e
def rgb(v):
 if type(v)!=str:return v
 h=v.strip('#'); a=[int(h[i:i+2],16)/255 for i in (0,2,4)]
 return tuple(c/12.92 if c<.04045 else ((c+.055)/1.055)**2.4 for c in a)
def dye(a,b,t):
 return tuple(mix(x,y,t) for x,y in zip(rgb(a),rgb(b)))
def mul(c,k):return tuple(x*k for x in rgb(c))
def orient(r):
 if isinstance(r,M):return r
 if isinstance(r,Q):return r.to_matrix()
 return Euler(tuple(map(rad,r)),'XYZ').to_matrix()
def rot(axis,deg):return M.Rotation(rad(deg),3,axis)
def both():return [-1,1]
zero=(0,0,0)
Z=V((0,0,1));X=V((1,0,0));Y=V((0,1,0))
g={}
def reset(name):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 sc=bpy.context.scene
 sc.name="it takes 24  ·  "+name
 sc.render.fps=30;sc.render.fps_base=1
 sc.unit_settings.system='METRIC'
 bpy.context.preferences.edit.use_global_undo=False
 bpy.context.preferences.filepaths.save_version=0
 g.clear()
 g.update(name=name,sc=sc,objects=[],materials={},bind={},bones={},collections={},clips={},active=[],transform=M.Identity(4),part='Body',layer='01 · 主体',bone=None,mount=None)
 random.seed(23)
def collection(label):
 if label not in g['collections']:
  c=bpy.data.collections.new(label)
  g['sc'].collection.children.link(c);g['collections'][label]=c
 return g['collections'][label]
def layer(label):g['layer']=label
def part(label):g['part']=label
def bind(bone):g['bone']=bone
def mount(name):g['mount']=name
def move(p=(0,0,0),r=zero):
 g['transform']=M.Translation(p)@orient(r).to_4x4()
def blank(name,pos=zero,parent=None):
 ob=bpy.data.objects.new(name,None);collection(g['layer']).objects.link(ob)
 ob.empty_display_size=.085;ob.empty_display_type='ARROWS';ob.location=pos
 if parent:ob.parent=g['nodes'][parent]
 g.setdefault('nodes',{})[name]=ob
 return ob
# Fabric, hair, skin and paper each have their own response in Cycles. The realtime
# shader receives the same PBR factors and material id, and adds its own micro detail.
matcfg={
 'Felt':(.83,0,.3,.013,200), 'Knit':(.87,0,.35,.023,138), 'Denim':(.74,0,.2,.013,170), 'Thread':(.67,0,.26,.012,206),
 'Skin':(.54,0,.04,.004,237), 'Hair':(.48,0,.2,.011,146), 'Lash':(.68,0,0,0,0),
 'Leather':(.42,0,.08,.012,133), 'Sole':(.69,0,.02,.015,122), 'Plastic':(.31,0,.02,.002,173),
 'Eye':(.18,0,0,0,0), 'Glint':(.2,0,0,0,0), 'Brass':(.34,.66,0,.004,120), 'Steel':(.31,.76,0,.004,143),
 'Paper':(.79,0,.13,.019,145), 'Edge':(.89,0,0,.036,195), 'Mask':(.74,0,0,.018,167),
 'Glass':(.15,.21,0,0,0),'Suede':(.72,0,.18,.014,176), 'Wood':(.56,0,0,.009,77)
}
def material(key):
 if key in g['materials']:return g['materials'][key]
 title=key.split('_')[0]
 rough,metal,sheen,noise,scale=matcfg[title]
 m=bpy.data.materials.new(key);m.use_nodes=True;m.diffuse_color=(.9,.9,.9,1)
 nt=m.node_tree;bs=nt.nodes.get('Principled BSDF')
 bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
 if 'Sheen Weight' in bs.inputs:bs.inputs['Sheen Weight'].default_value=sheen*.55
 if title=='Skin':
  bs.inputs['Subsurface Weight'].default_value=.045;bs.inputs['Subsurface Radius'].default_value=(.9,.43,.27);bs.inputs['Subsurface Scale'].default_value=.067
 if title=='Glint':
  bs.inputs['Emission Color'].default_value=(1,.94,.84,1);bs.inputs['Emission Strength'].default_value=.46
 if title=='Glass':
  bs.inputs['Alpha'].default_value=.26;bs.inputs['Coat Weight'].default_value=.45
  m.surface_render_method='BLENDED'
 vc=nt.nodes.new('ShaderNodeVertexColor');vc.layer_name="Tint";vc.location=(-420,300)
 nt.links.new(vc.outputs['Color'],bs.inputs['Base Color'])
 if noise:
  co=nt.nodes.new('ShaderNodeTexCoord');co.location=(-870,-170)
  n=nt.nodes.new("ShaderNodeTexNoise");n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=2.7;n.location=(-660,-90)
  nt.links.new(co.outputs['Object'],n.inputs['Vector'])
  bump=nt.nodes.new("ShaderNodeBump");bump.inputs['Strength'].default_value=.26;bump.inputs['Distance'].default_value=noise*.21;bump.location=(-222,-146)
  nt.links.new(n.outputs['Fac'],bump.inputs["Height"]);nt.links.new(bump.outputs["Normal"],bs.inputs["Normal"])
 g['materials'][key]=m
 return m
def weighted(a,b,f):f=clamp(f);return {a:1-f,b:f}
def checkweights(w):
 if not w:return {}
 if type(w)==str:return {w:1.}
 return {a:round(b,4) for a,b in w.items() if b>.0001}
def mesh(name,vs,fs,c,mat="Felt",smooth=True,w=None,uv=None,norm=None):
 me=bpy.data.meshes.new(name)
 if g['transform']!=M.Identity(4):vs=[g["transform"]@V(p) for p in vs]
 me.from_pydata(vs,[],fs); me.update()
 if not norm: # correct face orientation of closed solids without depending on authoring order
  bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.to_mesh(me);bm.free()
 ob=bpy.data.objects.new(name,me);collection(g['layer']).objects.link(ob)
 g["objects"].append(ob)
 if g['mount']:
  ob.parent=g['nodes'][g['mount']];ob.matrix_parent_inverse=ob.parent.matrix_world.inverted_safe()
 ob['part']=g["part"]
 me.materials.append(material(mat))
 if smooth:me.polygons.foreach_set("use_smooth",[True]*len(me.polygons))
 if uv:
  a=me.uv_layers.new(name="UVMap")
  for l in me.loops:a.data[l.index].uv=uv[l.vertex_index]
 col=me.color_attributes.new(name="Tint",type='FLOAT_COLOR',domain='POINT')
 cols=[]
 if callable(c):
  for i,p in enumerate(vs):cols.extend((*rgb(c(V(p),i)),1.))
 else:cols=list((*rgb(c),1.))*len(vs)
 col.data.foreach_set("color",cols)
 if w==None:w=g["bone"]
 if w:
  if type(w)==str:
   z=ob.vertex_groups.new(name=w);z.add(range(len(vs)),1.,'REPLACE')
  else:
   ww=defaultdict(dict)
   for i,p in enumerate(vs):
    for bone,val in checkweights(w(V(p),i) if callable(w) else w).items():ww[bone].setdefault(round(val,3),[]).append(i)
   for bone,t in ww.items():
    z=ob.vertex_groups.new(name=bone)
    for strength,ids in t.items():z.add(ids,strength,'REPLACE')
 return ob
def skin(rings,cap=True,wrap=True):
 nf=len(rings);n=len(rings[0]);vs=[p for ring in rings for p in ring];fs=[]
 for j in range(nf-1):
  for i in range(n if wrap else n-1):
   a=j*n+i;b=j*n+(i+1)%n;fs.append((a,b,b+n,a+n))
 if cap:
  fs.extend([tuple(reversed(range(n))),tuple(range(len(vs)-n,len(vs)))])
 return vs,fs
def ball(name,p,r,c,mat="Felt",R=zero,n=18,k=12,e=1,w=None,warp=None):
 r=V((r,r,r) if type(r) in (float,int) else r);p=V(p);A=orient(R);rings=[]
 if type(e) in (int,float):e=(e,e)
 for j in range(1,k):
  a=(j/k-.5)*pi;z=signpow(sin(a),e[0]);q=signpow(cos(a),e[0]);row=[]
  for i in range(n):
   t=i*2*pi/n;u=V((signpow(cos(t),e[1])*q,signpow(sin(t),e[1])*q,z))
   if warp:u=V(warp(u))
   row.append(p+A@(u*r))
  rings.append(row)
 vs,fs=skin(rings,False)
 for h,j in [(-1,0),(1,len(rings)-1)]:
  u=V((0,0,h));idx=len(vs);vs.append(p+A@(V(warp(u) if warp else u)*r))
  for i in range(n):fs.append((j*n+i,j*n+(i+1)%n,idx))
 return mesh(name,vs,fs,c,mat,w=w)
def interp(vals,steps=3,cyclic=False):
 if steps==1:return vals if not cyclic else [*vals,vals[0]]
 out=[]
 for j in range(len(vals)-(0 if cyclic else 1)):
  p0,p1,p2,p3=[vals[i%len(vals) if cyclic else max(0,min(i,len(vals)-1))] for i in (j-1,j,j+1,j+2)]
  for i in range(steps):
   t=i/steps;t2=t*t;t3=t2*t
   out.append(tuple(.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3) for a,b,c,d in zip(p0,p1,p2,p3)))
 return out+[vals[0 if cyclic else -1]]
def loft(name,rows,c,mat="Felt",n=22,steps=2,e=1,R=zero,p=zero,w=None,warp=None,cap=True):
 """Control rings come in the order z, width radius, depth radius, center x, center y."""
 rings=[];A=orient(R);p=V(p)
 vals=interp([(*r,0,0)[:5] for r in rows],steps)
 for j,(z,a,b,x,y) in enumerate(vals):
  row=[]
  for i in range(n):
   t=i*2*pi/n
   v=V((signpow(cos(t),e)*a+x,signpow(sin(t),e)*b+y,z))
   if warp:v=V(warp(v,t,j/(len(vals)-1)))
   row.append(p+A@v)
  rings.append(row)
 vs,fs=skin(rings,cap)
 return mesh(name,vs,fs,c,mat,w=w)
def sweep(name,points,r,c,mat="Felt",n=9,steps=3,w=None,flat=1,guide=None,loop=False,twist=0,smooth=True):
 """Parallel-transported oval profile. r can be a list indexed by the path knots."""
 tubes=[];tang=None
 vals=interp([(*v,r if type(r) in (float,int) else r[j]) for j,v in enumerate(points)],steps,loop)
 ps=[V(x[:3]) for x in vals]
 if loop:ps=ps[:-1]
 for j,p in enumerate(ps):
  d=((ps[(j+1)%len(ps)] if loop else ps[min(j+1,len(ps)-1)])-(ps[j-1] if j>0 or loop else p)).normalized()
  if guide is not None:U=V(guide);U=(U-d*U.dot(d)).normalized()
  elif tang!=None:U=tang.rotation_difference(d)@U
  else:U=d.cross(Z if abs(d.z)<.9 else X).normalized()
  if U.length<.1:U=d.cross(Y if abs(d.y)<.9 else X).normalized()
  tang=d;B=d.cross(U).normalized();ri=max(.00001,vals[j][3]);row=[]
  for i in range(n):
   t=i*2*pi/n+twist*j/(len(ps)-1);row.append(p+(cos(t)*U+sin(t)*flat*B)*ri)
  tubes.append(row)
 vs,fs=skin(tubes,not loop)
 if loop:
  for i in range(n):fs.append((len(vs)-n+i,len(vs)-n+(i+1)%n,(i+1)%n,i))
 return mesh(name,vs,fs,c,mat,smooth,w=w)
def tor(name,p,r,t,c,mat="Thread",R=zero,n=30,m=7,w=None,start=0,end=360):
 A=orient(R);p=V(p);rx,ry=(r,r) if type(r) in (float,int) else r
 pts=[p+A@V((rx*cos(rad(a)),ry*sin(rad(a)),0)) for a in [mix(start,end,i/n) for i in range(n+int(end-start!=360))]]
 return sweep(name,pts,t,c,mat,n=m,steps=1,w=w,guide=A@Z,loop=end-start==360)
def solid(name,points,depth,c,mat="Paper",p=zero,R=zero,bevel=0,segs=2,w=None,uvfunc=None):
 A=orient(R);p=V(p);rings=[]
 for s in both():rings.append([p+A@V((x,y,s*depth*.5)) for x,y in points])
 vs,fs=skin(rings);ob=mesh(name,vs,fs,c,mat,False,w=w)
 if bevel>0:bevelize(ob,bevel,segs)
 if uvfunc:
  a=ob.data.uv_layers.new(name="UVMap")
  for l in ob.data.loops:a.data[l.index].uv=uvfunc(ob.data.vertices[l.vertex_index].co)
 return ob
def bevelize(ob,b,segs=2):
 me=ob.data;bm=bmesh.new();bm.from_mesh(me)
 bmesh.ops.bevel(bm,geom=list(bm.verts)+list(bm.edges),offset=b,segments=segs,affect='EDGES',clamp_overlap=True)
 bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.to_mesh(me);bm.free()
 for f in me.polygons:f.use_smooth=True
 ob.modifiers.new("硬表面加权法线","WEIGHTED_NORMAL")
 return ob
def block(name,p,size,c,mat="Paper",R=zero,bevel=.012,segs=2,w=None):
 a,b,d=size
 return solid(name,[(a*x*.5,b*y*.5) for x,y in ((-1,-1),(1,-1),(1,1),(-1,1))],d,c,mat,p,R,bevel,segs,w)
def rod(name,a,b,r,c,mat="Brass",n=16,bevel=.003,w=None):
 d=V(b)-V(a);A=Z.rotation_difference(d.normalized()).to_matrix()
 return solid(name,[(r*cos(i*2*pi/n),r*sin(i*2*pi/n)) for i in range(n)],d.length,c,mat,(V(a)+V(b))*.5,A,bevel,2,w)
def star(name,p,r,c,mat='Brass',R=(90,0,0),points=5,inner=.56,depth=.014,bevel=.003,w=None):
 return solid(name,[(cos(pi/2+i*pi/points)*r*(inner if i%2 else 1),sin(pi/2+i*pi/points)*r*(inner if i%2 else 1)) for i in range(points*2)],depth,c,mat,p,R,bevel,2,w=w)
def thread(name,pts,r,c,mat='Thread',dash=.022,gap=.014,w=None,steps=3):
 ps=[V(p) for p in interp(pts,steps)]
 length=sum((b-a).length for a,b in zip(ps,ps[1:]))
 if length<.003:return
 N=max(1,round(length/(dash+gap)));period=length/N
 vs=[];fs=[];travel=0;j=0
 def at(t):
  nonlocal j,travel
  while j<len(ps)-2 and travel+(ps[j+1]-ps[j]).length<t:travel+=(ps[j+1]-ps[j]).length;j+=1
  return ps[j].lerp(ps[j+1],clamp((t-travel)/max(.00001,(ps[j+1]-ps[j]).length)))
 for i in range(N):
  a=at((i+.5*gap/(dash+gap))*period);b=at((i+1-.5*gap/(dash+gap))*period)
  u=(b-a).normalized();v=u.cross(Z if abs(u.z)<.9 else X).normalized();q=u.cross(v)
  vs1,fs1=skin([[p+v*r*cos(j*pi*.5)+q*r*sin(j*pi*.5) for j in range(4)] for p in [a,b]])
  fs.extend([tuple(k+len(vs) for k in f) for f in fs1]);vs.extend(vs1)
 return mesh(name,vs,fs,c,mat,w=w)
def ellipse(p,a,b,n=32,begin=0,end=360):
 return [V(p)+V((cos(rad(t))*a,sin(rad(t))*b,0)) for t in [mix(begin,end,i/n) for i in range(n+1)]]
# ------------------------------- Skeleton ----------------------------------
def armature(bones):
 col=collection("00 · 动作与骨架")
 data=bpy.data.armatures.new(g['name']+' · 变形骨架')
 rig=bpy.data.objects.new(g['name']+'_Rig',data);col.objects.link(rig)
 bpy.context.view_layer.objects.active=rig;rig.select_set(True)
 data.display_type='OCTAHEDRAL';rig.show_in_front=False
 bpy.ops.object.mode_set(mode="EDIT")
 b={}
 for name,parent,p,q in bones:
  u=data.edit_bones.new(name);u.head=p;u.tail=q
  if parent:u.parent=b[parent]
  u.align_roll(V((0,-1,0)) if abs((V(p)-V(q)).normalized().y)<.9 else Z)
  b[name]=u
 bpy.ops.object.mode_set(mode="OBJECT")
 g["rig"]=rig
 for k in rig.pose.bones:
  k.rotation_mode="QUATERNION"
  g['bones'][k.name]=k.bone.matrix_local.to_3x3().normalized()
 for ob in g["objects"]:
  if not ob.vertex_groups:continue
  for z in ob.vertex_groups:
   if z.name not in b:raise ValueError("Unknown bone "+z.name+" on "+ob.name)
  ob.parent=rig;mod=ob.modifiers.new("蒙皮 · "+g["name"],'ARMATURE');mod.object=rig
 return rig
def keyaction(name,frames,fn,step=2):
 rig=g['rig'];data=rig.animation_data_create()
 a=bpy.data.actions.new(name);a.use_fake_user=True;data.action=a
 cache={};last={}
 for i in list(range(0,frames,step))+[frames]:
  vals=fn(i/frames)
  for k in rig.pose.bones:
   r=vals.get(k.name,zero);u=g["bones"][k.name]
   q=(u.transposed()@orient(r)@u).to_quaternion().normalized()
   if k.name in last and q.dot(last[k.name])<0:q.negate()
   last[k.name]=q
   k.rotation_quaternion=q;k.location=u.transposed()@V(vals.get(k.name+'@',zero))
   k.scale=vals.get(k.name+'*',(1,1,1))
   for akey in ('rotation_quaternion','location','scale'):
    k.keyframe_insert(akey,frame=1+i,group=k.name)
 a.use_frame_range=True;a.frame_start=1;a.frame_end=frames+1
 g['clips'][name]=a
 # Stash separate reusable clips for glTF and Blender's action editor.
 nt=data.nla_tracks.new();nt.name=name;strip=nt.strips.new(name,1,a);nt.mute=True
 data.action=None
 for k in rig.pose.bones:k.matrix_basis=M.Identity(4)
def useclip(name='',frame=1):
 if 'rig' in g:
  r=g['rig']
  r.animation_data_create().action=None
  for k in r.pose.bones:k.matrix_basis=M.Identity(4)
  if name:r.animation_data.action=g['clips'][name]
 g['sc'].frame_set(frame);bpy.context.view_layer.update()
def bake_occlusion(nrays=10,dist=.155,weight=.49):
 """Bake short-range visibility once in rest space. A little contact between
 the separate hand-sewn pieces remains visible on hardware without screen AO."""
 if opt.skip_ao:return
 log("baking soft seams",len(g["objects"]))
 vs=[];fs=[];targets=[]
 for ob in g['objects']:
  if ob.data.materials[0].name.startswith(('Glass','Glint','Mask')) or ob.get('part') in ('Gear','FaceGlow','Number'):continue
  me=ob.data
  if not me.polygons:continue
  l=len(vs);vs.extend(v.co.copy() for v in me.vertices);fs.extend(tuple(j+l for j in f.vertices) for f in me.polygons)
  targets.append(me)
 vis=BVHTree.FromPolygons(vs,fs,epsilon=0.0)
 rays=[]
 for j in range(nrays):
  h=(j+.4)/nrays;a=2*pi*.61803399*j
  rays.append(V((sqrt(h)*cos(a),sqrt(h)*sin(a),sqrt(1-h))))
 for me in targets:
  col=me.color_attributes.get("Tint")
  if not col:continue
  for i,v in enumerate(me.vertices):
   normal=v.normal
   if normal.length<.9:continue
   q=Z.rotation_difference(normal);p=v.co+normal*.0032;s=0
   for ray in rays:
    d=vis.ray_cast(p,q@ray,dist)[3]
    if d!=None:s+=1.-.75*d/dist
   k=1-weight*(s/nrays)
   c=col.data[i].color
   c[0]*=k;c[1]*=k**1.04;c[2]*=k**1.05
 log("soft seams ready",len(vs),"points")
def studio(target=(0,0,1.22),height=2.96):
 sc=g["sc"];col=collection("90 · 柔光棚（不导出）")
 world=bpy.data.worlds.new('暮蓝漫反射');world.use_nodes=True;sc.world=world
 bg=world.node_tree.nodes.get("Background");bg.inputs[0].default_value=(.48,.57,.77,1);bg.inputs[1].default_value=.31
 t=V(target);g['aim']=t;g['height']=height
 def light(name,p,color,e,size):
  data=bpy.data.lights.new(name,'AREA')
  ob=bpy.data.objects.new(name,data);col.objects.link(ob)
  ob.location=t+V(p)*height/3
  ob.rotation_euler=(t-ob.location).to_track_quat('-Z','Y').to_euler()
  data.shape='DISK';data.energy=e*(height/3)**2;data.size=size*height/3;data.color=rgb(color)
 light("窗 · 蜂蜜色主光",(-3,-4,4.5),"ffdfb8",420,3.6)
 light("天 · 柔蓝反射",(3.7,-2,2),"c9dcff",136,3.4)
 light("暮 · 逆光",(1.9,2.4,3.3),"ffdb9a",565,2.4)
 light("眼神板",(0,-4,.6),"ffebdd",31,1.8)
 m=bpy.data.meshes.new('影棚地面');m.from_pydata([(-80,-80,-.004),(80,-80,-.004),(80,80,-.004),(-80,80,-.004)],[],[(0,1,2,3)])
 floor=bpy.data.objects.new('柔光背景',m);col.objects.link(floor)
 m=bpy.data.materials.new('蓝灰');m.diffuse_color=(*rgb('474453'),1);floor.data.materials.append(m)
 data=bpy.data.cameras.new('样片 · 75mm');cam=bpy.data.objects.new('样片',data);col.objects.link(cam);sc.camera=cam
 data.lens=74
 sc.render.engine="CYCLES"
 try:
  cp=bpy.context.preferences.addons['cycles'].preferences
  cp.compute_device_type='METAL';devices=cp.get_devices_for_type('METAL')
  for d in devices:d.use=d.type=='METAL'
  if any(d.use for d in devices):sc.cycles.device='GPU'
 except Exception as e:log('CPU',e)
 sc.cycles.samples=opt.samples;sc.cycles.use_denoising=True;sc.cycles.max_bounces=4
 sc.cycles.diffuse_bounces=2;sc.cycles.glossy_bounces=2;sc.cycles.transparent_max_bounces=5
 sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
 sc.view_settings.exposure=-.39
 sc.render.resolution_x=opt.size;sc.render.resolution_y=opt.size;sc.render.resolution_percentage=100
 sc.render.image_settings.file_format='PNG'
 aim(24,9)
 return col
def aim(az=23,el=10,zoom=1,at=None):
 sc=g['sc'];cam=sc.camera;t=V(at if at!=None else g["aim"]);a=rad(az);b=rad(el)
 cam.location=t+V((sin(a)*cos(b),-cos(a)*cos(b),sin(b)))*g["height"]*cam.data.lens/36/zoom
 cam.rotation_euler=(t-cam.location).to_track_quat('-Z','Y').to_euler()
def preview(views={}):
 if not opt.render:return
 presets={'front':(0,6),'side':(90,9),'turn':(33,10),'back':(150,13),'left':(-41,12),'high':(-34,30)}
 presets.update(views)
 for v in opt.render.split(','):
  keyword=v.split('+')[0]
  gear='gear' in v or 'gear' in v.split('+')
  for ob in g["objects"]:
   tag=ob.get("part")
   if tag=='Gear':ob.hide_render=not gear
   elif tag=='Crown':ob.hide_render=gear
   elif tag=='Under':ob.hide_render=not gear
  aim(*presets.get(keyword,(23,9)))
  label=g['name']+'_'+v+('_'+opt.clip+'_'+str(opt.frame) if opt.clip else '')
  g['sc'].render.filepath=str(PICS/(label+'.png'))
  log('rendering',label)
  bpy.ops.render.render(write_still=True)
def save(default=''):
 if opt.skip_save:return
 sc=g['sc'];path=str(SOURCE/(g["name"]+'.blend'))
 if default:
  useclip(default,1);sc.frame_start=1;sc.frame_end=int(g['clips'][default].frame_end)
 for ob in g['objects']:
  if ob.get("part") in ('Gear','Under'):ob.hide_render=True;ob.hide_set(True)
 for space in bpy.context.screen.areas:
  if space.type=='VIEW_3D':
   v=space.spaces.active;v.region_3d.view_distance=g['height']*1.41
   v.region_3d.view_location=g['aim'];v.region_3d.view_rotation=sc.camera.rotation_euler.to_quaternion();v.overlay.show_overlays=False;v.shading.color_type='VERTEX';v.shading.light='STUDIO'
 bpy.ops.wm.save_as_mainfile(filepath=path,compress=True)
 for ob in g['objects']:ob.hide_set(False);ob.hide_render=False
 useclip()
def export():
 if opt.skip_export:return
 useclip()
 log('batching for GLB')
 scene=g["sc"];bpy.ops.object.select_all(action='DESELECT')
 groups=defaultdict(list)
 for ob in g['objects']:
  mat=ob.data.materials[0];groups[(ob['part'],mat.name,ob.parent.name if ob.parent else '')].append(ob)
 for key,m in g['materials'].items():
  nt=m.node_tree;bs=nt.nodes.get('Principled BSDF')
  bs.inputs["Sheen Weight"].default_value=0.;bs.inputs["Subsurface Weight"].default_value=0.
  for link in list(bs.inputs["Normal"].links):nt.links.remove(link)
 batches=[]
 for (tag,mat,par),obs in groups.items():
  active=obs[0]
  for ob in obs:ob.select_set(True)
  bpy.context.view_layer.objects.active=active
  if len(obs)>1:bpy.ops.object.join()
  active.name=tag+"__"+mat;active.data.name=active.name
  active['part']=tag
  if 'Tint' in active.data.color_attributes:active.data.color_attributes.active_color=active.data.color_attributes['Tint']
  active.select_set(False);batches.append(active)
 for ob in batches:ob.select_set(True)
 for ob in g.get('nodes',{}).values():ob.select_set(True)
 if "rig" in g:
  g['rig'].select_set(True);bpy.context.view_layer.objects.active=g['rig']
 path=ASSETS/(g["name"]+'.glb')
 log("export",len(batches),"meshes",len(g['clips']),"actions")
 bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_yup=True,
  export_vertex_color="ACTIVE",export_materials='EXPORT',export_extras=True,export_cameras=False,export_lights=False,
  export_animations=True,export_animation_mode='ACTIONS',export_force_sampling=True,export_frame_step=2,export_frame_range=False,
  export_apply=False,export_texcoords=True,export_normals=True,export_skins=True,export_influence_nb=4,export_optimize_animation_size=True,export_rest_position_armature=True)
 log(path,path.stat().st_size)
