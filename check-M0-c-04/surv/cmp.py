# check/M0-c-04-close-s10 — the L2s records against the as-landed ones (census-third / census-own)
import json,glob,os
D='/home/user/maps-scratch/waves/check-M0-c-04/'
land={}
for p in ['census-third','census-own']:
    for f in glob.glob(D+p+'/*.json'):
        d=json.load(open(f)); land[d['name']]=d
same=0; diff=[]
for f in sorted(glob.glob(D+'surv/census-L2s/*.json')):
    m=json.load(open(f)); a=land.get(m['name'])
    if a is None or 'stages' not in m or 'stages' not in a: print('??',m.get('name'),m.get('threw'),m.get('bugs')); continue
    rows=[]
    for x,y in zip(m['stages'],a['stages']):
        rm={r['id']:r for r in x.get('roads',[])}; ra={r['id']:r for r in y.get('roads',[])}
        ch=[i for i in sorted(set(rm)|set(ra)) if (rm.get(i) or {}).get('pts')!=(ra.get(i) or {}).get('pts')]
        if ch or x.get('edge')!=y.get('edge') or len(x['unserved'])!=len(y['unserved']):
            rows.append((x['k'],'walled' if x['walled'] else 'unwalled','roads changed',ch,'edge same',x.get('edge')==y.get('edge'),'unserved',len(y['unserved']),'->',len(x['unserved']),
              [(i,'len',(ra.get(i) or {}).get('lenM'),'->',(rm.get(i) or {}).get('lenM'),'nodes',(ra.get(i) or {}).get('nodes'),'->',(rm.get(i) or {}).get('nodes'),'forked',(ra.get(i) or {}).get('forked'),'->',(rm.get(i) or {}).get('forked')) for i in ch]))
    if rows: diff.append((m['name'],rows))
    else: same+=1
print('same',same,'differ',len(diff))
for d in diff: print(' ',d)
