import re
W='/home/user/wt-eh1'
f=W+'/plat/CLEAN-ROOM.md'; L=open(f,encoding='utf-8').read().split('\n')
row="| L-1214 | session/wall-group-18 (the managing session; Claude Code) | 2026-12-26 | the integration tree: M0-c-04 S16 (two walls on one line) joined with M0-c-04 S10, S14 and S15 and with M0-a-08 S7 | the notes N-122 to N-140 of M0-c-04; `growth/mainRoads.ts`, `growth/boundary.ts`, `growth/shared.ts`, `enceinte/trace.ts` and `test/growth/s5ab/checks.ts`; no source of another product | in `growth/mainRoads.ts` a way found off the foot of a wall is calmed within that same ground, and the second edge of a walled stage is asked with the stream such a stage never reads; `growth/boundary.ts` asks `buffer` for no engine by name, there being one since M0-a-08 S7; `checks.ts` counts the clusters' land and the land between two walls both. Every other place is one round's text or the other's |"
assert row.count(' | ')==5
k=max(i for i,l in enumerate(L) if l.startswith('| L-1213 ')); assert not any(l.startswith('| L-1214 ') for l in L)
L.insert(k+1,row); open(f,'w',encoding='utf-8').write('\n'.join(L))
g=W+'/docs/lane-events.log'; t=open(g,encoding='utf-8').read(); t=t if t.endswith('\n') else t+'\n'
open(g,'w',encoding='utf-8').write(t+'2026-12-26 02:30 session/wall-group-18 LANDED on the integration tree: M0-c-04 S16 joined; a way off the foot of a wall is calmed on that ground, one engine for the older strips (L-1214)\n')
print('laid')
