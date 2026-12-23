# Brief of child GH: one fresh reader for the wall, the edge and the main streets of the one change (2026-12-23)

The one change of the maps (J848, J872, J873 (7)) replaces, among others, how a town's edge is chosen, how its wall is laid and how
its main streets run. Five orders do it, written by two children who are not the readers of their own words. You wrote none of them.
**A final wording is read once by someone who did not write it before it is bound (J869 (6)): you are that reader, for all five
together, because they land together and must fit each other.** You also turn the managing seat's own edits into a patch (part 2).

What each order is for, in this repository:
- docs/validation/spec-c02-s9-2026-12-22/ (child FQ): `layCourse`, the one function that lays a wall. M0-c-02 S9 (round-c02-s9.json)
  builds it in the dark: child GE builds it now, and its text gets a last amendment today (amend-s9.json there; the entry of specs.json
  on the branch claude/youthful-rubin-nvkvm0 is the binding text). **M0-c-02 S10 (round-c02-s10.json) is the switch.**
- docs/validation/spec-river-towns-2026-12-23/ (child FR): M0-c-01 S9 (the rounded edge, gates at the crossing, the draw by bearing),
  M0-c-01 S10 (the courses of main streets), M0-c-04 S9 (later edges, later roads), M0-c-03 S7 (a road keeps its own end). FR's branch
  wip/child-river-towns holds newer texts than this one: fetch it. Its folder D/ joins both prototypes in one tree (D/build6.sh, D/both.diff)
  and builds 153 towns with it. FR still works: the grain of the land (its subject F) and the ribbon (M0-c-04 S10) come later today.
- docs/validation/spec-a08-s7-2026-12-23/ (M0-a-08 S7: the old overlay engine is deleted right after the walls' switch).
- The rulings: docs/PROGRESS.md rows J855, J857, J858, J865, J868, J869, J871, J873 (each by its own grep: `grep '^| J868 ' docs/PROGRESS.md`);
  docs/HANDOFF.md, the paragraph THE SPEED PLAN; docs/validation/m0-remaining-2026-12-22/README.md, section 2.

## Part 1 (first): M0-c-02 S10 against the code and against its prototype

Hold every sentence of the five lines against the tree at your base with S9's prototype on it (spec-c02-s9-2026-12-22/line5/), and run
what can be run: is every named symbol, file, caller and test there; does each pin go red without the change and for its mutant; is a
caller missing (S3's commit, S5a, the ladder, the testkit's chains, bench, the savepoints); does anything it deletes still have a
reader; are the refusals and their words right; does a builder who reads only this entry and the code know what to do in every place?
FQ's own refuter found sixteen things (review-s10.md, folded in): do not repeat them, look beside them. Known gravest point: S4 given
the slice with the OLD gates refuses nothing and builds a town whose main roads miss their gates; the entry names every caller and pins
it: is the list complete?

## Part 2: the managing seat's own edits, as a patch with tests

J868 (3) and J873 name edits in files that belong to no order of the five. Write them as ONE patch against your base, `seams.diff`, each
edit with its reason, its test and what it moves, tried on the joint tree of FR's D (towns: two flat, two river, two relief-60, one
relief-3000, seeds of your choice):
- packages/tables/data/walls.json, `trace` (M0-s-02's): `edgeReachM` 150, `pointSpacingM` 70, `crossingSlideM` 40, `turnWeight` 1,
  `departureWeight` 1, `heightCapM` 1, with what reads and checks the table (the schema, `tables.hash`, the golden tests);
- packages/layout/src/pipeline/base.ts (M0-x-04's): S4 gets the slice with the moved gates that S3's commit returns; its ladder loses
  'reoffset'; run.test.ts's count of batches;
- packages/layout/src/growth/capacity.ts (M0-c-05's): the reach handed to the top-up;
- the rung 'reoffset' out of the testkit's ladders and tests (M0-x-05's; chain.ts, and a new fixture for `union_simplify`) and out of
  growth/mainRoads.ts's ladder (M0-c-04's);
- `costField` out of growth/boundary.ts (two option types, two calls).
Say for each edit after which of the five orders it can be laid, and which must stand in the same commit with which.

## Part 3: FR's entries, as each becomes final

M0-c-01 S9 and M0-c-04 S9 first (FQ's places-in-fr.json gives 14 replacements, two of substance; FR checks them), then M0-c-03 S7 and
M0-c-01 S10, later the grain and the ribbon. The same questions as in part 1, and one more: do the five fit each other (names, the
order of the steps inside a stage, who opens the batch, which option carries what, whose test expects whose number)? FR is
session_01FE9mEtGwivws2rTUvRwFaD: ask it one short, exact question at a time where the text leaves you no way to know.

## Deliver

In this folder: `s10.json`, `c01-s9.json`, `c04-s9.json`, … each `{ready, edits: [{place, old, new, why}], findings: [{grade, text}],
ran: […]}`, where `place` is a field of the round file ('lines[2].required_change') and `old` stands exactly once in it; `seams.diff` with
`seams.md`; README.md (what was run, on what, what was not). Grades: blocker, should, note; and for every new fault of the maps its class
by J870 (1 it matters, 2 rare or hidden, 3 tests and records). Commit your folder alone and push after EACH part; tell the managing seat
in one short message when part 1 stands, when part 2 stands, and for each entry of part 3.

**The allowance of the week** stands near 0.87 at 08:00 UTC and everything stops at 0.98 until Friday 25 December 09:00 UTC: part 1 comes
first, and nothing may live only in your container. Keep to two test workers when a long run goes beside another.
