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
A,B=load(bf),load(af); K=2; S=640*K; M=28*K; T=86*K; C=74*K; n=len(sel); W=M+(S+M)*n; H=T+2*(S+C)+118*K
fn=lambda z,b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),z*K)
im=Image.new('RGB',(W,H),'#ffffff'); g=ImageDraw.Draw(im); g.text((M,20*K),'Four towns: today (above) and with the land deciding how roads run and where the town grows (below)',fill='#222',font=fn(23,True))
R=1340 # metres shown from the middle
def town(d,x0,y0,cap,sub):
    cx,cy=d['centre']; s=Image.new('RGB',(S,S),'#e9efdc'); h=ImageDraw.Draw(s); q=lambda p:((S/2+(p[0]-cx)/100/R*S/2),(S/2-(p[1]-cy)/100/R*S/2))
    e=d['stages'][-1].get('outline'); 
    if e: h.polygon([q(p) for p in e],fill='#e6d3b1')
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
    k1,k2,name,a,b=c.split(':'); k=k1+':'+k2; x=M+i*(S+M); town(A[k],x,T,name+', today',a.replace('|','\n')); town(B[k],x,T+S+C,name+', new',b.replace('|','\n'))
y=H-92*K; x=M
for lab,dr in (('town wall','wall'),('gate','gate'),('market place','market'),('main road','road'),('side street','side'),('river','river'),('built-up land','edge')):
    if dr=='wall': g.line([(x,y+12*K),(x+40*K,y+12*K)],fill='#2b2622',width=4*K)
    if dr=='gate': g.rectangle([x+15*K,y+7*K,x+25*K,y+17*K],fill='#b3261e')
    if dr=='market': g.ellipse([x+9*K,y+1*K,x+31*K,y+23*K],fill='#fdf6e3',outline='#8a5a2b',width=2*K)
    if dr=='road': g.line([(x,y+12*K),(x+40*K,y+12*K)],fill='#8a5a2b',width=6*K); g.line([(x,y+12*K),(x+40*K,y+12*K)],fill='#f3e2bd',width=3*K)
    if dr=='side': g.rectangle([x,y,x+40*K,y+24*K],fill='#e6d3b1'); g.line([(x,y+12*K),(x+40*K,y+12*K)],fill='#fffaf0',width=3*K)
    if dr=='river': g.rectangle([x,y+4*K,x+40*K,y+20*K],fill='#7fb2d6')
    if dr=='edge': g.rectangle([x,y,x+40*K,y+24*K],fill='#e6d3b1',outline='#bbb')
    g.text((x+50*K,y+3*K),lab,fill='#222',font=fn(15)); x+=60*K+int(g.textlength(lab,font=fn(15)))+36*K
im.save(out); print(im.size)
