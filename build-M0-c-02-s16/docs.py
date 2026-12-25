import re
B='/home/user/maps-architecture/plat/'
notes=r'''
## Hardening round S16 (lane `build/M0-c-02-fix-s16`, 2026-12-25) — the builder's rows

The session's hardening round S16 of the item (Q317, Q325; J237 (2), J238, J567, J870, J878, J889; J264 / N-58, J290, J263
Q1), a link of the chain: on its base stand S9 and S10 with the seam of the walls' switch. Choices row C-0700, CLEAN-ROOM
row L-1230. Scratch: `/home/user/maps-scratch/waves/build-M0-c-02-s16/` (`census.mts`, `cmp.py`, one record a town in
`census-base/` and `census-new/`, `mut.py`, `mut/`). Numbered on from N-114.

115. **N-115 LINE 1 — the course follows a curved shore by the shore's own corners: FIXED, PINNED.** `course.ts`, `pointsOf` in
    `layOnce`: a broken side over a stretch of at most 2 000 cm takes every corner of the crossed edge that lies more than
    100 cm from both its ends; on a longer stretch a corner within 100 cm of the place of the cut is the cut. The nine
    inputs of the trial (`fixtures/shore-*.json`) answer 'over water' on the base, all nine; now 104, 64, 60, 101, 89, 106,
    96, 101 and 108 points, the shortest side 121.7 cm, the entry's figures. `repair.test.ts`: the nine, the made pond, an
    edge off the water with the base's bytes. `course.test.ts` P10: the river that ends 16 m outside the edge is laid now,
    round its end; 'over water' has the pond with a gate that keeps its place in it.
116. **N-116 LINE 3 — a gate whose straight side the laws cut is put again: FIXED, PINNED.** `course.ts`, `cutSides`,
    `cutAt` and `putAgain` in `layOnce`; `held` takes the gates left at their old places after the loop. Every figure of
    the entry holds: 73, 71, 70 and 81 points on relief-60 67, 156, `coarse` 153 and 233, 79 on the stored `coarse` 242, the six
    made squares, nine stored edges and two squares byte for byte as on the base. The four walls are fixtures in the form of
    the stored edges (`edge-relief-60-67-wall1.json` and so on).
117. **N-117 LINE 2 — a bank the edge comes back to stands for it in the band: FIXED, PINNED.** `crossWater` returns `shores`,
    one open line a graze; `Course` and `LaidLine` carry them, `commit.ts` hands them on. Read by the course's `inBand`, by
    both proofs of `trace.ts`, by the plain line's simplify and by the rung's verdict, each stretch as a ring there and
    back (`plane.ts`, `thereAndBack`). `banks.test.ts`: the three river inputs through `traceBase` laid and plain, and the
    same laid line refused without its stretches; a made river, a wall 39 m from the bank committed and one 41 m from it refused;
    the headland's neck refused; a slot and a lake together, for the rung; relief-60 121 on the small frame through S1 to S3.
    `trace.test.ts`: the lake is walled round its shore, thinned; the refusal before the batch has the river 600 m wide.
    The smoothing itself still holds a moved point to the edge alone: a bank's points are pins and do not move.
    **For M0-c-04 S9:** a hand-made `LaidLine` names `shores` (the course's own, or none). `rungVerdict` takes the stretches
    as an optional last argument; no other signature changed, and nothing was written to the interface file.
118. **N-118 LINE 4 — four clauses that no test held: PINNED** (N-109, N-110, N-111, N-102). (a) `course.test.ts`: a way that
    leaves the street 60 cm outside the side; the mutant moves the side 62 cm out. (b) relief-3000 8's stored edge, its point (64648, 10812),
    a centimetre off under the mutant; a hand case did not stand up, for the second laying centres the points on the gate.
    (c) the core 4, 6 and 9 m inside the edge: 199.5 to 199.9 cm kept, 48.8 to 149.3 under the mutant. (d) `words.test.ts`: a
    gate at the end of the bent slot, which the union leaves as a hole: `(pin_lost)`. Tidied: N-98, N-99, N-113.
119. **N-119 the census, S1 to S3, 188 towns before and after.** 0 refused, 0 thrown before and after; every input LAWFUL.

    | first walls | towns | on the course, before; after | moved |
    |---|---|---|---|
    | flat CITY 1 to 8 | 8 | 8; 8 | 0 |
    | river CITY 1 to 60, 190, 239, 413 | 63 | 63; 63 | 1 |
    | relief-60 `default` CITY 1 to 30, 67, 95, 156, 233 | 34 | 33; 34 | 3 |
    | relief-60 `coarse` CITY 1 to 30, 95, 153 | 32 | 32; 32 | 1 |
    | small river frame 1 to 40; relief-60 121 on it | 41 | 41; 41 | 1 |
    | relief-3000 CITY 1 to 10 | 10 | 10; 10 | 0 |

    **The six that move, the entry's six** (points; largest departure; gates by m). By LINE 2: relief-60 121 on the small
    frame, 33 to 32; 39.98 to 40.43 m; no gate. By LINE 3: relief-60 67, 74 to 73; 39.91 m both; gate 3 by 31.5. relief-60
    156, 73 to 71; 38.06 to 37.93; gate 4 by 18.0, 1 by 1.8, 3 by 1.2, 0 by 0.4, 2 and 6 by 0.1, 5 by under 0.05 (the second laying is the one kept now). `coarse`
    153, 71 to 70; 37.82 to 39.89; gate 6 by 6.7, 4 by 2.2, 5 by 0.7, 0 to 3 by 0.4 each. River 413, 71 to 69; 38.76 to 37.99; gate 0
    by 32.1. relief-60 233, the plain line's 122 points ('out of the band') to the course's 81; 25.15 to 39.76; gates 0 to
    6 by 27.6, 35.3, 22.0, 36.6, 34.1, 1.3 and 9.2, gate 5 told as outward at 41.4 degrees. No wall moves by LINE 1. Gates that turn by
    over 1 degree over arms of 5 m and are not told: 4 before (67, 156, `coarse` 153, river 413), 0 after. All the others, the
    towns whose edge meets no water among them, keep the line, the gates, the report and the digests of L0 and L1 to the byte.
@MUT@
@GATES@
'''
choice='''| C-0700 | 2026-12-25 | build/M0-c-02-fix-s16 (M0-c-02, flow-7 stage group S; the session's hardening round S16 of the item — J237 (2), J238, J567, J870, J878, J889, on queue rows Q317 and Q325 and notes N-98, N-99, N-102, N-109, N-110, N-111, N-113; J264 / N-58, J290, J263 Q1; a Claude Code cloud container — linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0) | §4.2 S3 (9), §4.4 S5a *Trace* (2), (3) and *Water and the waterfront*, §5.2 F-WALL; C-0226 (7), C-0232, C-0645, C-0650 — **corrects C-0232 (3), which refused a graze whose shore lies farther than the band from the boundary; amends C-0645 (the laws' repair of the course); DECLARED SHIFT (§6.5 (7)): six first walls of 188 move** | **A town whose edge follows a river, or runs in it, gets its wall, and a gate stands on its straight side after the laws have cut that side.** (1) A side of the course that breaks a law over a stretch of at most 20 m takes all the edge's own corners there; on a longer one it is cut at the middle, or at a corner within a metre of it. (2) Where the edge runs in a water and comes back to the bank it left (a graze), that stretch of bank stands for the edge in the band: a side keeps the band when the whole of it lies within 40 m of the edge or the whole of it within 40 m of one stretch, in the course, in both proofs of the trace, in the plain line's simplify and in the rung's verdict. A crossing gives no stretch, and the chord between a stretch's ends stands for nothing. A lake on the edge is walled round its shore: the other answer is a town without a map. `Course` and `LaidLine` gain the field `shores`, `crossWater`'s result too. The report's largest departure is still read from the edge and may pass 40 m. (3) A gate whose straight side takes a point is put again on the sides that are there, at the lawful cut nearest its old place; a side that ends at a gate is cut 77 m from it, or 24 m short of the other stop; between two gates the straight side is cut beyond them. `held` tells what is true of the finished line. First walls, 188 towns: 0 refused before and after; by (2) relief-60 121 on the small frame moves, by (3) relief-60 67, 156 and 233, `coarse` 153 and river 413 (`checks/M0-c-02-notes.md` N-119, with each gate); gates bent and not told 4 before, 0 after. | A straight chord over a curved shore is wet however short it is; the shore's corners are the shortest dry line. A river as wide as the band leaves the wall no other place than the town's bank. Laying the whole wall again with the cut as a point of the shape cost a laying more and turned a crossing outward. | `packages/layout/test/enceinte/`: `repair.test.ts`, `banks.test.ts` (new, with `courses.ts` and thirteen fixtures); `course.test.ts` P10, P15 and two cases, `trace.test.ts` (the lake), `words.test.ts` (`pin_lost`). @NM@ mutants, all red (N-120). |
'''
ledger='''| L-1230 | build/M0-c-02-fix-s16 (Claude Opus 5.6, Claude Code in a Claude Code cloud container — linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0; flow flow-7, stage group S; the implementer of M0-c-02's session hardening round S16) | 2026-12-25 | implementer-side | wrote in `packages/layout/src/enceinte/` `course.ts`, `water.ts`, `trace.ts`, `rungs.ts`, `plane.ts`, `types.ts`, `commit.ts`; in `packages/layout/test/enceinte/` `repair.test.ts`, `banks.test.ts`, `courses.ts` and thirteen fixtures (`shore-*.json`, copied from the round's `M/inputs/` without the field `answer`; four `edge-relief-60-*-wall1.json`, copied from `N/walls/`), and changed `course`, `trace`, `words`, `laid` and `strips.test.ts`; the section 'Hardening round S16' of `docs/build/checks/M0-c-02-notes.md`, choices row C-0700, this row, two landed records and lane-log lines. Read: plat/ — `docs/build/M0-work.json` (the item), `M0.md` section 3, choices C-0232, C-0650, `checks/M0-c-02-notes.md` (its rows from N-88 on), `packages/layout/src/enceinte/`, the tests named, `support.ts`, `s3seeds`, `siteseeds`; outside plat/: the lane brief, `docs/lane-events.log` (this item's lines), the session's `base-reds.txt` and `seam-reds.txt`, `tools/session/near.sh`; and, handed to the seat by its brief (J825), in `docs/validation/spec-river-towns-2026-12-23/`: of `M/` the README, `inputs/`, `course-clean.diff`, `layc.mts.txt` and `results/courses-with-both-lines.txt`; of `N/` the README, `walls/`, `course-line3.diff`'s form as `course-all-three.diff` has it, `pins.txt`, `pins.test.ts.txt` | **Two slips, told:** (1) `N/pins.lib.mts.txt`, the session's own scratch helpers for the same pins, was opened too, though the entry does not name it (J871): it holds the made squares and the measures that the entry's text gives in words, no research, capture or reference data; the tests here are written from the text. (2) One `git status` and one `git --version` were run by mistake inside other command lines, their output thrown away; no other git command. Nothing of research/, captures/, reference/ or another review record opened; no code of another generator |
'''
import sys
mode=sys.argv[1]
if mode=='write':
    mut=open('/home/user/maps-scratch/waves/build-M0-c-02-s16/n120.txt').read().rstrip(); gates=open('/home/user/maps-scratch/waves/build-M0-c-02-s16/n121.txt').read().rstrip(); nm=sys.argv[2]
    p=B+'docs/build/checks/M0-c-02-notes.md'; s=open(p).read()
    assert 'Hardening round S16' not in s
    s=s.rstrip('\n')+'\n'+notes.replace('@MUT@',mut).replace('@GATES@',gates); open(p,'w').write(s.rstrip('\n')+'\n')
    p=B+'docs/build/choices.md'; s=open(p).read(); assert '| C-0700 |' not in s; assert s.endswith('|\n')
    open(p,'w').write(s+choice.replace('@NM@',nm))
    p=B+'CLEAN-ROOM.md'; L=open(p).read().split('\n'); i=[k for k,l in enumerate(L) if l.startswith('| L-1220 |')][0]
    assert not any(l.startswith('| L-1230') for l in L); L.insert(i+1,ledger.rstrip('\n')); open(p,'w').write('\n'.join(L))
