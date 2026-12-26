# fold.py <store> [all]: the four faults on the base and per variant, over every town in the store
import json,glob,sys
D=sys.argv[1]; R=[json.load(open(f)) for f in sorted(glob.glob(D+'/*.json'))]
bad=[r for r in R if not r.get('vs') ]; print('towns',len(R),'no S6',[(r['name'],r.get('bugs'),r.get('threw')) for r in bad])
R=[r for r in R if r.get('vs')]
print('S6 refused',[(r['name'],k,x['refused']) for r in R for k,x in r['vs'].items() if 'refused' in x], 'commit refused',[r['name'] for r in R if r.get('refusedS6')],'warnings',[(r['name'],r['warnings']) for r in R if r.get('warnings')])
R=[r for r in R if not any('refused' in x for x in r['vs'].values())]
lim=lambda x:sum(x['band'])*1e4+100
O=lambda x:[w for w in x['rows'] if w[6]]; I=lambda x:[w for w in x['rows'] if not w[6]]
F={'1a two-quarter rings with a main road':lambda x:sum(1 for q in x['rings'] if q[0]>1 and q[1]>0),
 '1a rings of more than one quarter':lambda x:sum(1 for q in x['rings'] if q[0]>1),
 '1b rows outside given to a strip':lambda x:sum(1 for s in x['scraps'] if s['out']),
 '2 outside above top+floor':lambda x:sum(1 for w in O(x) if w[2]>lim(x)),
 '2 outside above top':lambda x:sum(1 for w in O(x) if w[2]>x['band'][1]*1e4+100),
 '2i inside above top+floor':lambda x:sum(1 for w in I(x) if w[2]>lim(x)),
 '4 inside under 1000 m2':lambda x:sum(1 for w in I(x) if w[2]<1000),
 '4b inside thinner than 20 m, below floor':lambda x:sum(1 for w in I(x) if w[8]<20 and w[2]<x['band'][0]*1e4),
 '4c inside, plain, no feature, below floor':lambda x:sum(1 for w in I(x) if w[1] in('leftover','remainder') and w[2]<x['band'][0]*1e4),
 'outside below 1 ha, no ring':lambda x:sum(1 for w in O(x) if w[2]<10000 and w[7]<0),
 'outside below floor, no ring':lambda x:sum(1 for w in O(x) if w[2]<x['band'][0]*1e4 and w[7]<0),
 'districts outside':lambda x:len(O(x)),'not one piece':lambda x:x['split'],'area off':lambda x:x['areaOff'],'unowned':lambda x:x['unowned'],
 'towns law off by >1':lambda x:int(abs((len(I(x)) if x['apart'] or True else x['n'])-x['nd'])>1)}
V=list(R[0]['vs'])
for n,f in F.items():
    print(n); 
    for v in V:
        c=[(f(r['vs'][v]),r['name']) for r in R]; print('   ',v.ljust(6),'sum',sum(a for a,_ in c),'towns',sum(1 for a,_ in c if a))
has={'A':'1a two-quarter rings with a main road','B':'2 outside above top+floor','C':'1b rows outside given to a strip','D':'4 inside under 1000 m2','T':'2 outside above top+floor','U':'2 outside above top+floor','I':'2i inside above top+floor'}
dg=lambda x:(x['dig'],x['arena'])
for v,n in has.items():
    if v not in V: continue
    mv=[r for r in R if dg(r['vs'][v])!=dg(r['vs']['0'])]; f=F[n]
    print(v,'moves',len(mv),'towns; of them without the fault',[r['name'] for r in mv if not f(r['vs']['0'])][:12],len([r for r in mv if not f(r['vs']['0'])]),'; fault but unmoved',[r['name'] for r in R if f(r['vs']['0']) and dg(r['vs'][v])==dg(r['vs']['0'])][:12])
for v in V:
    if v.endswith("'"): print('two runs differ',v,[r['name'] for r in R if dg(r['vs'][v])!=dg(r['vs'][v[:-1]])])
print('LARGEST OUT base',sorted([(max(w[2] for w in O(r['vs']['0'])),r['name']) for r in R if O(r['vs']['0'])])[-5:])
