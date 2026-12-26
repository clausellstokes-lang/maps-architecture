import json,sys,collections
a,b=[{r['s']:r for r in map(json.loads,open(f))} for f in sys.argv[1:3]]
for n,x in(('base',a),('proto',b)): print(n,len(x),'refused',sum(not r.get('ok') for r in x.values()),'threw',sum('threw' in r for r in x.values()),'second batch',sum(r.get('batches',0)>1 and r.get('ok',False) for r in x.values()),'held point off the street',sum(r.get('ok',False) and r['held'] and not r['late'] for r in x.values()),'road off the street',sum(r.get('ok',False) and not r['meets'] for r in x.values()))
k=[s for s in a if s in b]
print('base commits, proto refuses',[ (s,a[s]['held'],a[s]['joined'],b[s]['why'][:60]) for s in k if a[s]['ok'] and not b[s].get('ok')][:12]); print('proto commits, base refuses',sum(b[s].get('ok',False) and not a[s]['ok'] for s in k)); print('both commit, course differs',sum(a[s]['ok'] and b[s].get('ok',False) and a[s]['course']!=b[s]['course'] for s in k))
print('still refused by',collections.Counter((r['held'],r['joined']) for r in b.values() if not r.get('ok')))
