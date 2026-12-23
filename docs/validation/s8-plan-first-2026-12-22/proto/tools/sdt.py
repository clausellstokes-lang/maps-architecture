import json,glob,random,sys
d=sys.argv[1]; T={}
for f in glob.glob(f'/home/user/maps-scratch/ey/{d}/*.iou'):
    n,r,s=f.split('/')[-1][:-4].split('-'); 
    try: T.setdefault(n,{})[(r,s)]=json.load(open(f))
    except Exception: pass
K=set.intersection(*[set(v) for v in T.values()]); print(len(K),'towns'); random.seed(1); K=sorted(K)
f=lambda n,S: 100*sum(T[n][k]['different'] for k in S)/sum(T[n][k]['blocks'] for k in S)
for n in sorted(T):
    b=sorted(f(n,[random.choice(K) for _ in K]) for _ in range(1000)); print(f'{n:6s}{f(n,K):6.1f} % [{b[25]:.1f}, {b[974]:.1f}]  districts changed',sum(T[n][k]['districts'] for k in K),'of',sum(T[n][k]['of'] for k in K))
