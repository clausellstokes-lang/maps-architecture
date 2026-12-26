import json,glob,sys,os,math
def cross(a,b,c,d):
    o=lambda p,q,r:(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
    return o(a,b,c)*o(a,b,d)<0 and o(c,d,a)*o(c,d,b)<0
def go(folder):
    out={}
    for f in sorted(glob.glob(folder+'/*.jsonl')):
        try: d=json.loads(open(f).readlines()[-1])
        except Exception: continue
        if 'net' not in d: continue
        for w,x in zip(d['net'],d['netx']): w['id']=x['id']
        fr=d.get('frame') or d.get('box')
        W=[w for w in d['net'] if w['c'] in('primary','through') and len(w['pts'])>1]
        g=lambda p:(p['x'],p['y']) if isinstance(p,dict) else tuple(p)
        if isinstance(fr,dict): x0,x1,y0,y1=fr['minX'],fr['maxX'],fr['minY'],fr['maxY']
        elif isinstance(fr[0],(list,dict)): q=[g(p) for p in fr]; x0,x1,y0,y1=min(p[0] for p in q),max(p[0] for p in q),min(p[1] for p in q),max(p[1] for p in q)
        else: x0,y0,x1,y1=fr
        e=lambda p:min(p[0]-x0,x1-p[0],p[1]-y0,y1-p[1])/100
        t=[];X=[];L={}
        for w in W:
            P=[g(p) for p in w['pts']]
            L[w['id']]=(w['s'],sum(math.dist(p,q) for p,q in zip(P,P[1:]))/100)
            for Q in(P,P[::-1]):
                if e(Q[-1])<0.5 and len(Q)>2:
                    a,b,c=Q[-3:]; v=(b[0]-a[0],b[1]-a[1]);u=(c[0]-b[0],c[1]-b[1])
                    k=(v[0]*u[0]+v[1]*u[1])/max(1e-9,math.hypot(*v)*math.hypot(*u)); k=max(-1,min(1,k))
                    t.append((round(math.degrees(math.acos(k))),w['id'],w['s'],round(math.hypot(*u)/100)))
                    for z in W:
                        if z is w: continue
                        R=[g(p) for p in z['pts']]
                        if any(cross(b,c,m,n) for m,n in zip(R,R[1:])): X.append((w['id'],z['id']))
        out[os.path.basename(f)[:-6]]=(t,X,L)
    return out
A=go(sys.argv[1]);B=go(sys.argv[2]);K=[k for k in A if k in B]
for n,R in(('base',A),('new',B)):
    T=[x for k in K for x in R[k][0]]
    print(n,'towns',len(K),'ends',len(T),'last turn >60:',sum(x[0]>60 for x in T),'>90:',[(k,x) for k in K for x in R[k][0] if x[0]>90][:12],'crossed',[(k,x) for k in K for x in R[k][1]][:12],'last piece m max',max([x[3] for x in T] or [0]))
    for s in(1,2,3):
        l=[v[1] for k in K for v in R[k][2].values() if v[0]==s]; print('  stage',s,'roads',len(l),'km',round(sum(l)/1000,1),'longest',round(max(l or[0])))
