import json,glob,sys,collections
def L(g):
    R={}
    for f in glob.glob(g):
        for l in open(f):
            if l.endswith('}\n'): r=json.loads(l); R[r['id']]=r
    return R
S=L('/home/user/maps-scratch/waves/e03s6/store/census-after-?.jsonl'); B=L('store/census-base-?.jsonl'); A=L('store/census-fin2-?.jsonl')
k=lambda r:(r.get('dOut'),r.get('dR'),json.dumps(r.get('dL0')),r.get('refused'),json.dumps(r.get('fallbacks')),r.get('retried'))
print('base',len(B),'after',len(A),'base = S6 store',sum(k(B[i])==k(S[i]) for i in B),'after = base',sum(k(A[i])==k(B[i]) for i in A if i in B),'after = S6 store',sum(k(A[i])==k(S[i]) for i in A))
for n,R in(('base',B),('after',A)): print(n,'dropFolds calls',sum(r['folds'] for r in R.values()),'bodies',collections.Counter(r['nBodies'] for r in R.values()),'mouth',collections.Counter(r['mouth'] for r in R.values()),'rung',collections.Counter(r['rung'] for r in R.values()))
