"""Original short-lens travel camera. Share materials and export setup with pad.py."""
import os
from pathlib import Path
source=Path(__file__).with_name("pad.py").read_text()
exec(source[:source.index("shape('a69b93'")].replace('segments=2,affect','segments=1,affect').replace('segments=32','segments=24'))
root.name="Starling camera"
teal='244c56'; gold='ffad55'
def band(c,x,y,z,w,h,d,r=.024):
 return shape(c,(x,y,z),(w,h,d),r)
band('ddac7c',0,0,-.085,4,2.59,1.119,.208)
band(white,0,.16,.016,4.07,2.38,1.051,.19)
band(teal,0,-.263,.061,4.122,1.753,1.126,.172)
band('c6a085',0,-1.147,-.03,4.016,.251,1.033,.098)
band(dark,-1.648,-.244,.623,.722,1.699,.299,.126)
for n in range(6):band(teal,-1.675,-.809+n*.218,.784,.447,.048,.047,.017)
# Raised shutter, knurled advance dial and chrome lugs.
def upright(c,x,y,z,w,h):
 o=key(c,x,y,z,w,h,.028);o.rotation_euler[0]=pi/2;return o
for x in [-2.099,2.099]:
 band(grey,x,.41,0,.241,.279,.379,.069)
 key(gold,x,.422,.198,.137,.055,.014)
for x,y,w,col,h in [(-1.428,1.347,.712,grey,.153),(-1.428,1.5,.522,orange,.22),(.47,1.338,.342,grey,.163),(1.362,1.404,.854,grey,.245),(1.362,1.55,.618,white,.067)]:
 upright(col,x,y,0,w,h)
for j in range(22):
 t=2*pi*j/22
 band(dark,1.362+.427*math.sin(t),1.422,.427*math.cos(t),.045,.172,.045,.008)
# Flash, rangefinder and striped enamel badge.
band('bf7e55',-.131,.832,.532,1.33,.729,.164,.064)
band(dark,-.131,.832,.631,1.25,.619,.113,.057)
band('6dbecc',-.131,.832,.708,.806,.372,.091,.033)
band('283848',-.131,.832,.766,.615,.241,.07,.029)
band(dark,1.327,.834,.567,1.043,.636,.159,.083)
band('ffdb92',1.327,.834,.656,.886,.477,.123,.049)
for j in range(8):band('fff7d6',.983+j*.097,.834,.724,.049,.351,.032,.011)
for j,c in enumerate([orange,gold,teal]):band(c,-1.286,.981-j*.117,.548,.972,.096,.059,.012)
for j,c in enumerate(['f65c37','f79444','fbd076','9be8dd']):
 band(c,1.453-j*.116,-.348,.636,.097,1.179,.049,.011)
key(orange,1.721,.019,.653,.308,.12)
# Four rings and glass reflections.
for c,z,r,h in [(black,.624,1.84,.168),('bf9373',.741,1.728,.158),(black,.913,1.643,.342),('53616a',1.112,1.591,.108),(dark,1.175,1.401,.144),(gold,1.253,1.279,.039),(black,1.291,1.181,.074),('386b75',1.349,1.011,.073),('203645',1.392,.891,.053),('13172e',1.423,.691,.059)]:
 key(c,-.163,-.322,z,r,h,.018)
for j in range(34):
 a=2*pi*j/34
 shape('363843',(-.163+.83*math.sin(a),-.322+.83*math.cos(a),.916),(.084,.079,.267),.013,False,-a)
key('74c6c4',-.401,-.163,1.455,.218,.039,.011)
key(white,-.251,-.055,1.462,.085,.019,.004)
key('bd6349',.054,-.511,1.461,.114,.02,.006)
# Back LCD, rear controls, photo count.
band('262538',-.248,-.208,-.621,2.875,1.961,.162,.07)
band('38718b',-.248,-.208,-.718,2.58,1.672,.052,.022)
key('ffe6ab',-.882,.175,-.751,.47,.027,.011)
for i in range(5):band(['b56764','ee8d5b','ffaf60','472d4a','1b3348'][i],-.24,-.39-i*.133,-.754,2.5,.126,.022,.004)
for i in range(4):key(orange if i==0 else dark,1.563,.493-i*.384,-.71,.234,.125)
exec(source[source.index("bpy.ops.object.select_all"):].replace("pad","camera").replace("63.6","57.6").replace("pi/2-.258,-.161,.274","pi/2-.265,-.124,.348").replace(".274+2*pi",".348+2*pi"))
