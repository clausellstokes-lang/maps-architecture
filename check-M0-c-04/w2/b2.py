#!/usr/bin/env python3
"""b2.py: stage B again (no bail, NEAR's seed): each mutant's reds over the nine other near files against the tree's own NEAR reds."""
import json,os
D='/home/user/maps-scratch/waves/check-M0-c-04'
def res(p):
    out={}
    r=json.load(open(p))
    for t in r['testResults']:
        f=t['name'].split('/plat/')[-1]
        for a in t['assertionResults']: out[(f,a['fullName'])]=a['status']
    return out,r
base={}
for c in ('chunk-000','chunk-001'): base.update(res(f'{D}/near/{c}.json')[0])
for mid in ('L3t','L3f','L3p','L3a'):
    p=f'{D}/mut/{mid}.B2.json'
    if not os.path.exists(f'{D}/mut/{mid}.B2.rc'): print(mid,'no rc yet'); continue
    m,r=res(p)
    files=sorted({k[0] for k in m})
    diff=[(k,base.get(k),v) for k,v in m.items() if base.get(k)!=v]
    print(mid,'rc',open(f'{D}/mut/{mid}.B2.rc').read().strip(),'files',len(files),'tests',len(m),'passed',r['numPassedTests'],'failed',r['numFailedTests'],'| differing from the tree at the same seed:',len(diff))
    for k,b,v in diff: print('   ',k[0].split('/')[-1],'|',k[1][-110:],'| tree',b,'mutant',v)
b9={k:v for k,v in base.items() if 'later-bank' not in k[0]}
print('tree, the nine files:',sum(v=='passed' for v in b9.values()),'passed',sum(v=='failed' for v in b9.values()),'failed')
