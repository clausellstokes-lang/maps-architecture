import json,math
from PIL import Image,ImageDraw,ImageFont
P='/tmp/claude-0/s/142475026878/scratchpad/riverpic/'; OUT='/tmp/claude-0/s/142475026878/scratchpad/riverpic/'
K=2; S=760*K; G=24*K; TOP=96*K; CAP=44*K; LEG=128*K
ROW=[('river-33-one-wall-70m','One wall, a river 70 m wide'),('river-20-two-walls-45m','Two walls, a river 45 m wide')]
COL=[('today','Without the new rule'),('new','With the new rule')]
FD='/usr/share/fonts/truetype/dejavu/DejaVuSans'; f=lambda n,b=False: ImageFont.truetype(FD+('-Bold' if b else '')+'.ttf',n*K)
BG=(250,248,242); WATER=(158,196,224); IN=(238,228,206); OUTL=(226,196,140); ROAD=(70,66,62); STREET=(170,160,148); WALL=(178,44,44); WG=(28,98,168); BR=(20,20,20)
W=S*2+G*3; H=TOP+(S+CAP)*2+LEG; im=Image.new('RGB',(W,H),'white'); d=ImageDraw.Draw(im)
d.text((G,18*K),'Two river test towns, without and with the new rule',fill='black',font=f(26,True))
d.text((G,54*K),'A wall no longer crosses a wide river: it stops at the bank and runs along it. Trial maps: not built into the program yet.',fill=(70,70,70),font=f(17))
for r,(k,cap) in enumerate(ROW):
    q2={c:json.load(open(P+f'{k}-{c}.json')) for c,_ in COL}
    xs=[p[0] for q in q2.values() for w in q['walls'] for p in w['ring']]+[p[0] for q in q2.values() for p in q['lastStageLand']['nodes']]
    ys=[p[1] for q in q2.values() for w in q['walls'] for p in w['ring']]+[p[1] for q in q2.values() for p in q['lastStageLand']['nodes']]
    cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2; M=max(max(xs)-min(xs),max(ys)-min(ys))/2+9000
    M=min(M,165000)
    F=q2['new']['frame']; x0f,x1f=min(p[0] for p in F),max(p[0] for p in F); y0f,y1f=min(p[1] for p in F),max(p[1] for p in F)
    cx=min(max(cx,x0f+M),x1f-M); cy=min(max(cy,y0f+M),y1f-M)
    for c,(t,name) in enumerate(COL):
        q=q2[t]; X=G+c*(S+G); Y=TOP+r*(S+CAP)+CAP
        U=lambda p:(S/2+(p[0]-cx)/M*S/2,S/2-(p[1]-cy)/M*S/2)
        cell=Image.new('RGB',(S,S),BG); e=ImageDraw.Draw(cell)
        e.polygon([U(p) for p in q['walls'][-1]['ring']],fill=IN)
        rr=math.sqrt(q['lastStageLand']['cellHa']*1e8/math.pi)/M*S/2*1.12
        for n in q['lastStageLand']['nodes']:
            x,y=U(n); e.ellipse((x-rr,y-rr,x+rr,y+rr),fill=OUTL)
        for w in q['water']: e.polygon([U(p) for p in w],fill=WATER)
        for w in q['streets']:
            if len(w['pts'])>1: e.line([U(p) for p in w['pts']],fill=STREET,width=2*K,joint='curve')
        for w in q['roads']:
            if len(w['pts'])>1: e.line([U(p) for p in w['pts']],fill=ROAD,width=3*K,joint='curve')
        for b in q['bridgesUsed']:
            a,z=U(b[0]),U(b[1]); e.line((a,z),fill=BR,width=10*K); e.line((a,z),fill=(255,255,255),width=4*K)
        for w in q['walls']:
            g=[U(p) for p in w['ring']]; e.line(g+[g[0],g[1]],fill=WALL,width=4*K,joint='curve')
            for m in w['gates']: x,y=U(m); a=7*K; e.ellipse((x-a,y-a,x+a,y+a),fill=WALL,outline='white',width=2*K)
            for m in w['waterGates']:
                for p in m: x,y=U(p); a=7*K; e.ellipse((x-a,y-a,x+a,y+a),fill=WG,outline='white',width=2*K)
        e.polygon([U(p) for p in q['plaza']],fill=BR)
        L=500*100/M*S/2; e.line((S-24*K-L,S-22*K,S-16*K,S-22*K),fill=BG,width=12*K); e.line((S-20*K-L,S-22*K,S-20*K,S-22*K),fill='black',width=4*K); e.text((S-20*K-L,S-50*K),'500 m',fill='black',font=f(16),stroke_width=5*K,stroke_fill=BG)
        im.paste(cell,(X,Y)); d.rectangle((X,Y,X+S,Y+S),outline=(200,195,185),width=K); d.text((X,Y-32*K),f'{name}: {cap[0].lower()+cap[1:]}',fill='black',font=f(19,True))
y=H-LEG+24*K; x=G
def item(draw,text):
    global x
    draw(x,y); d.text((x+46*K,y-11*K),text,fill='black',font=f(17)); x+=46*K+d.textlength(text,font=f(17))+30*K
def dot(c): return lambda x,y:d.ellipse((x+12*K,y-7*K,x+26*K,y+7*K),fill=c,outline='white',width=2*K)
item(lambda x,y:(d.line((x,y,x+38*K,y),fill=WALL,width=4*K),dot(WALL)(x,y)),'town wall with a gate')
item(dot(WG),'water gate, where a wall crosses the river')
item(lambda x,y:(d.line((x,y,x+38*K,y),fill=BR,width=10*K),d.line((x,y,x+38*K,y),fill='white',width=4*K)),'bridge')
item(lambda x,y:d.rectangle((x+4*K,y-9*K,x+36*K,y+9*K),fill=OUTL),'town outside the wall')
item(lambda x,y:d.polygon([(x+12*K,y-7*K),(x+27*K,y-6*K),(x+25*K,y+7*K),(x+11*K,y+6*K)],fill=BR),'market place')
y+=34*K; x=G
item(lambda x,y:d.line((x,y,x+38*K,y),fill=ROAD,width=3*K),'main road'); item(lambda x,y:d.line((x,y,x+38*K,y),fill=STREET,width=2*K),'side street')
d.text((x,y-11*K),'Set by hand here: how wide the river is, how near the town lies to it, one or two walls.',fill=(70,70,70),font=f(16))
im.save(OUT+'walls-at-the-river.png'); im.resize((W//2,H//2),Image.LANCZOS).save(OUT+'look.png'); print(im.size)
