#!/usr/bin/env python3
"""fillet.py <ours.json ...> : one-bend cuts on the reference's recorded faces, ours against theirs, by the shorter leg (theirs: cornerT gives K's place on the course; ours: shortLegCm)."""
import json,sys,math,statistics as st,collections
ng=json.load(open('/home/user/maps-scratch/wt-today/plat/packages/testkit/baselines/ng-faces.json'))
R=[(min(c['cornerT'],1000-c['cornerT'])/1000*c['lengthCm']/100,c['fillet'],c['lengthCm']/100,(x['hood'],c['lengthCm'],c['cornerT'],c['arrivalCdeg'])) for x in ng['faces'] for c in x['cuts'] if c['bends']==1]
D=list({r[3]:r for r in R}.values()); q=lambda v,p:sorted(v)[int(p*(len(v)-1))]; B=[(0,15),(15,20),(20,25),(25,30),(30,40),(40,60),(60,999)]
def show(n,v): print(f"{n:34s} n {len(v):5d}  filleted {sum(x[1] for x in v)/len(v):.3f}  shorter leg p10/50/90 {q([x[0] for x in v],.1):.1f} {q([x[0] for x in v],.5):.1f} {q([x[0] for x in v],.9):.1f}  "+'  '.join((lambda w:f"{a}-{b}: {sum(x[1] for x in w)/len(w):.2f} ({len(w)})" if w else f"{a}-{b}: -")([x for x in v if a<=x[0]<b]) for a,b in B))
show('reference, every record',R); show('reference, distinct cuts',D)
for f in sys.argv[1:]:
    c=[x for r in json.load(open(f)) for x in r['cuts']]; v=[(x['shortLegCm']/100,int(x['fillet']),x['lengthCm']/100) for x in c if x['bends']==1]; show('ours '+f.split('/')[-1],v); w=st.median(x['wMinCm'] for x in c)/100
    print('   w_min',w,' one-bend share',round(len(v)/len(c),3))
    o=lambda W,V:sum(max(0,1-min(1,W/x[0])) for x in V)/len(V)
    print('   (1 - w/l) alone, the chance with no turn at all: ours',round(o(w,v),3),'reference distinct at our w_min',round(o(w,D),3))
    k=(sum(x[1] for x in v)/len(v))/o(w,v) # mean cos^2(delta/2) and the arcs that failed, taken from ours
    print('   the rest (turn, arcs that did not fit) from ours',round(k,3),'; w_min that gives the reference its share: distinct',next(W/10 for W in range(10,400) if k*o(W/10,D)<=sum(x[1] for x in D)/len(D)),', records',next(W/10 for W in range(10,400) if k*o(W/10,R)<=sum(x[1] for x in R)/len(R)))
