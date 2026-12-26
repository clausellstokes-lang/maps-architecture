# check/M0-e-03-close-s6 — own probe plan (written before any author note or self-check is read)

Base image: mB = the tree with packages/site/{src,test}/water replaced by the base files (taken from
/home/user/maps-scratch/trial-apply/plat, each one's git-blob sha1 computed by python and equal to the base index
prefix printed in docs/validation/rivers-2026-12-26/trial/prototype.patch: faces 97a42937, offset fff73801, polygons
76f437e1, stage b778b29b, jog-rings 21d9066f, jog-slices f6f0085c, hardening-s7 ad518512, mouths 69da562b). No git run.
Mirrors: mT (clean tree copy: census after, probes), mB (base), m1..m3 (mutants; restored and cmp'd after each).

## Reading (done first)
src diff base->tree: faces.ts (field kept), stage.ts (field read, pattern gone), offset.ts (barbAt, cleanRing's barb
pass after the needles), polygons.ts (mendedRings step 3, soundParts, endsInLand, comment of OVERLAY_REACH_CM),
types.ts (comment). index.ts unchanged (API frozen). Tests: hardening-s6.test.ts new; hardening-s7, mouths, 3 fixtures.

## Probes
P1 gates: install/lint(probe-red)/build/landed:verify/scan in the tree; NEAR full strength; scan tests @1000;
   near.sh water+hydro+layout/siting at 10 runs on mT and on mB at ONE seed (reds compared by title and message).
P2 mutants (each promise the six lines state; whole water folder, bail 1): L1 x7, L2 x2, L3 x8, L4 x3, L5 x19 named,
   plus own: reach 36; the half tie (<); last text instead of first; place by y then x; step 3 without mendStep.
P3 by hand (own rings, vitest probe in mT, not in the tree):
   L3: random barbs (edge 30-64 cm, corner 30-62 deg, any direction, both ways round) -> clean -> waterFaces: refusals
       with the base clean against the tree clean; no ring loses area beyond the corner triangle.
   L5: END gap at 100/101 cm by the centimetre on a slanted chain; stump at 2w exactly; tie of areas; a first body.
   L1: the kernel's real refusal (Q20 rings) carries the field; a refusal without field stops the stage.
P4 census, before (mB) and after (mT), own harness (bench fixtures riverOn x RELIEF_60/3000 x default/coarse x seeds
   0-999; S1 alone through the runner): refused, left out, retried, ring taken, course ends on the edge held (L0 side
   edges with the river's shore through the end, 1 cm), the held stretch in metres for 420/946/184/982/639/409,
   S1-output digest and L0 level digest per river; bar: 0/0/0, 7 581 ends held, moved = 440 and 119 only.
P5 families, before and after (4 512 runs as the brief defines them): refused <= 27 (68), empty 24, S1 refusals 0,
   hard rows 0, throws 0; every run with no `refused` body before equal in S1 output and L0 digest; class every
   remaining refusal (N-58).
P6 attribution: landed record paths under owns; choices C-1060; ledger L-1800; notes section; no export changed.

## State at the hand-off (first seat, 2026-12-26 06:40)
Done and CONFIRMED (in the verdict draft plat/docs/build/checks/M0-e-03-s6.md): gates install/lint(probe-red)/build/
landed:verify/scan 0 (gates/*.log, *.rc); NEAR full strength 195/195, seed -1328172505 (near/); the base image mB
verified by blob hashes; the src and test diffs read whole against the six lines; the builder's notes section, C-1060 and
L-1800 read after the plan; first readings of the probes (store/try-*.json[l]).
Mutant table: mut/<name>.rc (exit code, clean=True when the mirror was restored byte-equal), mut/<name>.failed.txt (the
red titles), mut/<name>.json; `python3 fold.py` section 1 prints the table. CONTROL green; L1a-L1e, … killed so far.
A mutant counts as killed only on an assertion's red (fold.py says TIMEOUT-ONLY otherwise: run that one again alone).
The machine is shared with another seat's two processes (waves/trial-s9): budget 1; the chain reads it before each batch.

## The chain (re-entrant): bash /home/user/maps-scratch/waves/check-M0-e-03/s6/chain.sh
0 mut/ (46 mutants + CONTROL) -> 1 chain/hand-{T,B}.json -> 2 chain/near10-{T,B} (near.sh, 10 runs, seed 779804154)
-> 3 chain/scan1000 -> 4 store/fam-{T,B}-{0,1,2}.jsonl -> 5 store/named-B.jsonl, store/census-{T,B}-{0..5}.jsonl.
If chain.done is absent and the pid in chain.pid is dead (a container restart): start it again, the same two commands
(cd /home/user/maps-scratch/waves/check-M0-e-03/s6 ; setsid nohup bash …/s6/chain.sh > …/s6/chain.log 2>&1 < /dev/null &);
every finished part has its .rc and is skipped, the stores resume by id.

## After the chain (the finishing seat)
1. python3 /home/user/maps-scratch/waves/check-M0-e-03/s6/fold.py > …/s6/fold.txt ; read it whole.
2. Mutants: every named one KILLED by its own pin; a survivor on a stated promise that is not equivalent is a BLOCKER
   unless the missing test alone is the fault ("a closing check that fails on a missing test alone opens no further
   round; the text of that test stands in the check's notes"). cmp m1..m3's water sources against the tree.
3. hand-T / hand-B: `barbs` (raw refused near/far, cleaned refused: the tree's clean should leave none within 26 cm
   under 60 degrees; the base's leaves them), the L5 tables (as the first reading), `folds` on both (N-s6c-2).
4. near10: every red of the tree mirror must be red on the base mirror with the same message, or declared (the head's
   list in the brief; trial/near-reds.txt names the 95 of layout/test/siting); a red on the tree alone is run again
   ALONE at one worker and seed 779804154 on mT and on mB before it is judged. site/test/water on mB: the nine titles
   of LINE 6 red and nothing else (hardening-s6.test.ts does not exist there).
5. scan1000: rc 0.
6. Families: the bar (refused <= 27 after against 68, empty 24, S1 refused 0, hard rows 0, thrown 0, every run with no
   refused body before equal); class each refusal left (N-58 / J290) and list the run ids for the session; the bodies
   refused at the commit with no entry (LINE 1's real path) the same set before and after, but for the runs that move.
7. Census: the bar (refused 0, left out 0, retried 0 after; every course end on the edge held; moved = relief-3000
   default 440 and 119 alone); the six named stretches (420: 230 m, 946: 21 m, 184: 468 m, 982: 155 m, 639: 949 m,
   409: 368 m; within 1 % or 1 m).
8. Fill every PENDING row of the verdict; notes rows N-s6c-1… in checks/M0-e-03-notes.md under 'Closing check of
   hardening round S6' (drafts in the verdict's section 4); the ledger row (next free L- id) in plat/CLEAN-ROOM.md;
   corepack pnpm scan (0 unreviewed), lint, build; the records:
   corepack pnpm landed -- check-M0-e-03-s6 --lane check/M0-e-03-close-s6 --wave flow-7 --owns plat/docs/build/checks/M0-e-03-s6.md
   corepack pnpm landed -- check-M0-e-03-notes --lane check/M0-e-03-close-s6 --wave flow-7 --owns plat/docs/build/checks/M0-e-03-notes.md
   (that record owns the notes file alone: read its `owns` again first); landed:verify -- flow-7 --item M0-e-03;
   delete the five mirrors' node_modules (literal absolute paths); the LANDED line; the structured result.
Blockers to look for: a gate non-zero; a hard row broken or a throw in any census run; the refusal count rising; a red
of water or hydro on the tree alone; a scan test red; a moved river beyond 440 and 119; a run without a refused body
before that moved.
