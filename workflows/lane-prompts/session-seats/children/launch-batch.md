# A batch — many small edits across several items, one build and one check (J841)

For edits that are already written, refuted and file-disjoint: every one NO-SHIFT or a refusal of unlawful input, each with its pin and
its mutants. One build seat and one independent check take the place of a round per item; the wide run (RELATED at 1 000)
happens once, in the landing's gate. A change of output, a new design or a round with a census keeps its own round.

The parent gives: LANE (session/<name>-<n>), BRIEF, BASE (branch and commit), NEW (your branch), NEAR (the test paths), CHECKER
(fable where a kernel or stage source changes, opus otherwise), and what the batch may not touch. R = /home/user/maps-architecture.

1. **The brief** (docs/validation/<folder>/batch-<n>.md): a heading that says what may move (normally nothing) and what "red" means; one table, a row an edit
   (number; item and note; file; the edit, whole; the pin; the mutants that must be red); then the provenance: one row in plat/CLEAN-ROOM.md
   for the lane, one row in plat/docs/build/choices.md for each edit that decides something, and the items whose landed records the
   parent re-lands. It names nothing from research/, captures/ or reference/, and no word that the content scan lists. If you drafted
   rounds before, the table takes their lines over with the refuter's changes folded in.
2. **The tree.** `git fetch -q origin <BASE branch> && git checkout -B <NEW> <BASE commit>` in R; `corepack pnpm install --frozen-lockfile` and `corepack pnpm build` in R/plat;
   then `mkdir -p /home/user/maps-scratch/batch && cp -a R/plat /home/user/maps-scratch/batch/base-plat` BEFORE the first edit. Commit and push the brief.
3. **The run.** Workflow({ scriptPath: 'R/workflows/53-session-batch.js', args: { lane: LANE, brief: '<absolute path>', tree: R,
   base: '/home/user/maps-scratch/batch/base-plat', scratch: '/home/user/maps-scratch/batch', near: NEAR, checker: { model: CHECKER, effort: 'high' },
   workers: 3, buildNotes: '…', checkNotes: '…' } }). Commit and push plat/ to NEW as WIP every thirty minutes and at each seat's end. After a
   restart: run it again with `fromCheck: true` when /home/user/maps-scratch/batch/build-report.json exists, else whole on the tree as it stands.
4. **The hand-back.** On a pass commit plat/ whole and push; make NO landed record and touch no ledger under docs/. One message to
   PARENT: NEW @ <commit>, BASE, the verdict, the files changed, the ids of the new rows, what the checker noted, what was left undone
   and why. The parent lands with tools/session/land_batch.py and gates the merged tree.
