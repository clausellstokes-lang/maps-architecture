import json,glob,collections
rs=[json.load(open(f)) for f in sorted(glob.glob('/home/user/maps-scratch/waves/b03-s11-work/census/*.json'))]
g=collections.defaultdict(list)
for r in rs: g[(r['kind'],r['size'],r['river'],r['answer'])].append(r)
for k,v in sorted(g.items()):
    s=lambda f:sum(f(r) for r in v); I=collections.Counter()
    for r in v: I.update(r['interior'])
    n=len(v); al=I['through_alley'];bl=I['back_lane']
    print(k,'n',n,'districts',s(lambda r:r['districts']),'refused',s(lambda r:len(r['refused'])),'blocks',s(lambda r:r['blocks']),'lanes',s(lambda r:r['lanes']),'pieces',s(lambda r:r['pieces']),'beyond',s(lambda r:r['beyond']),'lost',s(lambda r:r['lost']),'seedless',s(lambda r:r['seedless']),'crumbs',s(lambda r:r['crumbs']),'oldSeedless',s(lambda r:r['oldSeedless']),'renamed',s(lambda r:r['renamed']),'max cm',round(max(r['maxCm'] for r in v),1),'most',max(r['most'] for r in v),'further',s(lambda r:r['further']['stopped']),s(lambda r:r['further']['cut']),s(lambda r:r['further']['under']),s(lambda r:r['further']['blocks']),'settled',s(lambda r:r['settled']['read']),s(lambda r:r['settled']['moved']),'groups',max(r['groups'] for r in v),'bugs',s(lambda r:r['bugs']),dict(I),'old',s(lambda r:len(r['old'])),'unres',s(lambda r:r['how'].get('unresolved',0)))
for r in rs:
    if r['beyond'] or r['lost'] or r['refused'] or r['seedless']: print(r['kind'],r['seed'],r['size'],r['river'],r['answer'],r['beyond'],r['refused'][:2],json.dumps(r['bad'][:5])[:900])
