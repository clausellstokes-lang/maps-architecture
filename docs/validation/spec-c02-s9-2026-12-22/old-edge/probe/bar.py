# bar.py <jsonl>... [--towns] : the pooled bar per set and, against base.jsonl, what the form does to today's walls
import json,sys,collections
args=[a for a in sys.argv[1:] if a[0]!='-']
for f in args:
    R={}; [R.__setitem__(json.loads(l)['t'],json.loads(l)) for l in open(f)]
    for g,name in((lambda t:t.startswith('relief'),'hill'),(lambda t:t.startswith('river'),'river'),(lambda t:t[:4] in('fusi','inte'),'flat')):
        rows=[r for t,r in R.items() if g(t)]
        if not rows: continue
        s=''
        for k in'bag':
            d=[(r['t'],x) for r in rows for x in r.get(k,[])]; ok=[(t,x) for t,x in d if 'n' in x]; bad=len(d)-len(ok)
            if not ok: continue
            n=sum(x['n'] for _,x in ok); per=collections.defaultdict(lambda:[0,0])
            for t,x in ok: per[t][0]+=x['far']; per[t][1]+=x['n']
            w=max(ok,key=lambda q:q[1]['max']); wt=max(per.items(),key=lambda q:q[1][0]/q[1][1])
            s+=f" | {dict(b='before',a='after',g='ground')[k]}: >35.6cm {100*sum(x['far'] for _,x in ok)/n:.2f}% >1m {100*sum(x['m1'] for _,x in ok)/n:.2f}% >5m {100*sum(x['m5'] for _,x in ok)/n:.3f}% worst town {100*wt[1][0]/wt[1][1]:.1f}% max {w[1]['max']/100:.1f}m ({w[0][:-3]}) towns>5m {len({t for t,x in ok if x['max']>500})} paths {sum(1 for _,x in ok if x['path'])}"+(f" REF {bad}" if bad else '')
        print(f.split('/')[-1][:-6].ljust(14),name,len(rows),'refused',sum(1 for r in rows if r['ref']),s)
        if '--towns' in sys.argv:
            for r in sorted(rows,key=lambda r:-max([x.get('max',0) for x in r['b']+r['a']+r.get('g',[])]+[0]))[:12]: print('   ',r['t'],r['path'],r['ref'],[(round(x.get('max',0)/100,1),round(100*x.get('far',0)/x.get('n',1),1),x.get('path')) for x in r['b']+r['a']+r.get('g',[])])
