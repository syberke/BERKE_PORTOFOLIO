"""Bake two atlases using diffuse lighting and emissive colour, then write
triangle lists for the Meshopt packing stage. Run through room.py -- bake.
"""
def join_objects(name):
 bpy.ops.object.select_all(action='DESELECT')
 selected=[o for o in scene.objects if o.type=='MESH' and o.name.startswith(name)]
 for obj in selected:obj.select_set(True)
 bpy.context.view_layer.objects.active=selected[0]
 bpy.ops.object.join()
 mesh=selected[0].data
 uv=mesh.uv_layers.new(name='Lightmap',do_init=False)
 mesh.uv_layers.active=uv;uv.active_render=True
 bpy.ops.object.mode_set(mode='EDIT')
 bpy.ops.mesh.select_all(action='SELECT')
 bpy.ops.uv.smart_project(angle_limit=rad(72),island_margin=.00151,margin_method='FRACTION',rotate_method='AXIS_ALIGNED_Y',area_weight=.45)
 bpy.ops.object.mode_set(mode='OBJECT')
 return selected[0]
def bake(obj,name,res,samples):
 bpy.ops.object.select_all(action='DESELECT')
 obj.select_set(True)
 bpy.context.view_layer.objects.active=obj
 mesh=obj.data;uv=mesh.uv_layers.get('Lightmap')
 mesh.uv_layers.active=uv
 mesh.calc_loop_triangles()
 print(name, len(mesh.loop_triangles),'triangles',flush=True)
 with (out/(name+'.bin')).open('wb') as raw:
  for tri in mesh.loop_triangles:
   for idx in tri.loops:
    x,y,z=mesh.vertices[mesh.loops[idx].vertex_index].co
    s,t=uv.data[idx].uv
    raw.write(struct.pack('<5f',x,z,-y,s,1-t))
 tex=bpy.data.images.new(name,width=res,height=res,float_buffer=True,alpha=False)
 tex.colorspace_settings.name='Linear Rec.709'
 for material in set(mesh.materials):
  nodes=material.node_tree.nodes
  n=nodes.new("ShaderNodeTexImage");n.image=tex;nodes.active=n
 scene.cycles.samples=samples
 scene.cycles.use_adaptive_sampling=False
 scene.cycles.max_bounces=2
 scene.render.bake.use_clear=True
 scene.render.bake.use_pass_emit=True
 scene.render.bake.use_pass_diffuse=True
 scene.render.bake.use_pass_glossy=False
 scene.render.bake.use_pass_transmission=False
 scene.render.bake.use_pass_direct=True
 scene.render.bake.use_pass_indirect=True
 scene.render.bake.use_pass_color=True
 bpy.ops.object.bake(type='COMBINED',pass_filter={'DIFFUSE','EMIT','DIRECT','INDIRECT','COLOR'},margin=2,margin_type='EXTEND',uv_layer='Lightmap')
 tex.save_render(str(out/(name+'.png')),scene=scene)
 print("Saved atlas",name,flush=True)
sets=[join_objects(g) for g in ['shell','objects']]
for g,o in zip(['shell','objects'],sets):
 bake(o,g,int(os.environ.get("RES","2048")),int(os.environ.get("RAYS","8")))
