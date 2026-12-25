import json,math,glob,sys
for f in sorted(glob.glob('/home/user/maps-scratch/linkb2/dbg/*.roles.jsonl')):
    d=json.loads(open(f).readlines()[-1]); print(d['kind'],d['seed'])
    for u in d['u']:
        for ring in u:
            S=[]
            for e in ring:
                k=tuple(sorted(e['roles'])); l=math.dist(e['a'],e['b'])/100
                if S and S[-1][0]==k: S[-1][1]+=l; S[-1][2]+=1; S[-1][4]=e['b']
                else: S.append([k,l,1,e['a'],e['b']])
            for k,l,n,a,b in S: print('  ',round(l),'m',n,'edges',[round(x/100) for x in a],'→',[round(x/100) for x in b],' '.join(k)[:260])
