import json
# the bounded towns of the census again
import glob
A=[]
for f in sorted(glob.glob('/home/user/maps-scratch/waves/build-M0-c-01-fix-s18/b1/*.jsonl')):
    for l in open(f):
        r=json.loads(l)
        if 'lineNear' in r or r.get('bugs'): A.append(r['o'])
A.sort(key=lambda o:(json.dumps(o)))
for i in range(3): json.dump(A[i::3],open(f'/home/user/maps-scratch/waves/build-M0-c-01-fix-s18/probe/bounded-{i}.json','w'))
print(len(A))
