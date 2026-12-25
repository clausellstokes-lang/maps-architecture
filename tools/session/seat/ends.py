import json,glob,os,math,sys,collections
# roads running along the map's edge: for each way that touches the frame, the length of its run within 60 m of a side counted back from its end
def run(folder):
    n=0; long=[]; short=0
    for f in sorted(glob.glob(folder+'/*.jsonl')):
        k=os.path.basename(f)[:-6]; d=json.loads(open(f).readline())
        if 'net' not in d: continue
        F=d['frame']; x0,y0,x1,y1=(min(p[0] for p in F),min(p[1] for p in F),max(p[0] for p in F),max(p[1] for p in F)) if isinstance(F[0],list) else F
        for w in d['net']:
            for pts in (w['pts'],w['pts'][::-1]):
                if len(pts)<2: continue
                a=pts[-1]; e=min(a[0]-x0,x1-a[0],a[1]-y0,y1-a[1])
                if e>3000: continue
                n+=1
                if e>50: short+=1
                L=0
                for p,q in zip(pts[::-1],pts[::-1][1:]):
                    if min(q[0]-x0,x1-q[0],q[1]-y0,y1-q[1])>6000: break
                    L+=math.dist(p,q)
                if L>15000: long.append((round(L/100),k,w['c'],w['s']))
    print(folder,'ends',n,'short of the edge',short,'along it over 150 m',len(long)); print(sorted(long)[::-1][:20])
for x in sys.argv[1:]: run(x)
