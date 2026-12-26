"""wg26.py: the row and the log line of the join L-1223 in /home/user/wt-he (M0-e-04 S9 as built); wg26.py <tests> <red> "<sentence on the reds>" """
import re,sys,subprocess
W='/home/user/wt-he'; TESTS,RED,SAY=sys.argv[1:4]
f=W+'/plat/CLEAN-ROOM.md'; L=open(f,encoding='utf-8').read().split('\n')
row=("| L-1223 | session/wall-group-26 (the managing session; Claude Code) | 2026-12-26 | the integration tree: M0-e-04 S9 as built (quarters outside the wall: a loose group of houses is one quarter whether a main road runs through it or not, a row of plots beside a gate has its quarter, scraps of land beside the market go to a neighbour) "
"| the round's text and notes, the rows L-1334 and C-0792; no source of another product "
"| three-way join from the base bd8386643 without a source conflict; choices and notes kept from both sides. Two expectations go with the tree: the list of rows without a quarter in `test/growth/s5ab/towns-case.ts` is empty (the round's LINE 3 cures its one entry), and relief-60 CITY 64 in `test/districts/ribbon-towns.test.ts` counts 7 loose groups, 5 of them with a main road, 18 quarters outside (6, 4 and 19 on the round's base: the town moved between that base and this tree; every group is one quarter on both). "
"Read on this tree: `packages/layout/test/{districts,pipeline,infill}`, the towns of `growth/s5ab` and `packages/testkit/test/layout` at 10 runs, seed 779804154: "+TESTS+" tests, "+RED+" red. "+SAY+" The round's closing check comes after its second leg, S10 |")
assert row.count(' | ')==5,row.count(' | ')
assert not any(l.startswith('| L-1223 ') for l in L)
k=[i for i,l in enumerate(L) if l.startswith('| L-1222 ')][0]
L.insert(k+1,row); open(f,'w',encoding='utf-8').write('\n'.join(L))
g=W+'/docs/lane-events.log'; t=open(g,encoding='utf-8').read().rstrip('\n')+'\n'
now=subprocess.run(['date','-u','+%H:%M'],capture_output=True,text=True).stdout.strip()
t+="2026-12-26 "+now+" session/wall-group-26 LANDED on the integration tree: M0-e-04 S9 as built (L-1223)\n"
open(g,'w',encoding='utf-8').write(t); print('laid',len(row))
