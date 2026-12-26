#!/usr/bin/env python3
"""tests.py <dir of vitest json reports> : every red test, and on which trees it is red. Trees: cells (design depths 1/1), today, data (2/3 cells only), full (2/3 cells, held form, corner factor, order)."""
import json,glob,os,re,sys
D=sys.argv[1]; T={}; seen={}; files={}
for f in sorted(glob.glob(D+'/*.json')):
    n=os.path.basename(f)[:-5]; m='today' if n.startswith('tred-today') else 'data' if n.startswith('tred-data') else 'full' if n.startswith('tfull') else 'cells'
    j=json.load(open(f))
    for t in j['testResults']:
        p=t['name'].split('/plat/')[-1]; seen.setdefault(m,set()).add(p)
        if t['status']=='failed' and not t['assertionResults']: T.setdefault((p,'(the file did not load)'),{})[m]=(t.get('message') or '')[:300]
        for a in t['assertionResults']:
            files[m]=files.get(m,0)+(a['status'] in('passed','failed'))
            if a['status']=='failed': T.setdefault((p,a['fullName']),{})[m]=re.sub(r'\x1b\[[0-9;]*m','',(a['failureMessages'] or [''])[0])
M=[m for m in('today','cells','data','full') if m in seen]
print('tests run:',', '.join(f'{m} {files.get(m,0)} in {len(seen[m])} files' for m in M))
print('| file | test |'+''.join(f' {m} |' for m in M)+' first line of the failure |\n|---|---|'+'---|'*len(M)+'---|')
for (p,a),r in sorted(T.items()):
    w=next(r[m] for m in('full','data','cells','today') if m in r)
    print(f'| {p} | {a} |'+''.join(' red |' if m in r else ' ok |' if p in seen[m] else ' – |' for m in M)+' '+' '.join(w.split('\n')[0].split())[:170].replace('|','/')+' |')
