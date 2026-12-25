"""arm B's next link (J889): GM's M0-c-02 S10 + child GH's seams-2 in one commit. argv: worktree, GM's commit, lane, row id"""
import re,subprocess,sys
W,GM,LANE,NEW=sys.argv[1:5]; D='/home/user/maps-architecture/docs/validation/read-wall-switch-2026-12-23/seams-2.diff'
def git(*a,ok=False):
    r=subprocess.run(['git','-C',W,*a],capture_output=True,text=True)
    if ok and r.returncode: sys.exit(f'git {a}: {r.stderr[:600]}')
    return r
rd=lambda p:open(f'{W}/{p}',encoding='utf-8').read()
def wr(p,t): open(f'{W}/{p}','w',encoding='utf-8').write(t)
assert not git('status','--short').stdout.strip(),'worktree not clean'
git('checkout','-q','--detach',GM,ok=True)
r=git('apply','--3way','--index',D); print('seams-2:',r.returncode,r.stderr[-600:].strip()); 
if r.returncode: print(git('diff','--name-only','--diff-filter=U').stdout); sys.exit(1)
def one(p,a,b):
    t=rd(p); assert t.count(a)==1,(p,t.count(a),a); wr(p,t.replace(a,b)); git('add',p,ok=True)
C='plat/packages/layout/src/enceinte/commit.ts'
if '_costField: undefined, ' in rd(C):
    one(C,'_costField: undefined, ',''); one(C,'traceWithStrips(slice, k, arena, water, undefined, s3.value.plaza)','traceWithStrips(slice, k, arena, water, s3.value.plaza)')
for p in git('grep','-l','traceWithStrips(','--','plat/packages/layout/test').stdout.split():
    t=rd(p); n='\n'.join(l.replace(', undefined, s3.value.plaza)',', s3.value.plaza)') if 'traceWithStrips(' in l else l for l in t.split('\n'))
    if n!=t: wr(p,n); git('add',p,ok=True); print('placeholder out of',p)
T='plat/packages/layout/test/growth/s5ab/second-try.test.ts'
if 'type CostField }' in rd(T):
    one(T,', type CostField } from','} from'.replace('}',' }')); one(T,"import { GROUND, kernelFor, P } from './support.js';\n","import { GROUND, kernelFor, P } from './support.js';\n\n/** A cost of the ground a wall is pulled down: the pull is gone since M0-c-02 S10; M0-c-04 S9 states these cases without it. */\ntype CostField = (q: LatticePoint) => number;\n")
S='plat/packages/layout/test/backbone/stage.test.ts'
if 'routesFromSlice(slice, scaled(' in rd(S): t=rd(S); wr(S,t.replace('routesFromSlice(slice, scaled(','routesFromSlice(c.value.slice, scaled(')); git('add',S,ok=True); print('stage.test.ts mended')
F=[l for l in git('diff','--cached','--name-only').stdout.split('\n') if l]; print(len(F),'files')
t=rd('plat/CLEAN-ROOM.md'); assert f'| {NEW} |' not in t
what=("the seam that goes with the walls' switch, M0-c-02 S10, in one commit (J868 (3); child GH's patch seams-2): the rung 'reoffset', which the switch leaves without a caller, leaves the ladders of S3 and S5a, the test kit's table, its declared rungs, its fixture and their tests (28 built rows become 27); the edge case EP-01 reads the fallback, so that a refused batch at S3 or S5a counts as 'laddered' where `report.course` says that the wall's own line was given up, and its eight known refusals are held as that; run.test.ts says that S3's batches of S5a are one and the first wall a laid one; the first stage's trace is called without the cost field; two calls of backbone/stage.test.ts hand on the slice as it was committed; the empty cost parameter of `traceWithStrips` is gone with its last caller. No rule of its own")
row=f"| {NEW} | {LANE} (the managing session) | 2026-12-25 | {what} | child GH's patch and its page of reasons, the entry and the notes of M0-c-02 S10 | nothing of research/, captures/ or reference/ opened |"
assert row.count(' | ')==5,row.count(' | ')
L=t.split('\n'); i=max(k for k,l in enumerate(L) if re.match(r'\| L-1\d{3} ',l)); L.insert(i+1,row); wr('plat/CLEAN-ROOM.md','\n'.join(L))
now=subprocess.run(['date','-u','+%Y-%m-%d %H:%M'],capture_output=True,text=True).stdout.strip()
t=rd('docs/lane-events.log').rstrip('\n'); wr('docs/lane-events.log',t+f"\n{now} {LANE} LANDED {' '.join(F)} plat/CLEAN-ROOM.md ({NEW}) — the seam of the walls' switch on arm B (J889)\n")
print('row and log line written'); print(' '.join(f for f in F if '/test/' in f))
