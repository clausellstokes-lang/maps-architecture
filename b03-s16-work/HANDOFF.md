# HANDOFF — build/M0-b-03-fix-s16 (item M0-b-03, wave flow-7)

DONE and final in the tree (no source changed; do not rebuild):
- plat/packages/layout/test/infill/plan/commit.test.ts — new describe 'what a grouped run hands on (line 1)', 4 cases (pins (b), (c)); `run` takes patch/how and returns shared/stage; `sinkInto`.
- plat/bench/test/plan-first/fabric.ts — `Handed`, `groupedFabric`'s `seen(planned, handed)`.
- plat/bench/test/plan-first/writtenTowns.ts — pin (a): S8's live list and seams against the plans; `met` gains minted, seams, portals; the last case asks for seams and portals > 0 on integrated, 0 on fusion.
- plat/docs/build/choices.md row C-0640 (appended); plat/CLEAN-ROOM.md row L-1161 (after L-1160).
- gates: install 0, build 0 (gates/build2.log, final text), lint 0 with probe-red ok (gates/lint.log, .rc: read them), scan 0 unreviewed (gates/scan.log).
- mirror removed.

Mutants (mut/results.txt, mutants.py): W3c W5c W18 W18s W18w W3d W3e W5e W4c E1 E2 all RED on commit.test.ts; W3c, E1 also RED on written-integrated seeds 1 and 4; base green on both. Table is in notes.md.

RUNNING: chain.sh -> near.log/near.rc (54 files, full strength, seed 2026122516, one job a file near/f*.log; a first start of the chain was stopped at 14:43 because writtenTowns.ts got its last assertion, results deleted), scans.log/.rc (6 files @1000), related/c.0N.{log,json,rc} (@1000, seed 709314516). Chain is re-entrant: after a container restart start it again with
  cd /home/user/maps-scratch
  setsid nohup bash /home/user/maps-scratch/waves/b03-s16-work/chain.sh > /home/user/maps-scratch/waves/b03-s16-work/chain.log 2>&1 < /dev/null &

LEFT, in order, after chain.done:
1. Read near.rc, near.log, scans.rc, scans.log, related/c.0?.rc; a red outside the declared list is re-run alone at one worker.
2. grep -h '^plan-first, written' near/f001.log near/f002.log near/f003.log near/f004.log — the met figures (minted, seams, portals, districts).
3. In notes.md replace @TOWNS@ (one or two sentences: 48 towns, N districts, minted entries, seams and portals on integrated and integrated river) and @GATES@ (NEAR files/tests/seed; scans; RELATED files/tests/seed: passed, failed; sources unchanged), then append notes.md to plat/docs/build/checks/M0-b-03-notes.md (NOT yet appended).
4. corepack pnpm scan (in plat/) once more, and lint if anything but the notes changed.
5. Records, from plat/: read `owns` of docs/build/landed/build-M0-b-03-notes.json (only plat/docs/build/checks/M0-b-03-notes.md at the time of writing), then
   corepack pnpm landed -- M0-b-03 --lane build/M0-b-03-fix-s16 --wave flow-7 --touched plat/packages/layout/test/infill/plan/commit.test.ts --touched plat/bench/test/plan-first/fabric.ts --touched plat/bench/test/plan-first/writtenTowns.ts
   corepack pnpm landed -- build-M0-b-03-notes --lane build/M0-b-03-fix-s16 --wave flow-7 --owns plat/docs/build/checks/M0-b-03-notes.md
   corepack pnpm landed:verify -- flow-7 --item M0-b-03   (expect ok)
6. docs/lane-events.log: CHECKPOINT 'self-check (fix)' is written; append the LANDED line naming the files; return ready-for-check (choices_rows C-0640; notes: git version slip is disclosed in L-1161). No git command.
