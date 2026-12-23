# HANDOFF - build/M0-e-02-fix-s6 (M0-e-02's hardening round S6, Q281), written 2026-12-23 09:3x UTC by the first seat
W = /home/user/maps-scratch/waves/build-M0-e-02-s6 ; D = W/chain ; T = /home/user/maps-architecture/plat
The brief: python3 -c "import json;print(json.load(open('/home/user/maps-scratch/briefs/prompts-e-02s6.json'))['build'])"

## DONE and final in the tree (do not rebuild)
- src packages/site/src/hydro/strategy.ts (easeWidths; widthProfile eases the law, then the estuary), params.ts (BANK_EASE_SHARE 0.125), index.ts (header only).
- tests packages/site/test/hydro/widths.test.ts (new, 16); support.ts + relief-bar.test.ts (RELIEF_60, RELIEF_3000, terrainOf moved to support.ts, nothing else).
- docs: checks/M0-e-02-notes.md section 'Hardening round S6' (made by python3 W/notes.py, which rewrites the section IN PLACE from W/gates.txt, W/seams.txt,
  W/fulltowns.txt: only 'Gates' is still GATES-PENDING); choices C-0556; CLEAN-ROOM L-0939.
- gates: install --frozen-lockfile 0, build 0, lint 0 (probe-red lines printed; run again after the docs: 0), scan 0 with 0 unreviewed (logs W/gates/).
- NEAR full strength (PLAT_FUZZ_RUNS unset) packages/site/test/hydro: 6 files, 96/96, exit 0, seed 1223202602 (D/near.*). 80 before the round, + 16.
- Scan tests (J812; terrain/range, water/{hardening-s7,one-door,stage,slow-rings}) at 1000: 5 files, 85/85, exit 0, seed 1223202602 (D/scan-tests.*).
- packages/site/test/water at 1000, seed 1223202601: 156/157, the one red is the known seam mouths.test.ts (W/out/water.*).
- Mutants: M0 to M12 with M4b, M7b = 15, all red, clean mirror 96/96 (W/mut/*.{rc,json}; table in the notes); lane mirror deleted.
- Census, Q281 places, small fixtures, S1 time, seven towns S1 to S6: folded into the notes (W/fold.txt, W/foldsmall.py, W/out/).

## RUNNING: D/chain.sh (pid D/chain.pid; ends with D/chain.done; re-entrant: after a restart
   cd /home/user/maps-architecture/plat ; setsid nohup bash D/chain.sh > D/chain.log 2>&1 < /dev/null & )
- RELATED@1000 over strategy.ts, params.ts, index.ts: 305 files in 26 chunks, seed 1223202602, D/related/chunk-NN.{files,log,json,rc}.

## LEFT, in order
1. python3 D/fold.py  -> totals and every red.
2. Reds. EXPECTED: packages/site/test/water/mouths.test.ts 'a tributary that already stood on the kernel's ring keeps every byte: `basin`, river from 0, coarse, seed 3'
   (48 -> 49 points, digest d5ac166a47fd -> 06e2916be872; REPORTED, not edited) and the head's declared list in the brief (bench site/summary canary, whose received digest
   may now differ: if so say it is this round's shift; packages/layout/test/growth/s5ab/held.test.ts seed 13 (M0-e-03 S7's declared seam; its values may move again); q173.test.ts;
   Q152 bands; J176; Q191, Q226, Q229, Q263, Q282). Any other: run it alone at one worker with PLAT_FUZZ_SEED=1223202602 PLAT_FUZZ_RUNS=1000 in T, then in the tree before
   the round, W/before/plat (T with the hydro folders of M0-e-03 S7's tree: node_modules inside). Red on both = not the round's; red only in T and another item's pinned value =
   one more seam: a row of W/seams.txt (test, cause, before, after), and name it in C-0556 only if you can still edit your own row before the record is written;
   red only in T on a test of packages/site/test/hydro = fix it. For seams read both the before value (W/before/plat) and the after value.
3. Write W/gates.txt (install, lint, build, scan, NEAR, scan tests, RELATED totals with seed and each red with its reason, landed:verify), then python3 W/notes.py.
4. corepack pnpm lint ; corepack pnpm scan (0 unreviewed).
5. corepack pnpm landed -- M0-e-02 --lane build/M0-e-02-fix-s6 --wave flow-7
     --touched each of plat/packages/site/src/hydro/{strategy,params,index}.ts plat/packages/site/test/hydro/{widths.test,support,relief-bar.test}.ts
   corepack pnpm landed -- build-M0-e-02-notes --lane build/M0-e-02-fix-s6 --wave flow-7 --owns plat/docs/build/checks/M0-e-02-notes.md   (that record owns this one path only)
   corepack pnpm landed:verify -- flow-7 --item M0-e-02 ; lint once more.
6. rm -rf W/before/plat/node_modules (keep W/out, W/c, W/mut, W/chain). Add to L-0939 what you read beyond it (a second seat of the lane).
7. LANDED line in docs/lane-events.log, then return ready-for-check. No git command.

## Figures for the structured result
tests NEAR 96 passed, 0 failed. choices_rows C-0556. landed_record plat/docs/build/landed/M0-e-02.json.
Notes for the session: Q281 closed; 339 of 400 census rivers move (bank 3.9 m middle, 21.1 m most; water 0.11 % / 4.59 %); steps over 1.6 times 64 -> 0; refusals 0 -> 0, dropped 12 -> 12;
crossing sites none appear, go or change type; relief-3000 default 351 fast -> kernel ring, S1 ok; Q281's places 44 -> 7; seam mouths.test.ts; lands together with M0-e-03 S7.
