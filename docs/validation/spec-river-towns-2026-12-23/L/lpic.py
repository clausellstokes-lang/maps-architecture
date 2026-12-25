"""the picture for the owner: owner.py out.png beforefile afterfile 'kind:seed:caption' ...  (before above, after below)"""
import json,sys
from PIL import Image,ImageDraw,ImageFont
from shapely.geometry import Polygon
from shapely.ops import unary_union
out,bf,af,*sel=sys.argv[1:]
def load(fs,tag=None):
    r={}
    for f in fs.split(';'):
        f,*t=f.split('@')
        for l in open(f):
            d=json.loads(l)
            if t and d['tag'].split('FORK=87')[-1]!=t[0]: continue
            if d.get('walls') and d.get('centre'): r[f"{d['kind']}:{d['seed']}"]=d
    return r
A,B=load(bf),load(af); A2=A; K=2; S=640*K; M=28*K; T=86*K; C=74*K; n=len(sel); W=M+(S+M)*n; H=T+2*(S+C)+10*K
fn=lambda z,b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),z*K)
im=Image.new('RGB',(W,H),'#ffffff'); g=ImageDraw.Draw(im); g.text((M,20*K),'Houses outside the walls (red-brown): only along the roads at the gates (above), and with a few rows of plots along the wall as well (below, dark red)',fill='#222',font=fn(23,True))
R=1950 # metres shown from the middle
def town(d,x0,y0,cap,sub):
    cx,cy=d['centre']; s=Image.new('RGB',(S,S),'#e9efdc'); h=ImageDraw.Draw(s); q=lambda p:((S/2+(p[0]-cx)/100/R*S/2),(S/2-(p[1]-cy)/100/R*S/2))
    e=d['stages'][-1].get('outline'); 
    if e: h.polygon([q(p) for p in e],fill='#c9705a')
    lo=(d.get('lots') or {}).get('patches') or []
    if lo:
        w=Polygon(d['walls'][-1]['ring']).buffer(0); k=A2[f"{d['kind']}:{d['seed']}"]; new=Polygon(e).buffer(0).difference(Polygon(k['stages'][-1]['outline']).buffer(600)).intersection(w.buffer(8000)).buffer(-300).buffer(900).intersection(Polygon(e).buffer(0))
        for g1 in getattr(new,'geoms',[new]):
            if g1.area>2e7: h.polygon([q(p) for p in g1.exterior.coords],fill='#7d1f14')
    h.polygon([q(p) for p in d['walls'][-1]['ring']],fill='#e6d3b1')
    for w in d['water']: h.polygon([q(p) for p in w],fill='#7fb2d6')
    for w in d.get('net') or []:
        if len(w['pts'])>1 and w['c'] not in('primary','through'): h.line([q(p) for p in w['pts']],fill='#fffaf0',width=2*K,joint='curve')
    for w in d['ways']:
        if len(w['pts'])>1: h.line([q(p) for p in w['pts']],fill='#8a5a2b',width=5*K,joint='curve')
    for w in d['ways']:
        if len(w['pts'])>1: h.line([q(p) for p in w['pts']],fill='#f3e2bd',width=3*K-1,joint='curve')
    r0=62/R*S/2; h.ellipse([S/2-r0,S/2-r0,S/2+r0,S/2+r0],fill='#fdf6e3',outline='#8a5a2b',width=2*K)
    for w in d['walls']:
        h.line([q(p) for p in w['ring']+w['ring'][:2]],fill='#2b2622',width=4*K,joint='curve')
        for p in w['main']: x,y=q(p); a=5*K; h.rectangle([x-a,y-a,x+a,y+a],fill='#b3261e')
    L=200/R*S/2; h.rectangle([18*K,S-34*K,30*K+L+60*K,S-8*K],fill='#ffffff'); h.line([(24*K,S-14*K),(24*K+L,S-14*K)],fill='#222',width=3*K); h.text((30*K+L,S-27*K),'200 m',fill='#222',font=fn(13))
    im.paste(s,(x0,y0)); g.rectangle([x0,y0,x0+S,y0+S],outline='#bbb',width=K); g.text((x0,y0+S+7*K),cap,fill='#222',font=fn(16,True)); g.multiline_text((x0,y0+S+29*K),sub,fill='#444',font=fn(14),spacing=3*K)
for i,c in enumerate(sel):
    k1,k2,name,a,b=c.split(':'); k=k1+':'+k2; x=M+i*(S+M); town(A[k],x,T,name,a.replace('|','\n')); town(B[k],x,T+S+C,name+', with plots along the wall',b.replace('|','\n'))
im.save(out); print(im.size)
