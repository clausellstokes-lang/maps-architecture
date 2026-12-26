"""python3 renote2.py <worktree> <base> <child commit> "<first>-<last>+<shift>,…" [--dry] : as renote.py, but several ranges in ONE pass
(a line that names notes of two ranges is moved right). Only lines the child ADDED are touched; each must stand once more in the worktree's file."""
import subprocess,sys,re
W,B,C,R=sys.argv[1:5]; dry='--dry' in sys.argv
rs=[tuple(int(x) for x in re.match(r'(\d+)-(\d+)\+(\d+)$',r).groups()) for r in R.split(',')]
names=[n for n in subprocess.run(['git','-C',W,'diff','--name-only',B,C,'--','plat'],capture_output=True,text=True).stdout.split() if '/landed/' not in n]
tok=re.compile(r'\bN-(\d+)\b(?!-)'); total=0
def sh(n):
    for a,b,s in rs:
        if a<=n<=b: return n+s
    return n
def mv(l):
    l=tok.sub(lambda m:'N-%d'%sh(int(m.group(1))),l); m=re.match(r'(\d+)\. \*\*N-(\d+)',l)
    return re.sub(r'^\d+\.',m.group(2)+'.',l) if m else l
for p in names:
    d=subprocess.run(['git','-C',W,'diff','-U0',B,C,'--',p],capture_output=True,text=True).stdout.split('\n')
    add=[l[1:] for l in d if l.startswith('+') and not l.startswith('+++')]
    want=[l for l in add if mv(l)!=l]
    if not want: continue
    f=W+'/'+p; L=open(f,encoding='utf-8').read().split('\n'); n=0; miss=[]
    for l in want:
        k=[i for i,x in enumerate(L) if x==l]
        if not k: miss.append(l[:90]); continue
        L[k[-1]]=mv(l); n+=1            # the child's lines stand last in the file
    total+=n; print(p,n,'moved',len(miss),'not found',miss[:3])
    if not dry: open(f,'w',encoding='utf-8').write('\n'.join(L))
print('lines',total)
