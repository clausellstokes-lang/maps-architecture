import json,sys
sys.path.insert(0,'/home/user/maps-scratch/waves/trial-s12')
from PIL import Image,ImageDraw
def go(fn,out,cx,cy,R,S=900):
    d=json.load(open(fn)); D=d['dump']; s=S/(2*R*100); T=lambda x,y:((x-(cx-R)*100)*s,((cy+R)*100-y)*s)
    im=Image.new('RGB',(S,S),'white'); g=ImageDraw.Draw(im)
    for r in D['water']: g.polygon([T(q['x'],q['y']) for q in r],fill=(170,205,240))
    for w in D['wall']: g.line([T(q['x'],q['y']) for q in w+w[:1]],fill=(0,0,0),width=3)
    for a,b in D['setback']: g.line([T(a['x'],a['y']),T(b['x'],b['y'])],fill=(150,150,150),width=1)
    g.polygon([T(q['x'],q['y']) for q in D['plaza']],outline=(200,120,0))
    col={'through':(200,0,0),'primary':(220,90,0),'secondary':(0,110,0),'lane':(0,160,160)}
    new={l['way'] for c in d['cut'] for l in c['laid']}
    for w,rs in d['lines'].items():
        for r in rs:
            q=[tuple(map(int,z.split(','))) for z in r.split()]; q2=[T(*z) for z in q]
            g.line(q2,fill=(255,0,255) if w in new else col.get(D['classes'][w],(100,100,100)),width=4 if w in new else 2)
            m=q2[len(q2)//2]
            if 0<m[0]<S and 0<m[1]<S: g.text(m,w[4:],fill=(0,0,120))
    for c in d['cut']:
        for l in c.get('far',[]): x,y=T(l['at']['x'],l['at']['y']); g.ellipse([x-5,y-5,x+5,y+5],outline=(255,0,0),width=2)
    im.save(out)
go(sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]))
