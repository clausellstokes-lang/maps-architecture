"""renum.py <worktree> <child branch> <base> old=new,old=new : renames ledger ids in a landing form, only on lines the child added (its own rows and citations)"""
import subprocess,sys,re
W,B,BASE,M=sys.argv[1:5]; M=dict(x.split('=') for x in M.split(','))
def g(*a): return subprocess.run(['git','-C',W,*a],capture_output=True,text=True).stdout
files=[f for f in g('diff','--name-only','--no-renames',BASE,'origin/'+B).split('\n') if f and (f.startswith('plat/') or f=='docs/lane-events.log') and '/landed/' not in f]
rx=re.compile('|'.join(re.escape(k)+r'(?!\d)' for k in M)); tot=0
for f in files:
    add={l[1:] for l in g('diff','-U0','--no-renames',BASE,'origin/'+B,'--',f).split('\n') if l.startswith('+') and not l.startswith('+++') and rx.search(l)}
    if not add: continue
    try: s=open(f'{W}/{f}',encoding='utf-8').read().split('\n')
    except (FileNotFoundError,UnicodeDecodeError): continue
    n=0
    # only the LAST standing copy of a ledger row (the appended one); every copy elsewhere
    led=f.endswith('CLEAN-ROOM.md') or f.endswith('choices.md')
    for i,l in enumerate(s):
        if l in add:
            m=rx.sub(lambda q:M[q.group(0)],l)
            if m!=l: s[i]=m; n+=1
    if n: open(f'{W}/{f}','w',encoding='utf-8').write('\n'.join(s)); print(n,f); tot+=n
print('lines',tot)
