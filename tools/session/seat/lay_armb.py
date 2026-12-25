"""the second arm of the wall group (J889): the row and the log line of the joint edits (worktree argv[1], lane argv[2], row id argv[3])"""
import re,subprocess,sys
W,LANE,NEW=sys.argv[1:4]
rd=lambda p:open(f'{W}/{p}',encoding='utf-8').read()
def wr(p,t): open(f'{W}/{p}','w',encoding='utf-8').write(t)
t=rd('plat/CLEAN-ROOM.md'); assert f'| {NEW} |' not in t
what=("the second arm of the wall group (J889): the head of the managing branch merged into the joint tree of the chain's first link; on it the source and tests of M0-c-02's hardening round S8 as its build seat left them on 2026-12-25 09:33Z (all nine lines built and pinned; its own rows, notes and records come with its hand-back, and what its census and closing check change is joined then), and the build of M0-c-02's hardening round S9 with its rows renumbered (L-1170, C-0645). Joined by hand: in packages/layout/src/growth/boundary.ts the import line and the second try's corridor slack, in packages/layout/src/pipeline/base.ts the count of loose strips beside the slice of the first stage, packages/layout/src/enceinte/water.ts and packages/layout/test/enceinte/crossing.test.ts taken from S8 whole where the first arm held their older state, and in packages/layout/test/growth/s5ab/second-try.test.ts the mock of the trace hands the field on itself, since `traceStage` no longer has that option")
row=f"| {NEW} | {LANE} (the managing session) | 2026-12-25 | {what} | the two rounds' branches, the joint tree, the entries of M0-c-02 S8, S9 and S10 | nothing of research/, captures/ or reference/ opened |"
assert row.count(' | ')==5,row.count(' | ')
L=t.split('\n'); i=max(k for k,l in enumerate(L) if re.match(r'\| L-1\d{3} ',l)); L.insert(i+1,row); wr('plat/CLEAN-ROOM.md','\n'.join(L))
t=rd('docs/lane-events.log'); K=[l for l in t.rstrip('\n').split('\n') if ' check/M0-c-02-close-s9 ' not in l]; print('checker lines out',len(t.rstrip('\n').split('\n'))-len(K))
now=subprocess.run(['date','-u','+%Y-%m-%d %H:%M'],capture_output=True,text=True).stdout.strip()
K.append(f"{now} {LANE} LANDED plat/packages/layout/src/enceinte plat/packages/layout/test/enceinte plat/packages/layout/src/growth/boundary.ts plat/packages/layout/src/pipeline/base.ts plat/packages/layout/test/growth/s5ab plat/packages/layout/test/pipeline/base/loose.test.ts plat/CLEAN-ROOM.md ({NEW}) — the second arm of the wall group: M0-c-02 S8 and S9 on the joint tree (J889)")
wr('docs/lane-events.log','\n'.join(K)+'\n')
