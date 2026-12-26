import json,math
from PIL import Image,ImageDraw,ImageFont
K=2; S=760*K; G=26*K; TOP=112*K; CAP=46*K; LEG=70*K; H='/home/user/maps-scratch/waves/hv/'
FD='/usr/share/fonts/truetype/dejavu/DejaVuSans'; f=lambda n,b=False:ImageFont.truetype(FD+('-Bold' if b else '')+'.ttf',n*K)
T=[('river-55','A road from the first town gate'),('river-21','A road laid when the town had grown'),('flat-9','Two later roads')]
BG=(236,238,222);LAND=(250,247,240);WATER=(158,196,224);ROAD=(60,56,52);WALL=(178,44,44);HI=(222,110,20);EDGE=(120,120,110)
W=S*2+G*3; HH=TOP+(S+CAP)*len(T)+LEG; im=Image.new('RGB',(W,HH),'white'); d=ImageDraw.Draw(im)
d.text((G,16*K),"Main roads at the edge of the map",fill='black',font=f(28,True)); d.text((G,58*K),"Left: before, the orange stretch runs along the edge. Right: now, the road leaves the map where it first reaches it.",fill=(70,70,70),font=f(16))
for r,(t,cap) in enumerate(T):
    Y=TOP+r*(S+CAP)
    d.text((G,Y+8*K),cap,fill='black',font=f(19,True))
    for c,src in enumerate(('r0','r2')):
        q=json.loads(open(H+f'{src}/{t}.jsonl').readlines()[-1]); xs=[p[0] for p in q['frame']];ys=[p[1] for p in q['frame']]; cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2; M=(max(xs)-min(xs))/2
        U=lambda a:(S/2+(a[0]-cx)/M*(S/2-10*K),S/2-(a[1]-cy)/M*(S/2-10*K)); e=lambda p:min(p[0]-min(xs),max(xs)-p[0],p[1]-min(ys),max(ys)-p[1])
        cell=Image.new('RGB',(S,S),BG); g=ImageDraw.Draw(cell)
        for s in q['stages']:
            if s.get('outline'): g.polygon([U(p) for p in s['outline']],fill=LAND)
        for w in q['water']: g.polygon([U(p) for p in w],fill=WATER)
        for w in q['net']:
            if w['c'] not in('primary','through') and len(w['pts'])>1: g.line([U(p) for p in w['pts']],fill=(165,155,140),width=K)
        for w in q['net']:
            if w['c'] in('primary','through') and len(w['pts'])>1:
                P=w['pts']; g.line([U(p) for p in P],fill=ROAD,width=4*K,joint='curve')
                run=[]
                def flush(run):
                    if len(run)>1 and sum(math.dist(a,b) for a,b in zip(run,run[1:]))>15000: g.line([U(p) for p in run],fill=HI,width=8*K,joint='curve')
                for p in P:
                    if e(p)<=6500: run.append(p)
                    else: flush(run); run=[]
                flush(run)
        for w in q['walls']: z=[U(p) for p in w['ring']]; g.line(z+[z[0],z[1]],fill=WALL,width=4*K,joint='curve')
        g.rectangle((U((min(xs),max(ys)))+U((max(xs),min(ys)))),outline=EDGE,width=2*K)
        im.paste(cell,(G+c*(S+G),Y+CAP)); 
y=HH-LEG+32*K;x=G
for col,wd,txt in((WALL,4,'town wall'),(ROAD,4,'main road'),(HI,8,'main road along the edge'),(EDGE,2,'edge of the map')):
    d.line((x,y,x+40*K,y),fill=col,width=wd*K); d.text((x+50*K,y-11*K),txt,fill='black',font=f(17)); x+=50*K+d.textlength(txt,font=f(17))+34*K
im.save('/home/user/maps-architecture/docs/validation/last-stage-2026-12-26/picture-for-the-owner.png'); print(im.size); im.resize((im.width//3,im.height//3)).save(H+'owner-small.png')
