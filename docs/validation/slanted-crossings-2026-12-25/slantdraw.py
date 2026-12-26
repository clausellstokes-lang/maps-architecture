import json,sys,math
from PIL import Image,ImageDraw
out=sys.argv[1]; cases=[a.split(':') for a in sys.argv[2:]]  # folder/name:wall:halfwidth_m
S=560; im=Image.new('RGB',(S*len(cases),S),'white')
for j,(f,wi,hw) in enumerate(cases):
    d=json.loads(open(f).readline()); w=d['walls'][int(wi)-1]; hw=float(hw)*100
    g=max((a for a in w['water'] if len(a)==2),key=lambda a:math.dist(a[0],a[1])); cx,cy=(g[0][0]+g[1][0])/2,(g[0][1]+g[1][1])/2
    t=Image.new('RGB',(S,S),'white'); dr=ImageDraw.Draw(t); P=lambda p:(S/2+(p[0]-cx)/hw*S/2,S/2-(p[1]-cy)/hw*S/2)
    for q in d['water']: dr.polygon([P(p) for p in q],fill=(170,205,235))
    for e in d['net']: dr.line([P(p) for p in e['pts']],fill=(190,170,140) if e['c'] in('secondary','lane','tertiary') else (120,90,50),width=1 if e['c'] in('secondary','lane','tertiary') else 3)
    for s in d['stages']:
        b=s.get('outline') or s.get('ring') or s.get('edge') if isinstance(s,dict) else None
        if b: dr.line([P(p) for p in b+[b[0]]],fill=(230,120,120),width=1)
    for k,x in enumerate(d['walls']): dr.line([P(p) for p in x['ring']+[x['ring'][0]]],fill=(0,0,0) if k==int(wi)-1 else (110,110,110),width=5 if k==int(wi)-1 else 3)
    for a in w['water']:
        if len(a)==2: dr.line([P(a[0]),P(a[1])],fill=(220,30,30),width=5)
    for a in w['main']:
        for p in (a if isinstance(a[0],list) else [a]): x,y=P(p); dr.ellipse([x-5,y-5,x+5,y+5],fill=(20,140,40))
    dr.rectangle([0,0,S-1,S-1],outline=(150,150,150)); dr.text((8,8),f"{d['kind']} {d['seed']} wall {wi}: {math.dist(g[0],g[1])/100:.0f} m; frame {2*hw/100:.0f} m",fill=(0,0,0)); im.paste(t,(j*S,0))
im.save(out); print(out,im.size)
