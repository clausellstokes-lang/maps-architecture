
## Hardening round S10 — the builder's notes (lane `build/M0-b-03-fix-s10`, 2026-12-23)

One line, for the plan-first form of S8 (J824, J848): what the layout's side adds to the kernel's net. In the dark: new
files, no caller outside their tests, no standing source touched. Choices row C-0559.

| line | outcome | evidence |
|---|---|---|
| **LINE 1** — the kernel's net knows no street | **FIXED, PINNED** | `src/infill/plan/town.ts` (`readDistrict`, `cutLane`, `undoLane`; the readings `linesAt`, `lineEnds`, `runPortals`, `seamAt`), `plan/parts.ts` (`PlanParts`). Pins: `test/infill/plan/town.test.ts` (8 tests on a hand town, every value written out) and `bench/test/plan-first/` (48 towns). |

**The import, tried first (the entry asks).** `parts.ts` names the kernel's types by a type-only path import. The layout
package's `tsc -b` takes it (the declarations keep the path) and so does the linter; nothing is restated.

**What was compared on the towns** (900 ha, 30 ha walled; seeds 1 to 12; NEAR, seed 2026122310). Every reading twice: as the
district's batch comes, and with the batch's lanes on the copy against the arena that has committed them.

| | fusion | fusion, river | integrated | integrated, river | all |
|---|---|---|---|---|---|
| districts; gone through to the end | 94; 94 | 227; 227 | 150; 150 | 348; 348 | 819; 819 |
| lines that bound or touch (lines read for a far end alone) | 2 491 (218) | 2 866 (398) | 3 454 (438) | 3 667 (674) | 12 478 (1 728) |
| ends of lines; of them junctions; on a line of level 0 | 4 982; 4 321; 0 | 5 732; 4 973; 21 | 6 908; 6 080; 0 | 7 334; 6 420; 46 | 24 956; 21 794; 67 |
| seams; portals in them | 0 | 0 | 2 370; 2 975 | 6 652; 3 924 | 9 022; 6 899 |
| runs that bound; portals on the runs | 0 | 0 | 1 833; 2 921 | 2 097; 3 428 | 3 930; 6 349 |
| the seam of a lane end asked; not the first of several | 0 | 0 | 43 028; 561 | 44 417; 1 555 | 87 445; 2 116 |
| junction rows | 3 657 | 4 066 | 5 102 | 5 028 | 17 853 |
| cuts S8 made: lanes, taken out again, refused by both | 1 337, 1, 2 | 1 524, 4, 1 | 2 036, 5, 2 | 1 975, 7, 1 | 6 872, 17, 6 |
| of the lanes: slits; portals they left | 0; 0 | 0; 0 | 0; 439 | 1; 434 | 1; 873 |
| random sequences; lanes in them; arms on a junction of the plan's | 1 504; 8 813; 1 594 | 3 632; 20 814; 5 186 | 2 400; 14 089; 2 329 | 5 568; 31 981; 8 059 | 13 104; 75 697; 17 168 |

**Differences: none. Cuts of the four named kinds (Q284): 0. Slips of `splitFace` (Q283): 0.** So no district's comparison
stopped before its last lane.

**What the towns do not hold, and the hand town does:** a way of level 0 with a width (0 met in 48 towns), a lane onto a
crossing that lanes of the same plan made (S8 made none; the random sequences make 17 168), a closed way whose first point
moves, and all but one slit. The fusion run has no seams: its districts stand in for S6's.

**How the cuts and the planned spines are known (a reading of this seat).** `PartitionResult` holds neither: a committed
chain has its points where they landed and the vertices later lanes put into it, and cutting that chain would put a
landed point to the placement rule. So the test passes `splitFace`, `connectHole` and portals.ts's `portalWaysAt` through a
recorder (`spy.ts`, by `vi.mock`), beside the wrapper of the façade's `tx`; S8 gets the kernel's own answers. Each cut S8 put
to the kernel is made on the copy, those refused or taken out again too, and the parts are compared after each.

**Self-check (J183).** One mirror, `selfcheck-build-M0-b-03-fix-s10` (`cp -a`; no link into the tree; `@plat/kernel` resolved
inside it; removed at the end). Each fault alone, one worker, `--bail=1`, the source restored and compared after each. The three
the line names are marked ●.

| id | the fault | hand town | towns |
|---|---|---|---|
| M1a ● | a row of level 0 counts at a line's end | KILLED: 'a shore, the north street: [true, true]' | survives, integrated with a river 1 to 12 too: at none of its 46 ends on a line of level 0 does that line decide the state (each is compared with the kernel's) |
| M1b ● | a shore is a line | KILLED: `water:sea` among the lines | KILLED (integrated, river) |
| M2a ● | the portals of the district's own lanes alone | KILLED | KILLED |
| M2b | a portal round a far corner not read | KILLED | KILLED |
| M2c | the lines at a far end not read | KILLED | KILLED |
| M3 ● | the undo leaves a junction's arm | KILLED | KILLED |
| M4 | the first of several seams, always | KILLED | KILLED |
| M5 | no far district at a vertex a lane made | KILLED | KILLED |
| M6 | the undo leaves the lengthened lines | KILLED | KILLED |
| M7 | a closed way keeps its first point | KILLED | survives: no town has one |
| M8 | a split edge's end read as it is now, not as it was | KILLED | survives: no lane of S8 there has both ends on one edge in that order |
| M9 | the undo leaves the portal | KILLED | KILLED |
| M10 | a way that ends beside a passing one ignored | KILLED | KILLED |
| M11 | a lane's line in the cut's direction | KILLED | KILLED |
| M12 | the arena's junction gains an arm | KILLED | KILLED |
| M13 | the planned spine asked last | KILLED | KILLED |
| M14 | a way of level 0 without a width a line | KILLED | survives: no town has a way of level 0 |

The towns column is integrated 1 to 4 where nothing else stands. 17 of 17 are killed on the hand town; the four faults the towns let
through are of shapes they do not hold.

**Refusals (J264, N-58).** Before = after: no standing source changed and nothing under `packages/*/src` or `bench/src` imports
`plan/`. S8 refused none of the 819 districts. `cutLane` refuses what `cutNet` refuses, and nothing of its own.

**Gates** (linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0; three workers; PLAT_FUZZ_SEED 2026122310; a
container restart between them, the logs kept). `install --frozen-lockfile`, `lint` (probe-red ok) and `build` exit 0 on the final
sources. NEAR at full strength (the item's two folders, `test/infill/plan`, `bench/test/plan-first`): 30 files, 246 / 246, exit 0;
`town.ts` was saved while its first file ran, so integrated with a river and the hand town were run again on the final source:
exit 0, the same counts. RELATED at 1000 over the two sources: 5 files (the new ones alone reach them), 60 / 60, exit 0. The tests under
`test/infill` that read sources from disk, at 1000: 5 files, 28 / 28, exit 0. SCANLINE

**For the session.**

* **N-s10-1 — the owns.** `M0-work.json` does not name the two folders of this round yet, so `landed -- M0-b-03` cannot claim
  them. They and `bench/manifest.json` are recorded under `build-M0-b-03-s10` with declared paths; once the owns stand, a
  re-landing of the item claims them.
* **N-s10-2 — left to the planner's round.** `cutLane` does not judge: the class floors, the needle and
  `portalGapBreach`'s reading (a second portal on a vertex, a portal inside another's gap) are read on the copy by its caller,
  who then takes the lane out. The copy holds all they need. A lane's class is not on a line either: the round's signature hands
  in widths alone, and step 10's continuation will need the classes of the ways.
* **N-s10-3 — a street longer than the district.** The lines at a far end are read because `spinePortals` reads them today.
  It moves a plan only by a street's `bounding` flag, or where the far end stands within a portal's gap of the district's
  outline; it is kept so that the two readings are equal.
