import json,sys,glob
def load(side):
    R={}
    for f in glob.glob(f'/home/user/maps-scratch/waves/build-M0-c-04-fix-s14/{side}/*.jsonl'):
        for l in open(f):
            r=json.loads(l); R[json.dumps(r['o'],sort_keys=True)]=r
    return R
a=load(sys.argv[1]); 
def nm(o): return f"{o['fix']}{o.get('area','')} {o['seed']} {o.get('widthM','')}{' c' if o.get('centre') else ''}"
bad=[r for r in a.values() if r.get('bugs') or r.get('threw')]
print(len(a),'refused',len(bad))
for r in bad: print('  ',nm(r['o']),r.get('bugs'),str(r.get('threw'))[:200], 'between',r.get('between'))
import collections
b=[r for r in a.values() if r.get('later') and r.get('stages')]
print('bounded later',len(b))
for bt in (True,False):
    q=[(s['wallNear'],s['edgeNear'],s.get('apart'),s.get('apartRiver'),s.get('course'),nm(r['o'])) for r in b if r['between']==bt for s in r['stages'] if s['walled'] and s['k']>1 and 'wallNear' in s]
    q.sort(key=lambda t:t[0]); print('between',bt,len(q)); 
    for t in q[:12]: print('   ',t)
    print('   apart',sorted(t[2] for t in q)[:12], 'nocourse',[(t[5],t[4][1][:90]) for t in q if not t[4][0]])
