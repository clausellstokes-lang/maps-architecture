import json
W='/home/user/maps-scratch/waves/build-M0-a-05-fix-s22/'
R={f:{tuple(l.split('\t')[1:5]):l.rstrip('\n').split('\t') for l in open(W+f'replay.{f}.tsv')} for f in('wide','exact','off')}
via=[k for k,r in R['off'].items() if '"ok":true,"viaPorts":true' in r[8]]
print('cases',len({k[:3] for k in R['off']}),'chains',len(R['off']),'committed by the gate route alone (S21 form)',len(via))
for f in('exact','wide'):
    lost=[];moved=[]
    for k in via:
        a=R['off'][k];b=R[f][k]
        if not b[5].startswith('ok'): lost.append(k)
        elif a[5:7]!=b[5:7]: moved.append(k)
    print(f,'lost',len(lost),'moved',len(moved)); 
    for k in lost+moved:
        print('  ',*k,'LOST' if k in lost else 'MOVED',R['off'][k][7],'\n      base:',R['off'][k][5][:300],'\n      now: ',R[f][k][5][:260]); 
        for m in R['off'][k][8].split(' ;; '):
            if m.startswith('search') and ('"nearA":[' in m or '"nearB":[' in m): print('        ',m)
    oth=[k for k in R['off'] if k not in via and (R['off'][k][5:7]!=R[f][k][5:7])]
    print(f,'other chains that differ',[(k,R['off'][k][5][:80],R[f][k][5][:80]) for k in oth][:20])
rec=[l for l in open(W+'replay.wide.tsv') if '"nearA":[' in l or '"nearB":[' in l]; print('chains whose search had a seat (wide)',len(rec))
