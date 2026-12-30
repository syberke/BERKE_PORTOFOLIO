"""East wall, roof window, astronomy station and ceiling for first-person views.
The plane behind the glass receives a high-resolution, time-dependent sky at runtime.
"""
group="vista"
rig()
# The cutaway view never draws this second GLB.
box('303957',8.86,-4.35,3.21,.33,12.36,8.49)
box('353455',0,-10.44,3.21,17.72,.27,8.48)
box('343253',0,-4.27,7.607,17.64,12.51,.316)
for j in range(6):
 x=-8.13+j*3.34
 box('572e38',x,-4.29,7.324,.20,12.09,.24)
for y in [-.36,-9.88]:
 box('482c3c',.14,y,7.183,17.1,.29,.22)
box('ff9947:3.4',8.59,-4.37,7.04,.052,11.82,.045)
box('ff9947:3.4',0,-10.15,7.04,17.18,.05,.045)
for j in range(14):
 box('684143',-8.09+j*1.239,-10.22,.49,1.216,.144,2.84)
 box('804540',8.62,-9.68+j*.8,.52,.094,.785,2.93)
box(oak,0,-10.147,1.968,17.46,.25,.125,.018)
box(oak,8.546,-4.26,1.968,.17,11.92,.125,.018)
for x in [-8.19,8.51]:box(walnut,x,-10.021,3.23,.18,.21,8.31)
# Observation bay. The light from the sill pools on the wood and folded curtains.
box(ink,-.251,-10.141,3.635,9.69,.25,5.926)
box('506ba4:0.42',-.251,-9.992,3.636,9.336,.039,5.667)
for x in [-4.968,-2.808,2.329,4.48]:box('442b39',x,-9.815,3.645,.105,.162,5.649,.009)
for z in [.81,5.377,6.455]:box('452738',-.25,-9.821,z,9.55,.16,.113,.008)
for x in [-3.81,3.43]:
 for j in [0,1]: box('996656',x,-9.74,2.749+j*.061,1.9,.032,.027)
box('c37c46',-.245,-9.747,.76,10.03,.994,.156,.03)
box('ffb051:2.8',-.25,-9.404,.662,9.76,.03,.062)
box('e99e50',-.179,-9.64,6.662,11.76,.125,.125,.021)
for side in [-1,1]:
 rig('drapeL' if side<0 else 'drapeR')
 for j in range(8):
  x=-.239+side*(4.254+j*.171)
  box('a75947' if j%2 else 'e99664',x,-9.553-.116*(j%2),3.166,.282,.254,6.869,.12,(0,.022*side*(4-j),0))
  cylinder('dfa75d',x,-9.64,6.605,.085,.221,n=9)
 rig()
plant(-3.932,-9.531,.838,.898)
plant(3.62,-9.671,.838,1.302)
stack(2.55,-9.628,.841,4)
# Hand-cut paper sequence, projected over a ribbon
for groupx in [-6.63,6.331]:
 rig("gallery" if groupx>0 else "")
 box('482839',groupx,-10.03,4.36,2.46,.19,3.154,.031)
 box('cb7c51',groupx,-9.915,4.36,2.32,.05,3.02,.012)
 for n in range(4):
  x=groupx+(-.516 if n%2 else .541)
  z=3.79+n//2*1.149+R(-.099,.073)
  box(ivory,x,-9.864,z,.87,.045,1.067,.013,(0,.095*(n-2),0))
  box([navy,green,orange,'df8c4a'][n],x,-9.825,z+.043,.704,.038,.776,.012,(0,.095*(n-2),0))
  front([sand,yellow,ink,navy][n],x,-9.797,z+.11,.248,.03)
  ball('ffe290:1.22',x,-9.765,z+.492,.138,.118,.138)
rig()
# Brass telescope pointed through the window. The eyepiece faces the room.
cx=.714;cy=-8.164
for i in range(3):
 a=2*pi*i/3
 wire('af6740',[(cx,cy,2.41),(cx+.53*cos(a),cy+.53*sin(a),.912),(cx+1.17*cos(a),cy+1.17*sin(a),-.866)],.083)
 cylinder(shadow,cx+1.17*cos(a),cy+1.17*sin(a),-.831,.127,.146,n=10)
cylinder('d5a043',cx,cy,2.312,.267,.242)
cylinder('51404a',cx,cy,2.619,.124,.544)
rig('scope')
yaw=-.779
axis=Vector((.664,-.499,.558)).normalized()
rot=axis.to_track_quat('Z','Y').to_euler()
for p,r,h,col in [(0,.332,2.178,ivory),(1.091,.379,.299,ink),(.826,.351,.071,'f2a138'),(-.819,.345,.068,orange),(-1.08,.289,.152,ink),(-1.315,.13,.391,'cc8c4f'),(-1.58,.176,.165,ink),(-1.694,.116,.071,'6ba3bd:1.88'),(.032,.354,.289,'604043'),(1.25,.296,.027,'5caadb:2.6')]:
 cylinder(col,*(Vector((cx,cy,3.04))+p*axis),r,h,rot,n=24)
rig()
# A small hanging orrery and a hand-built model rocket on the storage bench.
cylinder(ink,-2.94,-7.623,6.693,.021,1.436)
rig('orbits')
for j in range(5):
 a=2*pi*j/5; x=-2.94+1.27*cos(a); y=-7.623+1.27*sin(a)
 z=5.034+.377*cos(3*a)
 wire('cea761',[(-2.94,-7.623,6.036),(x,y,6.036)],.025)
 cylinder('f1bb65',x,y,3.018+z/2,.011,6.036-z,n=7)
 ball(['eb7942','518bba','faca7d','e9594a','91be9a'][j],x,y,z,.4,.4,.4)
 if j==2:cylinder('fed08d',x,y,z,.413,.025,(.3,0,.12),n=26)
ball('ffb455:2.65',-2.94,-7.623,5.96,.741,.741,.741,n=16)
rig()
box('88432c',7.771,-5.831,.12,1.66,3.674,2.115,.082)
box(oak,7.721,-5.831,1.26,1.811,3.886,.173,.039)
for i in range(3):
 box(walnut,6.907,-5.872,.111+i*.58-.571,.055,3.395,.526,.015)
 for y in [-5.077,-6.597]:box('e7a356',6.834,y,.111+i*.58-.571,.096,.461,.083,.019)
rig('rocket')
cylinder(sand,7.52,-6.87,2.124,.265,1.283,n=16)
cylinder('f85a36',7.52,-6.87,3.014,.269,.51,top=.026)
for a in [0,2*pi/3,4*pi/3]:
 box(red,7.52+.257*cos(a),-6.87+.257*sin(a),1.623,.405,.143,.487,.043,(0,-.28,a))
cylinder(sea,7.264,-6.87,2.4,.131,.061,(0,pi/2,0))
rig()
# Wooden radio with grille and knobs.
box('c67439',7.721,-5.06,1.948,1.068,1.881,1.203,.124)
box('492a32',7.16,-5.06,1.942,.091,1.715,1.036,.07)
for i in range(11):box('de9f62',7.061,-5.738+i*.086,1.941,.061,.032,.895)
box('e6c980:1.4',7.081,-4.571,2.175,.045,.553,.288)
rig('dial')
for y in [-4.719,-4.398]:
 cylinder(ink,7.035,y,1.759,.124,.172,(0,pi/2,0))
 box(sand,6.946,y,1.83,.018,.025,.098)
box(red,7.019,-4.713,2.181,.044,.045,.212)
rig()
# Star chart over the console
box(oak,8.508,-5.149,4.76,.226,4.67,3.27,.034)
box('142649',8.37,-5.149,4.76,.09,4.496,3.075)
for i in range(86):
 size=R(.018,.069)
 ball(random.choice(['ffdc92:2','d2d8ff:1.9']),8.317,R(-7.185,-3.056),R(3.326,6.167),size,size,size,n=6)
for j in range(4):
 pts=[]
 for i in range(6):
  y=-6.72+j*.952+R(-.49,.49);z=3.658+.42*i
  ball('ffc07a:2',8.256,y,z,.083,.083,.083)
  pts.append((8.279,y,z))
 wire('7997c6:1',pts,.009)
# warm string lighting
cord=[]
for i in range(34):
 x=-7.92+i*.48
 z=6.799-.53*abs(sin(i*pi/11))
 cord.append((x,-9.229,z))
 if i%2==0:
  cylinder(ink,x,-9.229,z-.074,.043,.137,n=7)
  ball('ffbb58:7',x,-9.229,z-.187,.157,.157,.234,n=9)
wire(ink,cord,.017)
light('dusk',(0,-9.364,4.3),(.34,.4,1),430,4.9,(0,-4,1.9))
light('lamp glow',(-2.969,-7.487,5.442),(1,.32,.06),170,.847)
light('bench',(6.897,-5.76,3.365),(1,.512,.25),138,1.287,(7.426,-5.63,1.72))
light('roof rim',(.64,-6.23,5.631),(1,.39,.21),337,3.0,(-.07,-10.44,3.41))
