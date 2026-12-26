import json,sys
from PIL import Image,ImageDraw
out=sys.argv[1]; F=sys.argv[2:]; S=800; im=Image.new('RGB',(S*2,S*((len(F)+1)//2)),'white'); col={1:(20,20,20),2:(30,80,220),3:(20,150,60)}
for i,p in enumerate(F):
    q=json.loads(open(p).readlines()[-1]); fr=q['frame']; xs=[a[0] for a in fr]; ys=[a[1] for a in fr]; x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys); M=max(x1-x0,y1-y0)
    U=lambda a:((a[0]-x0)/M*S,S-(a[1]-y0)/M*S)
    c=Image.new('RGB',(S,S),(250,248,242)); e=ImageDraw.Draw(c)
    for w in q['water']: e.polygon([U(a) for a in w],fill=(158,196,224))
    for w in q['net']:
        if w['c'] in('primary','through') and len(w['pts'])>1: e.line([U(a) for a in w['pts']],fill=col.get(w['s'] or 1,(0,0,0)),width=2)
    for w in q['walls']:
        g=[U(a) for a in w['ring']]; e.line(g+[g[0]],fill=(190,30,30),width=2)
    for x in q.get('cands') or []:
        if x['t']=='laid' and x['to']: a=U((x['to']['at']['x'],x['to']['at']['y'])); e.ellipse((a[0]-4,a[1]-4,a[0]+4,a[1]+4),outline=(230,120,0),width=2)
    e.text((8,8),p.split('/')[-2]+' '+p.split('/')[-1],fill='black'); im.paste(c,((i%2)*S,(i//2)*S))
im.save(out)
