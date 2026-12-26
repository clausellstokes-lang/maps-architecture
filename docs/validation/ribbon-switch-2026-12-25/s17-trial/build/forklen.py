import json,sys,math
b,c=sys.argv[1:3]
def L(p): return sum(math.dist(a,q) for a,q in zip(p,p[1:]))/100
for t in [x.replace(' ','-') for x in open('all.txt').read().split('\n') if x]:
    A=json.loads(open(f'{b}/{t}.jsonl').readlines()[-1]); B=json.loads(open(f'{c}/{t}.jsonl').readlines()[-1])
    k=len(A['stages'])
    if A['net']==B['net']: continue
    f=lambda d:{(r['pick']):next(L(w['pts']) for w in d['ways'] if w['id']==r['id']) for r in d['stages'][-1]['roads']}
    a,z=f(A),f(B)
    for p in z:
        if p in a and z[p]>2*a[p]: print(t,'pick',p,round(a[p]),'->',round(z[p]))
    if len(z)<len(a): print(t,'last roads',len(a),'->',len(z),'crossings',len(A['stages'][-1]['crossings']),'->',len(B['stages'][-1]['crossings']),'second',len(A['stages'][1]['roads']),len(B['stages'][1]['roads']),B['stages'][-1]['unserved'],B['stages'][-1]['short'])
    for s,u in zip(A['stages'],B['stages']):
        if s['walled'] and len(u['roads'])+len(u['crossings'])<len(s['roads'])+len(s['crossings']): print('LOST',t)
    n=lambda d,s:[round(v) for v in f(d).values()]
