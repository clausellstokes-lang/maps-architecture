# Brief: the last two orders of the block cutter, made final on what is built (M0-b-03 S13, M0-s-02 S2)

You write orders, you do not write plat/. Two orders stand as drafts and were written before the parts they switch on
existed. The parts exist now. Your work ends with two texts a builder can build from without a question, a working form of
both that has laid whole towns, and the list of what changes in the tests. The builder is to start while the walls are
still being built, on an arm of its own, so that the block cutter does not wait for the walls.

## Why it matters

A full-size city's streets inside its districts take 104 to 414 seconds with today's cutter on steep towns, about 70 on
flat ones. The new cutter, planned on a copy and written once, does the same towns in 10 to 24 seconds in my trials. It
stands in the dark: every part has its tests and no caller. The switch is the owner's agreed one-time new layout of the back
streets (ledger J848), together with deeper blocks (J865), quarters read by their place in the town's order (J866) and
the corner rule (J866). Bar: a CITY's S8 at most 8 s, cold, on an idle cloud machine.

## Where things stand

| what | where |
|---|---|
| draft of the switch | docs/validation/s8-plan-first-2026-12-22/rounds/M0-b-03-s13.json (three lines) |
| draft of the cells | docs/validation/ng-trial-2026-12-22/spec-M0-s-02-S2.json (four lines), choices-row-M0-s-02-S2.json, README.md (all of it), alleys.md, quarter-order.md, fillet-bar.md, texts-street-rows.md |
| rulings | docs/PROGRESS.md rows J827, J848, J853, J856, J859, J865, J866, J871, J873, J874, J882, J889 (read each by its own grep) |
| what each binding must hold beside its text | docs/validation/m0-remaining-2026-12-22/README.md section 2 (rows M0-b-03 S13, M0-s-02 S2, M0-a-09 S23) |
| queue rows that end here or are read here | docs/M0-FIX-QUEUE.md Q241, Q250, Q257, Q279, Q284, Q286, Q290, Q291, Q305, Q311, Q312, Q314, Q319 |
| the new cutter as built | branch wip/child-b03s12 at da4a5653d9840d5c368bce38bbfa260a2dc59071 (M0-b-03 S11 checked, one test missing; S12 built, its closing check runs beside you in child GP's session; the checker has changed no source). Its notes: plat/docs/build/checks/M0-b-03-notes.md, the rows N-s11-*, N-s12-* |
| the towns as they will be (new roads, new walls, new cutter in the dark) | branch wip/trial-joined (never lands): the roads' arm and the walls' arm joined, with `src/infill`, `test/infill` and `bench/test/plan-first` of the commit above laid over |
| my own way to run a whole town with the new cutter | docs/validation/s8-switch-2026-12-25/joined.mts.txt: it sets `(BASE_FABRICS as any).set('bent-cut', planFabric(AT_THE_SWITCH, () => undefined, { laneFallsToAlley: true }))`; S8 reads the exported map `BASE_FABRICS`, not the registry |

## What you do, in this order

1. **Hold the draft of S13 against the code.** Clause by clause: done by S9 to S12 (strike it), still to do, wrong name,
   wrong place. `townStage` in plan/write.ts is what the switch calls (N-s12-1). Say what S8's stage.ts looks like after the
   switch, what stays of the arena ladder (last resort of the commit rung and the tests' oracle, called by nothing else) and
   what is deleted.
2. **Settle who holds what.** S13's LINE 2 and the cells' LINE 4 are one and the same rule; S13's flag and the cells' LINE 3
   as well. One home each. My wish: one builder, one branch, two rounds one after the other (or one round, if you find
   that they cannot be tested apart); you decide and say why.
3. **Add what the rulings and rows ask**, each as a clause with its pin and its mutants, or as a figure of the census:
   the flag `interior.laneFallsToAlley` read by the quarter's own band and changing at 0.674 (form H, J859, J866); the
   least thickness of a block read on the block itself (Q291); a district with a hole takes one batch, not seven kernel
   calls; the count of a face (lanes WRITTEN, 0 or 1; the tries reported beside it, J874); the doubled ring edge judged once
   (Q290); the coverage row and forced fixture of the rung `commit` (Q257; testkit's files on loan); S11's notes c2 (a
   count and a warning when a piece's seed lies in no finished part) and c3 (ask the finished face's ring); a block without
   a road edge counted with its true area (Q286); the two refusals `OFF_RINGS` and `ACROSS_TIP` (Q284) and the cut across a
   corner's tip (Q311) counted per CITY; a block in a road's corridor (Q305); a lane that meets the band at 62 degrees where
   85 is asked (Q312: a fault, or a pin for the old town alone?); the rows of plots along a wall counted apart (J889).
   The text's sentence "OPEN until child FN's report: whether `cut.flattenM` moves" gives way to J873's ruling: 1.6 m, as a
   line of the cells, searched once more on the built form.
4. **Build a working form** in a worktree of your own on wip/child-b03s12, and lay the same diff over wip/trial-joined. Then
   whole towns, today's cutter against yours where today's is bearable, else yours alone: flat 1 to 6, river 1 to 6,
   relief-60 1 to 8, relief-60 coarse 18, 39, 89, 100, relief-3000 1, 3, 7, 16, 26, 98, and the two CITY towns of the
   speed work (fusion 3, integrated 4). By town: seconds (cold), blocks, blocks a hectare, middle block, share of blocks over
   7 000 m2 and of the land in them, uncut land, blocks without a road edge, blocks without a road within 15 m, refusals
   by name, kernel calls, dead ends.
5. **The red list.** The whole of packages/layout, packages/tables, packages/testkit and plat/bench on your working form,
   at PLAT_FUZZ_RUNS=10, split over your cores, against the same tests on the base. Every new red gets one line: re-recorded
   by name (a golden, a census), a loan (whose file), a pin that was true for the old town alone, or A FAULT. A fault goes into the text.
   The 36 reds of the cells alone are sorted in the README of the trial, section E.
6. **The comparison with the reference, a first reading** on the built form (J856): `bentcut-ng` phases a and b, `fusion-ng`
   phases a and b (the data stand in plat/, never `--apply`). What passes, what misses, and for each miss that would
   move a back street: the repair that belongs into this same change. After the one change no repair may move a back street
   again without a new question to the owner, so a miss found now is worth more than anything else in this brief.
7. **What the switch needs from others**, as a written answer: can it be built and tested before M0-a-05 S21 and M0-a-07 S5
   (the loader learns the rows that say whose a split vertex is; child GN builds S21 now), and before M0-a-09 S23 (S9's plots on
   the new engine)? What exactly must S23 clear, and is it needed for the one change or can it come after it without
   moving a back street?
8. **A fresh reader** (one agent of your own per text): builds the smallest clause of each text from the words alone, tries
   the pins and the mutants, and reports gaps as exact edits. Fold what stands.

## Rules

- The clean-room rule of launch-spec.md: the texts name nothing from research/, captures/ or reference/. Every file a text
  names under docs/validation/ is one a builder may open.
- J870: class 1 (seen on an ordinary map, no map at all, a wrong result a later stage builds on, or far too slow) before class
  2 (rare or hidden) before class 3 (tests, tools, records). A clause of class 2 or 3 that would hold the switch up by
  more than an hour is written down as a row for the queue and left out.
- No pin rests on where a wall or a road stands today: the walls and roads change in the same change. A hand fixture is the
  pin; a town is a comparison of two forms on the same input, or a census.
- The smallest text that is exact. What a builder can read in the code is not told again.
- If child GP's closing check finds a missing test or a fault in S12, I send it to you.
- Deliver in this folder: round-b03-s13.json and round-s02-s2.json (keys id, tag, rows, scan, this, lines with line,
  evidence, required_change; `python3 tools/session/compose_entry.py <file>` must compose them), README.md (at most three
  pages), working-form.diff (applies on wip/child-b03s12), towns.tsv, reds.md, comparison.md, tools/ (probe scripts as .txt).
