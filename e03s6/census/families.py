import json,collections,re,sys
T='/home/user/maps-scratch/waves/trial/store/'; D='/home/user/maps-scratch/waves/e03s6/store/'
def load(base,tag):
    R={}
    for fam in('reg','A'):
        for p in range(3):
            for l in open(f'{base}small-{tag}-{fam}-{p}.jsonl'):
                r=json.loads(l); R[(fam,r['id'])]=r
    return R
B=load(T,'base'); A=load(D,'after'); C=collections.Counter
print('runs',len(B),len(A),'different',len({k[1] for k in A}))
for nm,R in(('before',B),('after',A)):
    print(nm,'S1 refused',sum('refused' in r for r in R.values()),'hydro',sum('hydro' in r for r in R.values()),'thrown',sum('thrown' in r for r in R.values()),'hard',sum(len(r['hard']) for r in R.values()),'left out',dict(C((k[1].split()[3],d['reason']) for k,r in R.items() for d in r['dropped'])),'retried',sum(r['retried'] for r in R.values()))
rf=lambda r:{d['id'] for d in r['dropped'] if d['reason']=='refused'}
print('dW differs',sum(A[k]['dW']!=B[k]['dW'] for k in A))
mv=[k for k in A if (A[k]['dOut'],A[k]['dL0'])!=(B[k]['dOut'],B[k]['dL0'])]
print('moved',len(mv),'of them no refused body before:',[k for k in mv if not rf(B[k])])
print('newly refused',[(k,rf(A[k])-rf(B[k])) for k in A if rf(A[k])-rf(B[k])])
sv=[(k,b) for k in A for b in sorted(rf(B[k])-rf(A[k]))]
print('stands now',len(sv))
for k in mv:
    o=[b for b in A[k]['rings'] if b in B[k]['rings'] and A[k]['rings'][b]!=B[k]['rings'][b]]
    if o: print('other bodies moved',k,o,'retried',B[k]['retried'],A[k]['retried'],B[k]['dropped'],A[k]['dropped'])
print('--- stands now'); n=0
import csv
rows=[]
for k,b in sv:
    r=A[k]; g=[x for x in r['gap'] if x['id']==b]; o=[x for x in r.get('outf',[]) if x['id']==b]
    if not g: print('no mend',k,b,[f['why'] for f in r['fallbacks'] if f['id']==b]); continue
    w=g[0]['seq'].split(' '); lo=max(j for j,q in enumerate(w) if q.startswith('own')); t=w[lo+1:]
    why=[f['why'] for f in r['fallbacks'] if f['id']==b]
    beyond=any(q.startswith('dry') and int(q[3:])>1 for q in t)
    if t and t[0].startswith('dry'): print('DRY AFTER THE LAST WATER',k,b,t,g[0]['lenM'],g[0]['lastOwnM'])
    n+=beyond; rows.append((k[0],k[1],b,'goes on' if beyond else '',' '.join(t),why[1] if len(why)>1 else '',json.dumps(o[0]) if o else ''))
print('course goes on over land beyond',n)
if len(sys.argv)>1:
    for x in sorted(rows): print('\t'.join(x))
    print('--- refused after')
    for k in A:
        for b in sorted(rf(A[k])): print(k[0],k[1],b,[f['why'] for f in A[k]['fallbacks'] if f['id']==b],sep='\t')
    s={k for k,_ in sv}
    for k in mv:
        if k not in s and not any('dry land' in f['why'] for f in A[k]['fallbacks']): print('MOVED OTHERWISE',k,[f for f in B[k]['fallbacks']],[f for f in A[k]['fallbacks']],B[k]['dropped'],A[k]['dropped'],B[k]['retried'],A[k]['retried'],B[k]['dL0']==A[k]['dL0'],B[k]['rings']==A[k]['rings'])
