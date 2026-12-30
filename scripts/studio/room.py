"""Build the original studio, its lighting and the UV lightmap for the site.
Run from the repository root with Blender 4.3. See README for the pipeline.
"""
import bpy, bmesh, math, os, random, sys, struct
from mathutils import Vector, Euler
from math import pi, sin, cos, radians as rad
from pathlib import Path
random.seed(41)
R = random.uniform
out = Path(os.environ.get('STUDIO_BUILD', '../studio')).resolve()
out.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.device='CPU'
scene.cycles.samples=6
scene.cycles.max_bounces=3
scene.cycles.diffuse_bounces=2
scene.cycles.use_denoising=False
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.world=bpy.data.worlds.new('Midnight')
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes.get("Background")
bg.inputs['Color'].default_value=(.082,.088,.19,1)
bg.inputs['Strength'].default_value=.31
scene.view_settings.view_transform="AgX"
scene.view_settings.look="AgX - Medium High Contrast"
scene.view_settings.exposure=.38
ink='131123';shadow='211d31';walnut='8b4732';oak='c67746';sand='efcb9d';ivory='fff0c5'
orange='fd552b';red='be3534';rose='fd7f86';navy='203456';sea='237c8b';green='4d9963';yellow='ffc235'
materials={}
def tone(key):
 if key in materials:return materials[key]
 col,_,intensity=key.partition(':')
 color=tuple(((int(col[j:j+2],16)/255+.055)/1.055)**2.4 for j in (0,2,4))+(1,)
 m=bpy.data.materials.new(key);m.use_nodes=True
 shader=m.node_tree.nodes.get("Principled BSDF")
 shader.inputs['Base Color'].default_value=color
 shader.inputs['Roughness'].default_value=.62
 if intensity:
  shader.inputs['Emission Color'].default_value=color
  shader.inputs['Emission Strength'].default_value=float(intensity)
 materials[key]=m
 return m
group="shell"
action=""
def rig(name=""):
 global action
 action=name
def obj(mesh,color,loc,angles=(0,0,0)):
 o=bpy.data.objects.new(group+("__"+action if action else ""),mesh)
 scene.collection.objects.link(o)
 o.location=loc;o.rotation_euler=angles
 # Keep a warm ambient term on fur hidden by the resting paw.
 if action in {"head","body","paw","earL","earR","tail","tongue","mouth"} and ":" not in color:
  color+=":0.43"
 o.data.materials.append(tone(color))
 return o
def geo(bm,c,p,dim,r=(0,0,0),bevel=0,smooth=False):
 bmesh.ops.scale(bm,vec=dim,verts=bm.verts[:])
 if bevel:
  bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bevel,segments=2,affect='EDGES',clamp_overlap=True)
 mesh=bpy.data.meshes.new('Studio')
 bm.to_mesh(mesh);bm.free()
 if smooth:
  for f in mesh.polygons:f.use_smooth=True
 return obj(mesh,c,p,r)
def box(c,x,y,z,w,d,h,b=0,r=(0,0,0)):
 bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
 return geo(bm,c,(x,y,z),(w,d,h),r,b)
def cylinder(c,x,y,z,a,h,r=(0,0,0),top=None,n=20):
 bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=n,radius1=a,radius2=a if top is None else top,depth=h)
 return geo(bm,c,(x,y,z),(1,1,1),r)
def ball(c,x,y,z,w,d,h,r=(0,0,0),n=12):
 bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=n,v_segments=max(6,n//2),radius=.5)
 return geo(bm,c,(x,y,z),(w,d,h),r,0,True)
def wire(c,pts,width):
 curve=bpy.data.curves.new('Cable','CURVE');curve.dimensions='3D'
 curve.resolution_u=4;curve.bevel_depth=width;curve.bevel_resolution=0
 spline=curve.splines.new('BEZIER');spline.bezier_points.add(len(pts)-1)
 for co,p in zip(pts,spline.bezier_points):
  p.co=co;p.handle_left_type='AUTO';p.handle_right_type='AUTO'
 return obj(curve,c,(0,0,0))
def front(c,x,y,z,a,h=.04,n=20):
 return cylinder(c,x,y,z,a,h,(pi/2,0,0),n=n)
fontdir=Path('/usr/share/fonts/truetype/artifacts')
def font(path):
 p=fontdir/path
 return bpy.data.fonts.load(str(p)) if p.exists() else bpy.data.fonts.get("Bfont")
display=font('bebas-neue/BebasNeue_400Regular.ttf')
mono=font('dm-mono/DMMono_400Regular.ttf')
def lettering(msg,c,x,y,z,size,face=display):
 curve=bpy.data.curves.new('Type','FONT');curve.body=msg;curve.align_x='CENTER';curve.align_y='CENTER'
 curve.font=face;curve.size=size;curve.resolution_u=2;curve.fill_mode='FRONT'
 return obj(curve,c,(x,y,z),(pi/2,0,0))
def picture(file,x,y,z,w,h,power=.8):
 # Existing project artwork is placed on a real poster plane in the scene.
 bm=bmesh.new();bmesh.ops.create_grid(bm,x_segments=1,y_segments=1,size=.5)
 o=geo(bm,ink,(x,y,z),(w,h,1),(pi/2,0,0));o.data.materials.clear()
 layer=o.data.uv_layers.new(name="Print")
 for i,loop in enumerate(o.data.loops):
  v=o.data.vertices[loop.vertex_index].co
  layer.data[i].uv=((.69+v.x/w*.359) if file.endswith('coast.webp') else (v.x/w+.5),v.y/h+.5)
 m=bpy.data.materials.new(file);m.use_nodes=True
 nodes=m.node_tree.nodes;links=m.node_tree.links
 shader=nodes.get('Principled BSDF')
 tex=nodes.new('ShaderNodeTexImage')
 tex.image=bpy.data.images.load(os.path.abspath('public/'+file),check_existing=True)
 uv=nodes.new('ShaderNodeUVMap');uv.uv_map='Print'
 links.new(uv.outputs[0],tex.inputs['Vector'])
 for s in ['Base Color','Emission Color']:links.new(tex.outputs[0],shader.inputs[s])
 shader.inputs['Emission Strength'].default_value=power
 o.data.materials.append(m)
def light(name,p,hue,power,radius,target=None):
 l=bpy.data.lights.new(name,'AREA' if target else 'POINT')
 l.energy=power;l.color=hue
 if target:l.shape='DISK';l.size=radius
 else:l.shadow_soft_size=radius
 o=bpy.data.objects.new(name,l);scene.collection.objects.link(o);o.location=p
 if target:o.rotation_euler=(Vector(target)-Vector(p)).to_track_quat('-Z','Y').to_euler()
def plant(x,y,z,s):
 def v(X,Y,Z):return (x+s*X,y+s*Y,z+s*Z)
 cylinder('b55736',*v(0,0,.246),.246*s,.477*s,top=.32*s)
 cylinder('f79e60',*v(0,0,.47),.339*s,.086*s)
 cylinder('2f1f26',*v(0,0,.51),.292*s,.026*s)
 for j in range(17):
  a=j*2.4
  tilt=R(.26,1.3)
  length=R(.62,1.26)
  dv=Vector((sin(tilt)*cos(a),sin(tilt)*sin(a),cos(tilt)))
  p=v(dv.x*length*.45,dv.y*length*.45,.5+dv.z*length*.45)
  ball(random.choice(['257648','5ca54c','398963','95bf6f']),*p,.25*s,.075*s,length*s,(0,tilt,a),8)
def books(x,y,z,count,scale=1):
 for i in range(count):
  w=R(.09,.215)*scale;h=R(.57,.91)*scale
  c=random.choice([orange,orange,ink,ivory,navy,sea,red,yellow,green])
  box(c,x+w/2,y,z+h/2,w,.46*scale,h,.013)
  for t in [.13,.79,.85]:
   box(ink if c==ivory else ivory,x+w/2,y-.234*scale,z+h*t,w*.73,.009,.019*scale)
  x+=w+.009
def stack(x,y,z,n):
 for i in range(n):
  h=R(.073,.15)
  c=[navy,orange,ivory,green,yellow][i%5]
  box(c,x+R(-.055,.055),y,z+h*.5,1.09,.7,h,.014)
  box(sand,x+.021,y-.352,z+h*.5,.882,.006,h*.58)
  z+=h+.007
 return z
# Shell, window, desk and peripherals, in metres. Blender Z maps to Three Y.
# Open front and right wall section for an unobstructed view of the loft.
box('363c68',0,1.77,3.236,17.6,.42,8.55,.045)
box('2a355c',-8.604,-4.17,3.24,.39,11.92,8.55,.048)
box('501f31',0,-4.21,-1.32,17.62,12.31,.63,.08)
box('271a37',0,-4.21,-1.65,17.4,12.09,.22,.06)
box('b85b39',0,-10.374,-1.156,17.54,.04,.078,.01)
for x in [-4.24,4.24]:
 box('6d3625',x,0,-.527,1.68,2.95,1.073,.04)
 for j in range(2):
  box(walnut,x,-1.488,-.272-.415*j,1.58,.069,.39,.018)
  box(ink,x,-1.54,-.232-.415*j,.377,.076,.066,.023)
box('ad5d37',0,-.066,1.23,10.48,3.29,.154,.051)
box('573041',0,-1.60,1.126,10.27,.126,.12,.02)
for x in [-4.24,4.24]:
 box('572e2b',x,0,.572,1.68,2.95,1.15,.051)
 for j in range(3):
  box(walnut,x,-1.488,.178+.38*j,1.58,.069,.346,.018)
  box(ink,x,-1.54,.22+.38*j,.377,.076,.067,.023)
for j in range(7):
 box('85412d',0,1.53-j*.457,1.308,10.32,.011,.005)
# A luminous inset window, a few distant towers and open blinds.
box(ink,-3.59,1.485,3.824,4.02,.15,4.50,.024)
picture('media/coast.webp',-3.61,1.391,3.80,3.78,4.27,.67)
for j in range(19):
 x=-5.36+j*.198;h=R(.26,.99)
 box('383959',x,1.339,1.68+h*.5,.204,.059,h)
 for k in range(3):
  if random.random()>.26:box('ffaa53:2',x+.04,1.30,1.83+k*h*.25,.047,.02,.05)
for x in [-5.49,-3.64,-1.69]:box('251c32',x,1.28,3.84,.087,.203,4.45)
for z in [1.70,3.43,5.97]:box('251c32',-3.59,1.27,z,3.87,.18,.075)
box('83412c',-3.59,1.22,1.644,4.045,.43,.116,.026)
rig('blinds')
for i in range(8):
 box(shadow,-3.59,1.084,5.87-i*.149,4.0,.208,.045,.012,(.21,0,0))
rig('')
for x in [-5.04,-1.943]:box(sand,x,1.054,5.36,.019,.02,1.131)
wire(ink,[(-1.941,1.04,5.821),(-1.954,.994,4.451),(-1.921,1,3.913)],.009)
ball(orange,-1.921,1,3.872,.055,.056,.113)
# Graphic prints and work wall.
box(ink,-.515,1.47,4.466,1.89,.107,2.22,.027)
box('f6542a:0.27',-.515,1.409,4.466,1.796,.023,2.133)
front('342445',-.531,1.387,4.438,.604,.016,40)
for j in range(8):
 box('ff552b:0.32',-.528,1.374,4.411-j*.086,1.32,.009,.014+j*.005)
lettering('LATE SHIFT','ffdeb0:0.52',-.522,1.354,5.171,.499)
rig('photo')
box('d7ccb0',.972,1.499,4.663,.93,.03,1.276)
picture('portfolio/profile.webp',.965,1.476,4.729,.826,.984,.45)
lettering("ID.  001",ink,.952,1.441,4.116,.109,mono)
rig('')
for x in [-.979,.851,1.184]:
 box('e5ac76',x,1.401,5.303 if x>0 else 5.613,.246,.012,.078,0,(.0,.19,.0))
# Right shelf and records.
for z in [2.862,4.366]:
 box(oak,3.569,1.03,z,3.661,.943,.132,.025)
 for x in [2.1,4.984]:box(ink,x,1.393,z-.24,.082,.176,.498)
 box("ff902f:2.45",3.612,.66,z-.076,3.295,.033,.022)
rig('books')
books(1.891,1.05,2.934,8,1.09)
rig('')
stack(4.495,1.021,2.934,3)
plant(4.846,.963,4.435,.961)
books(3.30,1.074,4.434,6,.926)
box(shadow,2.542,1.10,4.908,1.09,.54,.92,.054)
rig('vinyl')
front(ink,2.542,.816,4.909,.396,.058,36)
front('773f51',2.542,.777,4.91,.292,.044,36)
front('fc6326:0.45',2.542,.731,4.91,.134,.056)
rig('trophy')
# Trophies and small plant.
cylinder(ink,3.488,.985,3.012,.248,.158)
cylinder('ffd462',3.488,.985,3.216,.062,.319)
cylinder('ffcc49',3.488,.985,3.52,.113,.397,top=.29)
for dx in [-1,1]:
 wire('ffb340',[(3.488+dx*.217,.985,3.647),(3.488+dx*.392,.985,3.676),(3.488+dx*.4,.985,3.484),(3.488+dx*.139,.985,3.423)],.024)
rig('plant')
plant(-4.44,.793,1.309,1.397)
rig('')
# Cabling and soft desk mat.
box('232131',.018,-.59,1.332,4.531,1.79,.041,.018)
box('433749',.018,-.59,1.356,4.454,1.691,.011)
for s in [-1,1]:
 wire(ink,[(.22*s,.97,1.382),(1.634*s,.838,1.357),(2.436*s,.55,1.396),(2.65*s,.938,1.341)],.023)
# Vintage terminal and keyboard.
group='objects'
box('c29f79',0,.369,1.567,2.629,1.512,.418,.087)
box('eace9a',0,-.396,1.571,2.471,.073,.345,.043)
for i in range(11):box('78504a',-.988+i*.073,-.44,1.536,.041,.017,.134,.004)
box(ink,.693,-.443,1.581,.633,.031,.065,.01)
box('f95436:1',1.112,-.461,1.616,.055,.03,.055,.01)
box('816252',0,.45,1.832,1.624,.954,.162,.041)
box('c8b89d',0,.516,2.801,2.36,1.393,1.945,.172)
box('f9ddab',0,-.116,2.82,2.478,.37,1.99,.151)
box('927a66',0,-.295,2.866,2.209,.127,1.628,.056)
box('3c3643',0,-.353,2.876,2.079,.139,1.513,.061)
box('172b44:0.8',0,-.411,2.879,1.955,.088,1.386,.043)
for j in range(3):box([orange,yellow,sea][j],-.965+j*.058,-.301,1.976,.046,.025,.082,.005)
lettering("B / 01",shadow,-.617,-.319,1.971,.087,mono)
front('a46343',.945,-.306,1.972,.064)
front('ff9c33:3.5',.945,-.332,1.972,.026)
# The monitor surface receives an animated desktop in the browser.
lettering("BERKE","ffe6b6:2.3",0,-.472,2.94,.574)
lettering("PRESS START","f77c40:3.7",0,-.476,2.622,.098,mono)
for x in [-.861,.861]:
 for z in [2.316,3.425]:
  box('60cccb:2',x,-.473,z,.056,.012,.016)
  box('60cccb:2',x,-.473,z,.015,.012,.061)
for s in (-1,1):
 x=s*1.61
 box(ink,x,.387,1.986,.546,.642,1.253,.059)
 box('51354a',x,.055,1.998,.47,.05,1.092,.023)
 for z,a in [(1.794,.192),(2.314,.125)]:
  front(ink,x,.018,z,a)
  front('6c4746',x,-.011,z,a*.757)
  front(ink,x,-.04,z,a*.37)
box('957765',-.258,-.976,1.422,2.21,.679,.121,.049)
rig('keys')
for j in range(4):
 for i in range(14):
  if j==3 and 3<i<10:continue
  w=.834 if i==4 and j==3 else .132
  x=-1.222+i*.148+(w-.132)/2
  col=orange if (i==0 and j==0) or (i==13 and j==2) else ('b39784' if i in (0,13) else ivory)
  box(col,x,-.749-j*.151,1.519,w,.136,.089,.019)
rig('')
wire(ink,[(1.25,-1.01,1.443),(1.209,-.58,1.434),(1.371,-.236,1.396),(1.057,.256,1.365)],.02)
ball(sand,1.291,-1.086,1.484,.372,.511,.217)
box(shadow,1.291,-1.004,1.585,.035,.09,.042)
# Amber lamp, flexible neck, games console and controller.
cylinder(orange,-2.905,.414,1.393,.477,.159)
cylinder('ffc274:0.5',-2.905,.414,1.483,.426,.032)
wire('592638',[(-2.88,.409,1.52),(-3.101,.55,2.626),(-2.68,.43,3.41),(-2.592,.209,3.536)],.061)
rig('lamp')
cylinder('fb5720',-2.592,.193,3.218,.627,.536,top=.226,n=32)
cylinder('ffb34f:4',-2.592,.193,2.939,.622,.056,n=32)
ball('ffdd96:5',-2.592,.193,2.898,.284,.285,.196)
rig('')
front(ink,-2.905,-.027,1.42,.058)
box('424059',-2.948,-.614,1.483,1.49,.96,.284,.069)
box(sand,-2.948,-.614,1.631,1.477,.94,.18,.048)
box(shadow,-2.948,-.647,1.725,1.041,.134,.044,.014)
rig('cart')
box('454064',-2.895,-.626,1.921,.721,.162,.558,.048)
box('ed6744',-2.895,-.717,1.956,.54,.017,.353)
lettering("BITS","fff1b3:0.55",-2.895,-.734,1.96,.262)
rig('')
for x in [-3.441,-3.222]:box(orange,x,-.955,1.762,.152,.108,.072,.019)
wire(ink,[(-2.692,-1.07,1.518),(-2.426,-1.348,1.367),(-2.196,-1.563,1.354),(-1.975,-1.344,1.413)],.018)
box(shadow,-1.84,-1.17,1.469,.817,.415,.153,.074,(0,0,-.12))
box(sand,-2.04,-1.148,1.555,.202,.063,.04)
box(sand,-2.04,-1.148,1.555,.063,.202,.04)
for j in range(2):cylinder([red,orange][j],-1.639+j*.117,-1.222+j*.037,1.563,.054,.036,n=12)
# Landline and a coiled cord.
box(red,2.788,-.64,1.554,1.184,.93,.429,.129)
box(orange,2.788,-.628,1.693,1.067,.827,.264,.095)
for i in range(3):
 for j in range(3):box(ivory,2.643+i*.151,-.699-j*.109,1.848,.123,.082,.051,.019)
rig('phone')
box(red,2.788,-.309,1.981,1.176,.3,.205,.097)
for dx in [-.482,.482]:ball(orange,2.788+dx,-.334,1.934,.363,.44,.392)
rig('')
wire('b02e38',[(3.322,-.2,1.938),(3.525,-.551,1.817),(3.53,-1.032,1.506),(3.356,-1.333,1.373),(2.866,-1.228,1.375),(2.892,-1.052,1.49)],.037)
stack(4.241,-.377,1.312,4)
plant(4.35,-.49,1.82,.91)
# Desktop mug, pencils, floppy disks and cork board notes.
cylinder(sea,2.59,.609,1.607,.25,.574,top=.287)
cylinder('4e2834',2.59,.609,1.891,.26,.031)
for i in range(7):
 cylinder([orange,sand,yellow,red,navy][i%5],2.59+R(-.161,.161),.61+R(-.12,.12),2.055,.025,R(.701,1.12),(R(-.2,.2),R(-.24,.24),0),n=7)
rig('floppy')
for j in range(3):
 x=-4.43+j*.132;y=-.685-j*.138;z=1.357+j*.044
 box([orange,sea,ink][j],x,y,z,.698,.674,.042,.011)
 box(sand,x,y-.094,z+.023,.53,.297,.01)
 box('8a8a96',x,y+.228,z+.024,.347,.206,.012)
rig('')
for i,c in enumerate([yellow,rose,sea]):
 box(c,.871+.333*i,1.444,3.762+.066*i,.294,.019,.268,.002,(0,.13*(i-1),0))
exec((Path(__file__).with_name('loft.py')).read_text())
# Soft, warm task lighting and cool dusk reflected in the back wall.
light('window',(-3.44,.94,3.94),(.34,.46,1),284,3.21,(.14,-1,1.31))
light('amber',(-2.6,.127,2.714),(1,.284,.057),132,.44)
light('screen',(0,-.673,2.833),(.27,.60,1),54,1.305,(0,-1.6,1.24))
light('orange shelf',(3.415,.584,2.61),(1,.183,.035),68,1.57,(3.2,.95,1.28))
light('shelf',(3.36,.711,4.051),(1,.371,.141),49,1.54,(3.24,1.31,2.94))
light('rim',(2.411,-1.867,5.095),(.44,.46,1),215,3.04,(2.861,.713,2.014))
light('front',(-1,-4.26,4.819),(1,.685,.483),156,4.12,(0,.222,2.142))
light('monitor bounce',(.023,.985,3.889),(1,.164,.042),38,.527)
if "day" in sys.argv:exec((Path(__file__).with_name("day.py")).read_text())
if "vista" in sys.argv:exec((Path(__file__).with_name("vista.py")).read_text())
# Normalize transforms and convert curves once for repeatable mesh export.
bpy.ops.object.select_all(action='DESELECT')
for ob in list(scene.objects):
 if ob.type in {'MESH','CURVE','FONT'}:
  ob.select_set(True);bpy.context.view_layer.objects.active=ob
bpy.ops.object.convert(target='MESH')
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
camdata=bpy.data.cameras.new("Desk")
cam=bpy.data.objects.new("Studio camera",camdata)
scene.collection.objects.link(cam);scene.camera=cam
def photo(name,eye,focus,lens,w,h,samples):
 cam.location=eye;cam.rotation_euler=(Vector(focus)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
 camdata.lens=lens
 scene.render.resolution_x=w;scene.render.resolution_y=h;scene.cycles.samples=samples
 scene.render.filepath=str(out/(name+'.png'))
 bpy.ops.render.render(write_still=True)
if 'bake' in sys.argv:
 exec((Path(__file__).with_name('bake.py')).read_text())
elif 'posters' in sys.argv:
 photo("studio",(8.4,-23.6,15.6),(-.72,-4,1.58),27.7,1700,1050,16)
 photo("entrance",(-4.03,-6.42,3.73),(-1.64,.04,2.70),28.56,1680,1020,20)
else:
 photo("study",(8.4,-23.6,15.6),(-.72,-4,1.58),27.7,1160,742,4)
