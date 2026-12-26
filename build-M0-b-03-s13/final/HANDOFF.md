# HANDOFF build/M0-b-03-fix-s13 (first seat, 2026-12-26 00:15 UTC)
Brief: key "build" of /home/user/maps-scratch/briefs/prompts-b-03s13.json (a wrapped copy: tool-results/bav0a90ab.txt of the first seat). W = /home/user/maps-scratch/waves/build-M0-b-03-s13, D = W/final.
THE TREE IS CONSISTENT: lint and build exit 0 after the last edit. No source change is open.

## DONE
- All seven lines and addendum (G): sources, pins, test repairs (list of files: section.md, N-s13-2; `diff -rq W/base/plat` shows every changed file).
- Mutants: 47 of 47 red (W/mut/results.txt; the last line of an id counts). Mirror removed. Do not repeat.
- Census of 33 CITY towns (W/census/city.jsonl, table.txt), 40 pairs against the arena's ladder (pairs.jsonl), S9 readings (census/at-*.txt), uncut faces (census/uncut-*.txt).
- `bench -- ladder-coverage` ran, docs/build/summaries/M0-x-05.json is written.
- choices row C-0781 and CLEAN-ROOM row L-1302 stand in the tree (written by D/rows.py, which replaces them when run again).
- Quick run at 10 runs over the round's folders (W/r3/near10.json): 1339 passed, 15 red = 13 of bentcut-ng / fusion-ng (addendum (D)), plan/judge 1 (red on the base too at 10 runs), splitSeeds 1 (repaired since, green).

(The first seat's own kill broke NEAR's job town-integrated-river; it was run again alone, into the same file names.)

(NEAR's judge-towns was red by a pin on `shortSide`, which the ladder now asks through `underFloor`: the test watches `underFloor`; green, run again into the same file names. Name it in the notes beside the repaired tests.)

## THE CHAIN (D/chain.sh, re-entrant: a step with its .rc or .done is not run again; restart: cd /home/user/maps-architecture/plat, then `setsid nohup bash D/chain.sh > D/chain.log 2>&1 < /dev/null &` with the literal path)
1 NEAR full (118 files, a job a file, seed 2026122513) 2 scans@1000 3 related: round's folders @1000 (D/related), others @10 (D/others) 4 bentcut-ng a,b seeds 1-5 and fusion-ng a,b, never --apply (D/ng) 5 the census before the round, 40 small towns on W/base/plat (D/before.jsonl), uncut faces of both ladders (D/uncut-*.txt) 6 S8 cold, fusion 3 and flat 4, three times alone (D/cold.jsonl).

## STILL TO DO
1. `python3 D/read.py` prints everything for the open placeholders of D/section.md: {NGTEXT} {REFUSALS} {OTHERS} {GATES is read from D/gates.txt}; and the paragraph 'Uncut land (Q305)': on relief-3000 16 the planned ladder leaves 11.96 ha, the arena's 5.68 ha (its third face was cut further); compare all of D/uncut-*.txt with census/uncut-*.txt and say what is true; choices row C-0781 says 'before and after 0 refused' : check it against D/before.jsonl.
2. A red of NEAR, scans or related that is not declared (entry; plan/judge at 10) is run again alone, then on W/base/plat, then repaired. The bars of bentcut-ng / fusion-ng that bars.diff changes are expected to fail here (rounded corners; T share, dead ends).
3. D/gates.txt (one paragraph), then `python3 D/notes.py` writes the section 'Hardening round S13' into docs/build/checks/M0-b-03-notes.md.
4. Gates in plat/: `corepack pnpm install --frozen-lockfile`, `corepack pnpm lint`, `corepack pnpm build`, `corepack pnpm scan` (0 unreviewed; reword own text only).
5. Landed: `corepack pnpm landed -- M0-b-03 --lane build/M0-b-03-fix-s13 --wave flow-7` with --touched for each changed file the item owns (loaned files are refused: they are listed in N-s13-2 for the managing seat); then `corepack pnpm landed -- build-M0-b-03-notes --lane build/M0-b-03-fix-s13 --wave flow-7 --owns plat/docs/build/checks/M0-b-03-notes.md`; `corepack pnpm landed:verify -- flow-7 --item M0-b-03`.
6. Lane log: LANDED line. StructuredOutput: item M0-b-03, ready-for-check only when every gate exits 0.
