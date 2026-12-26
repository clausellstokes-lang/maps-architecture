"""python3 wholedraw.py <out.png> <title> <subtitle> <file.jsonl>=<panel title>=<panel text> … : whole towns S1 to S8 (whole3.sh's lines), two a row"""
import json,sys,math
from PIL import Image,ImageDraw,ImageFont
out,title,sub=sys.argv[1:4]; PAN=[a.split('=') for a in sys.argv[4:]]
K=2; S=760*K; G=24*K; TOP=100*K; CAP=64*K; LEG=84*K
FD='/usr/share/fonts/truetype/dejavu/DejaVuSans'; F={}
def f(n,b=False): return F.setdefault((n,b),ImageFont.truetype(FD+('-Bold' if b else '')+'.ttf',n*K))
BG=(236,238,222); WATER=(158,196,224); LAND=(250,247,240); BLK=(214,190,150); BLO=(232,206,140); EDGE=(150,126,92); ROAD=(70,66,62); WALL=(178,44,44); BR=(20,20,20)
rows=(len(PAN)+1)//2; W=S*2+G*3; H=TOP+(S+CAP)*rows+LEG; im=Image.new('RGB',(W,H),'white'); d=ImageDraw.Draw(im)
d.text((G,18*K),title,fill='black',font=f(26,True)); d.text((G,56*K),sub,fill=(70,70,70),font=f(17))
from shapely.geometry import Polygon,Point
for i,(p,t1,t2) in enumerate(PAN):
    q=json.loads(open(p).readline()); r,c=divmod(i,2); X=G+c*(S+G); Y=TOP+r*(S+CAP)+CAP
    last=q['stages'][-1]['outline']; pts=[a for w in q['walls'] for a in w['ring']]+list(last)
    xs=[a[0] for a in pts]; ys=[a[1] for a in pts]; cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2; M=max(max(xs)-min(xs),max(ys)-min(ys))/2+6000
    U=lambda a:(S/2+(a[0]-cx)/M*S/2,S/2-(a[1]-cy)/M*S/2)
    cell=Image.new('RGB',(S,S),BG); e=ImageDraw.Draw(cell); inside=Polygon(q['walls'][-1]['ring']).buffer(0)
    e.polygon([U(a) for a in last],fill=LAND); e.polygon([U(a) for a in q['walls'][-1]['ring']],fill=LAND)
    for w in q['water']: e.polygon([U(a) for a in w],fill=WATER)
    n=[0,0]
    for b in q['s8']['blocks']:
        k=b['kerb']
        if len(k)<3: continue
        o=not inside.contains(Polygon(k).buffer(0).representative_point()); n[o]+=1; e.polygon([U(a) for a in k],fill=BLO if o else BLK,outline=EDGE)
    for w in q['full']['allways']:
        if len(w['pts'])>1 and w['c'] in('primary','through'): e.line([U(a) for a in w['pts']],fill=ROAD,width=3*K,joint='curve')
    for w in q['walls']:
        g=[U(a) for a in w['ring']]; e.line(g+[g[0],g[1]],fill=WALL,width=4*K,joint='curve')
    for w in q['walls']:
        for m in w['main']:
            for a in (m if isinstance(m[0],list) else [m])[:1]: x,y=U(a); z=6*K; e.ellipse((x-z,y-z,x+z,y+z),fill=WALL,outline='white',width=2*K)
    x,y=U(q['centre']); z=7*K; e.rectangle((x-z,y-z,x+z,y+z),fill=BR)
    L=500*100/M*S/2; e.line((S-24*K-L,S-22*K,S-16*K,S-22*K),fill=BG,width=12*K); e.line((S-20*K-L,S-22*K,S-20*K,S-22*K),fill='black',width=4*K); e.text((S-20*K-L,S-50*K),'500 m',fill='black',font=f(16,True))
    im.paste(cell,(X,Y)); d.rectangle((X,Y,X+S,Y+S),outline=(200,195,185),width=K); d.text((X,Y-54*K),t1,fill='black',font=f(20,True)); d.text((X,Y-27*K),t2,fill=(70,70,70),font=f(17))
    print(p.split('/')[-1],'blocks inside',n[0],'outside',n[1],'districts',len(q['full']['dis']),'S8 s',round(q['ms']['S8']/1000,1),'failures',q['failures'],'warnings',q['warnings'],'uncut',sum(x['res'] for x in q['s8']['dis'])/1e8 if q['s8']['dis'] and q['s8']['dis'][0].get('res') is not None else None)
y=H-LEG+34*K; x=G
def item(draw,text):
    global x
    draw(x,y); d.text((x+46*K,y-11*K),text,fill='black',font=f(17)); x+=46*K+d.textlength(text,font=f(17))+30*K
item(lambda x,y:(d.line((x,y,x+38*K,y),fill=WALL,width=4*K),d.ellipse((x+12*K,y-7*K,x+26*K,y+7*K),fill=WALL,outline='white',width=2*K)),'town wall with a gate')
item(lambda x,y:d.rectangle((x+4*K,y-9*K,x+36*K,y+9*K),fill=BLK,outline=EDGE),'block inside the walls')
item(lambda x,y:d.rectangle((x+4*K,y-9*K,x+36*K,y+9*K),fill=BLO,outline=EDGE),'block outside')
item(lambda x,y:d.line((x,y,x+38*K,y),fill=ROAD,width=3*K),'main road')
item(lambda x,y:d.rectangle((x+12*K,y-7*K,x+26*K,y+7*K),fill=BR),'market')
im.save(out); print(out,im.size)
