# Brief for child FQ: M0-c-02 S9 re-cut, the walls' part of the one change (2026-12-22, J854)

The row is Q246 of docs/M0-FIX-QUEUE.md. The item is M0-c-02 (its owns: plat/packages/layout/src/enceinte/ and test/enceinte/). THE TREE TO MEASURE ON is the branch claude/youthful-rubin-nvkvm0 at the commit your prompt names.

## What was decided
The owner was shown the walls that would move (four towns, `docs/validation/s5-s4-speed-2026-12-22/wall-question.md`) and left the choice to this seat's recommendation, which was yes (J854): **the walls and main roads of hill and river towns are laid anew ONE TIME, in the one change, together with the back streets.** So:
1. The wall's repair (`enceinte/rungs.ts`: `reoffset`, `unionOuter`) goes to the exact region engine (M0-a-08 S6's `onePass.ts`, child FK, landing soon; the switch of its callers is M0-a-08 S7, child ER). Nothing in enceinte/ stays on the overlay by name.
2. **Since the walls move anyway, they are made steady in the same move.** Today one centimetre at the repaired outline moves 26 to 32 % of a hill town's wall by more than 35.6 cm and up to 17 m (Q246). After this round it must not, or every later repair of the land moves walls again and a user's small edit of the ground moves a wall far away.

## What there is
- `docs/validation/s5-s4-speed-2026-12-22/`: README.md sections 4, 4a and 5; wall-question.md (WHERE it jumps: the self-touch test at 26 cm reads two pieces of a finely cut arc as touching, so the second repair is taken; `simplify` takes the smallest corner first with no bound on the distance; and two steadier forms, measured); spec-M0-c-02-S9.json (the two lines on the setback
  strips: tests in the dark, then the switch); corridor-repair.md (Q244, in M0-c-02 S8); proto/ (README.md; prototype.patch with FA's own copy of the exact cut and its switches; steady.sh, wallcmp.py) and variants.diff (the steadier forms `FA_CLEAN`, `FA_STEADY` 1 and 2, `FA_PITCH`, the nudge `FA_REOFF=jit`).
- What child FA measured of the forms, six hill towns, two nudges of 0 or 1 cm: points nearer than 1 m merged before the test AND the thinning kept at fixed marks of the town's boundary: 0.5 to 1.8 % of the wall beyond 35.6 cm, at most 6.9 m, vertices −0.8 to 0 %; the same merge with corners compared in coarse steps: 1.7 to 4.3 %, 6.2 m. In 9 of 36 repairs
  the merged outline was still refused, and nobody has found out why.

## What is owed: ONE entry, M0-c-02 S9, `from` 9, on the tree M0-c-02 S8 leaves
**LINE 1, in the dark (tests, no source):** as drafted, what an exact setback line must be. It can be built as soon as M0-a-08 S6 is on the main line; say whether it is worth a landing of its own.
**LINE 2, the strips' switch:** as drafted. The refusal rule in it stands (a town refused that is laid today: STOP AND REPORT the seed).
**LINE 3, the wall's repair on the exact engine, and steady.** Decide the form by measurement:
- (a) Say first why 9 of 36 merged outlines were refused; draw two of them. If the cause is one statement, that statement is part of the line.
- (b) THE BAR, over at least 40 hill towns (relief-60 and relief-3000, both configurations), 20 river towns and the 4 fixtures of CITY size, with every point of the outline BEFORE the repair and, in a second set, AFTER it moved by 0 or 1 cm (three draws each): at most 1 % of the wall's length beyond 35.6 cm in the pooled set, at most 3 % in any one town, no place beyond 5 m.
  If no form reaches the last figure, say what holds it and give the best one: one bounded try beyond FA's two forms, not a search.
- (c) What must not get worse against today's walls: length, area, vertices and sharp corners within 2 %; gates and water gates where they are; the 40 m band on every side; no side over water or a reservation; the number of towers a later stage would place (corner count) within 2 %; the look. DRAW six towns, today and new, and look at them: a wall that follows the marks must not show
  a regular rhythm of corners (that would be the marks, not the ground), and a gate must not stand in a new dent. Say in the entry what the pictures show.
- (d) A wall that needed no repair today should keep its bytes where the form allows it. Say how many of the flat towns keep every byte and, if the steady thinning touches them too, why that is worth it or how it is avoided.
- (e) The refusals: no town refused that is laid today, over the 4 000 hill towns' first walls (S1 to S3 with the site family's fixtures; the towns refused today: docs/validation/spec-c02-s8-2026-12-22/README.md for the walls, docs/validation/spec-e03-s7-2026-12-22/evidence/why.jsonl for the four rivers, docs/validation/spec-a11-s9-2026-12-22/README.md for the census itself, whose faces.json is huge and is never printed; most of the time is S1, so derive the land once and keep it; a sample of 1 000 will do if the 4 000 cost more than three hours of your container, said so). J264 / N-58 bind.
- (f) The time of the wall and of S5a on relief-60 seeds 1 and 2, fusion 3 and integrated 4 at CITY, against README's table (0.65 s and 2.76 s are FA's figures for the worst hill town).
**LINE 4, what goes away:** which of `rungsOn`'s bases and retries (trace.ts; the untangled pull, the unpulled boundary, the merged ring) no town needs any more under the new repair, counted over (e). Delete only what the census shows unused AND what no test of a lawful input holds; say what stays and why.

## What stands beside this round
- M0-c-02 S7 (child EH, in its check) and S8 (docs/validation/spec-c02-s8-2026-12-22/: the water gate, the route walking back, a third base for seed 42's acute corner, one corridor a gate) land first; S8 does not edit rungs.ts. Its LINE 3 (a third base) and your LINE 4 touch the same list: say how they fit.
- M0-a-08 S7 (child ER) switches the kernel's callers and deletes the overlay's engine; you name which of rungs.ts's six calls you switch, so that the two entries do not both do it. The two are landed together.
- M0-e-03 S7 (child FL) corrects river outlines cut at crossings that are not there (Q261): a declared shift of rivers, and so of some roads and walls. It lands close to the one change. Measure without it; say if it changes a figure of yours by its nature.
- The batch session/s5-speed-2 (docs/validation/s5-s4-speed-2026-12-22/batch-5.md) makes the departure check and the trace's reads faster on the same map and lands before yours.
- The picture of the four towns the owner saw: today's walls and FA's form without the steady thinning. If the steady form's walls differ from the pictured ones by more than the pictures suggest (beyond 20 m, or a wall of another shape), say so in your report: the owner is told.

## What to hand back
Your folder is docs/validation/spec-c02-s9-2026-12-22/: README.md (figures per line, the two drawings of (a), the six of (c) as PNG or SVG small enough to read), round-c02-s9.json and spec-M0-c-02-S9.json with your probes. One refuter reads the entry before you hand it back (LINE 3's bar and pictures; LINE 4's deletions); fold its changes in.
