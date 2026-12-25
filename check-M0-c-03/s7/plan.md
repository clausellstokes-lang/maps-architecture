# check/M0-c-03-close-s7 — probe plan (written 2026-12-25 before the author's notes, checkpoints or scratch were read)

Read so far: the brief; M0.md section 3; src/backbone/{stage,graph}.ts whole, types.ts (records), index.ts; test/backbone/outward.test.ts whole.
Scratch: D = /home/user/maps-scratch/waves/check-M0-c-03/s7. Mirrors m0 (final bytes, NEAR), m1..m3 (mutants, one worker each).

## A. Evidence per line (my own, on the final bytes)
LINE 1  frameEnds direct calls (63, 99, 100, 101 cm inside; 9 cm beyond; on the line; beyond a corner; all four sides); the made
        route pins of outward.test.ts read and run; flat 1..3 border ends. Census: every outward end of every town is on the
        frame line or at a node whose every candidate is water (script census.mts, my own).
LINE 2  outwardCourse read; pins own-bank / across / kept / river CITY 9 run; record `outward`: ordinal order, first node inside.
LINE 3  mergePlan read against the rule; my own commitRoutes probes: fork 27, 99, 100, 101 cm; diagonal (80,80) = 113 cm;
        fork outside the gate; second part first; two gates 27 cm; alone-crossing 27 cm under a time limit; a fork already
        merged into another junction ("whatever either was merged into before").
LINE 4  frameEnds/toEdge/rimByGround direct calls beyond the pins (keep > length, rim inside keep, run of exactly 8/9, whole
        course beside); flat CITY 61; flat/river/relief-60 1..5; the census below.

## B. Mutants (each in its own mirror, --maxWorkers=1, NEAR files outward/graph/commit/backbone/water/route/stage as needed)
L1-a node's place kept under 1 m (no move onto the line)
L1-b frame point pushed as a second point under 1 m (beyond always true)
L1-c water rule dropped at the stub (find takes the first place, wet or dry)
L1-d the prev->end water test of the moved end dropped (my own)
L1-e a node beyond the line keeps its place (foot rule dropped) (my own)
L2-a all rim nodes first (own end never asked)
L2-b nearest rim node by distance, not asked whether the ground reaches it
L2-c decks open in rimByGround's search
L2-d recorded nodes S3's (r.nodes.slice(gi))
L2-e the bank target's ladder with decks open (course may take a bridge) (my own)
L2-f `target` not written on the rung (my own)
L2-g bank step skipped: own end, then any rim node (my own)
L2-h tie by the higher index (my own)
L3-a gate merged into the fork
L3-b two pins merged (the `no pin` test dropped)
L3-c bound at mergeCm (8 m)
L3-d merge not recorded
L3-e test of `alone` left out (outer time limit 120 s)
L3-f bound `<=` 100 (my own; the 100 cm pin)
L4-a ray's point however far
L4-b foot first
L4-c dry question asked of the first place alone
L4-d toEdge without the run beside
L4-e toEdge without the first rim node
L4-f toEdge without keep
L4-g record `outward` uncut
L4-h `dry` not passed by outwardCourse (ignored)
L4-i rimByGround by distance alone when both kinds are there
L4-j BESIDE_NODES 8 -> 9 and FRAME_RUN_STEPS 2 -> 3 (boundary constants; my own)
L4-k cutAtEdge's bridge rule dropped (my own)
A survivor on a stated promise that I do not find equivalent is a blocker (missing test = failing line in this round).

## C. Gates and runs
install --frozen-lockfile; lint (probe-red quoted); build; scan (if summaries/M0-k-07.json is there); landed:verify -- flow-7 --item M0-c-03.
NEAR: test/backbone full strength on m0 (tools/session/near.sh, 3 processes). Expected: the 23 base reds the addendum accepts, no other.
Neighbours: test/{siting,enceinte,growth,pipeline} at PLAT_FUZZ_RUNS=10 (accepted: 42 base reds); any red outside is re-run alone.
Scan tests: files of test/backbone that read sources from disk, PLAT_FUZZ_RUNS=1000, one run.
Refusal census through S4 on the round's 1 493 towns (families read from the notes' definition): refused before = small river 242 alone
(the brief); after must not rise. Roads short of the edge; roads within 60 m of the edge for more than 150 m.
RELATED@1000 is not run (the addendum).

## D. Blocker rule for new findings; notes rows go to checks/M0-c-03-notes.md.

## STATUS at the hand-off (2026-12-25 19:25) — see next.md for the successor's steps
Done and final: NEAR on m0 (near.log, near/: 170 green, 23 red = the builder's 23 by name, seed 697821214); the 47 mutants (mutants.md: 47 red, 0 survived; restored);
own probes (logs/probe-out.txt); gates in the tree (gates/*.log, *.rc: all 0); scan tests: no such file in the folder; landed:verify ok.
Figures measured: outward 23/23, graph 32/32, commit 25/25, water 7/7, route 18/18, stage 12/12 green; flat 61 S4 digest 14de4785a6013b88 = the builder's; lattice attractCm 26.
Open: census-tree, neigh10, census-base (the chain). Verdict draft: plat/docs/build/checks/M0-c-03-s7.md (PENDING rows). Notes draft: notes-draft.md. Clean-room draft: cleanroom-draft.md.
The record check-M0-c-03-notes owns the notes file alone (read 19:25).
