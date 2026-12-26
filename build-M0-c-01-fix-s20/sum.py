import json,math,collections
O='/home/user/maps-scratch/waves/build-M0-c-01-fix-s20/'; C='/home/user/maps-scratch/waves/check-M0-c-01/census/'
def load(ps):
    d={}
    for p in ps:
        for l in open(p): r=json.loads(l); d[json.dumps(r['o'],sort_keys=True)]=r
    return d
A=load([O+'after-%d.jsonl'%i for i in range(3)]); B=load([O+'before-%d.jsonl'%i for i in range(3)])
try: U=load([O+'un-%d.jsonl'%i for i in range(3)])
except FileNotFoundError: U={}
S=load([C+'third.jsonl',C+'own40.jsonl'])
ref=lambda r: 'threw' in r or not r.get('committed') or bool(r.get('bugs'))
br=lambda r: (r.get('riverGates') or {}).get('bridge')
def name(o):
    n={'river':'river','relief':'relief-60','flat':'flat'}[o['fix']]
    return n+(' %s ha'%o['area'] if 'area' in o else '')+' %d'%o['seed']+(' centre moved, %s m'%o['widthM'] if 'centre' in o else '')
k=set(A)&set(B); print('both',len(A),len(B),len(k),'bounded',sum(bool(A[x].get('bank')) for x in k))
print('refused before',[name(B[x]['o']) for x in k if ref(B[x])],'after',[name(A[x]['o']) for x in k if ref(A[x])])
print('with bridge gate',sum(br(B[x]) not in(None,'none') for x in k),'->',sum(br(A[x]) not in(None,'none') for x in k))
print('S3 digest moved',sum(A[x].get('d')!=B[x].get('d') for x in k),'of which without bank',[name(A[x]['o']) for x in k if A[x].get('d')!=B[x].get('d') and not A[x].get('bank')])
for x in k:
    for t,r in (('before',B[x]),('after',A[x])):
        if r.get('bank') and (any(r[y] for y in('lineOver','wallOver','farSel','landOver','landQuay','landFar','bridgeOff','gateWet')) or r['s4'].get('roadOver')): print('BREAK',t,name(r['o']),r['s4'])
        if r.get('bank') and r['s4']['unserved']: print('unserved',t,name(r['o']),r['s4']['unserved'])
        if r.get('bank') and br(r)!='none' and not any(p[0]=='gate:0/out' and br(r) in p[1] for p in r['s4']['spans']): print('no span',t,name(r['o']))
    if A[x].get('course',{}).get('laid')!=B[x].get('course',{}).get('laid'): print('course',name(A[x]['o']),B[x]['course']['laid'],'->',A[x]['course'])
    if A[x].get('gates')!=B[x].get('gates'): print('gates',name(A[x]['o']),B[x]['gates'],'->',A[x]['gates'])
    if (B[x].get('wallNear') or 0)!=(A[x].get('wallNear') or 0) and (A[x].get('wallNear') or 9e9)<1490: print('wall near',name(A[x]['o']),A[x]['wallNear'])
rows=[]
for x in k:
    a,b=A[x],B[x]
    if not a.get('bank') and not b.get('bank'): continue
    ga=a.get('gate0') if br(a) not in(None,'none') else None; gb=b.get('gate0') if br(b) not in(None,'none') else None
    if ga is None and gb is None: continue
    d=math.dist(ga,gb)/100 if ga and gb else None
    if d is None or d>5 or br(a)!=br(b): rows.append((name(a['o']),a['o'],br(b),gb,br(a),ga,d,a.get('centre')))
rows.sort(key=lambda r:(r[1]['fix'],r[1].get('area',0),r[1].get('widthM',0),r[1]['seed']))
f=lambda g: '(%.1f, %.1f)'%(g[0]/100,g[1]/100) if g else 'none'
print('towns whose first bridge gate moves > 5 m or changes deck:',len(rows))
for r in rows: print('| %s | %s | %s | %s |'%(r[0],(r[2]+' '+f(r[3])) if r[3] else 'none',(r[4]+' '+f(r[5])) if r[5] else 'none','%.1f'%r[6] if r[6] is not None else '–'))
small=[(name(A[x]['o']),round(math.dist(A[x]['gate0'],B[x]['gate0'])/100,1)) for x in k if A[x].get('gate0') and B[x].get('gate0') and br(A[x])!='none' and A[x].get('bank') and 0<math.dist(A[x]['gate0'],B[x]['gate0'])<=500]
print('moved by 5 m or less',small)
print('unbounded',len(U),'same digest as S18',sum(U[x].get('d')==S[x].get('d') for x in U),'refused',[name(U[x]['o']) for x in U if ref(U[x])],'other than S18 in anything but ms',[name(U[x]['o']) for x in U if any(U[x].get(y)!=S[x].get(y) for y in S[x] if y!='ms')])
print('no bridge gate after, M0 own place CITY',[name(A[x]['o']) for x in k if A[x].get('bank') and br(A[x])=='none' and 'centre' not in A[x]['o'] and 'area' not in A[x]['o']],'bounded',sum(1 for x in k if A[x].get('bank') and 'centre' not in A[x]['o'] and 'area' not in A[x]['o']))
m=[x for x in k if A[x].get('d')!=B[x].get('d')]
print('digest moved, committed gate 0 at the same place',sum(A[x]['gate0']==B[x]['gate0'] for x in m))
print('trace',[name(A[x]['o']) for x in k if A[x].get('bank') and not A[x]['course']['laid']], len([1 for x in k if B[x].get('bank') and not B[x]['course']['laid']]))
print('s4 unserved',sum(len(A[x]['s4']['unserved']) for x in k if A[x].get('s4')),sum(len(B[x]['s4']['unserved']) for x in k if B[x].get('s4')))
from collections import Counter
fam=lambda o:(o['fix'],o.get('area'),o.get('widthM'),o['seed']>200 or(o['fix']=='relief' and o['seed']>120))
c=Counter(fam(A[x]['o']) for x in k if A[x].get('bank')); print(c)
