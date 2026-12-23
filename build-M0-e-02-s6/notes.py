# notes.py: writes (or rewrites in place) the section 'Hardening round S6' at the end of checks/M0-e-02-notes.md; the gates' paragraph is $W/gates.txt
W='/home/user/maps-scratch/waves/build-M0-e-02-s6/'
P='/home/user/maps-architecture/plat/docs/build/checks/M0-e-02-notes.md'
H='## Hardening round S6 ('
s=open(P).read(); i=s.find('\n'+H); s=(s if i<0 else s[:i+1]).rstrip('\n')+'\n\n'
s+='''## Hardening round S6 (lane `build/M0-e-02-fix-s6`, 2026-12-23; the session's round on queue row Q281, one part of the change M0-e-03 S7 belongs to and landing with it; J237 (2), J238, J263 Q1, J264, J290, J567, N-45, N-58; choices C-0556) — the builder's row-by-row outcome

Inside the item's owns only. Source: `hydro/strategy.ts` (`easeWidths`, new, file-level; `widthProfile` calls it),
`hydro/params.ts` (`BANK_EASE_SHARE` = 0.125, file-level), `hydro/index.ts` (the header names the two; no export line
changes). Tests: `widths.test.ts`, new, 16 tests; `RELIEF_60`, `RELIEF_3000` and `terrainOf` moved unchanged from
`relief-bar.test.ts` to `support.ts`, no assertion touched. Built on M0-e-03 S7's tree. In what follows BEFORE is that tree.

| row | outcome | what changed | pins | mutants |
|---|---|---|---|---|
| LINE 1 (Q281) | **FIXED**, a declared shift | After the law is read, one pass from the last vertex but one up to the first: a full width becomes the larger of its own and the eased width of the next vertex less a quarter of the course between them (an eighth on each bank), rounded. The estuary then widens the eased profile by its own rule. River and tributary alike | `widths.test.ts`: (a) seven by hand; (b) one at random; (c) seven on whole runs; (d) one bar over 162 bodies | M0 to M12, all red |

**The pins on whole runs.** The river of the 3 000 m relief steps from 28.22 to 52.17 m between two vertices 5.15 m apart
(default cells) and from 25.93 to 52.17 m, 3.88 m apart (`hydroCoarsen`). Its recorded widths equal the test's own easing of
the test's own reading of the law, vertex for vertex; the raster carved again from the raster before equals the run's cell
for cell, and one carved to the law's own widths does not; with an estuary (the step 231 and 242 m before the end) every
width is the eased one times the factor there. The tributary is `basin`, river 320°, tributary 50°, seed 1: 7.59 to 10.83 m.
The bar (d): of 162 bodies (the ten small fixtures, four bearings, both cells, each with a tributary, and the relief's two
rivers) **26 grew from one vertex to the next by more than a quarter of the course and half a centimetre, now none**; two
places at most a half-width apart differed by more than 1.3 times on 3, now on none.

### The mutants (J169, J183)

In the lane's mirror (deleted), each alone, `packages/site/test/hydro` whole at 1 000 fuzz runs, seed 1223202601, no bail;
the clean mirror 96 / 96. M0 is the fault itself.

| id | mutation | red | among them |
|---|---|---|---|
| M0 | no easing | 6 | (c) both cells, the ground, the tributary, (d) |
| M1 | an eighth of the course taken from the full width | 12 | (a), (b), (c), (d) |
| M2 | the pass run downstream, the lower width lowered | 12 | (a), (b), (c), (d) |
| M3 | the estuary before the easing | 2 | 'the same river with an estuary', both cells, alone |
| M4 | the pass stopped at the first vertex that needs nothing | 9 | 'one step', 'two steps', (b), (c), (d) |
| M4b | the pass stopped where the rounded width falls under a level profile's | 7 | (b), (c), (d) |
| M5 | the law's width of the next vertex read | 12 | (a), (b), (c), (d) |
| M6 | a floor in place of the rounding | 6 | the rounding by hand, (b), (c), (d) |
| M7 | the carve handed the law's profile, the body the eased one | 2 | 'the ground is carved to the eased widths', both cells, alone |
| M7b | the body handed the law's profile, the carve the eased one | 9 | (c), (d), and `river.test.ts`'s estuary |
| M8 | a tributary left out | 2 | the tributary, (d) |
| M9 | the river left out | 5 | (c), (d) |
| M10 | a quarter of the course for each bank | 12 | (a), (b), (c), (d) |
| M11 | the input written in place | 2 | 'a profile without a step …', (b) |
| M12 | the rounding at the end alone | 5 | the rounding by hand, (b), (c), (d) |

### The declared shift: the 400 census towns (CITY, seeds 0 to 99 of each family), S1 through the runner, before and after

| | relief-60 `default` | relief-60 `coarse` | relief-3000 `default` | relief-3000 `coarse` | all |
|---|---|---|---|---|---|
| rivers that move | 94 | 91 | 85 | 69 | 339 of 400 |
| a bank's move: middle / largest, m | 4.5 / 18.3 | 4.2 / 19.7 | 3.1 / 15.5 | 3.0 / 21.1 | 3.9 / 21.1 |
| the course beside which a bank moves by over 10 cm: middle / largest, m | 62 / 155 | 59 / 175 | 46 / 142 | 39 / 172 | 53 / 175 |
| the committed water's area: middle / largest, % | 0.10 / 1.43 | 0.10 / 1.59 | 0.11 / 4.59 | 0.15 / 4.52 | 0.11 / 4.59 |
| rivers with a step over 1.3 times (one half-width of course) | 33 → 0 | 31 → 0 | 49 → 0 | 37 → 0 | 150 → 0 |
| over 1.6 times | 10 → 0 | 6 → 0 | 26 → 0 | 22 → 0 | 64 → 0 |
| the largest step | 2.059 → 1.124 | 3.125 → 1.125 | 3.510 → 1.125 | 3.361 → 1.125 | 3.510 → 1.125 |
| crossing sites | 3 321 → 3 321 | 3 308 → 3 308 | 1 859 → 1 859 | 1 325 → 1 325 | 9 813 → 9 813 |
| S1 refused; bodies dropped; `retried` | 0; 0; 0 | 0; 0; 0 | 0; 0; 0 | 0; 0; 0 | 0; 0; 0, before and after |

Equal on all 400: every course, its control knots and `nextControl`; the river report's rows (attempt, `fits`,
`reachesCore`, the outfall, the deepest cut, the corridor), its requested rows, ladder uses and warnings (none);
`flowAccum`; the frame's outfalls. Every recorded width is the easing of the one before. **No crossing site appears, goes or
changes its type** (matched by search window); 256 stand elsewhere in their window, in 189 towns, by 4.8 m of course in the
middle and 245 m at most (relief-3000 `default` 98). S1 (9) finds one bank outfall more or fewer in 22 towns and two fewer in
one, relief-3000 `default` 51, because the banks move. The 61 rivers that do not move keep their ground, sites, outfalls and area.

**The fast ring and the kernel's.** In the 400 none changes: relief-60 `default` 96 stands on the kernel's before and
after. Of the 39 rivers of `q281.list` one leaves the fast ring, relief-3000 `default` 351, `near-touch`; S1 commits it, nothing
dropped, every stage-end row holding.

**Q281's places** (the 39 rivers, the widths of this tree; M0-e-03 S7's fast ring against the kernel's buffer of the same
course, clipped): 44 places over 5 m → **7**, none over 7.1 m: relief-3000 `default` 593 (7.1), 902 (6.7), 257 (6.5), 655 (5.2),
relief-60 `coarse` 146 (6.9), 768 (5.8), relief-60 `default` 554 (5.3). `default` 351 is not in the second count (no fast ring).
The entry's own figures are reproduced river for river. The 39 rivers' sites: 1 144 → 1 144, none appears, goes or changes type.

**Seven towns S1 to S6** (relief-3000 `default` 13, 351, `coarse` 7; relief-60 `default` 5, 20, 96, `coarse` 5): FULL-TOWNS

**S1's time** on ten river towns, before and after by turns, three rounds, the middle one summed: 6.09 s → 5.99 s, no
town slower by more than 16 ms. Informative only: this is not the reference machine.

### The small fixtures: two tributaries, an estuary (twelve terrains, nine bearings, both cells, seeds 1 to 3; 648 runs a column)

| | no tributary, no mouth | no tributary, estuary | two tributaries, no mouth | two tributaries, estuary |
|---|---|---|---|---|
| runs in which a width moves | 76 | 76 | 273 | 273 |
| rivers / tributaries that move | 76 / 0 | 76 / 0 | 78 / 327 | 78 / 327 |
| S1 refused; hard rows broken | 0 → 0; 0 → 0 | 0 → 0; 0 → 0 | 0 → 0; 0 → 0 | 0 → 0; 0 → 0 |
| bodies dropped `refused` / `empty` | 0 / 0 | 0 / 0 | 2 / 0, the same | 3 / 7, the same |
| `retried` | 0 → 0 | 0 → 0 | 0 → 0 | 1 → 1 |
| estuary not split | | 13 → 12 | | 12 → 11 |
| crossing sites that appear / go / change type | 0 / 0 / 0 | 2 / 2 / 0 | 0 / 0 / 0 | 2 / 3 / 0 |

Every river report's rows are equal. From the kernel's ring to the fast one: `eastward` 240° estuary `default`, seed 3 without and
seed 1 with tributaries (`near the edge`; the estuary is now split off). None the other way. Three tributaries on the kernel's
ring now need M0-e-03 S7's mend: `gully` 80° estuary `coarse` 2 (tributary 0), `bowlR` 200° `default` 1 without and with an
estuary (tributary 1). The dropped bodies are the same bodies for the same reasons.

### The refusal census (J264 (4), N-58) and verdicts (J290)

3 031 towns and runs above through S1: **0 refused before, 0 after**; dropped bodies 12 → 12, `retried` 1 → 1. `runRivers` itself
refuses nothing there, before or after; no refusal of its own reads a width. The 12 are courses laid on one another (OUR OWN
INTERMEDIATE; C-0229 (2) drops the later one and reports it): M0-e-03's, unmoved by this round.

### What moves in other items' tests — REPORTED, for the session's joint landing (nothing edited)

SEAMS

### Not this round's

The river still doubles over some 100 to 250 m with nothing drawn joining it; to draw the arm, or follow it, is the wish the
entry names for after M1 (J156). No source was written for it.

### Gates

'''
import json,os
def rd(f,d): return open(W+f).read().strip() if os.path.exists(W+f) else d
s=s.replace('FULL-TOWNS',rd('fulltowns.txt','FULL-TOWNS-PENDING')).replace('SEAMS',rd('seams.txt','SEAMS-PENDING'))
s+=rd('gates.txt','GATES-PENDING')+'\n'
open(P,'w').write(s)
