"""Build the Story gamepad and render the 36 views for non-WebGL browsers."""
import bpy, bmesh, math, os
from pathlib import Path
from mathutils import Vector
from math import pi
out=Path(os.environ.get('STUDIO_BUILD','../studio')).resolve()
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=5
scene.cycles.use_denoising=False
scene.render.film_transparent=True
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.world=bpy.data.worlds.new('Ivory');scene.world.color=(.47,.44,.49)
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
root=bpy.data.objects.new("Studio Pad",None);scene.collection.objects.link(root)
mat={}
def shape(c,pos,size,b=.03,disk=False,angle=0):
 if c not in mat:
  m=bpy.data.materials.new(c);m.use_nodes=True
  color=tuple(((int(c[j:j+2],16)/255+.055)/1.055)**2.4 for j in (0,2,4))+(1,)
  m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=color
  mat[c]=m
 bm=bmesh.new()
 if disk:bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=32,radius1=.5,radius2=.5,depth=1)
 else:bmesh.ops.create_cube(bm,size=1)
 bmesh.ops.scale(bm,vec=size,verts=bm.verts[:])
 if b:bmesh.ops.bevel(bm,geom=[e for e in bm.edges if not disk or abs(e.verts[0].co.z-e.verts[1].co.z)<.0001],offset=b,segments=2,affect='EDGES',clamp_overlap=True)
 mesh=bpy.data.meshes.new('Pad')
 bm.to_mesh(mesh);bm.free()
 obj=bpy.data.objects.new("Key",mesh);scene.collection.objects.link(obj)
 obj.location=pos;obj.rotation_euler[2]=angle
 obj.data.materials.append(mat[c]);obj.parent=root
 return obj
def key(c,x,y,z,r,h,b=.03):return shape(c,(x,y,z),(r,r,h),b,True)
dark='1b2033';black='0d111f';grey='665a61';white='ffecd0';orange='ff5621'
shape('a69b93',(0,0,-.18),(4.19,2.064,.466),.22)
shape(dark,(0,0,-.005),(4.189,2.068,.135),.062)
shape('ffe5be',(0,0,.209),(4.236,2.105,.46),.214)
shape(dark,(0,0,.428),(3.862,1.737,.065),.028)
for x in [-1.261,1.26]:
 key('38384a',x,-.031,.473,1.283,.068)
 key(black,x,-.031,.509,1.182,.05)
for w,h in [(.323,.996),(.993,.325)]:
 shape('534c52',(-1.26,-.03,.59),(w,h,.205),.039)
 shape('232436',(-1.26,-.03,.659),(w,h,.123),.03)
key('3d3a49',-1.26,-.03,.725,.187,.014,.004)
for i,(x,y,c) in enumerate([(.947,-.196,orange),(1.523,.113,orange)]):
 key('613128',x,y,.572,.545,.127)
 key(c,x,y,.664,.509,.164,.057)
 key('f5784a',x,y,.746,.303,.011,.003)
for i,c in enumerate(['f16732','ffac48','69c3af']):
 shape(c,(0,.68-i*.127,.468),(.985,.071,.022),.007)
shape('fff3df',(0,.12,.491),(.87,.253,.065),.03)
for i in range(5):
 shape(dark,(-.287+i*.143,.124,.528),(.073,.144,.014),.003,False,-.251)
for x in [-.22,.22]:shape('f1d9b7',(x,-.391,.535),(.312,.103,.148),.042,False,.22)
for x in [-1.31,1.31]:shape(dark,(x,.997,.058),(1.23,.29,.361),.103)
for x in [-1.684,1.684]:
 for y in [-.671,.671]:key(grey,x,y,-.421,.127,.038,.01)
shape('907975',(0,0,-.419),(1.548,.893,.057),.022)
for i in range(6):shape(dark,(0,.277-i*.106,-.447),(.979,.038,.031),.012)
shape(orange,(0,-1.027,.214),(.885,.092,.078),.027)
bpy.ops.object.select_all(action='DESELECT')
for o in list(root.children):o.select_set(True)
bpy.context.view_layer.objects.active=root.children[0]
bpy.ops.object.join()
root.rotation_euler=(pi/2-.258,-.161,.274)
bpy.ops.export_scene.gltf(filepath=str(out/'pad.glb'),export_format='GLB',export_yup=True,export_tangents=False,export_texcoords=False)
def area(p,hue,watts):
 l=bpy.data.lights.new('softbox','AREA');l.energy=watts;l.shape='DISK';l.size=4;l.color=hue
 o=bpy.data.objects.new("Light",l);scene.collection.objects.link(o);o.location=p;o.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler()
area((-3,-5,6),(1,.87,.74),667);area((4,-4,3),(.64,.79,1),492);area((2.5,3,2),(1,.37,.119),584)
camera=bpy.data.cameras.new("Camera")
cam=bpy.data.objects.new('Camera',camera);scene.collection.objects.link(cam);scene.camera=cam
cam.location=(0,-9,0);cam.rotation_euler=(pi/2,0,0);camera.lens=63.6
for j in range(36):
 root.rotation_euler[2]=.274+2*pi*j/36
 scene.render.resolution_x=scene.render.resolution_y=600 if not j else 320
 scene.cycles.samples=12 if not j else 4
 scene.render.filepath=str(out/('pad-'+str(j)+'.png'))
 bpy.ops.render.render(write_still=True)
