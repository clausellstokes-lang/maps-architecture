import re
W='/home/user/wt-prev'
f=W+'/plat/CLEAN-ROOM.md'; L=open(f,encoding='utf-8').read().split('\n')
row="| L-1217 | session/wall-group-21 (the managing session; Claude Code) | 2026-12-26 | the integration tree: M0-c-04 S20 as built (the joining round: the last stage and what stands outside the wall read one ground, the town's outline goes to S6 whole, forks open on closed ground) joined with S16 | the round's text and its notes N-180 to N-192, the rulings J897 and J905; no source of another product | `growth/mainRoads.ts`: `forked` tries the open ground off the foot of the last wall first and all the open ground after it (S16's foot, S20's fork: `forkedBy`); its starts are asked against the foot too. `growth/boundary.ts`: the attraction edges keep S16's margin. `test/growth/s5ab/later-bank.test.ts`: the text over the recorded digests says when they were taken; `exactLand` takes the stage. RECORDED ON THIS TREE: DIGESTS |"
assert row.count(' | ')==5
k=max((i for i,l in enumerate(L) if re.match(r'\| L-121[0-6] ',l)),key=lambda i:int(L[i][4:8])); assert not any(l.startswith('| L-1217 ') for l in L); print('after',L[k][:9])
L.insert(k+1,row); open(f,'w',encoding='utf-8').write('\n'.join(L))
g=W+'/docs/lane-events.log'; t=open(g,encoding='utf-8').read(); t=t if t.endswith('\n') else t+'\n'
open(g,'w',encoding='utf-8').write(t+"2026-12-26 04:30 session/wall-group-21 LANDED on the integration tree: M0-c-04 S20 as built joined with S16 (the fork keeps off the last wall's foot); digests of two test files recorded on the joined tree (L-1217)\n")
print('laid')
