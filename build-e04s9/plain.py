import json,glob,collections
S='/home/user/maps-scratch/waves/build-e04s9/'
C={}
for f in glob.glob(S+'census/*.json'):
    r=json.load(open(f)); C[r['name']]=r
n=0
for f in sorted(glob.glob(S+'plain/*.json')):
    r=json.load(open(f)); x=r['vs']['0']
    if r['name'] not in C: print('not in the census',r['name'],r.get('bugs')); continue
    y=C[r['name']]['vs']['ABFD']; ok=(x['dig'],x['arena'])==(y['dig'],y['arena']); n+=ok
    if not ok: print('DIFF',r['name'])
print('plain same',n)
print('band 3000/13',C['relief3000 13 rings=drawn']['vs']['0']['band'])
print(collections.Counter(q[0] for r in C.values() for q in r['vs']['0']['rings']))
print('bugs',[ (n,r['bugs']) for n,r in C.items() if r['bugs']], 'variants',set(tuple(r['vs']) for r in C.values()))
for v in ('0','ABFD'):
    print(v, 'dropped',sum(r['vs'][v]['dropped'] for r in C.values()),'unowned',sum(r['vs'][v]['unowned'] for r in C.values()),'workCut',sum(r['vs'][v]['workCut'] is not None for r in C.values()),'leftOpen', sum(r['vs'][v]['leftOpen']['parts'] for r in C.values()))
for fn in ('flat_9_','relief60_78_rings_drawn_'):
    r=json.load(open(S+'s8/'+fn+'.json')); print(r['name'],r['bugs'],json.dumps(r['s8'])[:2500])
    d=json.load(open(S+'s8/'+fn+'.json.dump')); print([{k:b[k] for k in ('a','how','d','out','box','seed')} for b in d['blocks']][:20])
    c=C[r['name']]; print('eq', (r['vs']['0']['dig']==c['vs']['ABFD']['dig']))
    print([q for q in r['vs']['0']['rows'] if q[2]<4000])
