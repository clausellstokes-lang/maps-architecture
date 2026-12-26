import json,glob,sys
D='/home/user/maps-scratch/waves/build-M0-c-04-fix-s16/'
def load(d): return {json.dumps(x['o'],sort_keys=True):x for f in glob.glob(D+d+'/r-*.jsonl') for x in map(json.loads,open(f))}
a,b=load('b6'),load(sys.argv[1]); ks=[k for k in a if k in b and 'stages' in a[k] and 'stages' in b[k]]
name=lambda o:' '.join(str(o.get(k)) for k in('fix','seed','widthM','area') if o.get(k) is not None)+(' centre' if 'centre' in o else '')
for lab,f in (('all',lambda o:True),('CITY',lambda o:'walled' not in o),('30/400',lambda o:o.get('area')==400),('6 ha',lambda o:o.get('area')==30)):
    q=[k for k in ks if f(a[k]['o'])]; m=lambda X,k:sum(len(s['unserved'])+s['short'] for s in X[k]['stages'][1:])
    print(lab,len(q),'foot',sum(a[k]['foot'] for k in q),sum(b[k]['foot'] for k in q),'road m',sum(a[k]['roadM'] for k in q),sum(b[k]['roadM'] for k in q),'missing',sum(m(a,k) for k in q),sum(m(b,k) for k in q))
    two=[k for k in q if a[k].get('walls')==2 and b[k].get('walls')==2]
    import statistics as st
    print('   ratio base',[round(x,3) for x in (min(a[k]['ratio'] for k in two),st.median(a[k]['ratio'] for k in two),max(a[k]['ratio'] for k in two))] if two else '', 'tree',[round(x,3) for x in (min(b[k]['ratio'] for k in two),st.median(b[k]['ratio'] for k in two),max(b[k]['ratio'] for k in two))] if two else '','near m off the shared',sum(a[k]['nearOff'] for k in two),sum(b[k]['nearOff'] for k in two),'pieces bad',sum(any(p[0]<7 or not p[1] or not p[2] for p in a[k]['pieces']) for k in two),sum(any(p[0]<7 or not p[1] or not p[2] for p in b[k]['pieces']) for k in two))
print('foot worst',[(name(a[k]['o']),a[k]['foot'],b[k]['foot']) for k in sorted(ks,key=lambda k:-b[k]['foot'])[:8]])
print('shared 400',[(name(b[k]['o']),b[k]['ratio'],b[k]['shared']['added']) for k in ks if a[k]['o'].get('area')==400 and b[k].get('shared') and b[k]['shared']['st']])
