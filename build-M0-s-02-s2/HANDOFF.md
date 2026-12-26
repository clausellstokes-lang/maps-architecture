# HANDOFF build/M0-s-02-fix-s2 (first seat, 2026-12-25 18:05)
Brief: key "build" of /home/user/maps-scratch/briefs/prompts-s-02s2.json. THE TREE IS CONSISTENT: install, lint, build exit 0; nothing is red in packages/tables.

## DONE AND FINAL IN THE TREE
- packages/tables/data/{granularity,interior,cut}.json (version 2), packages/tables/test/data/{handover.ts,tables.test.ts}.
- docs/build/choices.md C-0780; CLEAN-ROOM.md L-1300; docs/build/checks/M0-s-02-notes.md section 'Hardening round S2' (all but the list below).
- landed records M0-s-02 and build-M0-s-02-notes written under this lane (re-land after the notes' last paragraph).

## FIGURES
- NEAR packages/tables/test, full strength: 11 files, 277/277, exit 0 (near.log/.rc). RELATED@1000 restricted to packages/tables/test, seed 20261225: 277/277, exit 0 (related1000). Scan tests @1000: 4 files, 106/106, exit 0 (scans). `pnpm scan` 0 unreviewed (scan.log; run again after the notes). `landed:verify -- flow-7 --item M0-s-02` ok.
- Census (census.mts): lawful 0 refused of 504 before, 0 of 511 after; unlawful 1658/1658, 1686/1686.
- Mutants: 18 of 18 killed (mutants.log); mirror deleted. Do not repeat.

## THE CHAIN (chain.sh; re-entrant)
others.py: the 368 related test files of OTHER items, chunks of 12, PLAT_FUZZ_RUNS=10, seed 20261225 (others/cNN.{json,log,rc}); again.py: each red file alone at one worker on the tree (again/) and on the round's base copy (baserun/, base/plat).

## LEFT, IN ORDER, AFTER chain.done
1. `python3 /home/user/maps-scratch/waves/build-M0-s-02-s2/compare.py` prints every red with its state alone and on the base; reds.py others 400 prints the messages.
2. Append to the notes' section 'Hardening round S2' the paragraph "The tests of other items that are red by the new numbers, for M0-b-03 S13": file, count, test names, class of docs/validation/s8-switch-2026-12-25/reds.md (A, B, C, D), and apart: those red on the base too (J176, Q296, site/summary's canary, a mirror artefact), and those NOT in reds.md. Known so far: bench/test/determinism/pair.test.ts 'a fresh entity whose natural address …' (fusion spike seed 6) is not in reds.md: a drawn case no longer met (class C). bentcut/planner-scalars 'C-shaped: 20 faces …' is there as deleted by S13. They are not repaired.
3. L-1300: say "two seats in turn across the hand-off of J758" and what the second seat read (edit this lane's own row).
4. `pnpm scan`; re-land both records (the commands are the brief's; M0-s-02 with --touched for the five files; build-M0-s-02-notes with --owns plat/docs/build/checks/M0-s-02-notes.md; both --lane build/M0-s-02-fix-s2 --wave flow-7); landed:verify for the item.
5. rm -rf /home/user/maps-scratch/waves/build-M0-s-02-s2/base/plat/node_modules ; LANDED line; structured result ready-for-check. No git command.
