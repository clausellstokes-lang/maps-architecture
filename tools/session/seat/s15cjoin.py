"""s15cjoin.py <worktree>: the closing check of M0-c-04 S15 (child HB, 65f8f91c1) laid on the integration tree: notes N-120..130 -> N-151..161, the build's N-110..119 -> N-122..131, verdict, row, log lines, and its missing test"""
import subprocess,sys,re
W=sys.argv[1]; B='925e9923a'; C='65f8f91c1b3d990a2d5b074ad27b8a6f364d0742'
def g(*a): return subprocess.run(['git','-C',W,*a],capture_output=True,text=True).stdout
def mv(l):
    def f(m):
        n=int(m.group(1)); return 'N-%d'%(n+31 if 120<=n<=130 else n+12 if 110<=n<=119 else n)
    l=re.sub(r'\bN-(\d+)\b(?!-)',f,l); m=re.match(r'(\d+)\. \*\*N-(\d+)',l)
    return re.sub(r'^\d+\.',m.group(2)+'.',l) if m else l
d=[l for l in g('diff','-U0',B,C,'--','plat/docs/build/checks/M0-c-04-notes.md').split('\n')]
add=[l[1:] for l in d if l.startswith('+') and not l.startswith('+++')]; gone=[l for l in d if l.startswith('-') and not l.startswith('---')]; assert not gone and sum(l.startswith('@@') for l in d)==1
new=[mv(l) for l in add]; f=W+'/plat/docs/build/checks/M0-c-04-notes.md'; t=open(f,encoding='utf-8').read(); assert 'Closing check of hardening round S15' not in t
print('notes',len(new),'changed',sum(a!=b for a,b in zip(add,new))); open(f,'w',encoding='utf-8').write(t.rstrip('\n')+'\n'+'\n'.join(new)+'\n')
v=g('show',C+':plat/docs/build/checks/M0-c-04-s15.md'); nv='\n'.join(mv(l) for l in v.split('\n')); open(W+'/plat/docs/build/checks/M0-c-04-s15.md','w',encoding='utf-8').write(nv)
num=lambda l:int(re.match(r'\| L-(\d+)',l).group(1))
f=W+'/plat/CLEAN-ROOM.md'; L=open(f,encoding='utf-8').read().split('\n'); r=[l for l in g('show',C+':plat/CLEAN-ROOM.md').split('\n') if l.startswith('| L-1431 ')]; assert len(r)==1 and not any(l.startswith('| L-1431 ') for l in L)
k=max((i for i,l in enumerate(L) if re.match(r'\| L-\d+ ',l) and num(l)<1431),key=lambda i:num(L[i])); L.insert(k+1,mv(r[0])); open(f,'w',encoding='utf-8').write('\n'.join(L)); print('row after',L[k][:9],'|',r[0][:200])
f=W+'/docs/lane-events.log'; have=open(f,encoding='utf-8').read(); al=[l[1:] for l in g('diff','-U0',B,C,'--','docs/lane-events.log').split('\n') if l.startswith('+') and not l.startswith('+++')]
al=[l for l in al if l and l not in have]; open(f,'w',encoding='utf-8').write(have.rstrip('\n')+'\n'+'\n'.join(al)+'\n'); print('log',len(al))
i=next(i for i,l in enumerate(add) if 'N-127 a missing pin' in l); a=next(j for j in range(i,len(add)) if add[j].strip()=='```ts'); b=next(j for j in range(a+1,len(add)) if add[j].strip()=='```')
test='\n'.join(re.sub(r'^    ','',l) for l in add[a+1:b])+'\n'; open(W+'/plat/packages/layout/test/growth/s5ab/road-reach.test.ts','w',encoding='utf-8').write(test); print(test)
