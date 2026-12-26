import json,math,sys
P=lambda t:[tuple(map(int,q.split(','))) for q in t.split()]
def d(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1]; l=dx*dx+dy*dy
    t=0 if l==0 else max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l))
    return math.hypot(a[0]+t*dx-p[0],a[1]+t*dy-p[1])
def beside(x,lim=1000):
    L={w:[P(t) for t in v] for w,v in x['lines'].items()}
    grown={s[0]:s for g in x['streets'] for s in g if s[0] in L}
    out={}
    for j in x['junctions']:
        if j[1]!='end' or ',' not in j[3]: continue
        a=j[2].split()
        if len(a)!=1 or a[0] not in grown: continue
        at=P(j[3])[0]
        m=min((d(at,p,q),w) for w,rs in L.items() if w!=a[0] for run in rs for p,q in zip(run,run[1:]))
        if m[0]<lim: out[a[0]]=(m[1],round(m[0]/100,1),at)
    return out,grown,L
S='/home/user/maps-scratch/waves/check-M0-c-05/s10/'
for t,ways in (('flat-149',['way:65']),('flat-53',['way:312']),('flat-1',['way:19']),('flat-65',['way:96']),('flat-59',['way:22']),('plain-11',['way:78']),('flat-45',['way:178']),('river-8',['way:263'])):
    a=json.load(open('/home/user/maps-scratch/waves/trial-s10/c-base/'+t+'.json')); b=json.load(open(S+'c-tree/'+t+'.json'))
    ba,ga,La=beside(a); bb,gb,Lb=beside(b)
    print(t,'ends within 10 m of another way, no junction: base',len(ba),'tree',len(bb),'| within 5 m: base',sum(1 for v in ba.values() if v[1]<5),'tree',sum(1 for v in bb.values() if v[1]<5))
    for w in ways:
        sa=ga.get(w); sb=gb.get(w)
        print('   ',w,'base:',None if sa is None else (sa[2],sa[3],La[w]),'beside',ba.get(w))
        print('   ',w,'tree:',None if sb is None else (sb[2],sb[3],Lb[w]),'beside',bb.get(w))
    # ends of the tree that are beside a way and whose street has the same points up to its last but one on the base (an end the rule itself made)
    own=[(w,v) for w,v in bb.items() if w in ga and gb[w][5]!=ga[w][5] and gb[w][5].split()[:2]==ga[w][5].split()[:2] and w not in ba]
    print('    new ends beside a way on streets that start alike on both sides:',[(w,v[0],v[1]) for w,v in own][:8])
