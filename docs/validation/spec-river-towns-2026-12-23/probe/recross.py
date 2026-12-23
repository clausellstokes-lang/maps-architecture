"""How often each later road of the last stage crosses that stage's edge; gates a walled stage lacks against N_k; roads nearer than the floor. usage: recross.py <jsonl> [-v]"""
import json,sys,collections
from shapely.geometry import LineString
A=collections.defaultdict(collections.Counter)
for f in [a for a in sys.argv[1:] if a!='-v']:
    for l in open(f):
        d=json.loads(l)
        if 'walls' not in d or not d['stages']: continue
        k=(d['kind'],d['r'],d.get('tag','')); c=A[k]; c['towns']+=1; W={w['id']:w for w in d['ways']}
        for s in d['stages']:
            if not s.get('outline'): continue
            if s['k']>1:
                c['short']+=s['short']; c['unserved walled' if s['walled'] else 'unserved']+=len(s['unserved'])
                if s['walled'] and len(s['roads'])+len(s['crossings'])<s['n']: c['walled stage lacks a road']+=1; print('  lacks',k,d['seed'],s['k'],s['n'],s['unserved'])
            if s['walled']: continue
            R=LineString(s['outline']+s['outline'][:1])
            for r in s['roads']:
                g=LineString(W[r['id']]['pts']).intersection(R); n=0 if g.is_empty else len(getattr(g,'geoms',[g]))
                c['roads']+=1; c['cross 0' if n==0 else 'cross 1' if n==1 else 'cross more']+=1; c['most']=max(c['most'],n)
            b=s['crossings']+[r['pick'] for r in s['roads']]
            for i,r in enumerate(s['roads']):
                x=len(s['crossings'])+i
                if any(j!=x and abs((q-b[x]+180)%360-180)<180/s['n']-1 for j,q in enumerate(b)): c['nearer than the floor']+=1
for k in sorted(A): print(*k,dict(A[k]))
