"""join_s8.py <worktree in which landform2.py has just laid wip/child-c02s8 on the chain's tree, base c44aa8c2> [branch]: resolves the
three known conflicts and joins the two files whose base is leg 1's build (the check's commit already held leg 2's unfinished work)."""
import re,subprocess,sys,tempfile
W=sys.argv[1].rstrip('/')+'/'; B=sys.argv[2] if len(sys.argv)>2 else 'origin/wip/child-c02s8'; BASE='e464be87'; R='/home/user/maps-architecture'
rd=lambda p:open(W+p,encoding='utf-8').read()
def wr(p,t): open(W+p,'w',encoding='utf-8').write(t)
def show(c,p): return subprocess.run(['git','-C',R,'show',f'{c}:{p}'],capture_output=True,check=True).stdout
C=re.compile(r'^<<<<<<< [^\n]*\n(.*?)^\|\|\|\|\|\|\| [^\n]*\n(.*?)^=======\n(.*?)^>>>>>>> [^\n]*\n',re.S|re.M)
p='plat/packages/layout/src/growth/boundary.ts'; t=rd(p); n=[]
def f(m):
    n.append(1); ours,base,theirs=m.groups()
    if 'import' in ours:
        out=theirs.replace('import type { CostField, StripsLaid','import type { StripsLaid'); assert out.count('CostField')==0; return out
    assert ours=='' and '...slack,' in theirs; return '      ...slack,\n'
wr(p,C.sub(f,t)); assert len(n)==2,n
p='plat/packages/layout/src/pipeline/base.ts'; t=rd(p); n=[]
def g(m):
    n.append(1); ours,base,theirs=m.groups(); assert "'s3.slice': c.slice" in ours and 'countLoose(c.strips, ctx);' in theirs
    return '      countLoose(c.strips, ctx);\n'+ours
wr(p,C.sub(g,t)); assert len(n)==1,n
p='plat/packages/layout/test/enceinte/crossing.test.ts'   # a new file of leg 2: the chain has none
assert subprocess.run(['git','-C',W,'cat-file','-e','HEAD:'+p],capture_output=True).returncode!=0; wr(p,show(B,p).decode()); print(p,'taken whole')
for p in ('plat/packages/layout/src/enceinte/water.ts',):
    P=[]
    for x in (subprocess.run(['git','-C',W,'show','HEAD:'+p],capture_output=True,check=True).stdout,show(BASE,p),show(B,p)):
        h=tempfile.NamedTemporaryFile(delete=False); h.write(x); h.close(); P.append(h.name)
    r=subprocess.run(['git','merge-file','-p','--diff3',*P],capture_output=True); wr(p,r.stdout.decode()); print(p,'conflicts',r.returncode)
