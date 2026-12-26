# build/M0-e-04-fix-s9: hand-off (2026-12-26). S = /home/user/maps-scratch/waves/build-e04s9, P = /home/user/maps-architecture/plat

## Done and final in the tree
- P/packages/layout/src/districts/grow.ts (LINES 1 to 4); comments only in stage.ts, types.ts, table.ts there. The base's files: S/src-base, S/test-base.
- P/packages/layout/test/districts/ribbon.test.ts (34 green), ribbon-towns.test.ts (8 green; about 2 min).
- P/CLEAN-ROOM.md row L-1334 (after L-1332). It says which files were read: add what you open besides (rule (8): the folder neighborhoods-2026-12-26 only).
- P/docs/build/checks/M0-e-04-notes.md: section 'Hardening round S9' with the line table and 'Decided where the text was silent'; the MEASURED part is missing (below).
- Gates on these bytes: install 0, build 0, lint 0 (probe-red quoted in S/g-lint.log), scan 0 with 0 unreviewed. Run lint and scan again after the last text.
- Mutants: S/mut.py (34), S/mut/*.rc: all 34 red on the final ribbon.test.ts of their line ("self-check (fix): LINES 1 to 4 pinned" is in the lane log).

## The chain S/chain.sh (re-entrant; steps with an .rc are kept)
It waits on S/census.done (S/census.sh 3, itself resumable; restart both if the container restarted: `setsid nohup bash S/census.sh 3 > S/census.log ...`), then:
1. small, beside 2.: S/ab-tree.txt against S/ab-base.txt (66 made towns told of no ribbon; `cmp`; S/w/plat with no switch set IS the base's grow.ts by behaviour);
   S/s8/flat_9_.json and relief60_78_rings_drawn_.json (S8 on the plain tree: LINE 3's bar: flat 9's row one block of 2 461 m2, relief-60 78's cut too; look at s8.big/unres and S/s8/*.dump);
   S/pin.rc: towns-flat.test.ts in the mirror with the NEW pin of LINE 3 (must be 0, or red only in what the base's list names);
   S/plain/*.json: 20 towns on the plain tree in a process of their own; each vs['0'].dig and .arena must equal vs['ABFD'] of S/census/<same name>.json (determinism, and no switch between).
2. S/nb (growth and infill, 10 runs, seed 779804154), S/nb.log.  3. S/near (districts, pipeline, testkit's districts; FULL strength), S/near.log.  4. S/scan.json, scan.log, scan.rc (tests that read sources, 1000 runs, same seed).

## Left, in this order
1. `python3 S/fold.py` and `python3 S/named.py` (S/census against the trial's store by digest). At 288 of 425: every line alone the trial's digests on all; all four too but relief3000 14 drawn (with and
   without coarse), where the trial's ABED column is an earlier form of LINE 3, told in its README; no town moved without its fault; none refused; groups in parts 437 -> 0;
   outside above the bound 82 on 76 -> 11 on 11, one coarse face each. The trial's totals to expect at 425: 641 -> 0 of 1 502 groups on 243 towns; 83 on 77 -> 12 on 12; moved A 243, B 72, F 2, D 5;
   outside 5 219 -> 4 610; inside even/one below/one above 175/155/95 -> 175/157/93. Named bars (named.py) all met: outside by LINE 1 alone flat 9 22->16, flat 2 17->15, relief60 64 22->19;
   LINE 2 river 5 at 400 ha 32.1->25.5 (bound 26.8), flat 2 27.8->23.8, relief60 70 33.8->25.9, relief3000 13 39.4->23.0; LINE 4 least inside 16 836, 26 378, 25 302, 9 082, 21 326 m2.
2. Fill @N@, @SHIFT@, @REF@ in S/choices.row (check 'for a top of 19.4' against relief3000 13's band) and insert it in P/docs/build/choices.md after the row C-0791.
3. Notes: append to the S9 section the measured table (base -> round, each line alone and all four), the byte-identity (census by line, ab, plain), the refusal census, S8 on the two towns, LINE 3's seam text (below),
   what stays (the single coarse faces, relief60 197 coarse drawn 22 m2, relief60 1 drawn 33 m2), notes rows N-s9-1 on if any, the gates, NEAR, scan tests, every red of nb with its clause against
   docs/validation/neighborhoods-2026-12-26/reds-j3e.txt (same words = the base's). Expected red of this round's: towns-flat 'flat 9' (towns-case.ts). A red outside the list: alone at one worker, same seed; then on
   the base (S/src-base over the mirror's src/districts) before it is judged.
4. The seam for the session, NOT edited in the tree, exact: in packages/layout/test/growth/s5ab/towns-case.ts the two comment lines 'Flat 9's third row, 65 m long … (M0-e-04's rule; told in the item's notes).' go and
   `        expect(open).toEqual(name === 'flat' && seed === 9 ? ['way:19'] : []);` becomes `        expect(open).toEqual([]);`
5. scan and lint again; `corepack pnpm landed -- M0-e-04 --lane build/M0-e-04-fix-s9 --wave flow-7 --touched <each edited file>`; `corepack pnpm landed -- build-M0-e-04-notes --lane build/M0-e-04-fix-s9 --wave flow-7
   --owns plat/docs/build/checks/M0-e-04-notes.md` (the record's owns is that one path).
6. Delete S/w, S/w's store stays; delete /home/user/maps-scratch/waves/selfcheck-build-M0-e-04-fix-s9 (by its literal path) once nothing runs in it. LANDED line; the structured result (tests, gates, choices_rows C-0792).
The machine also ran another lane's trial (/home/user/maps-scratch/waves/trial-e04s10) from 05:3x on: not ours, leave it; it halves the pace.
