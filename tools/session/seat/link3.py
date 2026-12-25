"""link3.py <worktree> <GJ hash> <head hash> <GL hash> <GK branch without origin/> : arm A after M0-c-01 S15: my head, GL's check of S9, GK's M0-c-03 S6, seams-5c.
Makes three commits in the worktree (merge of the head, merge of GL, landing form of GK with the seam); records and verify come after (link3-land.sh)."""
import re,subprocess,sys,os,datetime
W,GJ,HD,GL,GK=sys.argv[1:6]; R='/home/user/maps-architecture'
TR='\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01FE9mEvMuSm9X13Ukybgpbt\n'
def git(*a,ok=False,inp=None):
    r=subprocess.run(['git',*a],cwd=W,capture_output=True,text=True,input=inp)
    if ok and r.returncode: raise SystemExit(' '.join(a)+': '+r.stderr[-900:]+r.stdout[-900:])
    return r
rd=lambda p:open(f'{W}/{p}',encoding='utf-8').read()
def wr(p,t): open(f'{W}/{p}','w',encoding='utf-8').write(t)
def sides(t):
    out=[];pos=0
    for m in re.finditer(r'^<<<<<<< [^\n]*\n(.*?)(?:^\|\|\|\|\|\|\| [^\n]*\n.*?)?^=======\n(.*?)^>>>>>>> [^\n]*\n',t,re.S|re.M): out.append(t[pos:m.start()]); out.append((m.group(1),m.group(2))); pos=m.end()
    out.append(t[pos:]); return out
def resolve(theirs_records=()):
    unm=[x for x in git('diff','--name-only','--diff-filter=U').stdout.split('\n') if x]; print(' unmerged',unm)
    for p in unm:
        if p in('plat/CLEAN-ROOM.md','plat/docs/build/choices.md'):
            pre='LP' if 'CLEAN' in p else 'C'; o=''; n=0
            for x in sides(rd(p)):
                if isinstance(x,tuple):
                    a=x[0].split('\n')[:-1]; b=x[1].split('\n')[:-1]; assert all(re.match(r'\| ['+pre+r']-\d+ ',l) for l in a+b),(p,'a line that is no row')
                    rows=sorted(a+[l for l in b if l not in a],key=lambda l:(l[2]!='P',int(re.match(r'\| ['+pre+r']-(\d+)',l).group(1)))); ids=[l.split(' | ')[0] for l in rows]; assert len(ids)==len(set(ids)),(p,'an id twice',ids)
                    n+=len(rows)-len(a); o+='\n'.join(rows)+'\n'
                else: o+=x
            wr(p,o); print('  joined',p,'rows added',n)
        elif p.endswith('-notes.md'):
            o=''
            for x in sides(rd(p)): o+=(x[0].rstrip('\n')+'\n\n'+x[1].lstrip('\n')) if isinstance(x,tuple) else x
            wr(p,o); print('  notes: both sides kept, ours first',p)
        elif '/landed/' in p: git('checkout','--theirs' if os.path.basename(p) in theirs_records else '--ours','--',p,ok=True); print('  record taken',p)
        else: raise SystemExit('cannot resolve '+p)
    git('add','-A','docs','plat','workflows','tools',ok=True)
assert git('status','--porcelain').stdout=='','worktree not clean'
git('checkout','-q','-f','--detach',GJ,ok=True); print('on',GJ[:9])
r=git('merge','--no-commit','--no-ff',HD); print('head:',r.returncode); resolve()
git('commit','-q','-m',os.environ.get('MSG','The wall group, arm A: the managing branch joined into M0-c-01 S15 as built')+TR,ok=True)
if GL!='-':
    r=git('merge','--no-commit','--no-ff',GL); print('GL:',r.returncode); resolve(('check-M0-c-01-notes.json',))
    git('commit','-q','-m',"The wall group, arm A: the closing check of M0-c-01 S9 joined (two tests owed, built in S11)"+TR,ok=True)
at=git('rev-parse','HEAD').stdout.strip(); print('merged at',at[:9])
if GK=='-': raise SystemExit(0)
r=subprocess.run(['python3','/home/user/maps-scratch/landform2.py',GK,'da7db6ead2f19c0a3aa927aa4205896452574bd7','M0-c-03,build-M0-c-03-notes','--dir',W,'--onto',at],capture_output=True,text=True); print(r.stdout[-2600:],r.stderr[-600:])
