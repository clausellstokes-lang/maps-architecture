import json,math
W='/home/user/maps-scratch/waves/build-M0-a-05-fix-s18/census/tree/'
S="5101 -5203 5309 -5407 5501 -5623 5701 -5801 5903 -6007 6101 -6203 6301 -6421 6521 -6607 6703 -6803 6907 -7001 7103 -7207 7307 -7411 7507 -7603 7703 -7817 7901 -8009 8101".split()
def cap(m):
    t=math.exp(-m); s=t; c=0
    while s<0.999: c+=1; t*=m/c; s+=t
    return max(1,c)
def rd(s):
    d={}
    for l in open(f'{W}{s}.kernel.counts.jsonl'):
        j=json.loads(l); d[j['property']]=j
    return d
R={s:rd(s) for s in S}; print(R['5101'].keys())
for f in('random','constructive','mandatory','fidelity'):
    c=[R[s][f] for s in S]; T=[x['counted'] for x in c]; n=sum(T)
    p=(n+3*math.sqrt(n))/31
    print(f,'sum',sum(x['invariant'] for x in c),'+',sum(x['optional'] for x in c),'=',n,'max',max(T),'rate %.2f'%(n/31),'cap/1e4 %.4f'%p,'caps',cap(p*.1),cap(p),cap(p*100),'cert',sum(x['certified'] for x in c),'open',sum(x['open'] for x in c),'uncl',sum(len(x['unclassed']) for x in c))
    print('  ',' '.join((f"{x['invariant']}+{x['optional']}" if x['optional'] else str(x['invariant'])) for x in c))
x=rd('20261013'); print({k:(v['invariant'],v['optional']) for k,v in x.items()})
