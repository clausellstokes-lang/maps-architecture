import json,glob,random
D='/home/user/maps-scratch/waves/trial-e04s9/'; dg=lambda x:(x['dig'],x['arena'])
R=[json.load(open(f)) for f in glob.glob(D+'census2/*.json')]
random.Random(7).shuffle(R); pick=[]; cnt=dict(B=0,A=0,none=0)
for r in R:
    v=r['vs']; mv={k for k in 'ABCDEF' if dg(v[k])!=dg(v['0'])}
    if mv&set('DEF'): pick.append(r['name']); continue
    k='B' if 'B' in mv else 'A' if 'A' in mv else 'none'
    if cnt[k]<{'B':25,'A':35,'none':40}[k]: cnt[k]+=1; pick.append(r['name'])
print(len(R),len(pick),cnt); open(D+'verify.txt','w').write('\n'.join(pick)+'\n')
rows=[f'{k} {s}' for s in range(1,14) for k in('flat','river','relief60')]+['relief60 78 rings=drawn','relief60 14 rings=drawn']
open(D+'rows.txt','w').write('\n'.join(rows)+'\n')
