"""wg24.py: the row and the log line of the join L-1221 in /home/user/wt-he (M0-c-05 S11 as built, two testkit files of its seam, the second batch of named towns); wg24.py <tests> <red>"""
import re,sys
W='/home/user/wt-he'; TESTS,RED=sys.argv[1:3]
f=W+'/plat/CLEAN-ROOM.md'; L=open(f,encoding='utf-8').read().split('\n')
row=("| L-1221 | session/wall-group-24 (the managing session; Claude Code) | 2026-12-26 | the integration tree: M0-c-05 S11 as built (side streets that lay on another, pairs of streets without a name, lanes shorter than they are wide) with the two test files of `packages/testkit/test/layout/growth-s5cd/` its seam names, and the second batch of named towns (tests of `packages/layout/test/siting` alone) "
"| the round's text and notes, the batch's notes, the rows C-1080 and C-1040 to C-1042; no source of another product "
"| three-way joins from the base bd8386643 without a source conflict; choices and notes kept from both sides. `drift-grown.test.ts` draws from forty seeds instead of four, its bar unchanged; `intermediates.test.ts` holds plain 6 at one moved end, 20 and 43 at none. "
"Read on this tree: `packages/layout/test/{growth/s5cd,siting,districts,pipeline}` and `packages/testkit/test/layout` at 10 runs, seed 779804154: "+TESTS+" tests, "+RED+" red. Seven do not stand in the working line's lists. Three are older, the same words without this join (`districts/collinear-chain.test.ts`, seeds 322, 1165799859 and 2191303060; its made outlines meet another S6 since M0-e-04 S8). Four hold a town that moved between the round's base and this tree: river 17 of `joined.test.ts` (its `way:264` is another street now, a T at both ends; no lane there is shorter than it is wide), seed 12 of `rim.test.ts` (its `way:40` is not trimmed there any more), plain 6 of `intermediates.test.ts` and the sum over its three seeds (no moved end is left on them). All seven go to the last batch of named towns |")
assert row.count(' | ')==5,row.count(' | ')
assert not any(l.startswith('| L-1221 ') for l in L)
k=max((i for i,l in enumerate(L) if re.match(r'\| L-121[0-9] ',l)),key=lambda i:int(L[i][4:8])); print('after',L[k][:9])
L.insert(k+1,row); open(f,'w',encoding='utf-8').write('\n'.join(L))
g=W+'/docs/lane-events.log'; t=open(g,encoding='utf-8').read().rstrip('\n')+'\n'
import subprocess
now=subprocess.run(['date','-u','+%H:%M'],capture_output=True,text=True).stdout.strip()
t+="2026-12-26 "+now+" session/wall-group-24 LANDED on the integration tree: M0-c-05 S11 as built, the second batch of named towns (L-1221)\n"
open(g,'w',encoding='utf-8').write(t); print('laid')
