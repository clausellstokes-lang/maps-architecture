"""After `git merge --no-commit` of my branch into a link's commit (worktree argv[1]): resolve the three known conflicts, join GD's
first check (branch commit argv[2]) under the chain's next free L- id. Prints what it did; commits nothing."""
import re,subprocess,sys,json
W,GD=sys.argv[1],sys.argv[2]
def git(*a,cwd=W): return subprocess.run(['git',*a],cwd=cwd,capture_output=True,text=True)
def rd(p): return open(f'{W}/{p}',encoding='utf-8').read()
def wr(p,t): open(f'{W}/{p}','w',encoding='utf-8').write(t)
unm=[x for x in git('diff','--name-only','--diff-filter=U').stdout.split('\n') if x]
known={'plat/docs/build/choices.md','plat/CLEAN-ROOM.md','plat/docs/build/landed/M0-c-01.json','plat/packages/layout/test/siting/kept-arrays.ts','docs/lane-events.log'}
print('unmerged',unm); assert set(unm)<=known,set(unm)-known
def sides(t):
    """the text with each conflict as (ours, theirs)"""
    out=[];pos=0
    for m in re.finditer(r'^<<<<<<< [^\n]*\n(.*?)^=======\n(.*?)^>>>>>>> [^\n]*\n',t,re.S|re.M):
        out.append(t[pos:m.start()]); out.append((m.group(1),m.group(2))); pos=m.end()
    out.append(t[pos:]); return out
p='plat/packages/layout/test/siting/kept-arrays.ts'
if p in unm:
    parts=sides(rd(p)); n=[x for x in parts if isinstance(x,tuple)]; assert len(n)==3,len(n)
    new=["// points a copy shares are held by `moved`, which lists every `x` or `y` that is a number and is assigned anywhere but as an\n// object's own first value in its constructor.\n",
         "  /** Each assignment to an `x` or a `y` property that holds a number: a point moved in place. The first value of a new object's own is none. */\n",
         "    if ((l.name.text === 'x' || l.name.text === 'y') && isNumber(l) && !firstValue(l)) moved.push(say(n));\n"]
    i=0;o=''
    for x in parts:
        if isinstance(x,tuple): o+=new[i]; i+=1
        else: o+=x
    wr(p,o); print('kept-arrays joined')
p='plat/CLEAN-ROOM.md'
if p in unm:
    o=''; add=0
    for x in sides(rd(p)):
        if isinstance(x,tuple):
            a=x[0].split('\n')[:-1]; b=x[1].split('\n')[:-1]; ids={l.split(' | ')[0] for l in a}
            key=lambda l:(l.split(' ')[1] if l.startswith('| ') else '')
            rows=sorted(a+[l for l in b if l not in a],key=lambda l:int(re.match(r'\| [LP]-(\d+)',l).group(1)))
            add+=len(rows)-len(a); o+='\n'.join(rows)+'\n'
        else: o+=x
    wr(p,o); print('CLEAN-ROOM joined, rows added',add)
p='plat/docs/build/choices.md'
if p in unm:
    o=''; add=0
    for x in sides(rd(p)):
        if isinstance(x,tuple):
            a=x[0].split('\n')[:-1]; b=x[1].split('\n')[:-1]; assert all(l.startswith('| C-') for l in a+b),'choices: a line that is no row'
            rows=sorted(a+[l for l in b if l not in a],key=lambda l:int(re.match(r'\| C-(\d+)',l).group(1)))
            n=[re.match(r'\| C-(\d+)',l).group(1) for l in rows]; assert len(n)==len(set(n)),'choices: one id twice'
            add+=len(rows)-len(a); o+='\n'.join(rows)+'\n'
        else: o+=x
    wr(p,o); print('choices joined, rows added',add)
p='docs/lane-events.log'
if p in unm: raise SystemExit('lane log unmerged: join by hand')
p='plat/docs/build/landed/M0-c-01.json'
if p in unm: git('checkout','--ours','--',p); print('record: ours')
# GD's first check
t=rd('plat/CLEAN-ROOM.md'); ids=[int(x) for x in re.findall(r'^\| L-(1\d{3}) ',t,re.M)]; nx=max(ids)+1 if ids else 1100
row=[l for l in git('show',GD+':plat/CLEAN-ROOM.md').stdout.split('\n') if l.startswith('| L-0964 ')]; assert len(row)==1
new=f'L-{nx}'; r=row[0].replace('L-0964',new); assert r.count(' | ')==5,r.count(' | ')
L=t.split('\n'); last=max(i for i,l in enumerate(L) if re.match(r'\| L-1\d{3} ',l)); L.insert(last+1,r); wr('plat/CLEAN-ROOM.md','\n'.join(L))
v=git('show',GD+':plat/docs/build/checks/M0-c-01-s7.md').stdout.replace('L-0964',new); wr('plat/docs/build/checks/M0-c-01-s7.md',v)
n=git('show',GD+':plat/docs/build/checks/M0-c-01-notes.md').stdout; h='## Closing check of hardening round S7 '
sec=n[n.index(h):].rstrip('\n').replace('L-0964',new); assert sec.count('\n## ')==0
m=rd('plat/docs/build/checks/M0-c-01-notes.md'); assert h not in m
i=m.index('## Hardening round S7 '); j=m.find('\n## ',i+5)
m=(m.rstrip('\n')+'\n\n'+sec+'\n') if j<0 else (m[:j].rstrip('\n')+'\n\n'+sec+'\n'+m[j:]); wr('plat/docs/build/checks/M0-c-01-notes.md',m)
print('GD check joined as',new)
