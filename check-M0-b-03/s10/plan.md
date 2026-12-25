# check/M0-b-03-close-s10 — the closing checker's own plan (written before the author's S10 notes were opened)

Lane: check/M0-b-03-close-s10. Item M0-b-03, hardening round S10 (one line: LINE 1, the kernel's net knows no street).
Scratch: /home/user/maps-scratch/waves/check-M0-b-03/s10 (D). Mirror: D/mirror (a tar copy of plat/, install 0, build 0).

## What I read before planning (no author notes)
- the brief; plat/docs/build/M0.md section 3; the item's entry in M0-work.json
- src/infill/plan/{parts,town}.ts whole; test/infill/plan/town.test.ts whole; bench/test/plan-first/* whole
- the oracles: portals.ts (chainRuns, kerbPortals, spineSeam, waysAt, spinePortals, portalWaysAt), bentCutFabric.ts
  (junctionAt, portalSeam, portalSeamAt), kernel arr/kerb.ts junctionEnd, kernel arena/resolve.ts edgeRuns (the run rule)

## LINE 1 — what my evidence must show
1. SOURCE: readDistrict(plat, key, district, widths, seams, parts) present with that signature; gives net + lines
   (half-width, end state) + seams with portals + junction rows + far district; cutLane adds line/junctions/portals;
   undoLane takes them back with the net's cut.   -> read (done), tsc build, hand test green.
2. Which rows are lines: level-1 way rows of ordinal 0; a level-0 row only where a way with a width; shore/frame no line.
3. PIN on fusion and integrated 1..12, each also with river, district by district, copy read at the district's turn by
   a wrapper of tx (plant; S8 stage replaced), widths/seams = stage input + each earlier PartitionResult.
   -> read (done: support.ts watchTown/turn), my own NEAR run green, and the tallies of my own logs (AN EMPTY PASS IS NO
   PASS: districts, lanes, seams, portals compared; the stops by kind and district).
4. Lanes of the batch cut on the copy in order give the rings, junction rows and portals of the committed arena.
5. 10^3 random sequences undone leave the copy equal (tally.sequences >= 1000 per file; the layout fuzz).
6. MUTANTS named by the line: a level-0 shore kept as a street; a portal of a neighbour's lane missed; an undo that
   leaves a junction's arm — each killed by a pin of the round (hand test and/or town test).

## Mutants (targeted; D/mutants.py holds the table; each on the mirror's town.ts, restored after)
Each runs against the layout hand test (packages/layout/test/infill/plan/town.test.ts). Every mutant that SURVIVES the
hand test, and the three the line names (and a few aimed at the town pin itself), also runs against the town pin:
bench/test/plan-first/town-integrated{,-river}.test.ts -t 'seed [1-3]$'.
See D/mutants.py for ids and the promise each aims at.

## Probes of my own (in the mirror only; nothing written into the tree)
- P1 OTHER SEEDS: the town pin on seeds the author did not name (integrated 13..18, flat and river; fusion 13..15 river):
  a difference there is a wrong result on an honest input. File D/mirror/bench/test/plan-first/zz-probe-seeds.test.ts.
- P2 CLOSED WAY, both orientations and a start that moves: my own hand fixture (a ring way read clockwise and
  counter-clockwise in input order; a slit that lands lower-left of the start and one that lands after it), copy vs
  chainRuns of an arena with the same cut. File D/mirror/packages/layout/test/infill/plan/zz-probe-ring.test.ts.
  REASON: edgeRuns' ring rule (lowest-leftmost, counter-clockwise) against `lengthened`'s rotation.
- P3 (reasoned, a notes row unless it bites on an honest town): a LOOP hanging off a branch vertex of the way's own edge
  set starts at the branch vertex in the arena, first step to the smaller neighbour; `lengthened` treats every closed
  run as a ring (would rotate the start to a new lower vertex, never flips). Contrived (a way chain that meets itself).
- P4 EMPTY-PASS guard of the pin: mutants on the HARNESS (spy records nothing; replay skipped) must turn the town test red.

## Gates (tree)
install --frozen-lockfile; lint (probe-red quoted); build; landed:verify -- flow-7 --item M0-b-03; scan (0 unreviewed);
NEAR full strength (near.sh, 3 processes): packages/layout/test/infill/fabric packages/layout/test/infill/plan
packages/testkit/test/layout/infill-fabric bench/test/plan-first; RELATED@1000 over plan/parts.ts and plan/town.ts
(list collected once; chunks of 12; one recorded seed); SCAN TESTS (J812): the files of packages/layout/test/infill that
read sources from disk, at PLAT_FUZZ_RUNS=1000, one run.

## Refusal census (J264 / N-58)
The round is in the dark: 11 files created, 0 changed (landed record build-M0-b-03-s10). So the census of the item's
registered families cannot move by construction; I verify (a) no file of packages/layout/src outside infill/plan/ and no
kernel source differs from what the item's record M0-b-03.json hashes / nothing imports plan/ outside its tests (grep),
and (b) re-measure by the NEAR run itself (the families' own tests carry their refusal caps) — and quote the author's
before/after figure against mine only after planning.
The copy's own refusals: cutLane refuses as cutNet does (the four NAMED kinds Q284 and the slip Q283): counted by kind
and district from the town logs ("stopped").

---
# STATE AT HAND-OFF (written by the first seat of the lane before it returned "waiting")

## Done, with the files that hold it
- machine check: `linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib`, Node v24.12.0, budget 3.
- gates on the tree, all exit 0: `gates/{install,lint,build,verify-item,verify-s10,verify-notes,scan}.{log,rc}`
  (quotes already in the verdict draft). `corepack pnpm scan` must be run AGAIN at the end, after the seat's own text
  (verdict, notes rows, ledger row) is written: 0 unreviewed is the bar; reword own text if not.
- mirror `mirror/` built (`mirror-install.rc` 0, `mirror-build.rc` 0); isolation checked (no absolute link; @plat/kernel
  resolves inside the mirror).
- mutants: `mutants.py` (43: 41 on plan/town.ts, H1 on spy.ts, H2 on support.ts; `python3 mutants.py list`).
  Hand test sweep finished: `mut/<id>.hand.rc` (1 = killed). 32 killed; survivors K1d K1e K2c K4b K6b K8b K8f K8h K8i.
  `mut/restore-hand.txt`: restored, mirror == tree.
- timing (informative only): hand test 6 s; one town (integrated river seed 1) 43 s.
- RELATED's own list collected once: `related/files` (5 files). Scan-test list: `scans/files` (5 files).
- seed of NEAR and RELATED: 731906 (`seed`).
- verdict draft: plat/docs/build/checks/M0-b-03-s10.md (every open row marked PENDING <log>).

## The chain (chain.sh; chain.pid; chain.log; it appends its own CHECKPOINT line after each stage)
A  p1/{integrated-river,integrated,fusion-river,fusion}.{log,json,rc}   probe P1: the town pin on seeds 13-18 / 13-16
B  near-towns/town-{integrated-river,integrated,fusion-river,fusion}.{log,json,rc}   NEAR, tree, full strength
C  near.rc, near.log, near/ (near.sh's jobs)                           NEAR, the item's other three folders
D  scans/scans.{log,json,rc}                                            the J812 scan tests at 1000
E  mut/<id>.town-flat.{log,rc}, mut/<id>.town-river.{log,rc}, mut/<id>.town.rc ("flat river"; non-zero = killed),
   mut/restore-town.txt                                                 survivors + K1a K1c K2a K3a + H1 H2 on the towns
F  census/{integrated-river,integrated,fusion-river,fusion}.{log,rc}    probe census (lines `CENSUS TOTAL …`)
G  related/chunk-00.{log,json,rc}                                       RELATED@1000
last: chain.done

## NEXT (the seat that continues; REUSE every log that has its .rc, never re-run it)
1. Read every .rc. A red that is not on the head's declared list: re-run ALONE at one worker, same seed (731906), before
   judging. Sum NEAR: near-towns/*.json + near.log's `near rc=` line (files, tests passed/failed).
2. From near-towns/*.log take each file's `plan-first <kind>: {tally}; stopped [...]` line: districts, replayed, lanes,
   seams, portals, sequences; the stops by kind and district (Q283/Q284) -> the verdict's EMPTY PASS row and the notes.
   Same from p1/*.log (`P1 … seed N: {tally}; stopped …; wrong N`).
3. Mutant table: fill the towns column from mut/<id>.town.rc. H1 and H2 MUST be red (else the pin can pass empty: a
   blocker on LINE 1). K1a K2a K3a expected red; K1c the builder says survives the towns (the hand pin holds it).
4. Judge every survivor of BOTH pins myself (see 'Findings so far').
5. Census: `grep "CENSUS TOTAL" census/*.log` -> the P3 notes row (how many loops / multi-run ways / shared starts).
6. Final greps on the round's eleven files: `TODO|\.skip|\.only|it\.todo` (none expected).
7. Write: the verdict (replace PENDING rows; verdict line), notes section 'Hardening round S10 — the closing check's
   notes' in checks/M0-b-03-notes.md (table id | observation | suggested handling | milestone; ids S10-1…), the
   CLEAN-ROOM row (next free L- id; after L-0949 at hand-off time), then `corepack pnpm scan` (0 unreviewed), then
   `corepack pnpm landed -- check-M0-b-03-s10 --lane check/M0-b-03-close-s10 --wave flow-7 --owns plat/docs/build/checks/M0-b-03-s10.md`
   and `corepack pnpm landed -- check-M0-b-03-notes --lane check/M0-b-03-close-s10 --wave flow-7 --owns plat/docs/build/checks/M0-b-03-notes.md`
   (the record check-M0-b-03-notes owns only the notes file today: read its `owns` again first, J826).
   NOTE: the builder's record build-M0-b-03-notes hashes the notes file; appending to it makes that record's hash
   stale — this is the usual order (a later change is another seat's, C-0104 (b)); say so in the result.
8. Delete mirror/node_modules; LANDED line; structured result.

## My CLEAN-ROOM row — what this lane read (first seat)
the brief; plat/docs/build/M0.md §3; the item in M0-work.json; plan/parts.ts, plan/town.ts, test/infill/plan/town.test.ts,
bench/test/plan-first/* whole; packages/layout/src/infill/portals.ts (chainRuns … portalWaysAt), bentCutFabric.ts
(junctionAt, portalSeam, portalSeamAt) in part; kernel arr/kerb.ts junctionEnd, arena/resolve.ts edgeRuns, faces/net.ts
(the NetSplit and FaceNet heads, by grep); bench/src/fusion/runs.ts derive (in part); bench/manifest.json;
tools/session/near.sh; checks/M0-b-03-notes.md 'Hardening round S10' (after planning) and the S7 closing notes' head;
checks/M0-b-03-s8.md head; choices C-0559; CLEAN-ROOM L-0949; landed records build-M0-b-03-s10, check-/build-M0-b-03-notes
(heads); tools/landed/landed.mjs by grep ('removed'); docs/lane-events.log for the item's s10 lines.
NOT opened: docs/validation/ (nothing, not even the files the entry permits), the builder's scratch
waves/build-M0-b-03-s10, any selfcheck-* folder. Harness-injected context: none used.

## Findings so far (draft notes rows; none a blocker as it stands)
- S10-a (M4): `lengthened` treats every closed run as a RING (start at the lowest point, direction kept). The arena's
  rule for a LOOP hanging off a branch vertex of the way's own edges (resolve.ts edgeRuns: starts at the branch vertex,
  first step to the smaller neighbour) differs: a lane's vertex put beside the branch vertex, smaller than the present
  first neighbour, turns the loop in the arena and not on the copy; a lower vertex elsewhere would move the copy's start
  off the branch vertex. Reasoned, not run (PLAUSIBLE). Needs a way that meets itself; census F says how many exist.
  Handling: detect (a closed run whose first point another run of the way touches) and re-derive by the arena's rule, or
  assert; a hand case.
- S10-b (M4): `junctionAmong` counts a row once per ROW, kerb.ts `junctionEnd` once per EDGE (a Set per edge): the same
  unless one edge carries the same (role, entity) at ordinal 0 twice — it cannot (a row key is unique on an edge). Equivalent; no row needed unless a survivor shows otherwise.
- S10-c (for the session, not a blocker): L-0949 discloses that the builder listed the brief's named folder
  docs/validation/s8-plan-first-2026-12-22/ and so saw the file NAMES of its `look/` (none opened). Rule (8) of the
  round says "nothing else … is opened, listed or searched"; the folder is the managing seat's own diagnosis of plat/,
  not reference corpus, and the row discloses it. The seat judges it no breach of §17.1 (1); the session may rule.
- S10-d (session, N-s10-1 of the builder): M0-work.json's owns of M0-b-03 do not name packages/layout/src/infill/plan/,
  test/infill/plan/ or bench/test/plan-first/ yet; the eleven files are attributed by build-M0-b-03-s10 (declared
  owns), verify ok. The brief says the session adds the folders: until then `landed -- M0-b-03` cannot claim them.
- survivors of the hand test (judge after E):
  K1d — way rows of ordinal ≥ 1: no writer of such a row found under packages/*/src (grep `role: 'way'` with ordinal:
  none) -> equivalent on every input the pipeline makes; a hand case with an ordinal-1 row would pin the clause (M4).
  K1e — a non-way level-1 row of ordinal ≥ 1 (enceinte strips carry ordinals) passing a line's end: the towns are
  walled (30 ha) and may kill it; if not, a hand case (M4).
  K2c — a line held by two seams with a portal in the second: the hand town has way:north in three seams but no portal
  there; towns have twoSeamLines > 0 and should kill.
  K4b — a non-way level-1 row that merely ENDS at a line's end; towns may kill.
  K6b — a way of several runs sharing a first point, one lengthened at its first edge; census F (`sharedStart`).
  K8b — the lane's half-width: the towns' `lanesAgree` and 'the half-width of' compare it; expected red there.
  K8f — every seam held: the towns' 'the seams' comparison expected red.
  K8h — a far district of several faces: towns expected red (seamByFarSide > 0).
  K8i — a portal of a seam of the line standing on ANOTHER line of that seam: towns expected red (integrated).

---
# FINISHED (re-entry 1, the lane's second seat): verdict PASS, LANDED line written. Follow-up evidence of this seat:
diff/ (instrument.py, the differential run of the town pin over 48 towns, shapes-*.log: the hand shapes pristine and under
K4b, K8i, K1e), mut/K1c.town-fusion-river.log, gates/scan-final.log, gates/verify-final-*.log, gates/verify-last-*.log.
