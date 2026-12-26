"""fold.py <out dir of run.sh>: the figures of a census, by part and fixture; every refusal, fallback and town that misses a bar by name"""
import json,sys,os,statistics as st,collections
O=sys.argv[1]; G=collections.OrderedDict()
for f in sorted(x for x in os.listdir(O) if x.endswith('.jsonl')):
    for l in open(os.path.join(O,f)):
        try: d=json.loads(l)
        except ValueError: print('unreadable line in',f); continue
        G.setdefault((f[:-6],d['fixture']),[]).append(d)
        if f[:-6][0] in 'AZ': continue
        G.setdefault(('all but A',''),[]).append(d)
def med(xs):
    xs=sorted(x for x in xs if x is not None)
    if not xs: return '-'
    if len(xs)<4: return f'{st.median(xs):.2f}'
    q=st.quantiles(xs,n=4,method='inclusive'); return f'{q[1]:.2f} ({q[0]:.2f}-{q[2]:.2f})'
for (p,fx),R in G.items():
    ok=[d for d in R if not d.get('refusals')]; print(f'\n== {p} {fx}: {len(R)} towns, {len(R)-len(ok)} refused')
    if ok:
        for k in('detour','swing','through','round','long','off','order','worst','T'): print(f'   {k:8}',med([d.get(k) for d in ok]))
        a=[sum(d['near_axis_m'][k][i] for d in ok if d.get('near_axis_m')) for k in('country','main') for i in(0,1)]
        if a[1] and a[3]: print(f'   axis     country {a[0]/a[1]:.2f}, in town {a[2]/a[3]:.2f}')
        g=[d['gap_between_walls_m'] for d in ok if d.get('gap_between_walls_m')]
        if g: print('   gap      middle',med([x['middle'] for x in g]),' least',min(x['least'] for x in g))
        w=[x for d in ok for x in d.get('walls',[])]; print('   walls',len(w),' gates',sum(x['gates'] for x in w),' one-walled',sum(len(d.get('walls',[]))==1 for d in ok))
        print('   S3 ms   ',med([d.get('s3_ms') for d in ok]),' most',max(d.get('s3_ms') or 0 for d in ok))
    if p.startswith('A') or p=='all but A': continue
    n=lambda d:f"{d['fixture']} {d['seed']}"
    for d in R:
        if d.get('refusals'): print('   REFUSED',n(d),'|',' ; '.join(str(x) for x in d['refusals'])[:400])
    for name,t in(('plain trace used',lambda d:d.get('fallbacks')),('street off a gate',lambda d:d.get('streets_off_gate')),('gate outward over 10',lambda d:d.get('gates_outward_over_10')),('corner over 60',lambda d:d.get('corners_over_60')),
                  ('road over 1.6',lambda d:d.get('roads_over_1_6')),('walls under 60 m apart',lambda d:(d.get('gap_between_walls_m')or{}).get('least',999)<60 and d['gap_between_walls_m']['least']),
                  ('gates under 60 m apart',lambda d:[x['nearest_gates_m'] for x in d.get('walls',[]) if x.get('nearest_gates_m') and x['nearest_gates_m']<60])):
        L=[(n(d),t(d)) for d in ok if t(d)]
        if L: print(f'   {name}: {len(L)} towns:',', '.join(f'{a} {b}' for a,b in L)[:900])
