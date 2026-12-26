# M0-c-04 S20 build — hand-off (lane build/M0-c-04-fix-s20), 2026-12-26 02:38 UTC

B = /home/user/maps-scratch/waves/s20-build . The chain is B/chain (chain.sh, chain.pid, chain.done).

## DONE and final in the tree
- Source: packages/layout/src/growth/mainRoads.ts (forkStarts, nearestReached, forked, take, nodesOver, unwalledLattice, outsideWall), growth/boundary.ts (townOutline),
  pipeline/base.ts (outlineOfTown, baseS6Input), districts/perimeter.ts (regionRing), packages/testkit/src/edge/ep01.ts (S6 zero-area pin retired).
- Tests new in packages/layout/test/growth/s5ab: far-bank, far-bank-towns, far-bank-more, wall-foot, wall-foot-towns (.test.ts), helpers bank-town.ts, far-bank-case.ts, hand-town.ts;
  test/pipeline/base/outline.test.ts; test/districts/outline-towns.test.ts. Changed: later-bank, later-roads, later-fork; districts/ ribbon, ribbon-towns, q133, loose-check, support.ts;
  testkit/test/edge/repins.test.ts. Each ran green alone but outline-towns' river 11 case and repins after their last edit (NEAR runs them).
- docs: notes section 'Hardening round S20' (N-180 to N-188), choices C-0920, CLEAN-ROOM L-1520 are IN the files. Drafts: B/notes.md, B/rows.py.
- Mutants: 25 of 25 red (+2 again on towns), B/mut/*.rc; the mirror is deleted. Do not run them again.
- Gates 2026-12-26: install 0, lint 0 (B/lint.log), build 0 (B/build.log), scan 0 unreviewed (B/scan.log). After them only comments in mainRoads.ts and two texts of outline.test.ts moved.
- Census before (census-base) and after (census-new), 125 towns: python3 B/sum.py census-new census-base. EP-01/S6 zero-area and self-touching at 1 000 seeds: B/ep-*.out, all absorbed.
- The pristine base: /home/user/maps-scratch/s20-base/plat (its s5ab holds a copy of bank-town.ts and hand-town.ts of the round, nothing else changed). /home/user/maps-scratch/s20-new/plat: a copy of the tree for the final census.

## WHAT THE CHAIN MAKES
1. chain/six.log, six.rc: the six folders at 10 runs, seed 779804154 (store B/six). Read with: python3 B/reds.py B/six  (reds beside reds-j3d.txt, words that changed, reds that are gone).
   KNOWN NEW, already restated in the tree after that chunk ran: q133 (1), ribbon-towns (2), loose-check (1); green alone since (B/t/dist.log). Gone: bend.test.ts.
2. chain/near.log, near.rc: NEAR at full strength, seed 2026122620 (store B/near).
3. census-final: the census on the final source; must equal census-new: python3 B/sum.py census-final census-new ('last same' all, 'walled differ' none).

## LEFT, in order
1. Read the three. A new red: is it on the base too (run alone, at its seed, in /home/user/maps-scratch/s20-base/plat)? If by LINES 2 to 5 a pin became untrue: restate it with its reason, list it in N-188.
   Expected candidates: s5cd tests on named towns (rim, seeds, capacity, trim, city), s5ab later-towns, towns-*.
   Reds of s5ab / pipeline/base that stand on reds-j3d.txt are the base's own (held, held-coarse, later-course, later-towns, run.test).
2. Append N-189 to the notes: gates, the six folders (files, passed, red, how many the base's own, new ones with their clause), NEAR (seed, figures, reds), the final census.
   Name THE SLIP there: `git -C / status` was run once by the seat, against the round's rule (it is outside the repository, its output was discarded, nothing written).
3. Run again after any edit: lint, build, scan (0 unreviewed).
4. Records, each re-landed with EVERY path it owns (read its `owns` first), lane build/M0-c-04-fix-s20, wave flow-7, from plat/:
   corepack pnpm landed -- M0-c-04 --lane build/M0-c-04-fix-s20 --wave flow-7 ; the same for the loans M0-x-04, M0-e-04, M0-x-06 ;
   corepack pnpm landed -- build-M0-c-04-notes --lane … --wave flow-7 --owns <all seven paths of its present record>.
   (L-1520 says five landed records.)
5. LANDED line in docs/lane-events.log, the structured result (status ready-for-check, choices_rows C-0920, landed_record plat/docs/build/landed/M0-c-04.json).
6. rm -rf /home/user/maps-scratch/s20-new and /home/user/maps-scratch/s20-base may wait for the checker (the base copy is useful to it).

## FOR THE RESULT'S NOTES
Refusal census 0 → 0 (118 towns S1 to S6); EP-01/S6/zero-area 996 refused of 1 000 → 0 (unlawful input, REPAIR by the union). Line 3's text expected new words for that refusal; the pin is retired instead (N-183).
Reported, not built: widths of 270 to 300 m stay two parts (siting's level set); river CITY 23's road that parts 48 m from the wall; docs/build/summaries/M0-x-06.json still says 996.
