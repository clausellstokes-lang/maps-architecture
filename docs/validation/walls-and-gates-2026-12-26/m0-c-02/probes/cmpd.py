"""cmpd.py <before> <after>: towns whose digests differ, and what differs"""
import json,glob,sys,os,math
A,B=sys.argv[1:3]; n=m=0; out=[]
def pts(w): return [tuple(p) for p in w['ring']]
for f in sorted(glob.glob(B+'/*.jsonl')):
    g=A+'/'+os.path.basename(f)
    if not os.path.exists(g) or not os.path.getsize(f) or not os.path.getsize(g): continue
    a=json.loads(open(g).readlines()[-1]); b=json.loads(open(f).readlines()[-1]); n+=1
    if a.get('dig')==b.get('dig') and a.get('dat')==b.get('dat'): continue
    m+=1; w=[]
    for i,(p,q) in enumerate(zip(a['walls'],b['walls'])):
        P,Q=pts(p),pts(q)
        if P==Q: w.append(f'wall {i+1} same'); continue
        from shapely.geometry import LineString
        L,M=LineString(P+P[:1]),LineString(Q+Q[:1]); w.append(f'wall {i+1} {L.hausdorff_distance(M)/100:.1f} m')
    c=lambda d:[(x['k'],x['course']['laid'] if x['course'] else None,len(x['course']['held']) if x['course'] else None,[r[0] for r in x['loose'] if r[0]>1500]) for x in d['cs'] if x]
    out.append((os.path.basename(f)[:-6],w,'L0' if a['dig'][0]!=b['dig'][0] else '',c(a) if c(a)!=c(b) else '',c(b) if c(a)!=c(b) else '','ways',len(a['ways']),len(b['ways'])))
print(n,'compared',m,'moved')
for o in out: print(*o)
