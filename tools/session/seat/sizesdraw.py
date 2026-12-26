"""python3 sizesdraw.py <out.png> <title> <subtitle> <px per m> <file.jsonl>=<x px>=<y px>=<half width m>=<half height m>=<panel title>=<panel text> … : whole towns of several sizes, ALL AT ONE SCALE"""
import json,sys
from PIL import Image,ImageDraw,ImageFont
from shapely.geometry import Polygon
out,title,sub=sys.argv[1:4]; P=float(sys.argv[4]); PAN=[a.split('=') for a in sys.argv[5:]]
K=2; FD='/usr/share/fonts/truetype/dejavu/DejaVuSans'; F={}
def f(n,b=False): return F.setdefault((n,b),ImageFont.truetype(FD+('-Bold' if b else '')+'.ttf',n*K))
BG=(236,238,222); WATER=(158,196,224); LAND=(250,247,240); BLK=(214,190,150); BLO=(232,206,140); EDGE=(150,126,92); ROAD=(70,66,62); WALL=(178,44,44); BR=(20,20,20)
G=24*K; TOP=100*K; CAP=58*K; LEG=70*K
boxes=[(int(float(a[1]))*K,int(float(a[2]))*K,int(2*float(a[3])*P)*K,int(2*float(a[4])*P)*K) for a in PAN]
W=max(x+w for x,y,w,h in boxes)+2*G; H=TOP+max(y+h+CAP for x,y,w,h in boxes)+LEG+G
im=Image.new('RGB',(W,H),'white'); d=ImageDraw.Draw(im); d.text((G,18*K),title,fill='black',font=f(26,True)); d.text((G,58*K),sub,fill=(70,70,70),font=f(16))
for (p,_,_,_,_,t1,t2),(X,Y,w0,h0) in zip(PAN,boxes):
    q=json.loads(open(p).read().strip().split('\n')[-1]); X+=G; Y+=TOP+CAP
    last=q['stages'][-1]['outline']; pts=[a for w in q['walls'] for a in w['ring']]+list(last)+[a for b in q['s8']['blocks'] for a in b['kerb']]
    xs=[a[0] for a in pts]; ys=[a[1] for a in pts]; cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2
    U=lambda a:(w0/2+(a[0]-cx)/100*P*K,h0/2-(a[1]-cy)/100*P*K)
    cell=Image.new('RGB',(w0,h0),'white'); e=ImageDraw.Draw(cell); e.polygon([U(a) for a in q['frame']],fill=BG); inside=Polygon(q['walls'][-1]['ring']).buffer(0)
    for w in q['walls']: e.polygon([U(a) for a in w['ring']],fill=LAND)
    for w in q['water']: e.polygon([U(a) for a in w],fill=WATER)
    n=[0,0]
    for b in q['s8']['blocks']:
        k=b['kerb']
        if len(k)<3: continue
        o=not inside.contains(Polygon(k).buffer(0).representative_point()); n[o]+=1; e.polygon([U(a) for a in k],fill=BLO if o else BLK,outline=EDGE)
    for w in q['full']['allways']:
        if len(w['pts'])>1 and w['c'] in('primary','through'): e.line([U(a) for a in w['pts']],fill=ROAD,width=2*K,joint='curve')
    for w in q['walls']:
        g=[U(a) for a in w['ring']]; e.line(g+[g[0],g[1]],fill=WALL,width=3*K,joint='curve')
    for w in q['walls']:
        for m in w['main']:
            for a in (m if isinstance(m[0],list) else [m])[:1]: x,y=U(a); z=4*K; e.ellipse((x-z,y-z,x+z,y+z),fill=WALL,outline='white',width=K)
    x,y=U(q['centre']); z=4*K; e.rectangle((x-z,y-z,x+z,y+z),fill=BR)
    im.paste(cell,(X,Y)); d.rectangle((X,Y,X+w0,Y+h0),outline=(200,195,185),width=K); d.text((X,Y-50*K),t1,fill='black',font=f(18,True)); d.text((X,Y-25*K),t2,fill=(70,70,70),font=f(15))
    print(p.split('/')[-1],'x',round((max(xs)-min(xs))/100),'y',round((max(ys)-min(ys))/100),'blocks inside',n[0],'outside',n[1],'quarters',len(q['full']['dis']),'S8 s',round(q['ms']['S8']/1000,1),'all s',round(sum(q['ms'].values())/1000,1),'failures',q['failures'])
y=H-LEG+26*K; x=G
L=500*P*K; d.line((x,y,x+L,y),fill='black',width=4*K); d.text((x+L+10*K,y-10*K),'500 m, the same for all',fill='black',font=f(16)); x+=L+10*K+d.textlength('500 m, the same for all',font=f(16))+34*K
def item(draw,text):
    global x
    draw(x,y); d.text((x+46*K,y-10*K),text,fill='black',font=f(16)); x+=46*K+d.textlength(text,font=f(16))+26*K
item(lambda x,y:(d.line((x,y,x+38*K,y),fill=WALL,width=3*K),d.ellipse((x+13*K,y-6*K,x+25*K,y+6*K),fill=WALL,outline='white',width=2*K)),'town wall, gate')
item(lambda x,y:d.rectangle((x+4*K,y-9*K,x+36*K,y+9*K),fill=BLK,outline=EDGE),'block inside')
item(lambda x,y:d.rectangle((x+4*K,y-9*K,x+36*K,y+9*K),fill=BLO,outline=EDGE),'block outside')
item(lambda x,y:d.line((x,y,x+38*K,y),fill=ROAD,width=2*K),'main road')
item(lambda x,y:d.rectangle((x+14*K,y-5*K,x+24*K,y+5*K),fill=BR),'market')
im.save(out); print(out,im.size)
