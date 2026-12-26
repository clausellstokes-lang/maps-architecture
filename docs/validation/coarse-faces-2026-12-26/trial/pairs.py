"""pairs.py <dir>: loose ends under 12 m from the nearest fork, and those whose fork has two (from the lines of a record)"""
import json,glob,sys,math,collections,re
def ends(lines):
    adj=collections.defaultdict(set); P=lambda z:tuple(map(int,z.split(',')))
    for w,rs in lines.items():
        for r in rs:
            q=[P(z) for z in r.split()]
            for a,b in zip(q,q[1:]): adj[a].add(b); adj[b].add(a)
    out=[]
    for e in adj:
        if len(adj[e])!=1: continue
        s=0;b=None;p=e
        while s<1200:
            n=[q for q in adj[p] if q!=b]
            if not n: break
            s+=math.dist(p,n[0]); b,p=p,n[0]
            if len(adj[p])!=2: break
        if s<1200: out.append((s,e,p,len(adj[p])))
    return out
if __name__=='__main__':
    n=pr=t=tp=0
    for f in sorted(glob.glob(sys.argv[1]+'/*.json')):
        d=json.load(open(f)); 
        if 'lines' not in d: continue
        E=ends(d['lines']); c=collections.Counter(e[2] for e in E); q=[e for e in E if c[e[2]]>1]; n+=len(E); pr+=len(q); t+=1; tp+=bool(q)
        if q and '-v' in sys.argv: print(d['name'],q)
    print('towns',t,'ends under 12 m',n,'in pairs',pr,'towns',tp)
