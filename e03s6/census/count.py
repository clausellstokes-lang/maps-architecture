import json,glob,sys,collections
T='/home/user/maps-scratch/waves/trial/store/'; D='/home/user/maps-scratch/waves/e03s6/store/'
def L(b,t):
    R={}
    for f in sorted(glob.glob(f'{b}{t}-[012].jsonl')):
        for l in open(f):
            if l.endswith('}\n'): r=json.loads(l); R[r['id']]=r
    return R
B=L(T,'base'); A=L(D,'census-after'); S=L(D,'census-base-sample')
key=lambda r:(r.get('dOut'),r.get('dR'),json.dumps(r.get('dL0')),r.get('refused'))
print('before',len(B),'after',len(A),'sample of the base re-run',len(S),'equal to the trial\'s base',sum(key(S[i])==key(B[i]) for i in S))
for n,R in(('before',B),('after',A)):
    c=collections.Counter(r.get('rung') for r in R.values())
    ends=[e for r in R.values() for e in r['ends']]
    print(n,'refused',sum('refused' in r for r in R.values()),'thrown',sum('thrown' in r for r in R.values()),'left out',sum(len(r['dropped']) for r in R.values()),'retried',sum(r['retried'] for r in R.values()),'rows not holding',sum(r['stageEnd'] for r in R.values()),dict(c),'ends',len(ends),'not held',sum(e[2]==0 for e in ends),'least held',min(e[2] for e in ends))
    s=sorted(r['msS1'] for r in R.values()); print('  S1 ms median',s[len(s)//2],'95 %',s[int(len(s)*.95)],'worst',s[-1])
    print('  stubs on the west edge under 25 m',sum(max(e[2] for e in r['ends'])>0 and all(e[1]=='x' for e in r['ends']) and r['area']<2000 for r in R.values()))
    # barbs on any ring: edge, angle, distance
    print('  barbs left',[(i,p) for i,r in R.items() for p in r['pairs'] if p[2]<=26][:9])
mv=[i for i in A if key(A[i])!=key(B[i])]
print('moved',len(mv))
for i in mv: print('  ',i,B[i]['rung'],'->',A[i]['rung'],'area',B[i]['area'],A[i]['area'],'vertices',B[i]['nR'],A[i]['nR'],'retried',B[i]['retried'],A[i]['retried'],'dL0 equal',B[i]['dL0']==A[i]['dL0'],'sites',B[i]['nSites'],A[i]['nSites'],'outfalls',B[i]['nOut'],A[i]['nOut'],B[i]['fallbacks'],A[i]['fallbacks'])
want={'relief-60 coarse 420':230,'relief-60 coarse 946':21,'relief-60 default 184':468,'relief-60 default 982':155,'relief-60 default 639':949,'relief-60 default 409':368}
for i,m in want.items():
    r=A.get(i)
    if r: h=[e for e in r['ends'] if e[0]=='in'][0][2]/100; print('  ',i,'inlet held',h,'m, wanted',m,'ok',abs(h-m)<=max(1,m*.01),'area',r['area'],'clip',r.get('clip'))
