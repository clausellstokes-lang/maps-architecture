import json,difflib,hashlib
B='/home/user/maps-scratch/waves/build-M0-s-02-s2/base/plat/packages/tables/'; T='/home/user/maps-architecture/plat/packages/tables/'
G=json.load(open(T+'test/data/golden.json'))
def load(p): return open(p,encoding='utf8').read()
exp={}
for n in ('granularity','interior','cut'):
    b=load(B+f'data/{n}.json'); assert hashlib.sha256(b.encode()).hexdigest()==G[n+'.json']['sha256'] and G[n+'.json']['version']==1
    exp[n]=json.loads(b); exp[n]['version']=2
for r,v in dict(poor=[14.5,28],modest=[22,42],prosperous=[30.5,48.5],rich=[36.5,66.5]).items():
    exp['granularity']['rows'][r]['depthM'].update(value=v,provenance='M-1 2026-10-04')
S=['shares.court','shares.backLane','shares.throughAlley','shares.rearPlots']
for r,v in dict(poor=[.355,.248,.298,.099],modest=[.457,.296,.148,.099],prosperous=[.659,.146,.049,.146],rich=[.761,.096,0,.143]).items():
    for c,x in zip(S,v):
        if (r,c)!=('rich','shares.throughAlley'): exp['interior']['rows'][r][c].update(value=x,provenance='M-1 2026-10-04')
for r in ('squalid','poor','modest','comfortable','prosperous','rich'):
    exp['interior']['rows'][r]['laneFallsToAlley']=dict(value=r not in('prosperous','rich'),unit='none',provenance='own',calibratable=False)
exp['cut']['rows']['arc']['frontageFactor']=dict(value=1.75,unit='ratio',provenance='M-1 2026-12-23',calibratable=True)
exp['cut']['rows']['settings']['flattenM'].update(value=1.6,provenance='M-1 2026-12-25')
for n in exp:
    b=load(B+f'data/{n}.json').splitlines(); t=load(T+f'data/{n}.json')
    same=json.dumps(json.loads(t))==json.dumps(exp[n])   # order and content
    d=[l for l in difflib.unified_diff(b,t.splitlines(),lineterm='',n=0) if l[0] in '+-' and l[:3] not in('+++','---')]
    print(n,'equal to the expected edit, keys in order:',same,'| lines -',sum(l[0]=='-' for l in d),'+',sum(l[0]=='+' for l in d), '| ends as before', load(B+f'data/{n}.json')[-3:]==t[-3:])
print('1.0 kept', '"reachRung.CITY": {"value": 1.0,' in load(T+'data/interior.json'))
import os
for r,_,fs in os.walk(T):
    if 'node_modules' in r or '/dist' in r: continue
    for f in fs:
        p=os.path.join(r,f); q=p.replace(T,B)
        if open(p,'rb').read()!=open(q,'rb').read(): print('changed',p[len(T):])
