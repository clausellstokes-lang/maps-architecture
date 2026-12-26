#!/usr/bin/env python3
# The sum of RELATED@1000's chunk reports (chain/jobs/r??.json) and their reds.
import glob, json, os
D='/home/user/maps-scratch/waves/check-M0-a-06/s13'; C=D+'/chain'
want=set(open(C+'/related/files').read().split())
seen=set(); tot=dict(runs=0,passed=0,failed=0,pending=0,total=0); reds=[]; chunks=0; norep=[]
for i in range(48):
    f=f'{C}/jobs/r{i:02d}.json'
    if not os.path.exists(f'{C}/jobs/r{i:02d}.rc'): continue
    chunks+=1
    try: r=json.load(open(f))
    except Exception as e: norep.append(f'r{i:02d}'); continue
    tot['runs']+=len(r['testResults']); tot['passed']+=r['numPassedTests']; tot['failed']+=r['numFailedTests']; tot['pending']+=r.get('numPendingTests',0); tot['total']+=r['numTotalTests']
    for t in r['testResults']:
        n=t['name'].split('/m0/plat/')[-1]; seen.add(n)
        fa=[a for a in t['assertionResults'] if a['status']=='failed']
        for a in fa: reds.append((f'r{i:02d}',n,a['fullName'],(a.get('failureMessages') or [''])[0].split('\n')[0][:150]))
        if t['status']!='passed' and not fa: reds.append((f'r{i:02d}',n,'(the file itself)',str(t.get('message',''))[:150]))
print(f"chunks with an exit code {chunks} of 48; files reported {len(seen&want)} of {len(want)}; file runs {tot['runs']}; passed {tot['passed']}, failed {tot['failed']}, skipped {tot['pending']}, total {tot['total']}; chunks without a report: {norep}")
for c,n,t,m in reds: print(f'  {c} {n} > {t[-95:]} | {m}')
