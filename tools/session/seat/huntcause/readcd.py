import json,sys,math,collections
d=json.loads(open(sys.argv[1]).readlines()[-1])
def segd(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1]; l=dx*dx+dy*dy; t=0 if l==0 else max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)); return math.dist(p,(a[0]+dx*t,a[1]+dy*t))
def inside(r,p):
    c=False
    for a,b in zip(r,r[1:]+r[:1]):
        if (a[1]>p[1])!=(b[1]>p[1]) and p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]: c=not c
    return c
def cross(a,b,c,d):
    o=lambda p,q,r:(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
    return o(a,b,c)*o(a,b,d)<0 and o(c,d,a)*o(c,d,b)<0
xy=lambda p:(p['x'],p['y'])
def area(r): return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1]))/2
for u in d['u']:
    L=[[xy(p) for p in r] for r in u['l1']]; K=[[xy(p) for p in r] for r in u['kerb']]
    print('=== face l1',[(len(r),round(area(r)/1e4)) for r in L],'kerb',[(len(r),round(area(r)/1e4)) for r in K],'spines',u['spines'],'runs',len(u['runs']),'longest',u['longest'],'pts',len(u['longestPts']),'feet',len(u['feet']),'clear',sum(f['clear'] for f in u['feet']),'tries',len(u['tries']))
    for r in u['runs']: print('   run',r['ring'],r['n'],[round(r['a'][k]/100) for k in 'xy'],[round(r['b'][k]/100) for k in 'xy'])
    C=collections.Counter()
    ex={}
    for t in u['tries']:
        ch=[xy(p) for p in t['chain']]; w=t['why']
        if w!='crossing': C[(t['rung'],w)]+=1; ex.setdefault((t['rung'],w),t); continue
        bad=[]
        for i in range(1,len(ch)-1):
            if not inside(L[0],ch[i]): bad.append(f'point{i} outside l1'); break
        if not bad:
            for i,(p,q) in enumerate(zip(ch,ch[1:])):
                n=sum(cross(p,q,a,b) for r in L for a,b in zip(r,r[1:]+r[:1]))
                near=min(segd(v,p,q) for r in L for v in r)
                m=((p[0]+q[0])/2,(p[1]+q[1])/2)
                if n: bad.append(f'seg{i} crosses {n}'); break
                if not inside(L[0],m): bad.append(f'seg{i} mid outside'); break
                ends=[min(segd(z,a,b) for r in L for a,b in zip(r,r[1:]+r[:1])) for z in (p,q)]
                bad.append(f'seg{i} near {round(near)} ends {round(ends[0])},{round(ends[1])}')
        key=(t['rung'],'crossing',bad[-1] if any('cross' in b or 'outside' in b for b in bad) else 'touch: '+re.sub(r'\d+','#',bad[-1]) if False else (bad[-1] if any('cross' in b or 'outside' in b for b in bad) else 'touch')); C[key]+=1; ex.setdefault(key,t)
    for k,n in C.most_common(14):
        t=ex[k]; print('  ',n,k,'k',t['k'],'ends',t['ends'],'chain m',[(round(p['x']/100,1),round(p['y']/100,1)) for p in t['chain']],'kp',[(round(p['x']/100,1),round(p['y']/100,1)) for p in t['kp']])
print('------ the edges one attempt crosses')
for u in d['u']:
    L=[[xy(p) for p in r] for r in u['l1']]
    for t in [t for t in u['tries'] if t['rung']=='c' and t['why']=='crossing'][:3]:
        ch=[xy(p) for p in t['chain']]
        print('try k',t['k'],[(p[0],p[1]) for p in ch])
        for i,(p,q) in enumerate(zip(ch,ch[1:])):
            for r in L:
                n=len(r)
                for j,(a,b) in enumerate(zip(r,r[1:]+r[:1])):
                    if cross(p,q,a,b): print('    seg',i,'crosses l1 edge',j,'of',n,a,b,'prev',r[j-1],'next',r[(j+2)%n])
