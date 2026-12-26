"""python3 sharedsum.py <folder> : later walls: on their course or on the trace and why; shared or not and why; land held"""
import json,glob,sys,collections
c=collections.Counter(); why=collections.Counter(); out=[]
for f in sorted(glob.glob(sys.argv[1]+'/*.jsonl')):
    t=[json.loads(l) for l in open(f)][-1]; n=f.split('/')[-1][:-6]
    if not t.get('stages'): c['no stages']+=1; out.append((n,'NO MAP',str(t.get('failures'))[:200])); continue
    for s in t['stages']:
        if s['k']<2 or not s.get('walled'): continue
        c['later walls']+=1; q=s.get('course'); h=s.get('shared')
        if q is None or not q['laid']: c['on the trace']+=1; out.append((n,'TRACE',str((q or {}).get('why'))[:160]))
        if h:
            if h['stretches']: c['shared']+=1; r=h['land']['heldCm2']/h['land']['askedCm2']; (abs(r-1)>.03) and out.append((n,'LAND %.3f'%r,''))
            elif h['why']: c['asked to share, not']+=1; out.append((n,'NOT SHARED',h['why'][:160]))
            else: c['brushes only']+=1
print(dict(c)); [print('  ',*o) for o in out]
