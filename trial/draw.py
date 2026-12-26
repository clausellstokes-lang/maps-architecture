"""draw.py <dump dir> <town> <out.png> [x0 y0 x1 y1 cm]: the faces, wall, lattice courses (thin) and spines (thick)"""
import json,sys
from PIL import Image,ImageDraw
d=json.load(open(f"{sys.argv[1]}/{sys.argv[2].replace(':','-')}.json"))['dump']; f=d['frame']
b=[float(x) for x in sys.argv[4:8]] or [f['minX'],f['minY'],f['maxX'],f['maxY']]
S=900/max(b[2]-b[0],b[3]-b[1]); P=lambda p:((p[0]-b[0])*S+20,(b[3]-p[1])*S+20)
im=Image.new('RGB',(940,940),'white'); D=ImageDraw.Draw(im)
for r in d['faces']: D.polygon([P(p) for p in r],fill='#bcd8f0')
D.rectangle([*P((f['minX'],f['maxY'])),*P((f['maxX'],f['minY']))],outline='black')
D.line([P(p) for p in d['wall']+d['wall'][:1]],fill='gray',width=2); D.polygon([P(p) for p in d['plaza']],outline='black')
col=['#d00','#080','#00d','#c60','#808','#088','#880','#555','#f0a','#0a5']
for i,r in enumerate(d['graphRoutes']):
    c=col[int(r['id'].split(':')[1].split('/')[0])%10]; pts=[P(p) for p in r['p']]; D.line(pts,fill=c,width=1); D.text((pts[-1][0]-20,pts[-1][1]),r['id'][5:],fill=c)
    for q,p in zip(pts,r['p']): s=3 if p[2] else 1; D.ellipse([q[0]-s,q[1]-s,q[0]+s,q[1]+s],outline=c)
for s in d['spines']: D.line([P((p['x'],p['y'])) for p in s],fill='#333',width=1)
im.save(sys.argv[3])
