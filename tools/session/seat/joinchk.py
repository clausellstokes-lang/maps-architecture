"""python3 joinchk.py <worktree> <build commit> <check commit> <ledger rows, comma> : what a closing check wrote by hand is joined on a tree of the chain: notes by three-way, verdict and its record taken, rows of CLEAN-ROOM.md and lines of the lane log added."""
import subprocess,sys,re
W,B,C,rows=sys.argv[1:5]; rows=[r for r in rows.split(',') if r]
def g(*a,**k): return subprocess.run(['git','-C',W,*a],capture_output=True,text=True,**k)
names=[l.split('\t') for l in g('diff','--name-status',B,C).stdout.strip().split('\n')]
print(len(names),'files differ')
for s,p in names:
    if p in ('docs/lane-events.log','plat/CLEAN-ROOM.md'): continue
    if not p.startswith('plat/'): skipped=globals().setdefault('skipped',[]); skipped.append(p); continue  # what the child had laid over its base (tools, orders, evidence) stays on its branch
    if s=='A': r=g('checkout',C,'--',p); print('taken',p,r.returncode,r.stderr[:120]); continue
    if p.startswith('plat/docs/build/landed/'): print('to be landed again:',p); continue
    d=subprocess.run(['git','-C',W,'diff','--binary',B,C,'--',p],capture_output=True).stdout
    r=subprocess.run(['git','-C',W,'apply','--3way','--index','-'],input=d,capture_output=True); print('joined',p,r.returncode,r.stderr.decode()[:200])
num=lambda l:int(re.match(r'\| L-(\d+)',l).group(1))
theirs=g('show',C+':plat/CLEAN-ROOM.md').stdout.split('\n'); f=W+'/plat/CLEAN-ROOM.md'; L=open(f,encoding='utf-8').read().split('\n')
for r in rows:
    t=[l for l in theirs if l.startswith('| %s '%r)]; assert len(t)==1,r; assert not any(l.startswith('| %s '%r) for l in L),r
    n=int(r[2:]); k=max((i for i,l in enumerate(L) if re.match(r'\| L-\d+ ',l) and num(l)<n),key=lambda i:num(L[i])); L.insert(k+1,t[0]); print('row',r,'after',L[k][:9])
open(f,'w',encoding='utf-8').write('\n'.join(L))
f=W+'/docs/lane-events.log'; have=open(f,encoding='utf-8').read(); add=[l for l in g('diff',B,C,'--','docs/lane-events.log').stdout.split('\n') if l.startswith('+') and not l.startswith('+++')]
add=[l[1:] for l in add if l[1:] and l[1:] not in have]; open(f,'w',encoding='utf-8').write(have.rstrip('\n')+'\n'+'\n'.join(add)+'\n'); print('log lines',len(add))
print('left on the branch (not plat/):',len(globals().get('skipped',[])))
