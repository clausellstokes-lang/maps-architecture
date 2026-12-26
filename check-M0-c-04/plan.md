# check/M0-c-04-close-s14 — probe plan (written before any of the builder's account was opened)

Read so far: brief; growth/mainRoads.ts whole; siting/bank.ts whole; boundary.ts stageBoundary/withPins; capacity.ts loan (l.442);
route.ts routeGraph; test later-bank.test.ts.

## Judge first (addendum (3))
- walledField + heldBoundary: second edge nearer the bank than its rule for another cause than the shared bank? no-river town byte-identical?
- beyondLongBridges: which nodes it closes; long + short to one bank; only way over is long.
- mainRoadCount: share of the front on the stage's own contour.
Evidence: own census (40 towns: river / relief-60 CITY, default) with invariants read from the state (probe/census.mts):
 I1 later walled stage: no selected dry node off the own bank, no selected wet node of a bounding river; outline never meets a bounding ring;
 I2 its wall line never meets / lies in a bounding ring; I3 its S5b roads: no node off the own bank, no point in a bounding ring;
 I4 gates: n == gatesByWater(gateCount(land), frontShare(own contour)); no pick's outside node closed;
 I5 last stage: no selected node on the quay strip (own, outside enclosure, <60 m of river and of last wall); longBridges vs far land;
 I6 refusals with code and class; I7 bankLater null: digest equal to the base's (builder's dig-base.txt is the only base side on disk; tree side mine).
Made towns (later-bank.test's `town`): long+short bridge to one bank; only-long; short only.

## Mutants (targeted; each against s5ab later-*.test.ts, held*.test.ts, growth.test.ts, s5cd capacity/reach)
LINE 1: L1a T handed on (heldBoundary walled: state.field always); L1b first wall's quay for the second (quayCm(site,1,..));
 L1c roads left out of the search (fieldT(view, [], ..)); L1d wall before it not handed in `apart`; L1e rivers not handed in `apart`;
 L1f held not handed to walledView; L1g held node's room left at walledView's (no max with off); L1h 1/a dropped (a=1);
 L1i apart of the wall before: always the two strips; L1j growthStart field: slice.field; L1k river's apart cm inner strip for outer;
 L1m enclosureCm2 from held (not state.enclosure).
LINE 2: L2a reduction by stage 1's share; L2b front left to the picks (isClosed dropped); L2c no reduction; L2d reduction whatever the share;
 L2e isClosed asked of the inside node u.
LINE 3: L3a quay's edges shut; L3b strip along the whole river (wall clause dropped); L3c strip 30 m (quay alone); L3d enclosure's nodes closed too;
 L3e closed nodes and river no rim; L3g TOWN_BEYOND_CM 32 000; L3h a deck no road takes counts by its length; L3i long nodes not closed;
 L3j longBridges not reported; L3k loan dropped (capacity.ts state.field); L3l unwalled branch reads T's lattice; L3m room alone (water not set);
 L3n water alone (room not set); L3o quay of stage 1 for the last wall's.
A survivor on a stated promise that I do not find equivalent = MISSING TEST (addendum (4)) unless the source is wrong too.

## Gates
install --frozen-lockfile, lint (probe-red quoted), build, scan (0 unreviewed), landed:verify flow-7 --item M0-c-04 (and M0-c-05, build-M0-c-04-notes);
NEAR full: near.sh over s5ab/{later-bank,later-course,later-gates,later-towns,held,held-coarse,held-unit,growth} + s5cd/{capacity,reach};
scan tests of growth at 1000; the rest read from the builder's near10/ and nears5ab/.
## Design reading
ARCHITECTURE.md §4.2 S3 (4),(6),(7); §4.4 S5a Barrier closure, Water and the waterfront, Between stages; S5b — sentences that now say something else (text for the session).

# STATE AT THE HAND-OFF (seat 1, 2026-12-26 ~01:55 UTC) — for the fresh seat of this lane

Everything below is on disk under /home/user/maps-scratch/waves/check-M0-c-04/ (D). REUSE every log that has its .rc; run nothing again.

## Done (seat 1)
- Gates in the tree, all exit 0: g-install, g-lint (probe-red ok), g-build, g-scan (0 unreviewed), g-verify-c04 / -c05 / -notes (landed:verify flow-7 ok). Quoted in the verdict draft.
- Own census, 164 towns, final bytes: c/r-*.jsonl; `python3 D/an.py` prints every figure (refusals 4 = the three ruled + S18's relief-60 25 at 110 m; 59 of 59 no-bank towns
  byte-identical to the base by digest; 50 later walls, 64 last stages; all invariants as in the verdict draft's table (0)). Edge probe: e/r-*.jsonl (42 towns).
- FAULT-FIRST and FIRST-JUDGED lines are in docs/lane-events.log (do not write them again).
- The design's sections read (§4.2 S3 (4), (6), (7); §4.4 S5a Boundary, Barrier closure, Water and the waterfront, Between stages; S5b): the sentences are N-95 of D/notes-draft.md.
- Verdict draft: plat/docs/build/checks/M0-c-04-s14.md (rows PENDING <log>). Notes draft: D/notes-draft.md (NOT yet in the tree's notes file; append it at the end of
  plat/docs/build/checks/M0-c-04-notes.md with @VERDICT@ and @MUTANTS@ filled in).

## Running (two chains; a waiter watches D/w2/chain.done)
- D/chain.sh (pid D/chain.pid): mutants stage A (mut/<id>.log, .rc; `later-bank.test.ts`, one worker, --bail=1, mirrors m1..m3) → NEAR full by tools/session/near.sh on the TREE
  (D/near/, D/near.out, D/near.rc; the ten files of the addendum's (8)) → the scan tests of test/growth at 1000 (D/scans.files, scans.log, scans.rc) → D/chain.done.
- D/w2/chain.sh (pid D/w2/chain.pid): waits for D/chain.done → second own census, 78 towns, centre moved to a river, seeds 46..58 (c2/r-*.jsonl; `python3 D/an2.py`) →
  mutants stage B (every stage-A survivor against the other nine near files: mut/<id>.B.log, .B.rc; D/mutB.list names them) → D/w2/chain.done.
- `python3 D/fin.py` prints the mutant table (id, stage A, the first red test, stage B), NEAR's summary and the scan tests' end.

## The mutant table (stage A so far; `base` = the mirror unchanged: 23 passed, exit 0, 264 s)
KILLED at the hand-off (rc 1, each by a test of its line in later-bank.test.ts): L1a, L1b (the made town 'both edges on one bank…'), L1c, L1h ('the field is T's twin…'),
L1d, L1e, L1i, L1k ('the later wall's course keeps 15 m off the river…'), L1f, L1g ('no town between…'), L1j, L2b, L2c ('the made town: seven gates for eight…'), L2e, L3c.
Still to come: L2a, L2d, L3a, L3b, L3d, L3e, L3f, L3p, L3g, L3g2, L3h, L3i, L3j, L3k, L3l, L3m, L3n, L3o, L3q, L3t (what each is: D/mut.py and the plan above).
EXPECTED BY SEAT 1 TO LIVE, to be judged (equivalent, or a missing test): L3t (`bank.own[i] === 1` dropped from the quay strip: equivalent on the made 60 m river, where no
far-bank node stands within 60 m of the wall; NOT equivalent by a bounding river narrower than about 45 m — then 'the own … nodes' of LINE 3 is a promise no test holds:
MISSING TEST ALONE, its text to be written whole into the notes: a made town with `w: 2_500`, limit 20, the far bank's nodes within 60 m of the last wall stay open
(`lattice.room[i] === Infinity`, `water` as the slice's) and the far land is 0.5 ha or more); L3f / L3p alone (the river's rim or the closed nodes' rim: either may be enough
for the pocket's pin — if one lives and L3e (both) dies, it is equivalent in the pin's town only where the quay always touches the river; judge by reading `fillPockets`).
A survivor on a stated promise that is not equivalent: the verdict's first words are 'MISSING TEST ALONE' if the source is right (it is, by the census), and no further round (J890).

## What the fresh seat does (in this order)
1. `python3 D/fin.py`; `python3 D/an2.py` (the second census: refusals among 78 own towns — a refused town the notes do not name is weighed under the addendum's (4): compare its
   code and text with the three ruled classes ('E_SELF_INTERSECT' of stage 2's trace at the shared bank; 'E_INVARIANT layStrips … beyond the frame'); there is NO base on this machine,
   so say what cannot be compared; the invariants I1 – I5 as an.py prints them).
2. NEAR's reds (near.out, one line a red) against (a) the builder's full-strength store /home/user/maps-scratch/waves/build-M0-c-04-fix-s14/nf.out (28 reds, 26 the base's; N-93) and
   (b) docs/validation/walls-at-rivers-2026-12-25/reds-after-s14.txt (10 draws, marks = W N; the file the addendum's (7) names — open nothing else in that folder) and the head's declared
   reds of the brief (Q229: s5cd/growth is not in NEAR; Q296 trim is not in NEAR). A red outside those lists: run it again ALONE at one worker with near/seed's PLAT_FUZZ_SEED before it is judged.
   later-bank.test.ts must be green whole (23). NEAR exits non-zero whenever the base's own reds stand: the gate is 'no red of the round's'.
3. scans.rc must be 0.
4. Fill the verdict file (every PENDING row), the notes (append D/notes-draft.md; N-101 the mutant table; N-102 a missing test's whole text if one is owed; N-103 the second census),
   then `corepack pnpm scan` in plat/ again (0 unreviewed; reword only the checker's own new text), the CLEAN-ROOM row L-1560 (after the last `| L-` row of plat/CLEAN-ROOM.md §2; C-0940 on is
   the choices block, none is owed so far), the records:
   `corepack pnpm landed -- check-M0-c-04-s14 --lane check/M0-c-04-close-s14 --wave flow-7 --owns plat/docs/build/checks/M0-c-04-s14.md`
   `corepack pnpm landed -- check-M0-c-04-notes --lane check/M0-c-04-close-s14 --wave flow-7 --owns plat/docs/build/checks/M0-c-04-notes.md` (the record owns that one file: read its `owns` first),
   a LANDED line in docs/lane-events.log, the mirrors' node_modules deleted (rm -rf with the literal paths D/m1/plat/node_modules …), the structured result.
5. Verdict rule: pass when the three lines are confirmed and no blocker is found; if a mutant of the checker's lives on a stated promise and the source is right: the verdict stands
   as written with the first words 'MISSING TEST ALONE' (the addendum's (4)); a source fault: 'SOURCE', with the failing line.

## The CLEAN-ROOM row to sign (L-1560), seat 1's part — the fresh seat adds its own reading
check/M0-c-04-close-s14, 2026-12-26, closing checker of the round. Read: plat/packages/layout/src/growth/mainRoads.ts whole, boundary.ts and capacity.ts in part, src/siting/bank.ts whole,
rounded.ts, levelset.ts, field.ts and backbone/route.ts in part, the tests of test/growth/s5ab (later-bank.test.ts whole, sitefix.ts), tools/session/near.sh, docs/build/M0.md §3,
choices.md (C-0801), CLEAN-ROOM.md (L-1351), checks/M0-c-04-notes.md (round S14, and earlier closing sections for their form), checks/M0-c-04-s7.md (its form),
docs/ARCHITECTURE.md §4.2 S3 (4), (6), (7) and §4.4 S5a, S5b, Between stages; the builder's stores under /home/user/maps-scratch/waves/build-M0-c-04-fix-s14/ (notes.md, census c0/c1/c2,
probe/town.mts copied and census5.mts read, nf.out, nears5ab/ durations, near.sh, census.sh, nf.sh), the listing of /home/user/maps-scratch/waves/.
Named by the round's entry and opened: docs/validation/walls-at-rivers-2026-12-25/reds-after-s14.txt (whole, by grep and head). DISCLOSED, beyond the entry's words: of
docs/validation/walls-at-rivers-2026-12-25/README.md the entry names the section 'The trial'; seat 1 printed the file's first twelve lines instead (its title, the question and items 1 – 6
of 'The answer in seven lines': counts of historical towns whose walls stopped at or crossed a river), stopped there, used nothing of it and did not open 'The trial' or probe/trial-form.diff.
Reported to the managing seat as a reading beyond the entry (J825 (3), J871). The harness showed a list of skills, tools and MCP instructions unasked; none used. No external code. No git command.

## Two more things seat 1 read (for the verdict's checklist)
- The four tests the builder moved (N-93): later-course 'over a river' and later-towns river CITY 16 run on `letOver(state)` (bankLater null), held-coarse relief-60 11 and 44 on
  `crossing(RELIEF_60)` (riverLimitM 1 000). Each keeps the subject it had (a later wall over a river that does not bound it); none is a pin of this round and none is loosened. In the
  checker's census the course of a later wall by a bounding river is laid on 46 of 50 and falls back to the trace on 4 (the shared bank; the session's ruling (2)).
- growth/index.ts: no name added or removed (`LongBridge` is exported by mainRoads.ts and not named in the index; `GrowthStage.longBridges` is a field) — J263 Q1 holds.
- The tree was never written by a probe or a mutant (run_mut.sh writes into D/m1..m3 only and copies the two sources back from the tree after every mutant; if a chain was killed
  mid-mutant, `cmp` the two files of each mirror against the tree before any use).
