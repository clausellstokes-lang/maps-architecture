"""angle at which a last-stage road parts from the road it starts on, over 100 and 200 m (share within bands)"""
import json,sys,math,statistics as st,collections
R=collections.defaultdict(list); L=collections.defaultdict(list)
def at(p,s,d):
    # point d metres along polyline p from index s forward
    c=0
    for i in range(s,len(p)-1):
        l=math.dist(p[i],p[i+1])
        if c+l>=d: t=(d-c)/l; return (p[i][0]+t*(p[i+1][0]-p[i][0]),p[i][1]+t*(p[i+1][1]-p[i][1]))
        c+=l
    return p[-1]
for f in sys.argv[1:]:
    for l in open(f):
        d=json.loads(l)
        if 'ways' not in d: continue
        W=[(w['stage'] or 1,[(x/100,y/100) for x,y in w['pts']]) for w in d['ways'] if len(w['pts'])>1]; last=max(s for s,_ in W)
        for s,p in W:
            if s!=last: continue
            best=None
            for s2,q in W:
                if s2>=last: continue
                for i,z in enumerate(q):
                    e=math.dist(z,p[0])
                    if best is None or e<best[0]: best=(e,q,i)
            if best is None or best[0]>1: continue
            _,q,i=best
            for D,box in((100,R),(200,L)):
                a=at(p,0,D); v=(a[0]-p[0][0],a[1]-p[0][1]); m=[]
                for r,j in((q,i),(q[::-1],len(q)-1-i)):
                    b=at(r,j,D); u=(b[0]-p[0][0],b[1]-p[0][1]); n=math.hypot(*u)*math.hypot(*v)
                    if n and math.hypot(*u)>D*.5: m.append(math.degrees(math.acos(max(-1,min(1,(u[0]*v[0]+u[1]*v[1])/n)))))
                if m: box[d['kind']].append(min(m))
for k in R: print(k,'roads',len(R[k]),*(f"{D} m: median {st.median(b[k]):.0f} min {min(b[k]):.0f} max {max(b[k]):.0f} under 15: {sum(x<15 for x in b[k])} over 75: {sum(x>75 for x in b[k])}" for D,b in((100,R),(200,L))))
