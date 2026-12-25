"""join_j3.py <worktree> : the wall group's integration tree after J2 (ccc53f284): GQ's M0-a-08 S7+S8, what GU's check of M0-c-02 S16 and its round S17 added, my head. Commits in the worktree; records come after."""
import sys,re,subprocess,os,importlib.util
W=sys.argv[1]; HEAD=sys.argv[2]; J2='ccc53f2843bc0c0d85d34b7a015c7d82389259ea'; GQ='1249368bc0574fade94e4df9f8912e242f06e713'; S16='de0cd5ce9'; S17='db21deccbba8fc74f61ce7eb04a6277cc66ebd16'
src=open('/home/user/maps-scratch/link3.py',encoding='utf-8').read(); src=src[:src.index("assert git('status','--porcelain')")].replace("W,GJ,HD,GL,GK=sys.argv[1:6]; ","")
exec(src)
assert git('status','--porcelain').stdout=='','worktree not clean'
git('checkout','-q','-f','--detach',J2,ok=True); print('on',J2[:9])
r=git('merge','--no-commit','--no-ff',GQ); print('GQ:',r.returncode,r.stdout[-300:]); unm=[x for x in git('diff','--name-only','--diff-filter=U').stdout.split('\n') if x]; print(unm)
if '--look' in sys.argv: raise SystemExit
def pick(p,fn):
    o=''
    for x in sides(rd(p)): o+=fn(*x) if isinstance(x,tuple) else x
    wr(p,o); git('add',p,ok=True); print('  by hand',p)
pick('plat/packages/layout/src/enceinte/rungs.ts',lambda a,b: b if "booleans('union', [ccw(line)], [], 'nonzero');" in b and 'by:' in a else a)
pick('plat/packages/kernel/test/arr/bands/vertexcontact.test.ts',lambda a,b: a.split('\n')[0]+'\n'+'\n'.join(b.split('\n')[1:]))
p='plat/packages/layout/src/enceinte/strips.ts'; t=rd(p); assert t.count(", { by: 'exact' })")==2; wr(p,t.replace(", { by: 'exact' })",")")); git('add',p,ok=True)
resolve(('M0-a-08.json','build-M0-a-08-notes.json','check-M0-a-08-notes.json','check-M0-a-08-s7.json','check-M0-a-08-s8.json'))
git('commit','-q','-m',"The wall group: the kernel's exact union in place of the scratch overlay joined (M0-a-08 S7 and S8, checked)"+TR,ok=True); print('at',git('rev-parse','HEAD').stdout.strip()[:9])
p=subprocess.run(['git','diff','--binary',S16,S17,'--','plat'],cwd=W,capture_output=True).stdout
r=subprocess.run(['git','apply','--3way','--index','-'],cwd=W,input=p,capture_output=True); print('S17:',r.returncode,r.stderr.decode()[-900:]); resolve(('M0-c-02.json','build-M0-c-02-notes.json','check-M0-c-02-notes.json','check-M0-c-02-s16.json','check-M0-c-02-s17.json'))
git('commit','-q','-m',"The wall group: the closing check of M0-c-02 S16 and its further round S17 joined (passed; one test added)"+TR,ok=True); print('at',git('rev-parse','HEAD').stdout.strip()[:9])
r=git('merge','--no-commit','--no-ff',HEAD); print('head:',r.returncode); unm=[x for x in git('diff','--name-only','--diff-filter=U').stdout.split('\n') if x]; print(unm); resolve()
git('commit','-q','-m',"The wall group: the managing branch joined"+TR,ok=True); print('at',git('rev-parse','HEAD').stdout.strip()[:9])
