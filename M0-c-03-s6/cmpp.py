import json,collections
S='/home/user/maps-scratch/waves/M0-c-03-s6'
b=[json.loads(l) for l in open(S+'/p-base.jsonl')]; t=[json.loads(l) for l in open(S+'/p-tree.jsonl')]
for f in (0,1):
    c=collections.Counter()
    ex=collections.defaultdict(list)
    for x,y in zip(b,t):
        if x['fam']!=f: continue
        k=lambda z:'threw' if 'threw' in z else ('ok1' if z['ok'] and z['batches']==1 else 'ok2' if z['ok'] else 'refused')
        c[(k(x),k(y))]+=1; ex[(k(x),k(y))].append(x['seed'])
    print('family',f,dict(c)); print({k:v[:12] for k,v in ex.items() if k not in(('ok1','ok1'),)})
