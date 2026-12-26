"""causes.py <dump dir> <list> : each coarse face inside the wall: its dead ends, why each stopped, how far the next line is, and what joining alone would do"""
import json,sys,re,math,collections
def area(r): return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1]))/2
def foot(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1]; l=dx*dx+dy*dy; t=0 if l==0 else max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)); q=(a[0]+t*dx,a[1]+t*dy); return math.hypot(q[0]-p[0],q[1]-p[1]),t,q
def left(a,b,p): return (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])
def ray(p,u,ring,skip):
    best=None
    for i in range(len(ring)):
        if i in skip: continue
        a,b=ring[i],ring[(i+1)%len(ring)]
        d=(b[0]-a[0],b[1]-a[1]); den=u[0]*d[1]-u[1]*d[0]
        if abs(den)<1e-9: continue
        w=(a[0]-p[0],a[1]-p[1]); t=(w[0]*d[1]-w[1]*d[0])/den; s=(w[0]*u[1]-w[1]*u[0])/den
        if t>1 and 0<=s<=1 and (best is None or t<best[0]): best=(t,i)
    return best
def tips(ring):
    n=len(ring); return [i for i in range(n) if ring[(i-1)%n][:2]==ring[(i+1)%n][:2]]
def split(ring,i,e,q):
    n=len(ring); A=[]; k=i
    # from tip i forward to edge e, then q
    while True:
        A.append(ring[k]); 
        if k==e: break
        k=(k+1)%n
    A.append(q); B=[q]; k=(e+1)%n
    while True:
        B.append(ring[k])
        if k==i: break
        k=(k+1)%n
    return A,B
def nearest(ring,i):
    n=len(ring); p=ring[i]; b=ring[(i-1)%n]; best=None
    own=p[3].split(':')[1] if ':' in p[3] else ''
    for e in range(n):
        a,c=ring[e],ring[(e+1)%n]
        if not a[3].startswith('way:') and 'setback' not in a[3]: continue
        if a[3].startswith('way:') and a[3].split(':')[1]==own: continue
        d,t,q=foot(p,a,c)
        if (q[0]-p[0])*(p[0]-b[0])+(q[1]-p[1])*(p[1]-b[1])<=0 or left(a,c,p)<=0: continue
        if best is None or d<best[0]: best=(d,e,[round(q[0]),round(q[1]),0,'x'],a[3])
    return best
def joined(ring,X):
    done=[ring]; ch=True
    while ch:
        ch=False
        for r in done:
            for i in tips(r):
                b=nearest(r,i)
                if b and b[0]<=X:
                    A,B=split(r,i,b[1],b[2]); done.remove(r); done+=[A,B]; ch=True; break
            if ch: break
    return max(area(r) for r in done)/1e8
if __name__=='__main__':
    D=sys.argv[1]; tot=collections.Counter(); nf=0
    for nm in open(sys.argv[2]).read().split('\n'):
        if not nm: continue
        d=json.load(open(D+'/'+re.sub('[^A-Za-z0-9]+','-',nm)+'.json')); lim=sum(d['band']); L=d['dump']['log']
        tipwhy={}; first=[]
        for l in L:
            if 'why' in l and 'tip' in l:
                if l['way']: tipwhy[l['way']]=l
                else: first.append(l)
        for f in d['dump']['faces']:
            if not f['inside'] or f['ha']<=lim: continue
            nf+=1; r=f['rings'][0]; n=len(r); T=tips(r); per=sum(math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]) for i in range(n))
            spur=sum(math.hypot(r[i][0]-r[(i+1)%n][0],r[i][1]-r[(i+1)%n][1]) for i in range(n) if r[i][2])/2
            kinds=collections.Counter()
            for i in range(n):
                k=r[i][3]; ln=math.hypot(r[i][0]-r[(i+1)%n][0],r[i][1]-r[(i+1)%n][1])/100
                if r[i][2]: continue
                kinds['main' if (':through' in k or ':primary' in k) else 'street' if k.startswith('way') else 'wall' if 'setback' in k or 'wall' in k else 'water' if 'shore' in k or 'bank' in k else 'square' if 'reserved' in k else k or 'none']+=ln
            why=collections.Counter(); ds=[]
            for i in T:
                w='way:'+r[(i-1)%n][3].split(':')[1] if r[(i-1)%n][3].startswith('way') else '?'
                l=tipwhy.get(w); ag=''
                if l and l['why']=='parallel':
                    a=l.get('against') or {}; ag=':'+(a.get('kind','?') if a.get('kind')!='way' else ('own-side ' if False else '')+a.get('cls',''))
                why[(l['why']+ag) if l else 'none']+=1
                p,b=r[i],r[(i-1)%n]; u=(p[0]-b[0],p[1]-b[1]); q=math.hypot(*u); u=(u[0]/q,u[1]/q); h=ray(p,u,r,{(i-1)%n,i}); near=nearest(r,i)
                ds.append((round(h[0]/100) if h else -1, round(near[0]/100) if near else -1))
            onring=lambda q:min(foot(q,r[i],r[(i+1)%n])[0] for i in range(n) if not r[i][2])<2
            s1=collections.Counter(l['why']+(':'+((l.get('against') or {}).get('cls') or (l.get('against') or {}).get('kind','')) if l['why']=='parallel' else '') for l in first if onring(l['tip']))
            s0=collections.Counter(l['why'] for l in L if 'noseed' in l and onring(l['noseed']))
            J=[round(joined(r,X),1) for X in (500,1050,2000,4000,8000)]
            for X,j in zip((5,10.5,20,40,80),J): tot[X]+= j<=lim
            tot.update({'why '+k:v for k,v in why.items()}); tot['tips']+=len(T); tot['no tip']+=not T
            print(f"{nm} | {f['ha']} lim {lim:.1f} | rim m {dict((k,round(v)) for k,v in kinds.items())} rings {f['ringsN']} | tips {len(T)} {round(spur/100)} m | {dict(why)} | ahead/near {ds} | seeds barred {dict(s0)} first step refused {dict(s1)} | joined 5,10.5,20,40,80: {J}")
    print(nf,dict(tot))
