import json,sys,collections
R={}
for l in open(sys.argv[1]): r=json.loads(l); R[r['t']]=r
print(len(R),'walls;',collections.Counter('ok' if r['res']=='ok' else 'REFUSED' for r in R.values()),'second try',sum(r['second'] for r in R.values()))
c=collections.Counter((r['t'].rsplit('-',3)[0], (r['path'][-1] if r['path'] else 'no repair')) for r in R.values())
for k,v in sorted(c.items()): print('  ',k,v)
print(collections.Counter(p for r in R.values() for p in r['path']))
for r in R.values():
    if r['res']!='ok': print(r['t'],r['res'],r['path'])
