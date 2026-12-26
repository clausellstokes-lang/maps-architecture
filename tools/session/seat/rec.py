#!/usr/bin/env python3
"""Record: rec.py <row file or -> <subject> <message body file or -> [extra paths...]  — append a ledger row after the last J-row, commit, push both branches."""
import re,subprocess,sys
R='/home/user/maps-architecture'
OWN='--own' in sys.argv; sys.argv=[a for a in sys.argv if a!='--own']
row,subject,body=sys.argv[1:4]; extra=sys.argv[4:]
def git(*a,check=True):
    r=subprocess.run(['git','-C',R,*a],capture_output=True,text=True)
    if check and r.returncode: sys.exit(f'git {a}: {r.stdout}{r.stderr}')
    return r.stdout
files=list(extra)
if row!='-':
    t=open(row,encoding='utf-8').read().strip(); assert t.startswith('| J') and t.endswith('|') and '\n' not in t
    n=re.match(r'\| (J\d+) ',t).group(1)
    p=R+'/docs/PROGRESS.md'; L=open(p,encoding='utf-8').read().split('\n')
    assert not any(l.startswith(f'| {n} ') for l in L), n+' exists'
    k=max(i for i,l in enumerate(L) if re.match(r'\| J\d+ ',l)); L.insert(k+1,t); open(p,'w',encoding='utf-8').write('\n'.join(L)); files.append('docs/PROGRESS.md')
git('add','--',*files)
staged=git('diff','--cached','--name-only').split()
named=set(files); left=[s for s in staged if s not in named and not any(s.startswith(f.rstrip('/')+'/') for f in named)]; idle=[f for f in named if f not in staged and not any(s.startswith(f.rstrip('/')+'/') for s in staged)]
assert not left and not idle,(left,idle)   # a named folder covers what is staged under it
msg=subject+'\n\n'+(open(body,encoding='utf-8').read().strip()+'\n\n' if body!='-' else '')+'Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01FE9mEvMuSm9X13Ukybgpbt\n'
subprocess.run(['git','-C',R,'commit','-q','-F','-'],input=msg,text=True,check=True)
r=subprocess.run(['git','-C',R,'push','-q','origin','HEAD:refs/heads/claude/youthful-rubin-nvkvm0']+([] if OWN else ['HEAD:refs/heads/claude/great-galileo-b4mzbq']),capture_output=True,text=True)
print(git('log','-1','--format=%h %s').strip(), '| push', 'ok' if r.returncode==0 else 'FAILED '+r.stderr[-300:])
