import json,sys,math,collections
def segd(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1]; l=dx*dx+dy*dy; t=0 if l==0 else max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)); return math.dist(p,(a[0]+dx*t,a[1]+dy*t))
xy=lambda p:(p['x'],p['y']) if isinstance(p,dict) else tuple(p)
f=sys.argv[1]
u=json.loads(open(f+'.cd.jsonl').readlines()[-1])['u']; d=json.loads(open(f+'.jsonl').readlines()[-1])
W=[(w['c'],w['s'],[xy(p) for p in w['pts']]) for w in d['net']]
walls=[[xy(p) for p in (w['ring'] if isinstance(w,dict) else w)] for w in d['walls']]
print('walls',[ (len(w)) for w in walls], 'keys', list(d['walls'][0].keys()) if isinstance(d['walls'][0],dict) else '')
def dring(p,r): return min((segd(p,a,b),i) for i,(a,b) in enumerate(zip(r,r[1:]+r[:1])))
def dline(p,l): return min((segd(p,a,b),i) for i,(a,b) in enumerate(zip(l,l[1:])))
for q in u:
    L=[[xy(p) for p in r] for r in q['l1']]; K=[[xy(p) for p in r] for r in q['kerb']]
    print('face',len(L[0]),'pts; tries',len(q['tries']))
    H=collections.Counter()
    for t in q['tries']:
        ch=[xy(p) for p in t['chain']]
        for e,z in zip(t['ends'],(ch[0],ch[-1])):
            dl=min(dring(z,r)[0] for r in L); w=min((dline(z,p)[0],c,s) for c,s,p in W); wl=min(dring(z,r)[0] for r in walls)
            H[(t['why'],e[0],e[1],'l1',round(dl/100,1) if dl>26 else '<=att','way',round(w[0]/100,1),w[1],w[2],'wall',round(wl/100))]+=1
    for k,n in H.most_common(12): print('  ',n,k)
    # each ring edge: distance of its middle from the nearest way line and wall
    r=L[0]; S=collections.OrderedDict()
    for a,b in zip(r,r[1:]+r[:1]):
        m=((a[0]+b[0])/2,(a[1]+b[1])/2); w=min((dline(m,p)[0],c,s) for c,s,p in W); wl=min(dring(m,x)[0] for x in walls); kd=min(dring(m,x)[0] for x in K)
        k=(round(w[0]/100,1),w[1],w[2],round(wl/100,1),round(kd/100,1)); S[k]=S.get(k,0)+math.dist(a,b)/100
    for k,l in S.items(): 
        if l>4: print('   ring edge',round(l),'m: nearest way',k[0],k[1],k[2],'wall',k[3],'kerb',k[4])
