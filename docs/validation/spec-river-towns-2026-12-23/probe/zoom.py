"""zoom.py out.png size_m file:kind:seed[:cx:cy] ... main streets close up"""
import json,sys
from PIL import Image,ImageDraw
out,size,*sel=sys.argv[1:]; E=float(size)*50; S=760; n=len(sel); cols=min(3,n); im=Image.new('RGB',(S*cols,S*((n+cols-1)//cols)),'#f7f1e4')
for i,k in enumerate(sel):
    p=k.split(':'); cx=float(p[3])*100 if len(p)>3 else None; cy=float(p[4])*100 if len(p)>3 else None
    for l in open(p[0]):
        d=json.loads(l)
        if d['kind']==p[1] and d['seed']==int(p[2]) and 'walls' in d: break
    if cx is None: cx,cy=d['centre']
    sub=Image.new('RGB',(S,S),'#f7f1e4'); g=ImageDraw.Draw(sub); Q=lambda q:(S/2+(q[0]-cx)/E*S/2,S/2-(q[1]-cy)/E*S/2)
    for w in d['water']: g.polygon([Q(q) for q in w],fill='#8fb0c4')
    for w in d['ways']:
        if len(w['pts'])>1: g.line([Q(q) for q in w['pts']],fill='#8a6a3a' if (w['stage'] or 1)<=1 else '#c06030' if w['stage']==2 else '#a060a0',width=3)
    for w in d['walls']:
        g.line([Q(q) for q in w['ring']+w['ring'][:1]],fill='black',width=3)
        for q in w['main']: x,y=Q(q); g.ellipse([x-6,y-6,x+6,y+6],outline='red',width=2)
    g.text((6,6),k.split('/')[-1],fill='black'); g.rectangle([0,0,S-1,S-1],outline='#bbb'); im.paste(sub,(S*(i%cols),S*(i//cols)))
im.save(out)
