# M0-e-03 S6 and S9: paused 2026-12-26 07:56Z, goes on in a fresh session

Branch `wip/child-e03s6` (its tip holds everything named here). Base of the chain: `wip/wall-joined-3` @ bd8386643b2285f2430ca7e1fd2539eec8fc2104.

## Done
- **S6 built and LANDED** (`build/M0-e-03-fix-s6`, 06:22Z), pinned by the parent at 07338001cdd76a6c2624c98319a1666ea7d0461f. In plat/ nothing differs from it but the draft verdict `plat/docs/build/checks/M0-e-03-s6.md`.
- **S9's text bound** (specs.json, M0-e-03 S9, two lines; `docs/validation/rivers-2026-12-26/s9/`): trial, prototype, fresh reader, his findings taken in. NOT built.

## Half done: S6's closing check (`check/M0-e-03-close-s6`). NO VERDICT YET
Stopped in its last step. Nothing seen so far is a failing line. Figures: `docs/validation/rivers-2026-12-26/saved/fold-paused.txt`; the seat's plan, and what its finishing seat does: `saved/plan.md`.

**A fresh check seat need NOT repeat** (each has its log and exit code in saved/check-s6.tar.xz):
- gates install, lint, build, landed:verify, scan (0 unreviewed): all 0;
- site/test/water at full strength: 195 of 195, seed -1328172505; the six scan tests at 1000 runs: 123 of 123;
- mutants: 46 of 46 dead (39 named, 7 own), the control green; none alive;
- near at PLAT_FUZZ_RUNS=10, seed 779804154: tree 95 red, all in layout/test/siting; base 104 = the same 95 and the nine titles of LINE 6. None red on the tree alone;
- hand probes; the 4 512 made runs on both sides: `refused` 68 -> 27, `empty` 24, hard rows 0, 48 runs moved, none without a refused body before, no body lost.

**Still to do:** the 4 000 rivers after (1 324 done: 0 refused, 0 left out, 0 retried, 2 520 of 2 520 ends held) and before (only the ten named done); the bar: 440 and 119 of relief-3000 default move, nothing else. Then the verdict, its notes, ledger row and records.

## THE NEXT STEP, S6's check
1. Clone at `/home/user/maps-architecture` (the scripts hold this path), then
   `git -C /home/user/maps-architecture fetch origin wip/child-e03s6 && git -C /home/user/maps-architecture checkout -q -B main FETCH_HEAD`
2. Node 24.12.0, `corepack pnpm install --frozen-lockfile`, `corepack pnpm build` in plat/ (tools/session/child-recipe.md, steps 2 and 3); `corepack pnpm landed:verify -- flow-7 --item M0-e-03` prints ok (1 record).
3. `bash /home/user/maps-architecture/docs/validation/rivers-2026-12-26/saved/restore-check-s6.sh` (evidence back, two mirrors made).
4. Render the brief: recipe step 4 with scratch `/home/user/maps-scratch/waves`, S = `/home/user/maps-scratch/session-fix`, and `"fromDisk": true` on the round M0-e-03 S6 in S/specs.json (not in the repository's file). It must carry build/M0-e-03-fix-s6 and check/M0-e-03-close-s6.
5. Workflow, scriptPath `/home/user/maps-architecture/workflows/34-session-fix.js`, args:
   `{"id": "M0-e-03", "briefs": "/home/user/maps-scratch/session-fix/briefs/prompts-e-03s6.json", "maxRounds": 2, "from": 6, "next": 8, "seats": {"build": {"model": "opus", "effort": "high"}, "fix": {"model": "opus", "effort": "high"}, "check": {"model": "fable", "effort": "high"}, "recheck": {"model": "opus", "effort": "medium"}}}`
   The check seat reads its CHECKPOINT lines, then starts the chain as plan.md says ("If chain.done is absent"); finished parts are skipped, the rivers go on by id. About 40 minutes on three processes.
6. Two loops, detached: `WIP_BRANCH=<your branch> bash tools/wip_snapshot.sh` every 10 minutes; `tools/session/push_runs.sh <name>`.
A further round of S6 takes the number 8. If S6 needs one, S9's text is read against it again before S9 is built.

## S9: ON THE LIST since the pause (J922), not started. Kept for the day it is taken up:
1. The tree as S6's check leaves it. Render again WITHOUT fromDisk; the brief is `prompts-e-03s9.json`, lanes build/M0-e-03-fix-s9 and check/M0-e-03-close-s9.
2. The same workflow, args:
   `{"id": "M0-e-03", "briefs": "/home/user/maps-scratch/session-fix/briefs/prompts-e-03s9.json", "maxRounds": 2, "from": 9, "next": 10, "seats": {"build": {"model": "opus", "effort": "high"}, "fix": {"model": "opus", "effort": "high"}, "check": {"model": "opus", "effort": "high"}, "recheck": {"model": "opus", "effort": "medium"}}}`
3. Start of the build: `s9/prototype.patch` applies to S6's tree (`git apply --check`). It is a proposal; where it differs from the lines, the lines hold.
Its figures: 4 512 made runs, `refused` 27 -> 21, no standing body lost, unnamed losses over 4 % 27 -> 0, 149 runs move; site/test/water 221 of 221; 32 of 32 mutants dead. After its last edits NOT run again: near, lint, scan, the 260 census rivers.
Raw rows and scripts: saved/trial-s9.tar.xz (unpack in /home/user/maps-scratch/waves; its build.mjs is saved/s9-build.mjs; build.mjs reads a worktree /home/user/maps-scratch/s9-wt), saved/trial-s6.tar.xz (S6's trial and the builder's census).

## Known reds
`docs/validation/rivers-2026-12-26/reds/` (reds-j3e.txt is this base) and `trial/near-reds.txt` (the 95 of layout/test/siting). layout/test/siting/bank.test.ts can pass its 5 000 ms limit under load.

## Waits for another round, or for the parent
- N-s6-1: 14 tributaries of the made terrains refused at the commit; N-s6-2: 7 whose larger part is bad; N-s6-5: their cause is missing in the report.
- S9 LINE 2 leaves about 1 400 plain mouths alone; `flowTo` of 309 names another body, of 257 none. Asked of the parent, no answer yet: a note unless it rules otherwise.
- A dry bed of 14 to 369 m stays in the ground past a cut course (S9); corners beside a shore with vertices about a metre apart still wear down.
- The round lands with the wall group and not without it. No town was run past S1.
