import json,sys,os,collections
O='/home/user/maps-scratch/waves/s23/out/'
def load(n):
    return {(r['i'],r['op']):r for r in map(json.loads,open(O+n+'.jsonl'))}
for mode in ['base','ladder']:
  for fs in ['main-3','widened-3','main-20261112','widened-20261112','main-7','widened-7','main-1012','main-11','main-12','main-13','widened-11']:
    n=f'new-{mode}-{fs}'; b=f'base-{mode}-{fs}'
    if not (os.path.exists(O+n+'.rc') and open(O+n+'.rc').read().strip()=='0'): continue
    N=load(n)
    ref=collections.Counter(); why=collections.defaultdict(list); rung=collections.Counter()
    for k,r in N.items():
        rung[(k[1],r['rung'])]+=1
        if not r['ok']: ref[k[1]]+=1; why[k[1]+': '+r['no'][:60]].append(k[0])
        elif r['rung']==2: why['RUNG2 '+k[1]+': '+r['why'][:70]].append(k[0])
    line=f'{n}: rows {len(N)} refused {dict(ref)}'
    if mode=='ladder': line+=f' rungs {dict(rung)}'
    if os.path.exists(O+b+'.jsonl'):
        B=load(b); br=collections.Counter(k[1] for k,r in B.items() if not r['ok'])
        same=shift=lab=lost=gained=0; ex=[]
        for k,r in B.items():
            q=N.get(k)
            if not r['ok']:
                if q and q['ok']: gained+=1
                continue
            if q is None or not q['ok']: lost+=1; ex.append(('LOST',k)); continue
            if (r['r'],r['a'],r.get('c'))==(q['r'],q['a'],q.get('c')):
                same+=1
                if (r['w'],r['b'])!=(q['w'],q['b']): lab+=1; ex.append(('LABEL',k)) if k[1]=='corridorUnion' else None
            elif mode=='ladder' and r['rung']!=q['rung']: pass
            else: shift+=1; ex.append(('SHIFT',k))
        line+=f' | base refused {dict(br)}; same {same} shift {shift} lost {lost} gained {gained} labels {lab} {ex[:6]}'
    print(line)
    for w,l in why.items(): print('    ',w,len(l),l[:12])
