"""cmp-towns.py <base.jsonl> <new.jsonl>: two runs of towns.mts compared town by town (roots, level digests, refusals, bugs, main gates; then the record lists)."""
import json,sys
def load(f):
    r={}
    for l in open(f): d=json.loads(l); r[(d['town'],d['upTo'])]=d
    return r
b=load(sys.argv[1]); n=load(sys.argv[2]); same=0; bad=0
for k in b:
    if k not in n: print(k,'only on the base'); continue
    x,y=b[k],n[k]
    diff=[]
    for f in ('roots','root','levels','refusals','bugs','mainsN'):
        if x[f]!=y[f]: diff.append(f)
    keys=[q for q in sorted(set(x['keys'])|set(y['keys'])) if x['keys'].get(q)!=y['keys'].get(q)]
    s4=[q for q in (x['s4'] or {}) if x['s4'][q]!=(y['s4'] or {}).get(q)]
    s5=[q for q in (x['s5'] or {}) if x['s5'][q]!=(y['s5'] or {}).get(q)]
    if not diff: same+=1
    else: bad+=1
    print(k[0],k[1],'roots, levels, refusals, bugs, mains:', 'EQUAL' if not diff else 'DIFFER '+str(diff), '| S4 root',x['roots'].get('S4','')[:12],y['roots'].get('S4','')[:12],'S5',x['roots'].get('S5','')[:12],y['roots'].get('S5','')[:12],'| keys that move',keys,'| s4',s4,'| s5',s5,'| first wall water',x['first'],'| named without record',{e:v for e,v in x['named'].items() if v},'->',{e:v for e,v in y['named'].items() if v},'| water records',x['water'],'->',y['water'],'| dup',y['dup'], '| s', x['seconds'], y['seconds'])
print('towns',len(b),'equal',same,'differ',bad)
