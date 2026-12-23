"""The landing form of a round whose base is older than the head (generic; replaces the per-round copies).
usage: landform.py <child branch> <base commit> <record names, comma> [--skip-rows L-…,C-…]
Works in /home/user/wt-land, detached at the live head: three-way merges the child's plat files onto the head, joins notes sections
that both sides appended, appends the child's new ledger rows (own ids) and log lines, takes the child's records. Commits nothing."""
import subprocess,os,re,sys,tempfile
W=(sys.argv[sys.argv.index('--dir')+1] if '--dir' in sys.argv else '/home/user/wt-land').rstrip('/')+'/'; R='/home/user/maps-architecture'
B='origin/'+sys.argv[1]; BASE=sys.argv[2]; RECS=sys.argv[3].split(',')
skip=set(sys.argv[sys.argv.index('--skip-rows')+1].split(',')) if '--skip-rows' in sys.argv else set()
def g(*a,ok=True,raw=False):
    r=subprocess.run(['git','-C',W,*a],capture_output=True)
    if ok and r.returncode: raise SystemExit(r.stderr.decode())
    return (r.stdout if raw else r.stdout.decode()) if r.returncode==0 else None
head=sys.argv[sys.argv.index('--onto')+1] if '--onto' in sys.argv else subprocess.run(['git','-C',R,'rev-parse','HEAD'],capture_output=True,text=True).stdout.strip()
if g('status','--short').strip(): raise SystemExit('wt-land is not clean')
g('checkout','-q','--detach',head); print('head',head[:8])
LED=('plat/CLEAN-ROOM.md','plat/docs/build/choices.md')
files=[l for l in g('diff','--name-only','--no-renames',BASE,B,'--','plat').split('\n') if l and '/landed/' not in l and l not in LED]
bad=0
for f in files:
    b=g('show',f'{BASE}:{f}',ok=False,raw=True); n=g('show',f'{B}:{f}',ok=False,raw=True); h=g('show',f'HEAD:{f}',ok=False,raw=True)
    if n is None:
        if h==b: os.path.exists(W+f) and os.remove(W+f); print('deleted',f)
        elif h is None: print('gone on both',f)
        else: bad+=1; print('DELETED IN THE CHILD, CHANGED ON THE HEAD',f)
        continue
    os.makedirs(os.path.dirname(W+f),exist_ok=True)
    if h==b: open(W+f,'wb').write(n); print('copied ',f); continue
    if h==n: print('same   ',f); continue
    P=[]
    for x in (h,b,n):
        t=tempfile.NamedTemporaryFile(delete=False); t.write(x or b''); t.close(); P.append(t.name)
    r=subprocess.run(['git','merge-file','-p','--diff3',*P],capture_output=True); out=r.stdout.decode()
    if r.returncode and f.endswith('.md'):   # notes: both sides appended; keep the head's part, then the child's
        def join(m):
            assert m.group(2).strip()=='',repr(m.group(2)[:200]); return m.group(1).rstrip('\n')+'\n\n'+m.group(3).lstrip('\n')
        out=re.sub(r'<<<<<<< [^\n]*\n(.*?)\|\|\|\|\|\|\| [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',join,out,flags=re.S); print('joined ',f)
    elif r.returncode: bad+=1; print('CONFLICT',r.returncode,f)
    else: print('merged ',f)
    open(W+f,'w',encoding='utf-8').write(out)
def add(path,pre):
    d=[l[1:] for l in g('diff',BASE,B,'--',path).split('\n') if l.startswith('+| '+pre) and l.split('|')[1].strip() not in skip]
    old=[l[1:] for l in g('diff',BASE,B,'--',path).split('\n') if l.startswith('-| '+pre)]
    if old: print('  the child REWORDED or removed rows of',path,[o.split('|')[1].strip() for o in old])
    new=[l for l in d if l.split('|')[1].strip() not in {o.split('|')[1].strip() for o in old}]
    L=open(W+path,encoding='utf-8').read().split('\n'); i=max(n for n,l in enumerate(L) if l.startswith('| '+pre)); L[i+1:i+1]=new; open(W+path,'w',encoding='utf-8').write('\n'.join(L)); print(path,pre,[l.split('|')[1].strip() for l in new])
add('plat/CLEAN-ROOM.md','L-'); add('plat/docs/build/choices.md','C-')
if any(l.startswith('+| P-') for l in g('diff',BASE,B,'--','plat/CLEAN-ROOM.md').split('\n')): print('  a P- row stands on the branch: put it in by hand')
d=[l[1:] for l in g('diff',BASE,B,'--','docs/lane-events.log').split('\n') if l.startswith('+') and not l.startswith('+++')]
q=W+'docs/lane-events.log'; s=open(q,encoding='utf-8').read(); have=set(s.split('\n')); d=[l for l in d if l not in have]; open(q,'w',encoding='utf-8').write(s.rstrip('\n')+'\n'+'\n'.join(d)+'\n'); print('log lines',len(d))
for n in RECS:
    f='plat/docs/build/landed/'+n+'.json'; open(W+f,'w',encoding='utf-8').write(g('show',f'{B}:{f}'))
other=[l for l in g('diff','--name-only',BASE,B,'--','plat/docs/build/landed').split('\n') if l and os.path.basename(l)[:-5] not in RECS]
if other: print('  other records on the branch:',other)
out=[l for l in g('diff','--name-only',BASE,B).split('\n') if l and not l.startswith('plat/') and l!='docs/lane-events.log']
if out: print('  files outside plat/ on the branch (not taken):',out)
print('conflicts',bad)
