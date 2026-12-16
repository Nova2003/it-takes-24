"""Non-destructive product photography of the delivered .blend projects.
Blender -b --factory-startup --python-exit-code 2 -P art/exhibit.py -- --scale 1
All coordinates are in Blender space. Never writes back to a source file.
"""
import bpy, sys, math, argparse
from mathutils import Vector as V, Matrix
from pathlib import Path
root=Path(__file__).resolve().parents[1]
args=argparse.ArgumentParser()
args.add_argument('--scale',type=float,default=1.)
args.add_argument('--samples',type=int,default=44)
args.add_argument('--views',type=str,default='')
args.add_argument('--proof',action='store_true')
a=args.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
out=root/'qa'/('proof' if a.proof else 'plates')
out.mkdir(parents=True,exist_ok=True)
hues={'plum':('422441','ffbb97'),'peacock':('224557','b9f5ff'),'wine':('50243b','ffc89d'),'iris':('272642','c7b3ff'),'cedar':('643f44','ffb77d'),'marine':('243c50','a4deec'),'blue':('292b50','cfeaff')}
def rgb(s):
 def lin(i):
  x=int(s[i:i+2],16)/255
  return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
 return tuple(lin(i) for i in (0,2,4))
# Horizontal field width at focal plane. Yaw positive shows the right cheek.
views={
 'may':('may','Idle',12,-20,6,2.013,(0,-.035,1.232),'plum',1440,1920),
 'cody':('cody','Idle',12,22,6,2.008,(0,-.015,1.203),'marine',1440,1920),
 'may_face':('may','Talk',6,-19,4,1.018,(0,-.067,1.69),'plum',1540,1300),
 'cody_face':('cody','Talk',29,21,6,1.103,(0,-.047,1.72),'marine',1540,1300),
 'may_pilot':('may','Idle',14,-28,9,1.424,(0,-.099,1.625),'plum',1540,1300),
 'cody_pilot':('cody','Idle',14,26,8,1.525,(0,-.041,1.577),'marine',1540,1300),
 'cutie':('cutie','Idle',7,21,8,3.302,(0,-.05,1.281),'plum',1824,1672),
 'sign':('cutie','Strike',52,-14,5,3.24,(0,-.09,1.283),'plum',1824,1672),
 'rose':('rose','Idle',10,19,7,1.727,(0,-.046,2.379),'cedar',1572,1494),
 'captain':('captain','Command',16,27,10,3.07,(0,0,1.166),'marine',1560,1536),
 'rocket':('rocket',None,1,-31,10,4.021,(0,-.04,1.641),'peacock',1500,1660),
 'heli':('heli',None,1,57,13,8.83,(0,.562,1.442),'iris',2880,1680),
 'plan':('heli',None,1,78,75,9.86,(0,.292,1.702),'iris',1650,1580),
 'seat':('heli',None,1,-35,39,3.509,(0,-.38,1.431),'iris',1650,1580),
 'side':('heli',None,1,87,5,9.65,(0,.541,1.567),'iris',2640,1310),
 'duke':('duke','Breach',16,43,11,9.222,(0,-.173,.072),'peacock',2450,1560),
 'dukeFace':('duke','Idle',3,-27,8,5.776,(0,-1.824,-.077),'marine',1920,1560),
 'dukeTurn':('duke','Idle',13,-30,9,9.067,(0,-.088,.121),'peacock',2180,1376),
 'dukeSide':('duke','Dart',18,91,3,8.673,(0,.204,.121),'marine',2180,1376),
 'dukeFin':('duke','Vortex',14,143,28,8.807,(0,.488,.188),'peacock',2180,1376),
 'dukeRoll':('duke','Bubbles',19,-55,11,9.414,(0,-.171,.102),'marine',2180,1376),
 'nailong':('nailong','Idle',2,-12,5,3.27,(0,-.027,1.762),'blue',1536,1920),
 'glare':('nailong','Glare',33,-2,6,1.619,(.058,-.226,2.93),'blue',1728,1410),
 'laugh':('nailong','Cackle',21,-20,24,2.716,(0,-.219,2.778),'blue',1728,1410),
 'profile':('nailong','Idle',23,87,4,3.327,(0,-.021,1.739),'blue',1536,1920),
 'mat':('nailong','Tumble',62,-49,12,5.61,(-.04,-2.54,.847),'blue',2048,1100),
 'squint':('nailong','Idle',45,-11,6,1.306,(0,-.273,3.086),'blue',1464,986),
 'waddle':('nailong','Waddle',14,49,7,3.507,(0,-.044,1.77),'blue',1536,1920)
}
def shot(key,v):
 name,act,frame,yaw,el,fw,aim,hue,w,h=v
 f=root/'blender'/(name+'.blend')
 bpy.ops.wm.open_mainfile(filepath=str(f),load_ui=False)
 sc=bpy.context.scene;rig=next(o for o in sc.objects if o.type=='ARMATURE')
 rig.animation_data_create().action=None
 for p in rig.pose.bones:p.matrix_basis=Matrix.Identity(4)
 if act:rig.animation_data.action=bpy.data.actions[act]
 sc.frame_set(frame)
 for o in sc.objects:
  if o.name=='柔光背景' or o.type=='LIGHT':o.hide_render=True
  tag=o.get('part','')
  if tag=='Streamers':o.hide_render=True
  if tag in ('Gear','Crown','Under'):
   visible=(tag!='Crown')==key.endswith('_pilot')
   o.hide_set(not visible);o.hide_render=not visible
  if tag in ('Red','Green'):
   visible=(tag=='Red')==(act=='Glare')
   o.hide_set(not visible);o.hide_render=not visible
 bpy.context.view_layer.update()
 # Measure the actual contact plane, including rigged feet and skids.
 graph=bpy.context.evaluated_depsgraph_get()
 floor=999
 for o in sc.objects:
  if o.type!='MESH' or o.hide_render:continue
  ob=o.evaluated_get(graph)
  if min((ob.matrix_world@V(p)).z for p in ob.bound_box)>floor:continue
  floor=min(floor,min((ob.matrix_world@p.co).z for p in ob.data.vertices))
 floor-=1.117 if name=='duke' else .001
 col=bpy.data.collections.new('展示 · 软箱与无缝纸');sc.collection.children.link(col)
 sz={'may':2.58,'cody':2.58,'cutie':2.712,'heli':5.76,'rocket':3.779,'nailong':3.534,'captain':2.74,'duke':5.171,'rose':3.18}[name]
 p=V(aim);A=math.radians(yaw);B=math.radians(el)
 right=V((math.cos(A),math.sin(A),0));back=V((-math.sin(A),math.cos(A),0));up=V((0,0,1))
 def at(x,y,z):return sz*(x*right+y*back+z*up)+up*floor
 cam=sc.camera;cam.data.type='PERSP';cam.data.lens=86;cam.data.sensor_fit='HORIZONTAL';cam.data.sensor_width=36
 cam.location=p+(-back*math.cos(B)+up*math.sin(B))*cam.data.lens*fw/36
 cam.rotation_euler=(p-cam.location).to_track_quat('-Z','Y').to_euler()
 cam.data.clip_start=.018;cam.data.clip_end=100
 cam.data.dof.use_dof=False
 surf,bounce=hues[hue]
 # The cyclorama uses a tangent-continuous quarter-circle between floor and wall.
 path=[(-8.,0),(.654,0)]
 for i in range(1,65):
  r=math.pi*.5*i/64;path.append((.654+.784*math.sin(r),.784*(1-math.cos(r))))
 path.append((1.438,8.))
 vs=[at(x,y,z) for y,z in path for x in (-8,8)]
 fs=[(j,j+1,j+3,j+2) for j in range(0,len(vs)-2,2)]
 me=bpy.data.meshes.new('弧形纸');me.from_pydata(vs,[],fs)
 for q in me.polygons:q.use_smooth=True
 ob=bpy.data.objects.new('无缝背景',me);col.objects.link(ob)
 m=bpy.data.materials.new('哑光');m.use_nodes=True
 bs=m.node_tree.nodes['Principled BSDF'];bs.inputs['Base Color'].default_value=(*rgb(surf),1)
 bs.inputs['Roughness'].default_value=.941;bs.inputs['Specular IOR Level'].default_value=.241
 me.materials.append(m)
 sc.world=bpy.data.worlds.new('Ambient');sc.world.use_nodes=True
 amb=sc.world.node_tree.nodes['Background'];amb.inputs[0].default_value=(*rgb('cfddff'),1);amb.inputs[1].default_value=.346
 def light(label,pos,focus,color,power,radius):
  d=bpy.data.lights.new(label,'AREA');l=bpy.data.objects.new(label,d);col.objects.link(l)
  l.location=at(*pos);l.rotation_euler=(at(*focus)-l.location).to_track_quat('-Z','Y').to_euler()
  d.energy=power*sz**2;d.color=rgb(color);d.shape='DISK';d.size=radius*sz
 side=1 if (yaw>0 and yaw<43) else -1
 light('暖主光',(side*.99,-1.24,1.62),(0,0,.56),'ffdfbd',61.1,1.01)
 light('天光',(-side*1.342,-.833,1.05),(0,0,.64),'c1deff',23.91,1.13)
 light('轮廓',(-side*.663,.864,1.421),(0,-.1,.6),'86efff' if name=='duke' else 'ffcea1',89.1,.64)
 light('发缘',(side*.68,.393,1.286),(0,.03,.787),'ccdfff',32.8,.48)
 light('眼神板',(.06,-1.27,.623),(0,0,.62),'fff2d9',5.32,.632)
 d=bpy.data.lights.new('背景柔光','POINT');l=bpy.data.objects.new('背景柔光',d);col.objects.link(l)
 l.location=at(.03*side,1.029,.576);d.energy=24*sz**2;d.color=rgb(bounce);d.shadow_soft_size=.31*sz
 sc.render.engine='CYCLES'
 try:
  prefs=bpy.context.preferences.addons['cycles'].preferences
  prefs.compute_device_type='METAL';devices=prefs.get_devices_for_type('METAL')
  for d in devices:d.use=d.type=='METAL'
  if any(d.use for d in devices):sc.cycles.device='GPU'
 except Exception as e:print(e)
 sc.cycles.samples=a.samples;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6
 sc.cycles.diffuse_bounces=3;sc.cycles.glossy_bounces=3
 sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGB';sc.render.resolution_percentage=100
 sc.render.resolution_x=round(w*a.scale);sc.render.resolution_y=round(h*a.scale)
 sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=-.571 if name=='nailong' else -.353
 sc.render.filepath=str(out/(key+'.png'))
 print('PLATE',key,act,frame,'floor',floor,flush=True)
 bpy.ops.render.render(write_still=True)
for k in (a.views.split(',') if a.views else views):shot(k,views[k])
