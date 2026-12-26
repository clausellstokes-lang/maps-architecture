import os
D='/home/user/maps-scratch/waves/build-M0-a-13-fix-s4/census/'
for s in ('1','2','1797976715','20261225'):
    try: a=[l.split() for l in open(D+f'base-{s}.txt')]; b=[l.split() for l in open(D+f'tree-{s}.txt')]
    except OSError: continue
    n=lambda x:sum(int(l[0]) for l in x if l[0]!='REFUSED')
    d=[i for i,(x,y) in enumerate(zip(a,b)) if x!=y]
    print('seed',s,'cases',len(a),len(b),'refused',sum(l[0]=='REFUSED' for l in a),sum(l[0]=='REFUSED' for l in b),'halvings',n(a),n(b),'cases halved',sum(l[0]!='0' for l in a),sum(l[0]!='0' for l in b),'no-ops',sum(l[1]=='0' for l in a),sum(l[1]=='0' for l in b),
      'more halvings',sum(int(y[0])>int(x[0]) for x,y in zip(a,b)),'fewer',sum(int(y[0])<int(x[0]) for x,y in zip(a,b)),'off route',sum(l[3]!='0' for l in a),sum(l[3]!='0' for l in b),'unflagged listed',sum(int(l[2]) for l in a),sum(int(l[2]) for l in b),
      'cases with another list',sum(x[2]!=y[2] for x,y in zip(a,b)),'other moves',sum(x[4]!=y[4] for x,y in zip(a,b)),'other state',sum(x[5]!=y[5] for x,y in zip(a,b)),'| state differs with the same list',[i for i in d if a[i][2]==b[i][2]][:5])
