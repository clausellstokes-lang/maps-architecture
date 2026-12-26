import json,sys
from PIL import Image,ImageDraw
def draw(fn,out,S=1000,face=None,near=None):
    d=json.load(open(fn)); D=d['dump']; F=[f for f in D['faces'] if f['inside']]
    if face is not None: F=[F[face]]
    P=[q for f in F for r in f['rings'] for q in r]
    x0=min(q[0] for q in P)-8000;x1=max(q[0] for q in P)+8000;y0=min(q[1] for q in P)-8000;y1=max(q[1] for q in P)+8000
    if near: x0,x1,y0,y1=near[0]-near[2],near[0]+near[2],near[1]-near[2],near[1]+near[2]
    s=S/max(x1-x0,y1-y0); T=lambda x,y:((x-x0)*s,(y1-y)*s)
    im=Image.new('RGB',(int((x1-x0)*s),int((y1-y0)*s)),'white'); g=ImageDraw.Draw(im)
    for r in D['water']: g.polygon([T(q['x'],q['y']) for q in r],fill=(170,205,240))
    for f in F: g.polygon([T(q[0],q[1]) for q in f['rings'][0]],fill=(255,240,190))
    for f in F:
        for r in f['rings'][1:]: g.polygon([T(q[0],q[1]) for q in r],fill=(255,255,255),outline=(120,120,120))
    g.polygon([T(q['x'],q['y']) for q in D['plaza']],outline=(200,120,0))
    for w in D['wall']: g.line([T(q['x'],q['y']) for q in w+w[:1]],fill=(0,0,0),width=3)
    for a,b in D['setback']: g.line([T(a['x'],a['y']),T(b['x'],b['y'])],fill=(150,150,150),width=1)
    col={'through':(200,0,0),'primary':(220,90,0),'secondary':(0,110,0),'lane':(0,160,160)}
    dead={w for w,s in D['streets'].items()}
    for w,rs in d['lines'].items():
        for r in rs:
            q=[tuple(map(int,z.split(','))) for z in r.split()]
            q2=[T(*z) for z in q]
            g.line(q2,fill=col.get(D['classes'][w],(100,100,100)),width=3 if D['classes'][w] in('through','primary') else 2)
            mx=q2[len(q2)//2]
            if x0<q[len(q)//2][0]<x1 and y0<q[len(q)//2][1]<y1: g.text(mx,w[4:],fill=(0,0,120))
    for l in D['log'] or []: 
        if 'tip' in l: x,y=T(*l['tip']); g.ellipse([x-3,y-3,x+3,y+3],outline=(255,0,255)); g.text((x+4,y),l['why'][:4],fill=(200,0,200))
    im.save(out)
if __name__=='__main__': draw(sys.argv[1],sys.argv[2],int(sys.argv[3]) if len(sys.argv)>3 else 1000)
