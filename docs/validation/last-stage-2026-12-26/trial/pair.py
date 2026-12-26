"""python3 pair.py <base> <fix> <out.png> <town> … : each town twice, before and after: the whole map, and 1.4 km about the place where the main roads differ most at the edge"""
import sys,json,math
from PIL import Image,ImageDraw
B,F,out=sys.argv[1:4]; T=sys.argv[4:]; S=520; im=Image.new('RGB',(S*4,S*len(T)),'white')
def L(f):
    d=json.loads(open(f).readlines()[-1])
    for w,x in zip(d['net'],d['netx']): w['id']=x['id']
    return d
def draw(d,cx,cy,M,txt):
    c=Image.new('RGB',(S,S),(225,225,220)); e=ImageDraw.Draw(c); U=lambda a:(S/2+(a[0]-cx)/M*S/2,S/2-(a[1]-cy)/M*S/2)
    e.polygon([U(p) for p in d['frame']],fill=(250,248,242),outline=(0,0,0))
    for r in d['water']: e.polygon([U(p) for p in r],fill=(158,196,224))
    o=[s for s in d['stages'] if s.get('outline')][-1]['outline']; e.polygon([U(p) for p in o],outline=(200,160,60))
    for w in d['net']:
        if len(w['pts'])>1:
            m=w['c'] in('primary','through'); e.line([U(p) for p in w['pts']],fill=([(20,20,20),(20,20,20),(30,70,200),(20,140,60)][min(w['s'],3)] if m else (190,180,165)),width=3 if m else 1)
    for w in d['walls']: e.line([U(p) for p in w['ring']+[w['ring'][0]]],fill=(190,30,30),width=2)
    e.line([U(p) for p in d['frame']+[d['frame'][0]]],fill=(0,0,0),width=1); e.text((8,6),txt,fill='black'); e.rectangle((0,0,S-1,S-1),outline='white'); return c
for i,t in enumerate(T):
    a,b=L(f'{B}/{t}.jsonl'),L(f'{F}/{t}.jsonl'); fr=a['frame']; xs=[p[0] for p in fr]; ys=[p[1] for p in fr]
    ea=lambda p:min(p[0]-min(xs),max(xs)-p[0],p[1]-min(ys),max(ys)-p[1]); best=(0,(0,0))
    for w in a['net']:
        if w['c'] in('primary','through'):
            s=sum(math.dist(p,q) for p,q in zip(w['pts'],w['pts'][1:]) if ea(p)<6100 and ea(q)<6100)
            if s>best[0]:
                k=[p for p in w['pts'] if ea(p)<6100]; best=(s,k[len(k)//2])
    for j,d in enumerate((a,b)):
        im.paste(draw(d,(min(xs)+max(xs))/2,(min(ys)+max(ys))/2,(max(xs)-min(xs))/2+3000,f"{t} {'before' if j==0 else 'after'}"),(j*S,i*S)); im.paste(draw(d,*best[1],45000,f"{t} {'before' if j==0 else 'after'}, 900 m across"),((2+j)*S,i*S))
im.save(out)
