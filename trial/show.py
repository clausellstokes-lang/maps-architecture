"""show.py <dir> <town>...: what the count found in each town"""
import json,sys
ALL='-a' in sys.argv
for t in [a for a in sys.argv[2:] if a!='-a']:
    d=json.load(open(f"{sys.argv[1]}/{t.replace(':','-')}.json")); print(d['town'],d.get('sum'),d['log'],d['thrown'][:300],'unserved',d.get('unserved'),'least',d.get('least'))
    f=d.get('found') or {}
    for k in f:
        if k!='roads' and f[k]:
            for x in f[k]: print('  ',k,x)
    for r in f.get('roads',[]):
        if ALL or r['short']>100 or r['ratio']>2: print('   road',r)
