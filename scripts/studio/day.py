"""Diffuse morning pass. Keep mesh order and UVs identical to the night pass."""
bg.inputs['Strength'].default_value=.72
bg.inputs['Color'].default_value=(.32,.56,.94,1)
for o in scene.objects:
 if o.type!='LIGHT':continue
 if o.name in ('floor lamp','amber','orange shelf','shelf','garland','monitor bounce','screen'):o.data.energy*=.16
 elif o.name=='window':
  o.data.energy=924;o.data.color=(1,.86,.62)
 elif o.name=='skylight':
  o.data.energy=1620;o.data.color=(.80,.92,1)
 elif o.name=='left wash':
  o.data.energy=640;o.data.color=(.58,.77,1)
 elif o.name=='last light':
  o.data.energy=969;o.data.color=(1,.74,.45)
 elif o.name=='front':
  o.data.energy=554;o.data.color=(1,.94,.84)
light('daylight',(-4.18,.86,4.46),(1,.77,.47),397,1.06,(-2,-4,-.4))
light('sunroom',(1.8,-9.26,5.56),(1,.76,.47),1398,2.5,(-2,-3,.46))
scene.view_settings.exposure=.84
