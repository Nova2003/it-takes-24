"""The clay hand, wrist and forearm. Keep one skin over the finger joints."""
from studio import *

def finish_hand(objects,p,s,tag,elbow,tone):
 # Fuse the stretched palm and fingertips before binding. Leave the crescent
 # between the thumb and forefinger open even in the gripping pose.
 base=objects[0]
 for obj in bpy.context.selected_objects:obj.select_set(False)
 g['objects']=[obj for obj in g['objects'] if obj not in objects or obj==base]
 for obj in objects:obj.select_set(True)
 bpy.context.view_layer.objects.active=base
 bpy.ops.object.join()
 base.name='陶土手臂 · '+tag
 base.data.remesh_voxel_size=.00442
 base.data.remesh_voxel_adaptivity=0
 bpy.ops.object.voxel_remesh()
 def apply(kind,**kw):
  mod=base.modifiers.new(kind,kind)
  for k,v in kw.items():setattr(mod,k,v)
  bpy.ops.object.modifier_apply(modifier=mod.name)
 apply('SMOOTH',factor=.812,iterations=7)
 apply('DECIMATE',ratio=clamp(7230/(len(base.data.polygons)*2),.011,.964),use_collapse_triangulate=True)
 me=base.data
 me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
 base.vertex_groups.clear()
 if not me.materials:me.materials.append(material('Skin'))
 for att in list(me.color_attributes):me.color_attributes.remove(att)
 parts={k:base.vertex_groups.new(name=k+tag) for k in ['Arm','Fore','Hand','Curl','Tip','Thumb']}
 col=me.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='POINT')
 colors=[]
 for vertex in me.vertices:
  x,y,z=vertex.co-p;x*=s;d=-z
  # The thumb pivots independently. Wrist weights span about one diameter.
  upper=ease((vertex.co.z-elbow+.084)/.172)
  hand=ease((d+.052)/.097)
  thumb=ease((-x-.051)/.051)*ease((-y+.003)/.048)*ease((d-.035)/.056)
  curl=ease((d-.106)/.079)*(1-thumb)
  tip=ease((d-.19)/.072)
  weights={'Arm':upper,'Fore':1-hand-upper,'Hand':hand-thumb-curl,'Thumb':thumb,'Curl':curl*(1-tip),'Tip':curl*tip}
  for k,a in weights.items():
   if a>.0002:parts[k].add([vertex.index],a,'REPLACE')
  # A warm flush over the knuckles, with a few light catches on the pads.
  pink=.26*exp(-((d-.182)/.043)**2)*ease((x-.009)/.048)+.13*ease((d-.232)/.046)
  c=dye(tone,'bf6b4d',pink)
  rim=.135*ease((x-.037)/.023)*ease((d-.21)/.024)
  colors.extend((*dye(c,'f0c195',rim),1.))
 col.data.foreach_set('color',colors)
 me.update();base.select_set(False)
 log('Clay hand',tag,len(me.polygons),'faces')
