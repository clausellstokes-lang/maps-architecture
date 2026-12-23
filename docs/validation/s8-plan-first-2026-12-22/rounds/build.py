"""Writes the round files tools/session/compose_entry.py reads (<id>-<tag>.json), and composes each once as a check. Draft of child EY for the managing seat."""
import json, os, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__))
R = [
 {
  "id": "M0-b-03",
  "tag": "s10",
  "scan": "packages/layout/test/infill",
  "rows": "for the plan-first form of S8 (J824, J848): the first of its parts.",
  "this": "THIS ROUND: THREE LINES, the district's copy, the landing and the proof. IN THE DARK (J848): new files with their tests and no caller outside them; today's path runs the map and is the oracle; NO ROOT MOVES. DEPTHS (Q250): no pin, bar or fixture holds a plot depth or a number that follows from one; every depth is read from the table, and an expected value that depends on the cells is computed in the test from them. OWNS: by this round the new folders plat/packages/layout/src/infill/plan/ and plat/packages/layout/test/infill/plan/ (the session adds them to M0-b-03's owns). No file that M0-b-03 S9 touches is opened. It needs NEITHER M0-b-03 S9 NOR M0-a-09 S22 landed and can start at once.",
  "lines": [
   {
    "line": "LINE 1 - S8 READS THE ARENA AT EVERY STEP; A PLAN NEEDS ONE READING. There is no copy of a district that can be cut without a transaction.",
    "evidence": "docs/validation/s8-plan-first-2026-12-22/proto/world.ts (`World`, `extract`): 40 to 60 ms (fusion 3) and 85 to 115 ms (integrated 4) a CITY, all districts together.",
    "required_change": "SOURCE, plan/copy.ts: `readDistrict(plat, key, district, widths, seams)` gives plain arrays: vertices; half-edges with next and previous; per pair its LEVEL-1 rows of ordinal 0; the ways' whole lines with half-width and the state of their ends; the streets that leave each boundary vertex; the faces; the seams with their portals. A level-0 line (a shore, the frame) is not a line of the face's level. `split`, `cut` and their exact undo work on the copy alone. No arena slot decides an order: faces and ways are ordered by today's canonical keys. PIN: every ring, row and spoke read back equals the arena's on the registered fusion, integrated and river towns; 10^4 random split and cut sequences undone leave the copy equal, field for field; the arena's digest is untouched. MUTANTS: a level-0 row kept as a street; an undo that forgets a spoke."
   },
   {
    "line": "LINE 2 - A LANE'S END MUST LAND WHERE THE INSERTION WOULD PUT IT, or the writer moves or refuses it.",
    "evidence": "docs/validation/s8-plan-first-2026-12-22/proto/place.ts, plan1.ts `land` and `contact`; the kernel's `planAttraction` (insert/attractVertex.ts), `placePoint` (insert/placement.ts), `landEnd` and `planCut` (faces/common.ts). The refuter and the author found five rules missing one after another, each by a town that differed (README section 4).",
    "required_change": "SOURCE, plan/land.ts: (a) an end takes the nearest vertex within attractCm of the WHOLE copy, else the nearest edge; on none of the face's rings the cut is refused E_NOT_TWO_CROSSINGS; (b) on an edge it is placed by the kernel's placement rule with its fallback to the nearer end, the kernel's own number functions called, not copied; (c) two consecutive points of a lane within attractCm refuse the cut; (d) the contact rules of `planCut` on the face's rings. PIN, WITH THE KERNEL AS ORACLE: 10^5 ends and 10^4 whole cuts on the faces of the registered towns, on the stress faces (seed 13 curved 57 by name) and on river towns 2 and 23: the same landing, the same points, the same refusal as `planCut` in a dry run on the arena. MUTANTS: the search limited to the face's rings; the fallback made a refusal; (c) dropped."
   },
   {
    "line": "LINE 3 - A PLAN MUST BE PROVED BEFORE ANYONE WRITES IT.",
    "evidence": "docs/validation/s8-plan-first-2026-12-22/proto/check.ts: 31 to 58 ms a CITY; it found every bad plan of the drill and gave no false alarm on 146 towns.",
    "required_change": "SOURCE, plan/proof.ts: in integers, on a finished copy: every ring of the right sign, no half-edge on two rings, the faces' areas equal to the outline's, no two edges meeting off a shared vertex, no two consecutive points of a lane within attractCm, every new vertex and edge minEdge clear of what it does not meet, every face in one block. It names the lane where it can. PIN: one planted fault for each, each named; none reported on the copies of line 1 cut by random lawful cuts. MUTANTS: each test dropped."
   }
  ]
 },
 {
  "id": "M0-b-03",
  "tag": "s11",
  "scan": "packages/layout/test/infill",
  "rows": "for the plan-first form of S8 (J824, J848): the ladder on the copy.",
  "this": "THIS ROUND: THREE LINES. IN THE DARK (J848): new files with their tests and no caller outside them; today's path runs the map and is the oracle; NO ROOT MOVES. DEPTHS (Q250): no pin, bar or fixture holds a plot depth or a number that follows from one; every depth is read from the table, and an expected value that depends on the cells is computed in the test from them. OWNS: by this round the new folders plat/packages/layout/src/infill/plan/ and plat/packages/layout/test/infill/plan/ (the session adds them to M0-b-03's owns). No file that M0-b-03 S9 touches is opened. It DEPENDS on M0-b-03 S10; on M0-b-03 S9 LANDED (its rules are in the ladder this round is held against); and on M0-a-09 S22 LANDED for the exact edge: the plan calls `exactRegionOfRead(record, true)` of arr/kerb.ts with a record built from the copy (rings, edge spines, through spines). What that function still lacks: a type for the record without arena fields (`edges` and `seeds` are not read); the closing of necks (line 1). When M0-a-08's engine takes its place the call does not change. THE TOWNS NAMED in line 3's pin were found on the depth cells of version 1: the test hands those cells in by name, or looks its cases up on the cells that stand.",
  "lines": [
   {
    "line": "LINE 1 - THE LADDER RUNS ONLY IN THE ARENA.",
    "evidence": "docs/validation/s8-plan-first-2026-12-22/proto/plan1.ts, geo1.ts, pinch.ts; README sections 3 and 4.",
    "required_change": "SOURCE, plan/ladder.ts: the ladder of bentCutFabric.ts on the copy, the same rungs, judge, draws, counters and ids, S9's rules among them, `cut.kernelCalls` charged where the arena ladder charges it; the edge reader is an argument. plan/necks.ts: a neck of the edge of at most attractCm, measured to the exact foot, is closed, and a part under 2 m2 thinner than attractCm dropped; switched by an argument, OFF in the oracle's comparison. PIN: written by `insertChain` in a test, the level digest after S8 equals the arena ladder's on the exact edge (the kernel's read replaced in the test by `exactRead`), strict lineage order, necks off: fusion and integrated 1 to 12, river 1 to 24, 500 stress faces a kind, each of the three limits set low. Hand rings for the necks at 25, 26 and 27 cm. MUTANTS: a draw keyed by attempt + 1; the needle refusal charged; the inside test of a neck dropped."
   },
   {
    "line": "LINE 2 - TWO DISTRICTS SHARE A STREET, SO A PLAN IS NOT INDEPENDENT OF ITS NEIGHBOUR'S: a portal left by one lies in the other's gap.",
    "evidence": "Planned all at once, 4 of 32 districts (fusion 3) and 16 of 30 (integrated 4) clash and must be planned again. docs/validation/s8-plan-first-2026-12-22/proto/par.ts `wavesOf`, `inWaves`. In groups: no repeat, and no row of detail moves (README section 3).",
    "required_change": "SOURCE: the sentence of the amendment, section 4.6: districts in lineage order, each into the first group that holds no district it shares an outline vertex with; groups in order; a group planned from one arena state and written in lineage order. L_ref and the three work limits are read at the stage's entry. Nothing reads a worker's number, a clock or a slot. PIN: the root equal for the districts handed over in lineage order, reversed and shuffled; a hand town of three districts round one vertex gives three groups; two districts that share only a vertex are never in one group. MUTANTS: L_ref read at the group; sharing tested by edge only."
   },
   {
    "line": "LINE 3 - A BLOCK IS JUDGED BEFORE THE NET ROUND IT IS COMPLETE: a street that reaches its corner later changes its road edge.",
    "evidence": "docs/validation/runs-seed-router-2026-12-22/fusion-beyond-the-bound.json: 13 blocks on eight places, 0.9 to 35 m. With docs/validation/s8-plan-first-2026-12-22/proto/plan1.ts `settle` and par.ts's reading at the stage's end the drift is 0 on all eight.",
    "required_change": "SOURCE: a stopped block at one of whose corners a street has ended since it stopped is read again, once when its district's net is complete and once at the stage's end where a later group's lane reached it: its recorded edge and seed are those of the finished map. No new cut is made and no draw taken. A BLOCK SPLIT BY ITS OWN BACK LANE is not covered by the prototype: on integrated 10 and 17 and fusion 36 and 48 at CITY one half stands 0.8 to 1.4 m wider than the edge the block stopped on, probably because the back lane's end takes the round cap off a street that ended there. Find the cause first, then record for a split block the edges of its halves on the finished net. PIN: those four towns; fusion 23, 25, 83, 87, 92, 118 and integrated 38, 57 at CITY with `driftBeyond` 0; fusion 61 at the test size (a later group's lane). MUTANTS: the second reading dropped; the first dropped."
   }
  ]
 },
 {
  "id": "M0-b-03",
  "tag": "s12",
  "scan": "packages/layout/test/infill",
  "rows": "for the plan-first form of S8 (J824, J848): the write and the commit rung.",
  "this": "THIS ROUND: TWO LINES. IN THE DARK (J848): new files with their tests and no caller outside them; today's path runs the map and is the oracle; NO ROOT MOVES. DEPTHS (Q250): no pin, bar or fixture holds a plot depth or a number that follows from one; every depth is read from the table, and an expected value that depends on the cells is computed in the test from them. OWNS: by this round the new folders plat/packages/layout/src/infill/plan/ and plat/packages/layout/test/infill/plan/ (the session adds them to M0-b-03's owns). No file that M0-b-03 S9 touches is opened. It DEPENDS on M0-b-03 S11. SCOPE LOAN the session makes (Q257): M0-x-05's packages/testkit/src/ladders/{table,fixtures}.ts, src/invariants/ladders.ts and packages/testkit/test/ladders/, for line 2 alone.",
  "lines": [
   {
    "line": "LINE 1 - A LANE REFUSED AT THE WRITE HAS NO RUNG LEFT (J264, N-58; F-CUT's commit rung, amendment section 3).",
    "evidence": "docs/validation/s8-plan-first-2026-12-22/proto/stage.ts `handle`, check.ts `guarded`. With rule (c) of line 2 off, all refused districts end with the unchanged digest, in the serial and in the grouped form.",
    "required_change": "SOURCE: before a write the plan is PROVED (rings of positive area, exact tiling in integers, no two edges meeting off a vertex, no two lane points within attractCm, every new vertex and edge minEdge clear). A plan that fails the proof or the write is rolled back whole, the lane barred, the district planned again, at most 8 times, each use counted in the ladder report as `commit`; then the district is cut by today's form. A group whose batch is refused is written district by district. BAR: 0 uses on every registered family. PIN: a test-side fault that switches rule (c) off; one that refuses every plan of a district, which must end cut by today's form. MUTANTS: the bar list not handed on; the roll-back of one lane only."
   },
   {
    "line": "LINE 2 - THE NEW RUNG NEEDS ITS ROW AND ITS FORCED FIXTURE (Q257), or two coverage tests go red.",
    "evidence": "packages/testkit/src/ladders/table.ts, the F-CUT rows; README section 4: with rule (c) of the landing off, fusion 3 at CITY refuses lanes in districts 1cjkxbz67mrwc, 1ddgq9j6m2wcf and 3332y4axvnxt2.",
    "required_change": "THE ROW: `built('F-CUT', 'S8', 'the commit rung: a planned lane refused by the proof or at the write is barred and its district planned again', 'commit', 'cut/commit')`. No lawful input is known to reach the rung (0 on 146 towns), so the fixture FORCES it: a stress-size face planned with a test-side fault that lets two lane points stand 25 cm apart; the rung is used once, the district is whole and its digest equals the fault-free plan's. The three districts above are the CITY cases, for the notes, not for a test: they move with the depths (Q250). MUTANT: the rung used and not reported."
   }
  ]
 },
 {
  "id": "M0-a-07",
  "tag": "s2",
  "scan": "packages/kernel/test/faces",
  "rows": "for the plan-first form of S8 (J824; the design amendment's section 2, `loadSubdivision`).",
  "this": "THIS ROUND: TWO LINES. IN THE DARK (J848): new files with their tests and no caller outside them; today's path runs the map and is the oracle; NO ROOT MOVES. DEPTHS (Q250): no pin, bar or fixture holds a plot depth or a number that follows from one; every depth is read from the table, and an expected value that depends on the cells is computed in the test from them. OWNS: plat/packages/kernel/src/faces/ and plat/packages/kernel/test/faces/, one new file `loadSubdivision.ts` with its test; the export through the barrel and the façade is the session's, at the switch. It needs nothing landed and can start at once: its input is a plain record of its own, and its tests build it from arenas that `splitFace` has cut.",
  "lines": [
   {
    "line": "LINE 1 - A PLANNER THAT KNOWS ITS FACES STILL PAYS FOR THE ROUTER. `insertChain` finds again what the plan already holds; the write is 2.6 to 3.1 s of S8's 4.8 to 5.7 s.",
    "evidence": "docs/validation/s8-plan-first-2026-12-22/proto/load.ts; README section 2: with it the write takes 0.9 to 1.3 s in one batch a district, 0.5 to 0.7 s in one batch a group. The level digest equals `insertChain`'s on 40 towns and 3 240 stress districts.",
    "required_change": "SOURCE, faces/: `loadSubdivision(tx, plan)`: a sub-division of whole L1 faces as plain arrays (new vertices, edge pairs with their rows, next links, faces with their rings, splits of standing edges in order) is spliced in: vertices, pairs, links, rows, faces, index items and the journal, exactly the records `insertChain` and `splitFace` would leave. Only the far side of a split outline edge reads the arena. Its work is charged per record written. PIN: `insertChain` as the oracle, level digest for level digest, on planned faces with holes, slits, spurs and split coarse edges; undo restores the arena bit for bit; the whole-arena checks after 10^3 loads. MUTANTS: the far face not re-indexed; a split edge's handle end swapped; a row of a split edge not copied."
   },
   {
    "line": "LINE 2 - THE DOOR SKIPS THE INSERTION'S CHECKS, SO IT MUST PROVE ITS INPUT. Two lane points 25 to 26 cm apart are refused by `insertChain` and were written by the prototype's first loader without a word (review.md finding 5).",
    "evidence": "docs/validation/s8-plan-first-2026-12-22/proto/check.ts: 27 to 48 ms a city. The commit's own clearance check sees less: only what stands under minEdge.",
    "required_change": "SOURCE: before a record is written the door refuses, typed and naming the edge, a plan with a ring of the wrong sign, a half-edge on two rings, areas that do not sum to the outline's, two edges that meet off a shared vertex, a new vertex or edge nearer than minEdge to what it does not meet, two consecutive new points of one chain within attractCm, or an outline that no longer stands in the arena as it was read. All in integers. PIN: one planted fault for each, each refused with its own code and the arena untouched; 0 refusals on every lawful plan of line 1. MUTANTS: each test dropped."
   }
  ]
 },
 {
  "id": "M0-b-02",
  "tag": "s4",
  "scan": "packages/layout/test/infill",
  "rows": "for the plan-first form of S8 (J824): the planner's own cost, once no kernel call hides it.",
  "this": "THIS ROUND: ONE LINE. OWNS: plat/packages/layout/src/infill/planner.ts, sides.ts and plat/packages/layout/test/infill/planner/. It DEPENDS on M0-b-02 S3 and may run beside every other round of this set (no shared file). It takes the place of item 988's per-visit caches, which the plan-first form makes moot. It edits the served planner and gives the same bits: NO ROOT MOVES, so it lands by itself. No pin holds a plot depth (Q250).",
  "lines": [
   {
    "line": "LINE 1 - THE PLANNER ALLOCATES AN OBJECT PER POINT AND SCANS EVERY RING PER QUESTION. Planning is 1.2 to 1.4 s of a warm CITY.",
    "evidence": "docs/validation/s8-plan-first-2026-12-22/proto/planner2.ts, sides2.ts, fast2.ts: the same statements on scalars and flat arrays, the same answer to the last bit; `lengthAtKept` alone (a portal's place along its street, kept while the street's points stand) took a fifth off integrated 4's plan.",
    "required_change": "SOURCE: the inner loops of `planCut` and of the side runs on scalars, in the same order of operations, so that every double is the same; a portal's length along its street kept per line. Nothing is rounded, reordered or skipped by a tolerance. PIN: old against new, bit for bit, on 10^5 faces of the M0 (b) set and on the reads of two CITY towns; the functions' signatures unchanged. MUTANTS: a sum's order swapped; a kept length not dropped when the street is split. COST, reported: the plan's time before and after."
   }
  ]
 },
 {
  "id": "M0-d-04",
  "tag": "s6",
  "scan": "packages/kernel/test/digest",
  "rows": "for the plan-first form of S8 (J824): what is left of the write is mostly the digest.",
  "this": "THIS ROUND: ONE LINE. OWNS: plat/packages/kernel/src/digest/, plat/packages/kernel/test/digest/, plat/packages/model/src/digest/ and plat/packages/model/test/digest/. It may run beside every other round of this set. It follows M0-d-04 S5 (Q245). NO SHIFT: every root identical.",
  "lines": [
   {
    "line": "LINE 1 - THE LEVEL DIGEST'S UPKEEP IS 13 TO 19 % OF S8 IN THE PLAN-FIRST FORM, more than half of the write.",
    "evidence": "Profile of the proposed form, warm: `updateLevelDigests` and the listener 13.3 % (fusion 3) and 19.3 % (integrated 4) of the stage (README section 7). One batch a group instead of one a district cut the write from 0.87 to 0.52 s and from 1.32 to 0.70 s: the cost follows the number of commits as well as the records.",
    "required_change": "FIRST a profile on the round's base that names where the time goes (sets built per dirty face, strings per item, repeated ring walks). THEN the same digest with less work, in one of two forms, the seat to say which and why: (a) the update's own loops on slots instead of string keys; (b) the changes of several commits of one stage folded into one update, read at the stage's end or at the first read of the digest. The root at every point where it can be read is identical. PIN: the recomputed digest as the oracle after every batch of the existing fuzz; the roots of the registered towns. MUTANT: a face removed and made again within one fold. BAR: the digest at most 150 ms of S8 at CITY, cold, on the idle cloud box; a miss is reported with the profile."
   }
  ]
 },
 {
  "id": "M0-b-03",
  "tag": "s13",
  "scan": "packages/layout/test/infill",
  "rows": "for the plan-first form of S8 (J824, J827, J848): the switch, landed inside the one change.",
  "this": "THIS ROUND: ONE LINE, the last. It DEPENDS on M0-b-03 S10, S11 and S12, on M0-a-07 S2, and is landed by the session TOGETHER with the engine's, S5's and S9's switches (M0-a-09 S23) and the new depth cells (Q250): one gate, one judgement. OWNS as M0-b-03 S9 left them, with plan/.",
  "lines": [
   {
    "line": "LINE 1 - THE MAP STILL COMES FROM THE ARENA LADDER.",
    "evidence": "README sections 2 and 3; the owner's yes of 2026-12-22 (J848): one time.",
    "required_change": "SOURCE, stage.ts and index.ts: S8 calls the plan in groups, necks closed, through the runner's batch door, one batch a group, written by the loader; the arena ladder stays as the last resort of the commit rung and as the tests' oracle, called by nothing else. The batch keeps today's block-floor expectation and work limit. RE-RECORDED once, by name: the goldens and roots the switch moves, and with the new cells every number this item's older tests hold. BARS, on the merged tree: S8 at CITY at most 5 s, cold, on the idle cloud box; the refusal census unchanged; 0 uses of the commit rung on the registered families; the gate's statistics inside their bands; `driftBeyond` and `beyond` 0 with S9 on the same regions; the detail table (J827) over 240 paired CITY towns against the arena ladder ON THE SAME CELLS: no row down by more than 2 %, sharp bends and alleys judged there for the first time on a sample that settles them."
   }
  ]
 }
]
for r in R:
    f = f"{H}/{r['id']}-{r['tag']}.json"
    with open(f, 'w') as o: o.write(json.dumps(r, indent=1, ensure_ascii=False) + '\n')
    if len(sys.argv) > 1: subprocess.run([sys.executable, sys.argv[1], f, '--out', '/dev/null'], check=True)
    print(r['id'], r['tag'], len(r['lines']), 'line(s)')
