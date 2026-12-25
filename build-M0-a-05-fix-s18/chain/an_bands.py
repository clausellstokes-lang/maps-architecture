"""bfuzz (bands) base -> tree at the six seeds, from chain/out/bandslog.<seed>.<side>.log: the cell lines and every REFUSAL line that moved."""
import re,sys
O='/home/user/maps-scratch/waves/build-M0-a-05-fix-s18/chain/out/'
def rd(s,x):
    D={}; C=[]
    for l in open(f'{O}bandslog.{s}.{x}.log',errors='replace'):
        l=l.strip(); m=re.match(r'REFUSAL (\S+) (\S+) (\S+) (.*?) CAUSE (.*?) INPUT (.*)$',l)
        if m: D[(m[1],m[6])]=(m[2],m[4][:110])
        elif l.startswith('B-FUZZ '): C.append(l)
    return D,C
import os
for s in('20261011','1012','1','2','3','4'):
    if not all(os.path.exists(f'{O}bandslog.{s}.{x}.rc') for x in('base','tree')): print(s,'not done'); continue
    (b,cb),(t,ct)=rd(s,'base'),rd(s,'tree')
    print('== seed',s,'rc',open(f'{O}bandslog.{s}.base.rc').read(),open(f'{O}bandslog.{s}.tree.rc').read(),'refusals',len(b),'->',len(t),'left',len(set(b)-set(t)),'new',len(set(t)-set(b)),'own',sum(v[0]=='own' for v in b.values()),'->',sum(v[0]=='own' for v in t.values()))
    for x,y in zip(cb,ct):
        if x!=y or '-v' in sys.argv: print('  base',re.sub(r'\(insertChain.s counted.*?\)|\(counted and.*?\)','',x)); print('  tree',re.sub(r'\(insertChain.s counted.*?\)|\(counted and.*?\)','',y))
    for k in sorted(t):
        if b.get(k)!=t[k]: print('  MOVED',k[0],b.get(k),'->',t[k],k[1][:200])
