"""moves.py <dir>: is every way that differs one that the close's record names? and is a town without a sign the same to the byte?"""
import json,glob,sys
n=b=0
for f in glob.glob(sys.argv[1]+'/*.json'):
    d=json.load(open(f))
    if 'error' in d: print(d['name'],d['error'][:200]); continue
    n+=1; x=d['before'].get('lines') or d['lines']; y=d['lines']
    c=d['cut'][0] if d['cut'] else {'laid':[],'ended':[]}
    own={l['way'] for l in c['laid']}|{e['way'] for e in c.get('ended',[])}
    P=lambda l:{w:[set(r.split()) for r in v] for w,v in l.items()}
    # a way that a street of the close ends on gets a vertex there: its line may gain points and lose none
    bad=[w for w in set(x)|set(y) if w not in own and x.get(w)!=y.get(w) and not(w in x and w in y and len(x[w])==len(y[w]) and all(set(p.split())<=set(q.split()) for p,q in zip(x[w],y[w])))]
    if bad: b+=1; print(d['name'],bad[:6],[ (x.get(w),y.get(w)) for w in bad[:1]])
    if not d['closed'] and d['before']['record']!=d['record']: print('MOVED WITHOUT CLOSE',d['name'])
print('runs',n,'with a way moved that the record does not name',b)
