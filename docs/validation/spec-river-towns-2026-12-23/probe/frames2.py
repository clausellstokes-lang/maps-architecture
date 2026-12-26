import json,collections
A=collections.defaultdict(list)
for l in open('/home/user/maps-scratch/out/frames2.jsonl'):
    d=json.loads(l); fr=d['tag'].split(',')[0]; t='today' if d['r']==0 and 'KEYED' not in d['tag'] else 'today+bearing' if d['r']==0 else 'all' if 'BWIDE' in d['tag'] else 'rounding'
    A[(fr,t)].append((d['seed'],bool(d['log'] or d.get('thrown')),(d['log'] or [d.get('thrown','')])[0][:120]))
for k in sorted(A): print(*k,'towns',len(A[k]),'refused',sorted(x[0] for x in A[k] if x[1]), collections.Counter(x[2][:75] for x in A[k] if x[1]).most_common(3))
