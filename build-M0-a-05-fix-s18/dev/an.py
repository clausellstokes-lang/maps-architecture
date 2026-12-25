import json,sys,collections
rows=[json.loads(l) for l in open(sys.argv[1])]
c=collections.Counter()
for r in rows:
    k=(r['want'] or 'set', r['code'], r['counted'] , 'BAD' if r['bad'] else '')
    c[k]+=1
for k,v in sorted(c.items()): print(v,k)
print('work total',sum(r['work'] for r in rows),'max',max(r['work'] for r in rows),'ms',sum(r['ms'] for r in rows),'maxms',max(r['ms'] for r in rows))
if len(sys.argv)>2:
    for r in sorted(rows,key=lambda r:r['key']):
        if (r['want'].startswith('YES') or r['want']=='') and r['code']!='ok' or r['bad']: print(r['key'],r['code'],r['work'],r['ms'],r['detail'][:200], r.get('judges') if r['bad'] else '')
