#!/usr/bin/env python3
"""c.py: stage C — each mutant's results over the rest of test/growth (23 files, 10 runs, seed 779804154) against the clean mirror's."""
import json,os
D='/home/user/maps-scratch/waves/check-M0-c-04'
def res(p):
    out={}; r=json.load(open(p))
    for t in r['testResults']:
        f=t['name'].split('/plat/')[-1]
        for a in t['assertionResults']: out[(f,a['fullName'])]=a['status']
        if not t['assertionResults']: out[(f,'(the file itself)')]=t['status']
    return out,r
if not os.path.exists(f'{D}/mut/clean.C.rc'): raise SystemExit('clean not done')
base,r0=res(f'{D}/mut/clean.C.json')
print('clean rc',open(f'{D}/mut/clean.C.rc').read().strip(),'files',len({k[0] for k in base}),'tests',len(base),'passed',r0['numPassedTests'],'failed',r0['numFailedTests'],'skipped/other',r0['numTotalTests']-r0['numPassedTests']-r0['numFailedTests'])
for mid in ('L3t','L3f','L3p'):
    if not os.path.exists(f'{D}/mut/{mid}.C.rc'): print(mid,'no rc yet'); continue
    m,r=res(f'{D}/mut/{mid}.C.json')
    diff=[(k,base.get(k),v) for k,v in m.items() if base.get(k)!=v]+[(k,v,None) for k,v in base.items() if k not in m]
    print(mid,'rc',open(f'{D}/mut/{mid}.C.rc').read().strip(),'tests',len(m),'passed',r['numPassedTests'],'failed',r['numFailedTests'],'| differing from the clean mirror:',len(diff))
    for k,b,v in diff: print('   ',k[0].split('/')[-1],'|',k[1][-110:],'| clean',b,'mutant',v)
