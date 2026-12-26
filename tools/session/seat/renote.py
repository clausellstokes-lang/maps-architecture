"""python3 renote.py <worktree> <base> <child commit> <first> <last> <shift> [prefix N-] : the child's own note numbers N-first … N-last are moved by <shift> on the lines the child ADDED
(notes, their list numbers, ledger rows, comments), in a worktree where the child's change is laid. Lines the tree had before stay as they are."""
import subprocess,sys,re
W,B,C,a,b,s=sys.argv[1:7]; a,b,s=int(a),int(b),int(s); dry='--dry' in sys.argv
names=subprocess.run(['git','-C',W,'diff','--name-only',B,C,'--','plat'],capture_output=True,text=True).stdout.split()
tok=re.compile(r'\bN-(\d+)\b(?!-)'); total=0
def mv(l):
    l=tok.sub(lambda m:'N-%d'%(int(m.group(1))+s) if a<=int(m.group(1))<=b else m.group(0),l)
    m=re.match(r'(\d+)\. \*\*N-(\d+)',l)
    return re.sub(r'^\d+\.',m.group(2)+'.',l) if m else l
for p in names:
    if '/landed/' in p: continue
    d=subprocess.run(['git','-C',W,'diff','-U0',B,C,'--',p],capture_output=True,text=True).stdout.split('\n')
    add={l[1:] for l in d if l.startswith('+') and not l.startswith('+++')}
    f=W+'/'+p
    try: L=open(f,encoding='utf-8').read().split('\n')
    except FileNotFoundError: continue
    n=0
    for i,l in enumerate(L):
        if l in add:
            m=mv(l)
            if m!=l: L[i]=m; n+=1
    if n: print(p,n); total+=n
    if n and not dry: open(f,'w',encoding='utf-8').write('\n'.join(L))
print('lines',total)
