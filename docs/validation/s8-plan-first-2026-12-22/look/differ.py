# differ.py today.json,other.json … : how many blocks of a town come out differently (dumps of look.ts.txt or of look-new.diff's --look)
import sys,json,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from compare import load,match
from shapely.geometry import Polygon,LineString
from shapely.ops import unary_union
def lanes(D): return sum(LineString([(p['x'],p['y']) for p in w['line']]).length for w in D['ways'] if w['class']=='lane' and len(w['line'])>1)/100, sum(w['class']=='lane' for w in D['ways'])
def q(v,p): v=sorted(v); return v[min(len(v)-1,int(p*len(v)))]
def one(a,b):
    A,B=load(a),load(b); M=match(A,B)
    n=len(M); d=sum(m[0]<.9 for m in M); half=sum(m[0]<.5 for m in M)
    ds=[Polygon([(p['x'],p['y']) for p in f[0]]).buffer(0) for f in A['districts']]; hv=set(); ch=set()
    for i,p in enumerate(A['P']):
        r=p.representative_point()
        for k,x in enumerate(ds):
            if x.contains(r): hv.add(k); (ch.add(k) if M[i][0]<.9 else None); break
    la,na=lanes(A); lb,nb=lanes(B); ar=lambda D:[p.area/1e4 for p in D['P']]
    print(f"{a} -> {b}: blocks {n} -> {len(B['P'])}; differ (IoU<0.9) {d} = {100*d/n:.0f}%; under half {half} = {100*half/n:.0f}%; districts touched {len(ch)} of {len(hv)}; lanes {na} -> {nb}, km {la/1000:.2f} -> {lb/1000:.2f}; median m2 {q(ar(A),.5):.0f} -> {q(ar(B),.5):.0f}; wall same {A['wall']==B['wall']}; districts same {A['districts']==B['districts']}; S8 ms {B.get('ms')}; exact {B['rec'].get('zero')}/{B['rec'].get('compared')} beyond {B['rec'].get('beyond')}")
    return n,d,half
for t in sys.argv[1:]:
    a,b=t.split(','); 
    if os.path.exists(a) and os.path.exists(b): one(a,b)
