"""pair.py out.png town wall [size m] …: before and after about the wall's farthest move"""
import json,sys
from PIL import Image,ImageDraw,ImageFont
from shapely.geometry import LineString,Point
W='/home/user/maps-scratch/waves/trial/'; out=sys.argv[1]; J=[a.split(':') for a in sys.argv[2:]]; Z=560; im=Image.new('RGB',(Z*2,(Z+26)*len(J)),'white'); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
B={}
for r,(t,w,s) in enumerate(J):
    D=[json.loads(open(W+k+'/'+t+'.jsonl').readlines()[-1]) for k in ('base','after2')]; R=[d['walls'][int(w)-1]['ring'] for d in D]; L=[LineString(q+q[:1]) for q in R]
    best=max(((p,L[1-i].distance(Point(p))) for i in (0,1) for p in [L[i].interpolate(k*300).coords[0] for k in range(int(L[i].length//300))]),key=lambda x:x[1])[0]; S=float(s)*100
    for c,d in enumerate(D):
        e=Image.new('RGB',(Z,Z),(250,248,242)); g=ImageDraw.Draw(e); U=lambda p:((p[0]-best[0])/S*Z+Z/2,Z/2-(p[1]-best[1])/S*Z)
        for q in d['water']: g.polygon([U(p) for p in q],fill=(158,196,224))
        o=[x for x in d['stages'] if x['k']==int(w)][0].get('outline')
        if o: g.line([U(p) for p in o+o[:1]],fill=(60,150,60),width=1)
        for q in d['net']:
            if len(q['pts'])>1: g.line([U(p) for p in q['pts']],fill=(60,60,60) if q['c']=='primary' else (170,155,140),width=3 if q['c']=='primary' else 1)
        for k,q in enumerate(d['walls']):
            g.line([U(p) for p in q['ring']+q['ring'][:1]],fill=(190,30,30) if k==int(w)-1 else (220,140,140),width=4)
            for m in q['main']: x,y=U(m if not isinstance(m[0],list) else m[0]); g.ellipse((x-6,y-6,x+6,y+6),fill=(30,30,190))
        im.paste(e,(c*Z,r*(Z+26)+26)); ImageDraw.Draw(im).text((c*Z+6,r*(Z+26)+4),f"{t} wall {w}: {'before' if c==0 else 'after'} ({s} m across)",fill='black',font=f)
im=im.quantize(32); im.save(out,optimize=True); print(out,im.size)
