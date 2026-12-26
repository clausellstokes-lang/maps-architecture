import json,glob,sys
load=lambda d:{x['town']:x for x in (json.load(open(f)) for f in glob.glob(d+'/*.json'))}
b,t=load('n-base'),load('n-tree')
for n,d in(('base',b),('tree',t)):
    rs=[(q['ratio'],k,q['id'],q['m'],q['target']) for k,x in d.items() if 'found' in x for q in x['found']['roads'] if q['target'] in('bank','rim')]
    print(n,len(rs),sorted(rs,reverse=True)[:3]); sh=[(k,q['id'],q['short'],q['target']) for k,x in d.items() for q in x['found']['roads'] if q['short']>100]; print(len(sh),sh)
    print('unserved',sum(len(x['unserved']) for x in d.values()),'bugs',sum(len(x['bugs']) for x in d.values()),'refusals',sum(len(x['refusals']) for x in d.values()),'thrown',sum(x['thrown']!='' for x in d.values()))
    print('chains',sum(x['chains'] for x in d.values()))
p=load('/home/user/maps-scratch/waves/trial/proto-mend2')
print('against the mended prototype',len(set(p)&set(t)),[k for k in p if k in t and p[k]['digest']!=t[k]['digest']])
print([(k,b[k]['digest'][:8],t[k]['digest'][:8]) for k in b if b[k]['digest']!=t[k]['digest']])
