# Brief for child FL: M0-e-03 S7, four hill towns that get no map and four rivers without a middle line (2026-12-22, J851)

The rows are Q248 and Q249 of docs/M0-FIX-QUEUE.md, and note N-s5c-4 of plat/docs/build/checks/M0-e-02-notes.md. The item is M0-e-03 (its owns: plat/packages/site/src/water/ and plat/packages/site/test/water/). THE TREE TO MEASURE ON is the branch
claude/youthful-rubin-nvkvm0 at the commit your prompt names. J264 / N-58 bind: a refusal on lawful input is a defect; make it succeed, or carry it only with a proof that no in-bound route exists.

## What is owed

**A. Q248: A RIVER WITH A VERY TIGHT BEND, AND THE TOWN IS REFUSED WHOLE.** Child FC's census derived 4 000 CITY towns (the site family's fixtures relief-60 and relief-3000, configurations `default` and `coarse`, seeds 0 to 999). Four of them end at S1, one cause, traced by this session
(evidence/why.jsonl; the probe is evidence/why.mts.txt):

| town | S1's refusal |
|---|---|
| relief-60 `coarse` 411, relief-60 `default` 719, relief-3000 `default` 317, relief-3000 `default` 980 | E_INVARIANT, "S1 water: the river's ring was refused on the kernel's polygons (the fast ring: offset: a pocket inside a pocket); no further rung — the kernel's ring not clear (near-touch)" |

The fast ring refuses in `eraseLoops` (offset.ts, `if (depth > 0) return { refused: 'a pocket inside a pocket' }`); the kernel's buffer then gives a ring of which a vertex lies within `RING_CLEAR_CM` (60 cm, offset.ts) of its own ring outside its one-ring (`clearRing`, called by `proveRings` in polygons.ts); `runS1` (stage.ts)
has no third way for the first body. Draw each of the four: where the ring nearly touches itself, how wide and how long the strip between is, and whether it is LAND (the neck of a meander, a pocket whose mouth nearly closes) or water. Then name the statement that is wrong. Three routes, in the order this session would try them; measure before
you choose:
1. A DECLARED RUNG AT THE POLYGONS, after the kernel's ring fails on `near-touch` alone: a strip of land narrower than the clearance cannot stand in the arena, so it is given to the water (the river has cut through its neck), and what lay behind it becomes an islet or a pocket judged by the rules that stand (`SLIVER_AREA_CM2`, holes). The
   river's course, width and seeds stay as they are.
2. The pocket inside a pocket read rightly by the fast ring (a second level of holes), where that alone gives a clear ring.
3. A repair of the course where it is made (hydro/course.ts, trace.ts; M0-e-02's files, a seam then), only if the course itself is unlawful by a sentence of the design; say which.
**RULED: nothing else moves.** A town whose river stands today keeps every byte; the proof is a run over at least the 4 000 towns' rivers (the course and the polygons only: S1's other parts cost most of its time and are not needed), and over the four the whole of S1 to S6. The four towns become fixtures (a small synthetic course that shows the same fault for the
default run, the towns themselves where the folder keeps its long cases). Count the near misses besides: how many rivers have a strip between 60 cm and 2 m, so that the rung is held by more than four seeds.

**B. Q249: A BANK THAT MEETS THE MAP'S EDGE AT LESS THAN ONE DEGREE.** relief-60 `coarse` 412 and 708, `default` 126 and 708, all at x = −400 000: S1 commits, but the water face has a corner under the bound §3.8 sets for `spine` and `regions` (1°; docs/ARCHITECTURE.md, the numeric contract), so the skeleton answers `sharpCorner` and the river has no line for its name
(§9.3; a typed downgrade, no crash). Show the four corners. The repair this session would try first: the tip of such a sliver is narrower than any vertex clearance the arena keeps, so where a bank and the frame enclose less than a stated angle the tip is cut off by a short side (at least `minEdge`), and the land gets it; every other river
equal, byte for byte. Say what the cut does to the outlet's width at the frame and to the shore's roles, and whether a FALLING angle just above the bound (1° to 5°) is worth the same cut (a roof's bound is 5°, a river's is 1°: probably not; count them).

**C. N-s5c-4, A TRIBUTARY LEFT OUT.** On the closing check's own terrain family a second or third river is dropped as `refused` in 97 of 1 347 two-tributary runs and as `empty` in 9, with three tributaries in 190 of 1 368 (the note names the examples: 'hole outside; the kernel's ring: not clear (meets an earlier body)', 'offset: a pocket inside a pocket'). It is reported, not silent,
and the town stands. Sort the runs by cause FIRST. Where one repair of A or B takes a class with it, say so and count it. Where the rest has one or two causes with a small repair, draft it as a line of its own; where it has many, or where the asked courses themselves cannot both stand (two rivers laid on one another), say which sentence of the design covers the
drop, and leave a note with the counts: a line for it is not owed at any price.

## What stands beside this round
- M0-e-03 S6 is drafted and refuted (docs/validation/a05-contracts-spec-2026-11-13/rebased-2026-12-22/round-M0-e-03-s6.json, spec-M0-e-03-S6.json): the water stage reads the kernel's refusal by its field instead of its text, and two pins of `provedRings`. It waits for M0-a-06 S11. YOURS IS S7, built on S6's tree: read its two lines, and write your lines so that they
  hold on both sides of it. Say whether both should run as one merged round (J443) on one tree.
- The batch session/s1-speed-1 (child FJ) rewrites `bodyOf` in water/outfalls.ts and the reading of the shore in M0-x-04 and M0-c-01 without moving a byte. It makes these towns' S1 fast; until it lands S1 costs 12 to 80 s on them. Leave outfalls.ts alone.
- M0-a-08 S6 (child FK) makes the kernel's buffer and overlay succeed where they refuse today; the calls in polygons.ts `slowRings` keep today's overlay by name in the round after it. None of the four towns is refused by the overlay itself, as far as the text says: check it on the one you draw first.
- M0-a-11 S9 (child FI) gives every river-shaped face its middle line; the four of B are refused by the contract before that reading and stay so.

## What to hand back
One entry, M0-e-03 S7 (`from` 7), its lines in the order A, B, C, each with its pins (red on the base), its mutants, the census that must not rise and its shift (a DECLARED shift on the towns that are refused or lose their line today, none elsewhere); the README with the drawings' numbers; the refuter's review folded. The closing check is the
stronger seat's (a stage source line changes). No question to the owner is hidden in this: a refused town becomes a town.
