"""Re-export an artist-edited .blend. Nothing in this script saves a .blend."""
from pathlib import Path
from tempfile import TemporaryDirectory
import argparse,sys,os,struct,json,bpy
here=Path(__file__).resolve().parent
src=here.parent/'blender'
root=here.parent
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('names',nargs='+',help='one or more model names, or all')
p.add_argument('--install',action='store_true',help='install validated GLBs in glb instead of qa/reexport')
opts=p.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
sys.argv=sys.argv[:sys.argv.index('--')] if '--' in sys.argv else sys.argv
sys.path.insert(0,str(here))
import studio
catalog=['may','cody','cutie','rose','rocket','heli','captain','nailong','duke']
names=catalog if opts.names==['all'] else list(dict.fromkeys(opts.names))
if set(names)-set(catalog):raise ValueError('Expected a .blend stem from '+', '.join(catalog))
dest=root/('glb' if opts.install else 'qa/reexport')
dest.mkdir(parents=True,exist_ok=True)

def read_glb(path):
 with path.open('rb') as f:
  header,version,length,n,tag=struct.unpack('<4sIII4s',f.read(20))
  assert (header,version,tag)==(b'glTF',2,b'JSON') and length==path.stat().st_size
  doc=json.loads(f.read(n))
  assert all('uri' not in b for b in doc.get('buffers',[])+doc.get('images',[]))
 return doc

def info(doc):
 return {
  'joints':set(doc['nodes'][j]['name'] for sk in doc['skins'] for j in sk['joints']),
  'actions':set(a['name'] for a in doc.get('animations',[])),
  'parts':set(o.get('extras',{}).get('part',o['name'].split('__')[0]) for o in doc['nodes'] if 'mesh' in o),
  'triangles':sum(doc['accessors'][p['indices']]['count']//3 for m in doc['meshes'] for p in m['primitives'])
 }

def collect(name):
 bpy.ops.wm.open_mainfile(filepath=str(src/(name+'.blend')),load_ui=False)
 scene=bpy.context.scene
 rigs=[o for o in scene.objects if o.type=='ARMATURE']
 if len(rigs)!=1:raise ValueError(name+' must contain one rig')
 rig=rigs[0];objects=[];mats={}
 for o in scene.objects:
  if o.type!='MESH' or not o.get('part'):continue
  if len(o.data.materials)!=1:raise ValueError('Separate this mesh by material before export: '+o.name)
  if 'Tint' not in o.data.color_attributes:raise ValueError('Missing vertex color Tint: '+o.name)
  m=o.data.materials[0]
  if not m or not m.node_tree or not m.node_tree.nodes.get('Principled BSDF'):raise ValueError('Missing Principled BSDF in '+o.name)
  mats[m.name]=m
  o.hide_render=False;o.hide_viewport=False;o.hide_select=False;o.hide_set(False)
  if not o.visible_get():raise ValueError('Unhide the collection containing '+o.name)
  objects.append(o)
 if not objects:raise ValueError(name+' has no tagged mesh')
 rig.hide_set(False);rig.hide_viewport=False;rig.hide_select=False
 for track in rig.animation_data_create().nla_tracks:track.mute=True
 rig.data.pose_position='POSE'
 g=studio.g;g.clear()
 g.update(name=name,sc=scene,rig=rig,objects=objects,materials=mats,clips={a.name:a for a in bpy.data.actions})
 studio.export()

# Validate the entire selection first. Writes are atomic and on the same volume.
with TemporaryDirectory(prefix='.roundtrip-',dir=dest) as td:
 studio.ASSETS=Path(td)
 for name in names:
  collect(name)
  path=Path(td)/(name+'.glb')
  stats=info(read_glb(path))
  old=root/'glb'/path.name
  if old.is_file():
   prev=info(read_glb(old))
   for k in ['joints','actions','parts']:
    if prev[k]-stats[k]:raise ValueError(name+' missing '+k+': '+', '.join(sorted(prev[k]-stats[k])))
  print('CHECK',name,*(k+'='+str(v if isinstance(v,int) else len(v)) for k,v in stats.items()),flush=True)
 for name in names:
  glb=name+'.glb'
  os.replace(Path(td)/glb,dest/glb)
print('REEXPORTED',len(names),dest,flush=True)
