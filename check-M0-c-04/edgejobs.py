import json
D='/home/user/maps-scratch/waves/check-M0-c-04'
recs=[json.loads(l) for i in range(3) for l in open(f'{D}/c/r-{i}.jsonl')]
jobs=[]
for r in recs:
    for s in r.get('stages',[]) or []:
        if s.get('walled') and s['k']>=2 and 'rule' in s and (s.get('edgeNear',1e9) < s['rule']-300 or s.get('wallNear',1e9) < 1400 or s.get('zoneNotHeld',0)>0 or s.get('wetSel',0)>0):
            jobs.append(r['o']); break
for i in range(3): json.dump(jobs[i::3], open(f'{D}/probe/edge-jobs-{i}.json','w'))
print(len(jobs),'edge jobs')
