import json
for t in ('base','tree'):
    R=[json.loads(l) for l in open(f'st-{t}.jsonl')]
    thr=[r for r in R if 'threw' in r]; R=[r for r in R if 'low' in r]
    print(t,len(R),'threw',len(thr),thr[:1])
    if R: print('h',R[0]['h'],'below h-10:',[(r['seed'],r['low']) for r in R if r['low']<r['h']-10],'\ninner out of 785-815:',[(r['seed'],r['inner']) for r in R if r['inner'][0]<785 or r['inner'][1]>815],'\nouter out of 1485-1515:',[(r['seed'],r['outer']) for r in R if r['outer'][0]<1485 or r['outer'][1]>1515])
