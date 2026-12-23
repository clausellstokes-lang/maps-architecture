import json,glob,sys,os,math,re
K='/home/user/maps-scratch/'; A,B=sys.argv[1:3]
def segs(L): return [(p,q) for l in L for p,q in zip(l,l[1:])]
def grid(S,c=2000):
    g={}
    for i,(p,q) in enumerate(S):
        for x in range(int(min(p[0],q[0])//c),int(max(p[0],q[0])//c)+1):
            for y in range(int(min(p[1],q[1])//c),int(max(p[1],q[1])//c)+1): g.setdefault((x,y),[]).append(i)
    return g
def near(p,S,g,c=2000):
    m=1e18
    for r in range(0,40):
        cx,cy=int(p[0]//c),int(p[1]//c)
        for x in range(cx-r,cx+r+1):
            for y in range(cy-r,cy+r+1):
                if max(abs(x-cx),abs(y-cy))!=r: continue
                for i in g.get((x,y),()):
                    a,b=S[i];dx=b[0]-a[0];dy=b[1]-a[1];l=dx*dx+dy*dy;t=0 if l==0 else max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l));m=min(m,(p[0]-a[0]-t*dx)**2+(p[1]-a[1]-t*dy)**2)
        if m<1e18 and m<=(r*c)**2: break
    return math.sqrt(m)
def samp(L):
    o=[]
    for p,q in segs(L):
        n=max(1,int(math.hypot(q[0]-p[0],q[1]-p[1])//500)); o+=[(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n) for i in range(n)]
    return o
R={'wall 1':r's3\.commit/traced/line','walls 2+':r'growth.*trace/traced/line','setback lines':r'strips/lines','main ways':r'spines/|roads/'}
T={c:[0,0,0,0,0.0,'',set()] for c in R}
for f in sorted(glob.glob(K+B+'/*.json')):
    g=f.replace('/'+B+'/','/'+A+'/')
    if not os.path.exists(g): continue
    a=json.load(open(g))['lines'];b=json.load(open(f))['lines']
    for c,rx in R.items():
        close=lambda k,l: l+[l[0]] if 'line' in k and c!='main ways' and 'strips' not in k else l
        la=[close(k,l) for k,l in a.items() if re.search(rx,k) and len(l)<4000]; lb=[close(k,l) for k,l in b.items() if re.search(rx,k) and len(l)<4000]
        if not la or not lb: continue
        for X,Y in((la,lb),(lb,la)):
            S=segs(Y);G=grid(S)
            for p in samp(X):
                d=near(p,S,G)/100; t=T[c]; t[0]+=1; t[1]+=d>0.356; t[2]+=d>1; t[3]+=d>5
                if d>0.356: t[6].add(os.path.basename(f))
                if d>t[4]: t[4]=d;t[5]=os.path.basename(f)
for c,t in T.items(): print(f"{c}: samples {t[0]}, over 0.356 m {100*t[1]/max(1,t[0]):.2f} % in {len(t[6])} towns, over 1 m {100*t[2]/max(1,t[0]):.2f} %, over 5 m {100*t[3]/max(1,t[0]):.2f} %, farthest {t[4]:.1f} m ({t[5]})")
