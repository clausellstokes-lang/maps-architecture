"""joinchecks.py <clean worktree> <arm B commit> <GS check commit> <GE build commit> <GE check commit> : S10's and S9's closing checks joined into arm B (documents only).
S9's check numbered its notes N-88 to N-96, which S10's builder had taken on arm B: they become N-106 to N-114 there; L-0963 = L-1170, C-0566 = C-0645, L-0964 = L-1173."""
import re,subprocess,sys
W,ARM,GS,GB,GE=sys.argv[1:6]
TR='\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01FE9mEvMuSm9X13Ukybgpbt\n'
def git(*a,ok=True):
    r=subprocess.run(['git',*a],cwd=W,capture_output=True,text=True)
    if ok and r.returncode: raise SystemExit(' '.join(a)+': '+r.stderr[-900:]+r.stdout[-900:])
    return r.stdout
rd=lambda p:open(f'{W}/{p}',encoding='utf-8').read()
def wr(p,t): open(f'{W}/{p}','w',encoding='utf-8').write(t)
assert git('status','--porcelain')=='','worktree not clean'
assert git('diff','--name-only',GB,GE,'--','plat/packages')=='','S9: the check changed source'
git('checkout','-q','-f','--detach',ARM)
r=subprocess.run(['git','merge','--no-commit','--no-ff',GS],cwd=W,capture_output=True,text=True); print('GS merge',r.returncode,git('diff','--name-only','--diff-filter=U').split())
def sides(t):
    out=[];pos=0
    for x in re.finditer(r'^<<<<<<< [^\n]*\n(.*?)(?:^\|\|\|\|\|\|\| [^\n]*\n.*?)?^=======\n(.*?)^>>>>>>> [^\n]*\n',t,re.S|re.M): out.append(t[pos:x.start()]); out.append((x.group(1),x.group(2))); pos=x.end()
    out.append(t[pos:]); return out
if r.returncode:
    assert git('diff','--name-only','--diff-filter=U').split()==['plat/CLEAN-ROOM.md']; o=''
    for x in sides(rd('plat/CLEAN-ROOM.md')):
        if isinstance(x,tuple):
            a=x[0].split('\n')[:-1]; b=[l for l in x[1].split('\n')[:-1] if l not in a]; assert all(re.match(r'\| [LP]-\d+ ',l) for l in a+b)
            rows=sorted(a+b,key=lambda l:(l[2]!='P',int(re.match(r'\| [LP]-(\d+)',l).group(1)))); ids=[l.split(' | ')[0] for l in rows]; assert len(ids)==len(set(ids)); o+='\n'.join(rows)+'\n'; print('rows joined',len(b))
        else: o+=x
    wr('plat/CLEAN-ROOM.md',o); git('add','plat/CLEAN-ROOM.md')
assert not git('diff','--cached','--name-only','--','plat/packages').strip(),'S10: the check changed source'
git('commit','-q','-m','The wall group, arm B: the closing check of M0-c-02 S10 joined (verdict: one failing line in the source, mended by S16 LINE 3)'+TR)
def m(t):
    t=re.sub(r'\bN-(8[89]|9[0-6])\b',lambda x:'N-'+str(int(x.group(1))+18),t)
    return t.replace('L-0963','L-1170').replace('C-0566','C-0645').replace('L-0964','L-1173')
# verdict
wr('plat/docs/build/checks/M0-c-02-s9.md',m(git('show',f'{GE}:plat/docs/build/checks/M0-c-02-s9.md')))
# notes: the check's section goes behind S9's builder's rows
n=git('show',f'{GE}:plat/docs/build/checks/M0-c-02-notes.md'); h='## Closing check of hardening round S9 ('; assert n.count(h)==1
sec=m(n[n.index(h):]).rstrip('\n'); assert '\n## ' not in sec
sec=re.sub(r'(?m)^(8[89]|9[0-6])\. (\*\*N-)',lambda x:str(int(x.group(1))+18)+'. '+x.group(2),sec)
sec=sec.replace('\n\n','\n\n(Numbered N-106 to N-114 here: on this branch S10\'s builder had taken N-88 to N-97 before the check ended.)\n\n',1)
t=rd('plat/docs/build/checks/M0-c-02-notes.md'); g='## Hardening round S10 (lane `build/M0-c-02-fix-s10`'; assert t.count(g)==1 and h not in t
wr('plat/docs/build/checks/M0-c-02-notes.md',t.replace(g,sec+'\n\n'+g))
# ledger row
row=[l for l in git('show',f'{GE}:plat/CLEAN-ROOM.md').split('\n') if l.startswith('| L-0964 ')]; assert len(row)==1
c=rd('plat/CLEAN-ROOM.md'); assert '| L-1173 ' not in c
L=c.split('\n'); k=max(i for i,l in enumerate(L) if re.match(r'\| L-117[0-2] ',l)); L.insert(k+1,m(row[0])); wr('plat/CLEAN-ROOM.md','\n'.join(L))
# lane log
add=[l[1:] for l in git('diff',GB,GE,'--','docs/lane-events.log').split('\n') if l.startswith('+') and not l.startswith('+++')]
g=rd('docs/lane-events.log'); have=set(g.split('\n')); add=[m(l) for l in add]; add=[l for l in add if l not in have]; wr('docs/lane-events.log',g.rstrip('\n')+'\n'+'\n'.join(add)+'\n'); print('lane lines',len(add))
# records of the check (their hashes are written anew after this)
for f in('check-M0-c-02-s9.json',): wr(f'plat/docs/build/landed/{f}',git('show',f'{GE}:plat/docs/build/landed/{f}'))
print(git('status','--short'))
