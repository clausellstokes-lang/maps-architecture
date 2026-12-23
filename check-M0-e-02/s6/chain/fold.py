#!/usr/bin/env python3
# fold.py: RELATED@1000 summed from the chunk reports of chain/related; every red named with its file.
import json,glob,os
R='/home/user/maps-scratch/waves/check-M0-e-02/s6/chain/related'
files=open(R+'/files').read().split(); seen=set(); p=f=sk=0; reds=[]; bad=[]
for c in sorted(glob.glob(R+'/chunk-*.files')):
    n=os.path.basename(c)[:-6]
    try: r=json.load(open(f'{R}/{n}.json'))
    except Exception as e: bad.append(n); continue
    p+=r['numPassedTests']; f+=r['numFailedTests']; sk+=r.get('numPendingTests',0)+r.get('numTodoTests',0)
    for t in r['testResults']:
        name=t['name'].split('/plat/',1)[-1]; seen.add(name)
        fa=[a for a in t['assertionResults'] if a['status']=='failed']
        reds+=[(n,name,a['fullName']) for a in fa]
        if t['status']!='passed' and not fa: reds.append((n,name,'(the file itself) '+str(t.get('message',''))[:200]))
miss=sorted(set(files)-seen)
print(f"RELATED@1000 seed {open(R+'/seed').read().strip()}: {len(seen&set(files))} of {len(files)} files, {p+f} tests, {p} passed, {f} failed, {sk} skipped; chunks without a report: {bad}; files not run: {miss}")
for n,name,t in reds: print(f'  red [{n}] {name} > {t}')
json.dump([list(x) for x in reds], open(R+'/reds.json','w'))
