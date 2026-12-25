import json,math
from PIL import Image,ImageDraw,ImageFont
P='/tmp/claude-0/s/142475026878/scratchpad/newpic/'
K=2; S=760*K; G=24*K; TOP=100*K; CAP=64*K; LEG=112*K
FD='/usr/share/fonts/truetype/dejavu/DejaVuSans'; f=lambda n,b=False: ImageFont.truetype(FD+('-Bold' if b else '')+'.ttf',n*K)
BG=(250,248,242); WATER=(158,196,224); IN=(238,228,206); OUTL=(226,196,140); ROAD=(70,66,62); STREET=(170,160,148); WALL=(178,44,44); BR=(20,20,20)
flat={(d['seed'],d['form']):d for d in map(json.loads,open(P+'two-towns.jsonl'))}
def river(name):
    q=json.load(open(P+'gy/'+name+'.json')); o=[('dots',q['lastStageLand']['nodes'],q['lastStageLand']['cellHa'])]
    return dict(out=o,water=q['water'],streets=[w['pts'] for w in q['streets']],roads=[w['pts'] for w in q['roads']],bridges=q['bridgesUsed'],walls=[(w['ring'],w['gates']) for w in q['walls']],plaza=q['plaza'],frame=q['frame'])
def plain(seed,form):
    q=flat[(seed,form)]; s=q['stages'][-1]; o=[('ring',s['outline'])]+[('ring',r) for r in s.get('loose') or []]
    return dict(out=o,water=q['water'],streets=[w['pts'] for w in q['net'] if w['c'] not in('primary','through')],roads=[w['pts'] for w in q['ways']],bridges=[],walls=[(w['ring'],w['main']) for w in q['walls']],plaza=None,centre=q['centre'],frame=None)
PAN=[(river('river-20-two-walls-45m-new'),'The town you pointed at','Both walls now share one line at the river.'),
     (river('river-23-town-between-the-walls-40m-new'),'The other form','The old wall stands back; a whole quarter fits between.'),
     (plain(5,'clusters'),'One wall, 30 % of the land outside','Suburbs at the gates, rows along the wall, loose groups.'),
     (plain(3,'clusters'),'Two walls, 30 % of the land outside','The same, unevenly spread: some sides have none.')]
W=S*2+G*3; H=TOP+(S+CAP)*2+LEG; im=Image.new('RGB',(W,H),'white'); d=ImageDraw.Draw(im)
d.text((G,18*K),'Walls that come close share one line, and more of the town lies outside',fill='black',font=f(26,True))
d.text((G,56*K),'Trial maps, not built into the program yet. The walls (top) and the houses outside (bottom) are two separate trials.',fill=(70,70,70),font=f(17))
for i,(q,t1,t2) in enumerate(PAN):
    r,c=divmod(i,2); X=G+c*(S+G); Y=TOP+r*(S+CAP)+CAP
    pts=[p for ring,_ in q['walls'] for p in ring]+[p for o in q['out'] for p in o[1]]
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]; cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2; M=max(max(xs)-min(xs),max(ys)-min(ys))/2+9000
    if q['frame']:
        M=min(M,165000); F=q['frame']; x0f,x1f=min(p[0] for p in F),max(p[0] for p in F); y0f,y1f=min(p[1] for p in F),max(p[1] for p in F); cx=min(max(cx,x0f+M),x1f-M); cy=min(max(cy,y0f+M),y1f-M)
    U=lambda p:(S/2+(p[0]-cx)/M*S/2,S/2-(p[1]-cy)/M*S/2)
    cell=Image.new('RGB',(S,S),BG); e=ImageDraw.Draw(cell)
    for o in q['out']:
        if o[0]=='ring': e.polygon([U(p) for p in o[1]],fill=OUTL)
    e.polygon([U(p) for p in q['walls'][-1][0]],fill=IN)
    for o in q['out']:
        if o[0]=='dots':
            rr=math.sqrt(o[2]*1e8/math.pi)/M*S/2*1.12
            for n in o[1]: x,y=U(n); e.ellipse((x-rr,y-rr,x+rr,y+rr),fill=OUTL)
    for w in q['water']: e.polygon([U(p) for p in w],fill=WATER)
    for w in q['streets']:
        if len(w)>1: e.line([U(p) for p in w],fill=STREET,width=2*K,joint='curve')
    for w in q['roads']:
        if len(w)>1: e.line([U(p) for p in w],fill=ROAD,width=3*K,joint='curve')
    for b in q['bridges']:
        a,z=U(b[0]),U(b[1]); e.line((a,z),fill=BR,width=10*K); e.line((a,z),fill=(255,255,255),width=4*K)
    for ring,gates in q['walls']:
        g=[U(p) for p in ring]; e.line(g+[g[0],g[1]],fill=WALL,width=4*K,joint='curve')
    for ring,gates in q['walls']:
        for m in gates: x,y=U(m); a=7*K; e.ellipse((x-a,y-a,x+a,y+a),fill=WALL,outline='white',width=2*K)
    if q['plaza']: e.polygon([U(p) for p in q['plaza']],fill=BR)
    else: x,y=U(q['centre']); a=8*K; e.rectangle((x-a,y-a,x+a,y+a),fill=BR)
    L=500*100/M*S/2; e.line((S-24*K-L,S-22*K,S-16*K,S-22*K),fill=BG,width=12*K); e.line((S-20*K-L,S-22*K,S-20*K,S-22*K),fill='black',width=4*K); e.text((S-20*K-L,S-50*K),'500 m',fill='black',font=f(16),stroke_width=5*K,stroke_fill=BG)
    im.paste(cell,(X,Y)); d.rectangle((X,Y,X+S,Y+S),outline=(200,195,185),width=K); d.text((X,Y-54*K),t1,fill='black',font=f(20,True)); d.text((X,Y-27*K),t2,fill=(70,70,70),font=f(17))
y=H-LEG+30*K; x=G
def item(draw,text):
    global x
    draw(x,y); d.text((x+46*K,y-11*K),text,fill='black',font=f(17)); x+=46*K+d.textlength(text,font=f(17))+30*K
def dot(c): return lambda x,y:d.ellipse((x+12*K,y-7*K,x+26*K,y+7*K),fill=c,outline='white',width=2*K)
item(lambda x,y:(d.line((x,y,x+38*K,y),fill=WALL,width=4*K),dot(WALL)(x,y)),'town wall with a gate')
item(lambda x,y:d.rectangle((x+4*K,y-9*K,x+36*K,y+9*K),fill=OUTL),'town outside the last wall')
item(lambda x,y:(d.line((x,y,x+38*K,y),fill=BR,width=10*K),d.line((x,y,x+38*K,y),fill='white',width=4*K)),'bridge')
item(lambda x,y:d.polygon([(x+12*K,y-7*K),(x+27*K,y-6*K),(x+25*K,y+7*K),(x+11*K,y+6*K)],fill=BR),'market place')
y+=34*K; x=G
item(lambda x,y:d.line((x,y,x+38*K,y),fill=ROAD,width=3*K),'main road'); item(lambda x,y:d.line((x,y,x+38*K,y),fill=STREET,width=2*K),'side street')
im.save(P+'walls-and-outside.png'); im.resize((W//2,H//2),Image.LANCZOS).save(P+'look.png'); print(im.size)
