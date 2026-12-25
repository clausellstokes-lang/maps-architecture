D='/home/user/maps-scratch/waves/build-M0-c-01-s9/'
t=open(D+'notes.md').read()
def r(a,b):
    global t
    assert t.count(a)==1,(a,t.count(a)); t=t.replace(a,b)
r("2026-12-23) — the builder's outcome","2026-12-23 to 25, two seats) — the builder's outcome")
r("ledger row @LEDGER@.","ledger row L-1103.")
mut='''| id | the fault | red in |
|---|---|---|
| A1, A1k, A1f, A1r, A1c | the memory's key: without the rounding; without the held nodes; without first or later; without the reach; the options object kept instead of copied | selection (four), stage-edge (A1r) |
| A2 | the gate at its edge's midpoint | stage-edge |
| A3 | `clearNodes` left out of the held nodes | clear |
| A4 | the chosen land asked for in place of the threshold's | clear |
| A5, A10 | the contour at the midpoints; the committed outline without the rounding | clear; shore |
| A6, A7, A8 | an unwalled stage 1 rounded too; the reach a constant; the first wall taken for a later one | stage-edge (two); shore |
| A9 | `movedOutline` checks against an unrounded line | shore |
| A11 | the pick contour rounded | shore |
| A12 | the value −1 kept towards water beyond all land (N-s8c-1) | rounded |
| A13, A14 | the caller's held nodes written; the slice without `round` | selection |
| B1, B2, B3, B4 | the draw per candidate; keyed on the candidate's index; the next degree's number; one set of draws for all picks | picks |
| C1 to C9 | the destination left; `routeIndex` left; `edge` left; the site left; the higher of two edges; no bound; the given slice written; a short list taken; 63 cm for 60 | moved-gates |
| D1, D2, D3, D4 | one bank enough; the pockets not filled again; the land share not asked; the enclosure's water dropped | span-water |
| D5, D8 | the triangles of `keepClear` not laid again; a pocket of both fills counted twice | span-water |
| D6, D7 | read with `round` too; the memory's key without it | selection |
| E1, E2 | no deck rule; a re-drawn route's old course kept for T | decks |
| E3, E4 | no reroute; the reroute's bound taken to the route's end | fwall |

43 of 43 red. D8 survived the first run; the lake whose middle the town had not reached was added for it, and it is red.'''
r("@MUTANTS@",mut)
r("@CENSUS@",'''**Refusals (J264 (4), N-58), S1 to S5 but where S3 is named, before → after, both sides derived here:**

| family | towns | before | after |
|---|---|---|---|
| CITY: flat and river 1 – 20, 101, 202, 303; relief-60 and relief-3000 `default` 1 – 15 | 76 | 0 | 0 |
| relief-60 `coarse` 197, 239 (CITY) | 2 | 1 (239, S5 `E_SELF_INTERSECT`) | 0 |
| flat, 220 ha walled in a frame of 240 ha, 1 – 30 | 30 | 5 (3, 4, 5, 7, 23; S5 `E_SELF_INTERSECT`) | 0 |
| the same in 300 and in 400 ha, 1 – 20 each | 40 | 0 | 0 |
| the small river frame (30 ha, 6 ha walled), 1 – 1 000, S3 | 1 000 | 0 (2 gates dropped `unserved`) | 0 (none dropped) |
| relief-60 at the test size (900 ha, 30 ha walled), 1 – 40 | 40 | 0 | **2** (12 at S3, 23 at S5) |
| the same, 41 – 300, S3 | 260 | 0 | 0 |
| river at the test size, 1 – 300, S3 | 300 | 0 | **2** (149, 280) |

Over CITY and the frames the count falls from 6 to 0. **AT THE TEST SIZE IT RISES FROM 0 TO 4.** The round's entry allows relief-60 12
by name (it expected the refusal at S5; it falls at S3); 23, 149 and 280 it does not name, so by its words they are for the closing check
and the session to judge. The input is LAWFUL in all four; what is refused is OUR OWN INTERMEDIATE; the verdict is MAKE-IT-SUCCEED.
None can be mended in `siting/`:

* **12, 149, 280** (S3 `E_INVARIANT`, the guard in `enceinte/trace.ts`: "the trace's side … lies over water … and is no water gate's
  course"). The rounded edge follows a river's bend from one shore to the other, a long slanting crossing. `bankRoute`
  (`enceinte/water.ts`, C-0324) walks it along the shore to a pair of shore points whose chord holds, and `settleChord` then moves one end
  of that chord onto a shore vertex of the OTHER bank which the chord grazes; the side from there to the next shore point spans the river.
  This is M0-c-02 S8's LINE 1, the chord settled onto the wrong bank. Proved in the mirror: with `bankRoute` taking only a pair whose
  settled chord keeps both its ends, `siting/` untouched, all three build S1 to S5 with no bug.
* **23** (S5 `E_SELF_INTERSECT`, the second wall). The second wall's edge is still unrounded on this tree; beside its river crossing the
  spliced ring comes back to 24 cm from itself. Proved in the mirror: with that edge rounded too (150 m, the enclosure held), as M0-c-04 S9
  will, it builds S1 to S5 with no bug.

**The edge.** Outward corners over 60 degrees (25 m arms, at the outline's vertices) on the first edge: none on the 78 CITY towns (every one but two
relief-3000 before), worst 57.5 (relief-60 1); 0 of the 40 in 300 and 400 ha. The land is the threshold's to the node on every town, no gate is
dropped. What stays: 4 of 1 600 smaller towns with one tooth (relief-60 38: 60.4, the only one of its 300; river 2: 72.4, the only one of its
300; small river 103: 69.9 and 952: 62.4), each 3 to 31 m
from a shore, N-s8-1's kind; and 15 of the 30 towns that fill a 240 ha frame (worst 96.8), each at the east or west rim, where the edge runs along the
lattice's last nodes (N-s8c-4).

**DECLARED SHIFT:** every town's gates and first wall move, walled or not (LINE 2); a walled stage 1's edge is another line (LINE 1). LINES 3 and
4 move nothing. API: no index export added, removed or renamed; `LevelSetOptions` and `LevelSet` gain optional fields.

**The four neighbour folders** (`packages/layout/test/{enceinte,backbone,growth,pipeline}`, once at 10 runs, seed 326566654): 74 files, 717
passed, 49 red. On the base, by the managing seat's line, `enceinte`, `backbone` and `pipeline` were green and `growth` had two (Q296's
trims, below). All 49 are DECLARED, none mended here (not this item's files):

| file (reds) | why it is one of the declared kind |
|---|---|
| `backbone/backbone` (2) | seed 1's three junctions by kind; seed 5's longest stretch of two close spines, see (ii) |
| `backbone/frame` (3) | three towns named for a bridge the frame spoils or for its points; the new gates ask no such bridge |
| `backbone/spines` (12) | towns named for a spur at an attach point (4), a node beyond the wall (3), a way along the wall (5); the new towns have none, or have it elsewhere |
| `enceinte/bend`, `commit`, `corridor` (1, 2, 1) | a crossing point to the centimetre; a 3 ha town the pull took to its plaza, and a count of one attraction; a named cell whose cap met a vertex |
| `enceinte/strips` (4) | seeds 3 and 5 held to 690 and 1 485 cm, see (iii); the too-small frame, whose rounded wall no longer comes so near the border |
| `enceinte/trace` (1) | see (vi) |
| `enceinte/water` (3) | see (iv) |
| `growth/s5ab/boundary` (1) | asks that stage 1's edge be `stageBoundary`'s, which is not rounded before M0-c-04 S9 |
| `growth/s5ab/growth`, `held` CITY 1 (1, 1) | the junctions of seed 2 by number; a town named because its wall stood outside the next edge, and it no longer does |
| `growth/s5ab/held` 12 (1) | the refusal above |
| `growth/s5ab/held-unit` (1) | the node cut off from T (union value ∞, so not held) has all six neighbours in the stage now and is filled as a pocket |
| `growth/s5cd/capacity` (1) | see (v) |
| `growth/s5cd/rim`, `trim` (4, 3) | streets by number and point; two of the trims are Q296's, red on the base |
| `pipeline/base/run` (7) | flat and river 1 and the composition at 900 ha, which no longer grow a street (below); three bridge cases by number; a river from the north that the wall no longer crosses |

Six were read on the town itself, base against tree:
* (i) `held` 12: above. (ii) **Close spines:** the bar of 25 m never held over random towns: flat CITY 1 – 96, over it on 13 before (worst 59.3 m)
  and 18 now (worst 52.3 m); on the two looked at (5, 7) it is beside the plaza, where two roads part. (iii) **Strips:** 40 small flat towns; a strip vertex nearer than 690 cm to a
  gate's way on 5 before (lowest 678.7) and 7 now (685.2); an outer point nearer than 1 485 cm to the wall on 27 before and 36 now.
* (iv) **River 4 has no water gate** because it holds no land beyond the river, on either side of the round (nor does 12): the old edge ran 50 m past
  the far bank and crossed twice for nothing. The other red lines are wall edges that lie ON the west shore, which the test's half-open inside counts as wet.
* (v) **The capacity split:** the stand-in ramp of `growth/capacity.ts` (C-0034) falls to 0 at the farthest vertex of stage 1's edge. Without the points along
  the roads that is nearer, 24 to 32 % of the built land stands beyond it with the one value 0, and the first cuts fall together: 6 of 6 flat towns.
* (vi) **Nothing to simplify:** the rounded outline has 94 to 102 vertices (11 of 12 flat towns; 459 to 507 before) and the trace's simplify takes none.'''.replace(' @ ',''))
r("@NOTES@",'''**Notes for the session**

* N-s9-1: the four refusals at the test size; owners M0-c-02 (S8 LINE 1, or the crossing step that replaces that walk) and M0-c-04 S9. The four seeds
  belong in those rounds' lists: the last tree of the chain owes them S1 to S5.
* N-s9-2, for M0-c-05: the stand-in ramp's reach, (v). Not a refusal; the household bands of the poorest quarter of the land are not told apart.
* N-s9-3, for M0-c-05 or the session's mending: **small towns grow almost no S5c street any more.** Flat, 900 ha with 30 ha walled, seeds 1 – 24: 16 grew one or two in
  stage 1 before, 1 does now. At CITY nothing of the kind: 53 to 60 before, 49 to 59 now (six towns). `run.test.ts` needs a town of another size to see S5c commit. Not looked into further.
* N-s9-4: the teeth at a bank (N-s8-1, N-s8c-3): five known towns with the two above, each one ring with its land; the trace moves the crossing.
* N-s8c-2 (seeds in two parts) stays as it is: M0 has one nucleus.''')
g=open(D+'gates.txt').read().strip()
r("@GATES@",g)
import re
assert not re.search(r'@[A-Z]+@',t)
open(D+'notes-final.md','w').write(t)
