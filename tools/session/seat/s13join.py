"""s13join.py <worktree> [rungs]: settles M0-b-03 S13 (the block cutter's switch) on a tree that holds M0-a-08 S7 (the scratch overlay is gone): the kernel's list of names is the
plan's names without the overlay's five, base.ts takes both imports, the ladder's count of built rungs is given (28 by default: one gone with S7's tree, one come with S13)"""
import re,sys
W=sys.argv[1]; N=int(sys.argv[2]) if len(sys.argv)>2 else 28
def rd(p): return open(W+'/'+p,encoding='utf-8').read()
def wr(p,s): open(W+'/'+p,'w',encoding='utf-8').write(s)
C=re.compile(r'<<<<<<< ours\n(.*?)=======\n(.*?)>>>>>>> theirs\n',re.S)
p='plat/packages/layout/src/pipeline/base.ts'; s=rd(p); s,n=C.subn(lambda m:m.group(1)+m.group(2),s); assert n==1; wr(p,s)
p='plat/packages/testkit/test/ladders/coverage.test.ts'; s=rd(p)
s,n=C.subn(lambda m:m.group(2).replace('29, 28, 28',f'{N}, {N-1}, {N-1}').replace('29',str(N)),s); assert n==3; wr(p,s)
p='plat/packages/kernel/API.md'; s=rd(p); k=[0]
def names(m):
    k[0]+=1; t=m.group(2)
    if k[0]==1: t=t.replace('`buildOverlay`, `windingLabels`, ','').replace('`UNION_FAN_IN`, ','')
    elif k[0]==2:
        a='(697 names: 437 values, which the compiled `dist/index.js` exports exactly, and 260 types).'; assert a in t
        t=t.replace('in `faces` and the exact road edge in `arr`','in `faces`, the exact road edge in `arr`\nand without the scratch overlay\'s five there').replace(a,'(692 names: 434 values, which the compiled `dist/index.js` exports exactly, and 258 types).')
    else:
        a='- **arr** (22 values, 20 types): '; assert a in t
        t=t.replace(a,'- **arr** (19 values, 18 types): ')
        for x in ('`UNION_FAN_IN`, ','`buildOverlay`, ','`windingLabels`, ','*ScratchOverlay*, ','*WindingLabels*, '):
            if x in t: t=t.replace(x,'')
            else:
                y=', '+x[:-2]; assert y in t,x; t=t.replace(y,'')
    return t
s,n=C.subn(names,s); assert n==3,n; wr(p,s); print('settled')
