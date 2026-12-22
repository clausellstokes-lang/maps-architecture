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

## When a container is started for this batch alone (J846)

Your creation prompt names PARENT, LETTER, LANE, BRIEF, BASE, NEW, NEAR, CHECKER and WORKERS, and this file is your binding prompt. First read
R/tools/session/child-recipe.md (its Rules and Setup) and R/tools/session/child-resume-2026-10-20.md whole; where they differ from this file, this file
rules. Then:

1. Setup steps 2 and 3 of the recipe (Node 24.12.0; the install; the build). The tree is BASE itself (step 2 above), not main; nothing is
   rendered (the recipe's step 4) and its step 5 is step 3 above. Your prompt is the explicit go-ahead to run the workflow.
2. Read the brief whole. Check once that every file it names exists on BASE and that the text it calls wrong still stands there; an edit whose
   place has changed is reported to PARENT with the reading you propose, and the others go on.
3. Backups: a background loop that every thirty minutes commits plat/ and the brief's folder to NEW as WIP and pushes it (`git add plat docs`, a
   normal push; you are authorised to create NEW and to push to no other branch).
4. A RESTART of the container (they come every two to eight hours; /home/user survives, every process dies): check Node and the install, start the
   backup loop again, then step 3's sentence on restarts. No message to PARENT is needed; say it in the hand-back.
5. A question to PARENT is answered with a delay: send it once, with the reading you propose, and act on that reading after ten minutes when it can be undone.
6. After the hand-back you stop until PARENT writes. Keep your own turns few: no polling, no large reads.
