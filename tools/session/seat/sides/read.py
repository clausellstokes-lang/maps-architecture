import json,glob,collections,sys
T=collections.Counter(); W=collections.Counter(); A=collections.Counter(); wa=collections.Counter(); L=[]
for f in sorted(glob.glob('/home/user/maps-scratch/sides/out/*.sides.jsonl')):
    for l in open(f):
        d=json.loads(l); 
        for r,b in d['by'].items(): T[r]+=b['n']; W[r]+=b['wrong']
        for k,v in d['att'].items(): A[k]+=v
        for w in d['wrong']: wa[str(w['att'])]+=1; L.append((d['town'],w))
        print(d['town'],'committed',d['ok'],'broken',d['broken'],'wrong',len(d['wrong']),'attempts',d['att'])
print('by role',{r:(T[r],W[r]) for r in T}); print('attempts',dict(A),'wrong by attempt',dict(wa),'total',sum(T.values()),len(L))
import statistics
if L:
    a=sorted(min(w['asked'],w['got']) for _,w in L); print('nearer line cm: median',statistics.median(a),'max',a[-1],'>=10:',sum(x>=10 for x in a))
    for t,w in L[:int(sys.argv[1]) if len(sys.argv)>1 else 25]: print(t,w)
