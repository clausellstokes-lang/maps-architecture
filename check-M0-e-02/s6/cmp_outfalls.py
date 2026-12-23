#!/usr/bin/env python3
# cmp_outfalls.py: terrain.outfalls (S1 (9)) on the 400 census towns, before and after
import json,glob,os,collections
D='/home/user/maps-scratch/waves/check-M0-e-02/s6/out/outfalls'
def load(p): return {json.loads(l)['id']:json.loads(l) for l in open(p) if l.strip()}
c=collections.Counter(); ex=[]
for pb in sorted(glob.glob(D+'/*-B.jsonl')):
    B=load(pb); T=load(pb[:-8]+'-T.jsonl')
    for i in B:
        b,t=B[i].get('outfalls'),T[i].get('outfalls')
        c['towns']+=1; c['outfallsB']+=len(b); c['outfallsT']+=len(t)
        kb=collections.Counter(json.loads(o)['into'] for o in b); kt=collections.Counter(json.loads(o)['into'] for o in t)
        for k in kb: c['B into '+k]+=kb[k]
        for k in kt: c['T into '+k]+=kt[k]
        if len(b)!=len(t): c['towns count differs']+=1; c['diff %+d'%(len(t)-len(b))]+=1; ex.append((i,len(b),len(t),dict(kb),dict(kt)))
        elif b!=t: c['towns same count, some outfall differs']+=1
        moved=any(x['w']!=y['w'] for x,y in zip(B[i]['bodies'],T[i]['bodies']))
        if not moved and b!=t: c['UNMOVED river but outfalls differ']+=1
print(dict(sorted(c.items())))
for e in ex[:30]: print('  ',e)
