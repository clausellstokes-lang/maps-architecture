#!/usr/bin/env python3
"""sigma.py : sigma of the ring cuts by step, on the faces of kind `holed`: the harness's standard deviation, and the digest's bell-plus-uniform fit; 95 % by faces resampled."""
import json,math,statistics as s,random,glob
W='/home/user/maps-scratch/sigma'; G=[.02+.002*i for i in range(115)]
def mix(f):
    best=None
    for g in G:
        ps=[math.exp(-(x-.5)**2/2/g/g)/g/2.506628 for x in f]
        for e in range(11):
            L=sum(math.log((1-e/10)*p+e/10+1e-300) for p in ps)
            if best is None or L>best[0]: best=(L,g,e/10)
    return best[1:]
print('| tables | seeds | faces | ring cuts | st.dev. (harness) | 95 % | share of resamples under 0.074 | fitted sigma, uniform share |\n|---|---|---|---|---|---|---|---|')
for t in('today','0.25','0.5','0.75','cells'):
    F=[f for p in sorted(glob.glob(f'{W}/{t}-*.json')) for f in json.load(open(p))]
    for n in sorted({f['seed'] for f in F})+['all'] if F else []:
        S=[f for f in F if n in('all',f['seed'])]; c=[[x['startT'] for x in f['cuts'] if x['faceKind']=='ring'] for f in S]; v=[x for y in c for x in y]; random.seed(1)
        b=sorted(s.stdev([x for y in random.choices(c,k=len(c)) for x in y]) for _ in range(1000)); m=mix(v)
        print(f"| {t} | {n} | {len(S)} | {len(v)} | {s.stdev(v):.4f} | {b[25]:.4f} to {b[974]:.4f} | {sum(x<.074 for x in b)/1000:.2f} | {m[0]:.3f}, {m[1]:.1f} |")
