"""gates of one wall nearer than 60 m: twin.py <jsonl>... Per pair the ways that pass each gate and their stages."""
import json,sys,math,collections
for f in sys.argv[1:]:
    A=collections.defaultdict(lambda:[0,0,0,0,0,0]); 
    for l in open(f):
        d=json.loads(l); k=d['kind']; A[k][0]+=1
        if d.get('log') or d.get('thrown'): A[k][1]+=1; print(' REFUSED',k,d['seed'],(d.get('log') or [d['thrown']])[0][:150])
        if not d.get('walls'): continue
        ways=[(w['stage'] or 1,w['id'],[tuple(p) for p in w['pts']]) for w in d['ways']]; hit=0
        for w in d['walls']:
            G=[tuple(p) for p in w['main']]; A[k][2]+=len(G); A[k][3]+=w['off']
            for i in range(len(G)):
                for j in range(i):
                    q=math.dist(G[i],G[j])/100
                    if q<60:
                        hit=1; A[k][5]+=1; print('  ',k,d['seed'],'wall',w['stage'],'of',len(d['walls']),'m',round(q),[[(s,n) for s,n,p in ways if min(math.dist(z,g) for z in p)<100] for g in(G[i],G[j])])
        A[k][4]+=hit
    print(f,{k:dict(zip(('towns','refused','gates','off','with twins','pairs'),v)) for k,v in A.items()})
