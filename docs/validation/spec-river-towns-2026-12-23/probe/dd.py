import json
from PIL import Image,ImageDraw
d=json.loads(open('/home/user/maps-scratch/out/dump.jsonl').readline()); S=1100; im=Image.new('RGB',(S,S),'#f7f1e4'); g=ImageDraw.Draw(im); E=130000
Q=lambda p:(S/2+p[0]/E*S/2,S/2-p[1]/E*S/2)
for w in d['water']: g.polygon([Q(p) for p in w],fill='#8fb0c4')
g.line([Q(p) for p in d['core']+d['core'][:1]],fill='black',width=3); g.line([Q(p) for p in d['boundary']+d['boundary'][:1]],fill='#d07010',width=2)
for p in d['placed']: x,y=Q(p); g.ellipse([x-5,y-5,x+5,y+5],outline='red',width=2)
im.save('/home/user/maps-scratch/fr/dd.png')
