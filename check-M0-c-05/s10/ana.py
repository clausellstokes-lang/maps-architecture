"""ana.py <armA> <armB>: the trial's figures, over the towns finished on both sides"""
import json,math,os,sys
W='/home/user/maps-scratch/waves/check-M0-c-05/s10/arms/'
P=lambda t:[tuple(map(int,q.split(','))) for q in t.split()]
def d(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1]; l=dx*dx+dy*dy
    t=0 if l==0 else max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l))
    return math.hypot(a[0]+t*dx-p[0],a[1]+t*dy-p[1])
def turn(a,b,c):
    u=(b[0]-a[0],b[1]-a[1]); v=(c[0]-b[0],c[1]-b[1]); return abs(math.degrees(math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1])))
def read(x):
    r=dict(b90=[],b60=[],b45=[],beside5=[],beside10=[],dead=0,streets=0,km=0,refused=0,T=0)
    L={w:[P(t) for t in v] for w,v in x['lines'].items()}
    X=[(P(j[3])[0],j[2].split()) for j in x['junctions'] if j[1]=='X' and ',' in j[3]]
    grown={s[0]:s for g in x['streets'] for s in g if s[0] in L}
    r['streets']=len(grown)
    for w in grown:
        for run in L[w]: r['km']+=sum(math.dist(a,b) for a,b in zip(run,run[1:]))/1e5
        for at,arms in X:
            if w not in arms: continue
            for run in L[w]:
                for i in range(1,len(run)-1):
                    if math.dist(run[i],at)<1:
                        t=turn(run[i-1],run[i],run[i+1])
                        for k,m in (('b90',90),('b60',60),('b45',45)):
                            if t>m: r[k].append((w,round(t),round(min(math.dist(run[i-1],run[i]),math.dist(run[i],run[i+1]))/100,1)))
    for j in x['junctions']:
        if j[1]=='T': r['T']+=1
        if j[1]!='end' or ',' not in j[3]: continue
        a=j[2].split()
        if len(a)!=1 or a[0] not in grown: continue
        r['dead']+=1; at=P(j[3])[0]
        m=min((d(at,p,q),w) for w,rs in L.items() if w!=a[0] for run in rs for p,q in zip(run,run[1:]))
        for k,c in (('beside5',500),('beside10',1000)):
            if m[0]<c: r[k].append((a[0],m[1],round(m[0]/100,1)))
    r['refused']=sum(sum(v for v in e.values()) for l in (x['refused'][0],x['refused'][2],x['refused'][3]) for e in l if e)
    return r
A,B=sys.argv[1:3]; tot={}; mv=[]; n=0; err=[]
for f in sorted(set(os.listdir(W+'c-'+A))&set(os.listdir(W+'c-'+B))):
    if not f.endswith('.json'): continue
    a,b=(json.load(open(f'{W}c-{z}/{f}')) for z in (A,B)); n+=1
    if 'error' in a or 'error' in b: err.append((f,a.get('error'),b.get('error'))); continue
    ra,rb=read(a),read(b)
    for i,z in enumerate((ra,rb)):
        for k,v in z.items(): tot.setdefault(k,[0,0])[i]+=v if isinstance(v,(int,float)) else len(v)
    same=a['lines']==b['lines'] and a['junctions']==b['junctions']
    if a['s5']!=b['s5']:
        lb=set(map(str,a['lines'].values())); first=[w for w,v in b['lines'].items() if str(v) not in lb][:3]
        mv.append((f[:-5],'lines' if not same else 'record',f"ways {len(a['lines'])}>{len(b['lines'])}",'b45',[q[:2] for q in ra['b45']],'>',rb['b45'],'first',first))
print(n,'towns; errors',err)
for k,(x,y) in tot.items(): print(f'{k:9} {x:10.1f} {y:10.1f} {100*(y-x)/x if x else 0:+.2f} %')
print(len(mv),'towns move'); [print(*m) for m in mv]
