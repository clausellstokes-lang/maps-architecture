# GP — M0-b-03 S13, the switch of S8 to the plan-first cutter: paused, goes on in a fresh session

Written 2026-12-26 08:00Z. Branch wip/child-b03s13 (the whole tree); results of the runs on wip/child-b03s13-runs.

## Done
- M0-b-03 S12: PASS (its round s16), taken by the managing seat. Final tree 62d56db4 (wip/child-b03s12).
- M0-s-02 S2: PASS. Final tree 30a9fa0433003593aefe5653adaa7223f3ee3cef; the round is 05d5250c..30a9fa04. Not known here to have landed.
- M0-b-03 S13, the BUILD: LANDED 2026-12-26 04:22Z (C-0781, L-1302), uncommitted over 30a9fa04, so it is in this branch's last commit.
  `landed:verify flow-7 --item M0-b-03` ok, by the check's gates.

## Half done: the closing check of S13 (lane check/M0-b-03-close-s13, fable/high). NO VERDICT YET
The draft is plat/docs/build/checks/M0-b-03-s13.md (rows marked PENDING). S = /home/user/maps-scratch/waves/check-M0-b-03/s13.
Not to be repeated (each log has its .rc in S):
- gates all 0: install, lint with probe-red, build, landed:verify, scan (0 unreviewed);
- NEAR, full strength, seed 271828182: 119 files, 1173 passed, 0 failed;
- RELATED@1000, seed 314159265: 121 files, 1210 passed, 0 failed; the source-reading tests at 1000, same seed: 6 files, 38 passed;
- the seat's own mutants: 67, 65 dead. C13 (`AT_THE_SWITCH` with ground off; not equivalent) and E10 (`fieldsDigest` without the order)
  survive; the draft calls both notes and leaves it to the managing seat to overrule;
- time bar, cold and alone: fusion 3 5.84 / 5.21 s, flat 4 6.53 / 6.26 s (bar 8 s);
- census (S/census-read.out): 33 cities, 31 003 blocks; refused 0, commit rung 0, lost 0, unread 0; 40 pairs: refused 0 before and after.

What is left:
1. others10: the other items' folders at PLAT_FUZZ_RUNS=10, seed 20261226. 32 of 69 jobs done: the 8 single cases and chunks 000-024
   without 006. Left: chunk 006 and 025-060. Reds so far, 18, all on plan.md's list of expected reds: bentcut-ng 6, fusion-ng 7,
   kernel faces/net 3 (the list says 2), faces/netLand 1, tx/oracle 1. The third of faces/net is to be looked at: alone, then on the base.
2. THE 5 % BAR (LINE 7) reads 5.59 % on this tree, 4.95 % without the unresolved faces of Q305 (4.91 % of all block land). The arena's
   ladder leaves such faces on the same six of the eight relief-3000 towns. plan.md step 3 says how it is judged.
3. ONE EDGE plan.md DID NOT FORESEE: on relief-60 4 one recorded piece of 1 082 lies 155.5 cm from the exact region of its finished face
   (over 73.5 cm; the next farthest of all 33 cities is 6.1 cm). The record does not name the block. Name it with the probe
   (S/../../gp-saved/probes/m4/edges2.mts, run in a mirror under bench/test/zz/) and judge it. No seat has read this figure yet.
4. The verdict, the notes rows, the CLEAN-ROOM row (L-1303, from the block L-1300 on), scan, the two records, LANDED: plan.md steps 3-6.

## THE NEXT STEP
Setup as children/launch-fresh.md steps 2-3 (Node 24.12.0, install, build), with the tree from this branch:

    R=/home/user/maps-architecture; W=/home/user/maps-scratch/waves; mkdir -p $W
    git -C $R fetch origin wip/child-b03s13 && git -C $R checkout -q -B main FETCH_HEAD
    bash $R/tools/session/push_runs.sh restore child-b03s13
    bash $W/gp-saved/put-names-back.sh        # seeds, file lists and scan logs, whose names push_runs.sh does not take

The brief: launch-fresh.md step 4 on THIS branch's specs.json, and on the round M0-b-03 / S13 set the keys fromDisk, buildExtra and
checkExtra from /home/user/maps-scratch/resume/gp-addendum.json (the managing branch's copy: since the pause it holds point (J), three rulings that this branch's copy lacks) before render.mjs runs (without them the ledger ids, the pin of X6 and the state of
the paused check are missing). Echo the lane keys: build/M0-b-03-fix-s13 and check/M0-b-03-close-s13. Copy the queue the addendum names:

    cp $W/gp-saved/briefs/M0-FIX-QUEUE.e9ba64de.md /home/user/maps-scratch/

Run what is left of others10 first, as a tracked background task (the finished steps and jobs are skipped):

    cd $R/plat && bash $W/check-M0-b-03/s13/chain.sh > $W/check-M0-b-03/s13/chain.log 2>&1

Then Workflow, scriptPath $R/workflows/34-session-fix.js, args (briefs = the rendered file's absolute path):

    {"id": "M0-b-03", "briefs": "<.../prompts-b-03s13.json>", "maxRounds": 2, "from": 13, "next": 17,
     "seats": {"build": {"model": "sonnet", "effort": "low"}, "fix": {"model": "opus", "effort": "high"},
               "check": {"model": "fable", "effort": "high"}, "recheck": {"model": "opus", "effort": "medium"}}}

The build seat only returns from disk. The first check seat reads the lane's CHECKPOINT lines, then plan.md's HAND-OFF.

## Known, not of this round
- build-M0-b-03-notes and build-M0-s-02-notes: landed:verify fails or will fail on the shared notes file once a check has appended to it.
- bench bentcut-ng and fusion-ng stay red until bars.diff, laid on the managing branch, meets this tree.

## Waits for another round
S12-c1, S12-c3, S2-c1 (M4); S13-c1 (C13) and S13-c2 (E10), drafted in S/notes-draft.md; N-s13-1 to N-s13-4 in checks/M0-b-03-notes.md.
