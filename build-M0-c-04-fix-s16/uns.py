import sys; sys.argv=['x','t2']; exec(open('/home/user/maps-scratch/waves/build-M0-c-04-fix-s16/sum.py').read().split("print(len(b)")[0])
import collections
A=a;B=load(D+DIR) if (DIR:=__import__('os').environ.get('DIR','t3')) else b
ca=collections.Counter(); cb=collections.Counter()
for k in B:
    if 'stages' not in B[k] or 'stages' not in A.get(k,{}): continue
    for s,t in zip(A[k]['stages'][1:],B[k]['stages'][1:]):
        for u in s['unserved']: ca[(s['k'],u)]+=1
        for u in t['unserved']: cb[(s['k'],u)]+=1
        ca[(s['k'],'short')]+=s['short']; cb[(s['k'],'short')]+=t['short']
        ca[(s['k'],'n')]+=s['n']; cb[(s['k'],'n')]+=t['n']; ca[(s['k'],'roads')]+=s['roads']; cb[(s['k'],'roads')]+=t['roads']; ca[(s['k'],'c')]+=s['c']; cb[(s['k'],'c')]+=t['c']
for k in sorted(set(ca)|set(cb),key=str): print(k,ca[k],cb[k])
