"""wg23.py: the row and the log line of the join L-1219 in /home/user/wt-he (M0-e-03 S6 as built; the closing checks of M0-c-04 S16 and S20)"""
import re
W='/home/user/wt-he'
f=W+'/plat/CLEAN-ROOM.md'; L=open(f,encoding='utf-8').read().split('\n')
row=("| L-1219 | session/wall-group-23 (the managing session; Claude Code) | 2026-12-26 | the integration tree: M0-e-03 S6 as built (side rivers whose banks cross themselves are cut or refused by name), and the closing checks of M0-c-04 S16 and S20 joined with the first batch of named towns "
"| the rounds' texts and notes, the verdicts `docs/build/checks/M0-c-04-s16.md` and `docs/build/checks/M0-c-04-s20.md`, the row C-1060; no source of another product "
"| three-way joins without a source conflict; choices and notes kept from both sides. Note numbers: S16's own notes read N-132 to N-140 and its check's N-162 to N-169 here, NEAR's note of S14's check is N-170, one note that stood twice is taken out. "
"S16's check FAILS on one line of source (a second edge that loses the shared line stands all the same) and one missing test: both are M0-c-04 S25; S20 PASSES, its three wanted tests go to the same round. "
"Read on this tree: `packages/site/test/{water,hydro}`, `packages/layout/test/{siting,pipeline}` at 10 runs, seed 779804154: 878 tests, 53 red, none new against the lists of the working line's `docs/validation/ribbon-switch-2026-12-25/`, the two river folders without a red |")
assert row.count(' | ')==5,row.count(' | ')
assert not any(l.startswith('| L-1219 ') for l in L)
k=max((i for i,l in enumerate(L) if re.match(r'\| L-121[0-8] ',l)),key=lambda i:int(L[i][4:8])); print('after',L[k][:9])
L.insert(k+1,row); open(f,'w',encoding='utf-8').write('\n'.join(L))
g=W+'/docs/lane-events.log'; t=open(g,encoding='utf-8').read().rstrip('\n')+'\n'
t+="2026-12-26 06:36 session/wall-group-23 LANDED on the integration tree: M0-e-03 S6 as built, the closing checks of M0-c-04 S16 and S20 (L-1219)\n"
open(g,'w',encoding='utf-8').write(t); print('laid')
