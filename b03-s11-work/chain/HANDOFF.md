# M0-b-03 S11 (lane build/M0-b-03-fix-s11): hand-off to the seat that finishes

ALL CODE AND TESTS ARE FINAL. Lint, build, install, scan: exit 0 (chain/*.rc). Do not edit a source or a test unless a run below is red for a reason of ours.

## Done, final in the tree
- src: packages/layout/src/infill/plan/{ladder,judge,edge,refused,groups}.ts (new), {parts,town}.ts (changed), infill/bentCutFabric.ts (the lent `kerbRead` alone).
- tests: packages/layout/test/infill/plan/{support.ts,ladder,judge,refused,groups,town}.test.ts; test/infill/fabric/star.ts (taken out of holedStars.test.ts, which imports it);
  bench/test/plan-first/{fabric,same,sameTowns,sameFaces}.ts, {ladder-*(8),judge,judge-towns,switched}.test.ts, support.ts (PARTS alone).
- docs: choices.md row C-0574 and CLEAN-ROOM.md row L-0988 are IN PLACE (name a second seat in L-0988: append "two seats in turn across the long-wait hand-off, J758").
- mutants: 40 of 40 killed (mut/*.json, the table is in the notes draft). The self-check mirror is removed.

## Running (chain/chain.sh, re-entrant; waits for census/chain.sh and near/chain.sh and restarts them if they died)
census (258 derivations -> census/*.json), NEAR full (near/, seed 2026122311), the disk-reading tests at 1000 (chain/disk.*), RELATED@1000 (related/part-NNN.{rc,json,log}, seed 709314527).

## Left, in order
1. `python3 /home/user/maps-scratch/waves/b03-s11-work/finish.py` prints NEAR, RELATED (with each red), disk, and fills the notes draft into notes-filled.md. Expect census `beyond` 0 in every row; if a town is beyond, name it (the tool lists each) and find its cause.
2. A red in RELATED: compare with the head's declared list in the brief; else run the file ALONE (`PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=709314527 corepack pnpm exec vitest run --maxWorkers=1 <file>`): green alone = load flake, a note.
3. `cp b03-s11-work/gates.template.md b03-s11-work/gates.md`, fill the <...>; read notes-filled.md once; then `finish.py --write` (appends the section 'Hardening round S11' to plat/docs/build/checks/M0-b-03-notes.md).
4. In plat/: `corepack pnpm lint`, `corepack pnpm scan` (0 unreviewed; reword only our own text), `corepack pnpm build`.
5. Records: `corepack pnpm landed -- M0-b-03 --lane build/M0-b-03-fix-s11 --wave flow-7`; the notes: `corepack pnpm landed -- build-M0-b-03-notes --lane build/M0-b-03-fix-s11 --wave flow-7 --owns plat/docs/build/checks/M0-b-03-notes.md` (read that record's `owns` first: it owns this one path now). Then `corepack pnpm landed:verify -- wave-flow-7 --item M0-b-03` (see package.json / earlier use for the label `flow-7`).
6. rm -rf b03-s11-work/plat (the census mirror). LANDED line in docs/lane-events.log with the files; return ready-for-check.

## For the result
Refusals before = after for S8 as it runs (no path of it changed); the plan: 0 districts refused, 0 writes refused, 0 unresolved. Tests: NEAR totals. choices_rows: C-0574.
Notes for the session are in the draft: N-s11-1 to N-s11-5. Cost figures: b03-s11-work/cost.txt.
