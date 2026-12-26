import json,glob
T='/home/user/maps-scratch/waves/trial/store/'
def L(t): return {r['id']:r for p in range(3) for l in open(f'{T}{t}-{p}.jsonl') if l.endswith('}\n') for r in [json.loads(l)]}
B=L('base');P=L('final'); print(len(B),len(P))
for i in P:
    b,p=B[i],P[i]
    if (b.get('dOut'),b['dR'],b.get('dL0'),b.get('refused'))!=(p.get('dOut'),p['dR'],p.get('dL0'),p.get('refused')): print(i,'rung',b['rung'],p['rung'],'area',b['area'],p['area'],'vertices',b['nR'],p['nR'],'pairs',b.get('fastPairs'),'crossings',b['nSites'],p['nSites'],'outfalls',b['nOut'],p['nOut'])
