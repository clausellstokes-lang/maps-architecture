"""link3b.py <worktree> <GK branch> [--draft] : after link3.py: GK's rows get ids of the group's own block, a draft verdict is taken out, seams-5c is laid, this seat's row and log line are written"""
import re,subprocess,sys,os,datetime
W,GK=sys.argv[1:3]; draft='--draft' in sys.argv; now=datetime.datetime.now(datetime.timezone.utc); BASE='da7db6ead2f19c0a3aa927aa4205896452574bd7'
rd=lambda p:open(f'{W}/{p}',encoding='utf-8').read()
def wr(p,t): open(f'{W}/{p}','w',encoding='utf-8').write(t)
def sh(*a): r=subprocess.run(a,cwd=W,capture_output=True,text=True); print((r.stdout+r.stderr)[-500:].rstrip()); return r.returncode
for p,ids in(('plat/CLEAN-ROOM.md',('L-1200','L-1201')),('plat/docs/build/choices.md',('C-0670',))):
    for i in ids: assert '| '+i+' |' not in rd(p),i+' is taken'
sh('python3','/home/user/maps-scratch/renum.py',W,GK,BASE,'L-0996=L-1200,C-0576=C-0670')
if draft:
    v='plat/docs/build/checks/M0-c-03-s6.md'
    if os.path.exists(f'{W}/{v}'): os.remove(f'{W}/{v}'); print('draft verdict taken out')
    s=rd('docs/lane-events.log').split('\n'); n=[l for l in s if 'check/M0-c-03-close-s6' not in l]; wr('docs/lane-events.log','\n'.join(n)); print('lines of the unfinished check taken out',len(s)-len(n))
assert sh('git','apply','--index','/home/user/maps-architecture/docs/validation/read-wall-switch-2026-12-23/seams-5c.diff')==0 or sh('git','apply','--3way','/home/user/maps-architecture/docs/validation/read-wall-switch-2026-12-23/seams-5c.diff')==0
t=rd('plat/CLEAN-ROOM.md').split('\n'); k=max(i for i,l in enumerate(t) if l.startswith('| L-1200 '))
row=("| L-1201 | session/wall-group-4 (the managing session; Claude Opus 5.6, Claude Code) | "+now.strftime('%Y-%m-%d')+" | THE WALL GROUP, ARM A, THIRD LINK (ledger rows J878, J889, J890; nothing of it lands before the chain's end). Joined on M0-c-01 S15 as built: the managing branch, the closing check of M0-c-01 S9 (its row L-1150), and M0-c-03 S6 as its build seat left it (rows L-1200, C-0670"+("; its closing check is still running in a session of its own" if draft else "; its closing check has passed")+"), because M0-c-03 S7 is built on it. Own edit, one: packages/layout/src/pipeline/base.ts names the concern `site.land` among S3's streams, and test/pipeline/base/table.test.ts holds it, so that M0-c-01 S11 may open that stream; no stream's numbers move. | docs/validation/read-wall-switch-2026-12-23/ (seams-5c.diff) | no external code |")
assert row.count(' | ')==5,row.count(' | '); t.insert(k+1,row); wr('plat/CLEAN-ROOM.md','\n'.join(t))
s=rd('docs/lane-events.log'); wr('docs/lane-events.log',s.rstrip('\n')+'\n'+now.strftime('%Y-%m-%d %H:%M')+' session/wall-group-4 LANDED plat/packages/layout/{src/pipeline/base.ts,test/pipeline/base/table.test.ts} (S3 names the stream of the land\'s quality) and M0-c-03 S6\'s files on the chain\'s branch plat/CLEAN-ROOM.md (L-1200, L-1201) plat/docs/build/landed/{M0-c-02,M0-c-03,M0-x-04}.json\n'); print('row and log line written')
