#!/usr/bin/env python3
"""rows.py <label=glob> ... : deep blocks by the band S8 ITSELF reads (the district's prosperity value, recovered from its e_hi at step 3/4, nearest default band centre) against the town's own band label; alley and back lane against the row interpolated at that value."""
import json,glob,sys,collections
B=['squalid','poor','modest','comfortable','prosperous','rich']; C=[.0055,.0165,.1305,.4565,.7825,.9455]; H=[(29,.0165),(43.5,.1305),(58,.7825),(87,.9455)]; S=[(.0165,.248,.298),(.1305,.296,.148),(.7825,.146,.049),(.9455,.096,0)]
def val(ehi):
    d=ehi/2
    for (a,x),(b,y) in zip(H,H[1:]):
        if a<=d<=b: return x+(y-x)*(d-a)/(b-a)
    return H[0][1] if d<29 else H[-1][1]
def row(v):
    for a,b in zip(S,S[1:]):
        if a[0]<=v<=b[0]: t=(v-a[0])/(b[0]-a[0]); return a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t
    return S[0][1:] if v<S[0][0] else S[-1][1:]
for s in sys.argv[1:]:
    l,g=s.split('=',1); R=collections.defaultdict(lambda:[0,0,0,0,0]); X=collections.Counter(); V=[]
    for f in glob.glob(g):
        j=json.load(open(f)); E={d['district']:max([x['eHiCm']/100 for x in d['stops']] or [0]) for d in j['report']['districts']}
        for b in j['doc']['blocks']:
            if b.get('depthClass')!='deep': continue
            v=val(E[b['district']]); k=B[min(range(6),key=lambda i:(round(abs(C[i]-v),9),i))]; r=R[k]; w=row(v); r[0]+=1; r[1]+=b['interior']=='through_alley'; r[2]+=b['interior']=='back_lane'; r[3]+=w[1]; r[4]+=w[0]; X[(b['band'],k)]+=1; V.append(v)
    print(f'\n{l}: prosperity value of the deep blocks p5/p50/p95',[round(sorted(V)[int(p*(len(V)-1))],2) for p in(.05,.5,.95)]); print("| S8's own band | deep | alley, row | back lane, row | together, row |\n|---|---|---|---|---|")
    for k in B:
        if R[k][0]: n,a,b,ra,rb=R[k]; print(f'| {k} | {n} | {a/n:.3f}, {ra/n:.3f} | {b/n:.3f}, {rb/n:.3f} | {(a+b)/n:.3f}, {(ra+rb)/n:.3f} |')
    print("the town's label -> S8's band:",{f'{a} -> {b}':n for (a,b),n in sorted(X.items(),key=lambda x:-x[1])[:9]})
