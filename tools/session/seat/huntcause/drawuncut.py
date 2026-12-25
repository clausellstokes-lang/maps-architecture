import json,glob,math,sys
from PIL import Image,ImageDraw
src=sys.argv[1]; out=sys.argv[2]
P=[]
def area(r): return abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1]))/2)
for f in sorted(glob.glob(f'/home/user/maps-scratch/huntcause/{src}/*.jsonl')):
    d=json.loads(open(f).readlines()[-1]); s=d['s8']; name=f.split('/')[-1][:-6]
    for b in s['blocks']:
        if b['how']=='unresolved':
            k=b['kerb']
            if not k or not k[0]: print('no kerb',name); continue
            rings=k if isinstance(k[0][0],list) else [k]
            P.append((name,rings,s,d))
print(len(P),'pieces'); W=620; cols=4; rows=math.ceil(len(P)/cols); im=Image.new('RGB',(W*cols,W*rows),'white'); dr=ImageDraw.Draw(im)
for i,(name,rings,s,d) in enumerate(P):
    ox,oy=(i%cols)*W,(i//cols)*W; o=rings[0]; xs=[p[0] for p in o]; ys=[p[1] for p in o]; cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2; h=max(max(xs)-min(xs),max(ys)-min(ys))*0.62; sc=W/2/h
    T=lambda p:(ox+W/2+(p[0]-cx)*sc,oy+W/2-(p[1]-cy)*sc)
    inb=lambda q: ox<q[0]<ox+W and oy<q[1]<oy+W
    for b in s['blocks']:
        k=b['kerb']
        if not k or not k[0]: continue
        rr=k if isinstance(k[0][0],list) else [k]
        q=[T(p) for p in rr[0]]
        if any(inb(x) for x in q) and b['how']!='unresolved': dr.polygon(q,outline=(190,190,190),fill=(240,236,226))
    dr.polygon([T(p) for p in o],fill=(250,190,170),outline=(200,40,20))
    for r in rings[1:]: dr.polygon([T(p) for p in r],fill='white',outline=(200,40,20))
    print(i,name,'area',round(area(o)),'pts',len(o),'rings',len(rings),'centre',round(cx),round(cy),'extent',round(2*h/1.24))
    dr.rectangle((ox,oy,ox+W-1,oy+W-1),outline=(90,90,90)); dr.text((ox+6,oy+6),f'{i} {name} {round(area(o))} m2, {len(o)} pts, extent {round(2*h/1.24)} m',fill=(0,0,0))
im.save(out)
