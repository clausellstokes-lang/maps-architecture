# check/M0-c-04-close-s10 — what is established so far (2026-12-25; the first seat of the lane)

## Read (for the CLEAN-ROOM row; ledger ids of this check: L-1400 on, C-0840 on)
plat/: docs/build/M0.md §3; packages/layout/src/growth/boundary.ts (header, unionField, ribbonField, stageBoundary, withPins),
mainRoads.ts (header, count, state, growthStart, routing, forkCourse, beyondEdge, forkStarts, markBeside, courses, commitRoads,
heldEnclosure, heldBoundary, mainRoadsStep, traceStep, runS5ab), capacity.ts (capacityStep), growth/index.ts (grep), siting/slice.ts
(stageA), siting/course.ts (calmCourse's contract), backbone/stage.ts (toEdge, frameEnds' header), prune.ts (grep: attractCm);
test/growth/s5ab/checks.ts (the roads' clauses, lines 140-222; grep of the ribbon and forked clauses), sitefix.ts, the titles of the
round's test files, s5cd/{seeds,city,prune}.test.ts in part; docs/build/checks/M0-c-04-notes.md section 'Hardening round S10'
(N-87 to N-98) AFTER the plan was written; choices C-0790 (first line), CLEAN-ROOM L-1330, landed/M0-c-04.json.
Outside plat/: the lane brief, docs/lane-events.log (the RESUME grep matched the builder lane's CHECKPOINT lines too: seen before
the plan, not used as a map), tools/session/near.sh, tools/test_budget.py, tools/machine_profile.py; of docs/validation/ only
ribbon-switch-2026-12-25/reds-j2-final.txt (named by the addendum); the builder's stores under
maps-scratch/waves/build-c04s10/ (near/, six/, census-*, probe/run.sh, probe/town.mts, probe/mut.py, list.txt, chain scripts)
— mut.py and the file names of mut/ were seen: its names before my plan (a listing), its text after.
Harness-injected: none used. No research/, captures/, reference/ or other validation file opened or listed.

## Gates on the tree (CONFIRMED, logs in D/gates/)
install --frozen-lockfile rc 0 ("Already up to date"); lint rc 0, probe-red quoted: `lint probe-red: tools/lint/fixtures/probe/zz-probe.ts:6 Math.pow ← plat/math-allowlist`
… 10 planted lines reported, `lint: 9 whole-tree checks`; build rc 0; scan rc 0: `scan: 120 hits (token 8, 3-gram 50, colour 0, file 0, list 62); 120 allowed, 0 unreviewed`;
landed:verify rc 0: `landed:verify flow-7 --item M0-c-04: ok (1 record)`. Record: owns boundary.ts, mainRoads.ts, test/growth/s5ab/; 33 files; appends CLEAN-ROOM L-1330 …
API frozen: growth/index.ts and src/index.ts export neither ribbonField nor forkCourse (grep 0): no index export added.

## Code against the four lines and the loan (PLAUSIBLE, by reading; the mutants and the census are the CONFIRMED side)
LINE 1 growthStart: field = fieldT(lattice, inwardCourses(slice) [route up to and with routeIndex] + s4.outward, slice.field.a, pull); state.outward kept; b1 keeps slice.field / levelSet. As asked.
LINE 2 forkStarts/forkCourse/courses: starts = entries of Routing.outsideSourceOf on primary/through ways, >= 6 000 cm along the main network from a vertex inside the edge (beyondEdge), >= 50 000 cm off the frame where any start is; price 0.87 x cm x least cost a cm at the node; left by VERTEX (placeOf(from.at)) for both kinds in an unwalled stage; beside = 3 steps, factor 3; twelve steps (stepsOf); calmCourse on every part, straight steps kept (innerMask, straight[0]); forked meets 'nowhere'; frameEnds/toEdge for the end; forked pick not pinned, not moved, bearing from the start. As asked. The readings of N-88 are RULED by the session.
LINE 3 ribbonField: as the line says clause by clause (road edge x 1/a; no edge in or out of the enclosure; water edges only on a road; sources = outside road nodes whose road neighbour is inside; enclosure at 0); heldBoundary: unwalled && lastWall != null -> ribbonField(state.field, state.enclosure, outward + stages' roads, stageA(site, k-1)), `ribbon: true`; T untouched.
LINE 4 mainRoadCount(..., before): perimeter of the outline of state.stages[lastWithLand-1].boundary; c of main ways on that outline, one place once. As asked.
LOAN capacity.ts: stageBoundary(ribbon ? b.source : state.field, …); grown keeps `ribbon` (also on grownFull). As asked.
NOTE-1 (hardening, test helper): checks.ts line 82 `(b.ribbon === true) === st.walled` calls a town WITHOUT any wall wrong (its unwalled stage is no ribbon); the bars run walled CITY towns only. Suggested: `b.ribbon === true` iff unwalled and a wall stands before.
NOTE-2 (the eased clause of checks.ts, lines 159-170; FORM judged): it lets through a course that ends (a) at its first rim node, or (b) at any node within 2 spacings of the frame with no rim node before it, each within 1.5 km of the rim node at its bearing. toEdge gives exactly: (a) the first rim node, or (b) the FIRST node of the closing run beside the frame (the node before it is not beside the frame). So the clause lets through more in (b): a course that stops anywhere along a run beside the border. Sharper clause, ready to lay:
    const beside = (i: number): boolean => { const q = lattice.points[i]; return Math.min(q.x - minX, maxX - q.x, q.y - minY, maxY - q.y) <= 2 * lattice.spacingCm; };
    const firstRim = r.nodes.findIndex((i) => lattice.rim[i] === 1);
    const atFirstRim = firstRim === r.nodes.length - 1;
    const atRunStart = firstRim === -1 && beside(rimEnd) && r.nodes.length >= 2 && !beside(r.nodes[r.nodes.length - 2]);
    const cut = (atFirstRim || atRunStart) && Math.hypot(endAt.x - lattice.points[atBearing].x, endAt.y - lattice.points[atBearing].y) <= 150_000;
  (a contrived escape, hardening M4: no failing line.)

## Probe (own, D/probe/town.mts) on flat CITY 1 (CONFIRMED)
n 13, c 8, 5 roads all forked from primary/through ways, along the network 65 to 721 m beyond the edge, 522 to 926 m off the frame, 0 crossings of the stage's outline, ends on the frame (0 cm), 0 m within 80 m of the wall beyond their first 60 m, no vertex left twice; ribbon mark on stage 3 alone; near100 0.81 at 105 ha; T at the end == fieldT(inward + S4 outward + every road) on every node; T as S5 began differs from S3's field on 12 667 nodes; stage 1's boundary is the slice's own objects; stage 1's edge and wall hashes equal the builder's base record (8fef30b8bc42 / f23a23f97951).

## Addendum (3), judged first (CONFIRMED; switch/*.zz, switch.py; mirror m3, each line switched off, the file restored and compared after each)
| variant | s5cd/seeds 2 / 3 / 6: plain.draws and [k, seeds, proposals, streets] of stage 3 | s5cd/prune seed 2 | s5cd/city seed 2 @400 ha |
| as landed | 59 / 48 / 59; [3,20,20,3] [3,19,19,4] [3,19,19,3] | way:82 cut 4.55 cm off the outline (nearest outline vertex 597 cm) | 8 street ends outside by 0.04 to 0.52 cm |
| LINE 1 off | 61 / 48 / 59 | the same | 5 ends, the most 21.74 cm |
| LINE 2 off (never forked) | 59 / 48 / 59 | the same | the same 8 |
| LINE 3 off (no ribbon; LINE 4 with it) | 25 / 2 / 21; [3,4,4,1] [3,1,1,0] [3,2,2,0] | green | green (0) |
| LINE 4 off | 59 / 48 / 59 | way:92, 4.55 cm | the same 8 |
| LINES 1 to 4 off | 27 / 2 / 21 — the base's own numbers (reds-j2-final.txt) | green | green |
| the loan off | 59 / 48 / 59 | the same | the same 8 |
The number of seeds.test.ts:156 is `plain.draws`, the draws the registered run takes from the growth stage's own streams; LINE 3 raises it (the ribbon holds 19 to 20
seeds for the collar's 5 / 1 / 2). city seed 2 and prune seed 2 are cuts within the 26 cm (2 x attractCm, prune.ts) of the edge: no street runs outside its stage; no failing line.
All lines off gives the base's numbers back: the switches stand for the base (no base mirror exists here, and the seat runs no git).

## Census, first 14 towns of the third (CONFIRMED; probe/sum.py prints the table)
Edges, walls, counts equal to the builder's after-store on 13 of 13 derived (one process against another: no nondeterminism seen); flat 8 on 240 ha refused
before and after alike (E_SELF_INTERSECT); 0 violations of the probe's clauses.

## The chain and what follows it
Running: `chain.sh` (chain.pid; part C = switch.py [done], census.sh third then own; then, once near.done stands, mut.py 0 2 in m1 and mut.py 1 2 in m2);
`near.sh` (near.pid; NEAR at full strength on the tree, seed in near/seed, then the scan tests at 1 000 -> scantests.rc, near.done);
`extra.sh` (extra.pid; waits for census-own.rc, then extra.py: zz-city2 on nine towns as landed and with the lines off -> extra/*.zz, extra.done).
All three are re-entrant: after a restart of the container run `bash near.sh`, then `bash chain.sh`, then `bash extra.sh` again (each skips what has its .rc / record).
Mirrors m1, m2, m3: sources equal to the tree's now (cmp); m3 holds four tracing copies test/growth/s5cd/zz-*.test.ts (mirror only). The tree was not touched but for
docs/build/checks/M0-c-04-s10.md (the verdict draft) and the lane log.
NEXT, in this order:
1. near.log / near.rc: every red against docs/validation/ribbon-switch-2026-12-25/reds-j2-final.txt (s5ab rows) and the brief's declared reds; the builder's N-96 expects seven base reds in s5ab
   (held x4, held-coarse relief-60 197, later-course relief-3000 11, later-towns the 240 ha town at seed 1) and the bars green. A red outside the lists: alone, one worker, PLAT_FUZZ_SEED=$(cat near/seed), then judged. scantests.rc 0.
2. mut/*.rc (44 own mutants, mut.py; `alive -` = survived every file of its list). For each survivor: equivalent (one line), or a stated promise without a test (J890: a MISSING TEST ALONE leaves the
   verdict standing; the test's text goes into the notes), or the source is wrong (a failing line; S17). The author's label never reclassifies. mut-0.rc and mut-1.rc must be 0 (a non-zero is a driver fault: read mut-<i>.log).
3. python3 probe/sum.py: refusals (third: the builder's base/after stores beside; own: none expected — a refused own town is derived again with the lines off in m3 before it is charged), violations (each read by hand), the figures.
4. extra/W0-as-landed.zz against W5-lines-off.zz: ZZCITY lines with more than 26 cm outside = a street outside its stage (a failing line unless M0-c-05 S9 is its carrier: the same town with the lines off shows it too).
5. The verdict in plat/docs/build/checks/M0-c-04-s10.md (replace the PENDING rows), the notes rows in checks/M0-c-04-notes.md (a section of the closing check of S10; NOTE-1, NOTE-2 above and what the survivors give),
   CLEAN-ROOM row L-1400 (the read list above), no choices row unless a choice was made; `corepack pnpm scan` again (0 unreviewed);
   corepack pnpm landed -- check-M0-c-04-s10 --lane check/M0-c-04-close-s10 --wave flow-7 --owns plat/docs/build/checks/M0-c-04-s10.md
   corepack pnpm landed -- check-M0-c-04-notes --lane check/M0-c-04-close-s10 --wave flow-7 --owns plat/docs/build/checks/M0-c-04-notes.md   (that record owns the notes file alone: read)
   delete m1, m2, m3 node_modules (literal paths); the LANDED line; the structured result.

## RE-ENTRY 1 (the lane's second seat, 2026-12-25 22:31 on) — what the chain gave, and what runs now
* NEAR full strength on the final bytes (seed 932209890): 28 files, 211 passed, 7 red, each in reds-j2-final.txt title for title (held x4, held-coarse relief-60 197,
  later-course relief-3000 11, later-towns the 240 ha town at seed 1). Two with other values than the base's: held 156 (601.67 for 602.39), later-course 11 (laid false for
  another reason; the base had laid true). scantests rc 0, 24 passed.
* Own mutants 45: 42 red, every one by an assertion of a test of the round (mut/*.log read), 3 ALIVE: L2n-forked-may-cross, L2s-forked-not-calmed, L2u-side-streets-start.
* sum.py: third 90 towns, refused 3 (flat 8, river 1, river 8 on 240 ha; the builder's base and after stores have the same three), own 40 refused 0; 87 of 87 equal to the
  builder's after-store; ONE clause hit: relief60 11 test=1 way:6 (stage 2, walled) ends 901 cm off the frame — read (probe/end.mts): its rim node 34 has water between it and
  the frame's line, frameEnds' two ends both meet the water face, and mainRoads.ts:1176 drops them exactly as backbone/stage.ts:422 does for S4's roads. S4's rule: a note.
* extra/ (the first chain) ran NO test: its -t matched nothing (17 skipped). Run again as surv/extra2 with -t 'streets in their stage'.
* surv/ (now): chainA = counters where each survivor would act (instr.py; behaviour unchanged) over the whole folder in m1 (bars.zz, rest.zz);
  chainB = L2s against later-towns whole (ALIVE: 9 passed, the one base red) then the probe on 31 towns with L2s (census-L2s/); chainC = extra2 in m3;
  chainD = L2s against every other file of NEAR (L2s-rest.json). Bars instrumented: ZZN 470 calls 0 meetings; ZZU 100 calls 0 side entries; ZZS 468 courses, 1 changed by calmCourse.
* After they end: restore check (instr-restore.rc, l2s-restore*.rc = 0; cmp m1 m2 m3 against the tree), verdict, notes rows N-99 on, CLEAN-ROOM L-1400, scan, the two records, LANDED.

## DONE (seat 2, 2026-12-25 23:35): verdict FAIL BY A MISSING TEST ALONE written and recorded (check-M0-c-04-s10, check-M0-c-04-notes; landed:verify ok for both and for M0-c-04);
notes N-99 – N-106; CLEAN-ROOM L-1400; scan 0 unreviewed; LANDED line written; mirrors m1 m2 m3 equal to the tree, node_modules deleted. 44 mutants (not 45: a miscount in two CHECKPOINT lines), 41 red.
