#!/usr/bin/env python3
"""scatter.py : the reference against itself, from ng-faces.json: the hoods of each template split at random into two halves, 4000 times; KS of the two halves."""
import json,random,collections
f=json.load(open('/home/user/maps-scratch/wt-today/plat/packages/testkit/baselines/ng-faces.json')); T={h['id']:h['template'] for h in f['hoods']}
A=collections.defaultdict(set); L=collections.defaultdict(list)
for x in f['faces']: A[x['hood']]|=set(x['blockAreasCm2']); L[x['hood']]+=[c['lengthCm'] for c in x['cuts']]
def ks(a,b):
    a,b=sorted(a),sorted(b); i=j=0; d=0
    for v in sorted(set(a+b)):
        while i<len(a) and a[i]<=v:i+=1
        while j<len(b) and b[j]<=v:j+=1
        d=max(d,abs(i/len(a)-j/len(b)))
    return d
random.seed(3)
for n,S in(('block area (leaves of the recorded faces)',A),('cut length (one per recorded cut)',L)):
    for t in('all','area','ring','square','street'):
        H=[h for h in T if t in('all',T[h]) and S[h]]; K=[]
        for _ in range(4000):
            x=[];y=[]
            for u in set(T[h] for h in H):
                g=[h for h in H if T[h]==u]; random.shuffle(g); k=len(g)//2 + (len(g)%2 and random.random()<.5)
                for h in g[:k]: x+=S[h]
                for h in g[k:]: y+=S[h]
            if x and y: K.append(ks(x,y))
        K.sort(); print(n,'|',t,'| hoods',len(H),'| values',sum(len(S[h]) for h in H),'| halves KS p50',round(K[len(K)//2],3),'p90',round(K[int(.9*len(K))],3))
