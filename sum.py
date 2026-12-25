import json,glob,collections
D='/home/user/maps-scratch/waves/'
def load(*ds):
    o={}
    for d in ds:
        for f in glob.glob(d+'/*/*.json'):
            r=json.load(open(f)); k=(r['family'],r['seed'])
            if k not in o or r['until']=='S5': o[k]=r
    return o
b=load(D+'build-M0-c-01-s9/census-after',D+'build-M0-c-01-s9/s3-after'); a=load(D+'build-M0-c-01-s15/census-after')
bad=lambda r:[x['stage']+' '+x['cls'] for x in r.get('bugs',[])]+(['THREW '+r['threw'][:300]] if r.get('threw') else [])
print(len(b),len(a),len(set(b)&set(a)))
for f in sorted({k[0] for k in a}):
    K=sorted(k for k in a if k[0]==f)
    both=[k for k in K if k in b]
    S=[a[k]['slice'] for k in K if a[k].get('slice')]; SB=[b[k]['slice'] for k in both if b[k].get('slice')]
    rung=lambda S:dict(collections.Counter(x['rung'] for s in S for x in s['rungs']))
    print(f,len(K),'refused',sum(bool(bad(b[k])) for k in both),'->',sum(bool(bad(a[k])) for k in K),'| dropped',sum(s['dropped'] for s in SB),'->',sum(s['dropped'] for s in S),'| unserved',sum(s['unserved'] for s in SB),'->',sum(s['unserved'] for s in S),'|',rung(SB),'->',rung(S),'| near m',round(sum(sum(s['nearCm']) for s in S)/100),'gates near',sum(1 for s in S for c in s['nearCm'] if c),'/',sum(len(s['gates']) for s in S),'| meet',sum(s['meet'] for s in S),'| minGate',min((s['minGate'] or 1e9) for s in S),'| corners60',sum(1 for s in S if s['corners']['n']),'worst',max(s['corners']['worst'] for s in S),'landoff',sum(1 for s in S if s['landCells']!=s['askedCells']))
    ax=lambda S:(sum(1 for s in S for g in s['gates'] if min(g[3]%9000,9000-g[3]%9000)<=500),sum(len(s['gates']) for s in S))
    print('     axis',ax(SB),'->',ax(S), 's5 unserved',sum(x['unserved'] for k in both if b[k].get('s5') for x in b[k]['s5']),'->',sum(x['unserved'] for k in K if a[k].get('s5') for x in a[k]['s5']))
    for k in K:
        if bad(a[k]) or (k in b and bad(b[k])): print('   ',k[1],bad(b[k]) if k in b else None,'->',bad(a[k]),[x[:230] for x in a[k].get('details',[])])
