# check/M0-e-02-close-s6 — hand-off to the seat that finishes (written 2026-12-23 by the first seat)

Read first: this file, `plan.md`, `figures.md`, `mutant-table.md`, the verdict draft `plat/docs/build/checks/M0-e-02-s6.md`
(every row filled except those marked PENDING), `notes-draft.md`, `cleanroom-draft.txt`. REUSE every finished log that
has its `.rc`; re-run nothing that is finished.

## What is decided already (first seat's evidence, all CONFIRMED)

LINE 1 fixed and confirmed; 20 mutants red (control green); the registered refusal census does not rise (refusals 0 → 0,
dropped 12 → 12 on the pattern); quick gates, scan tests, NEAR, landed:verify green; no blocker; one finding for the
session's ruling (N-s6c-1) and four notes. So the verdict is PASS unless RELATED shows a red that is the round's own
and not the reported seam.

## LEFT (in order)

1. `chain.done` exists and the chain's PID is gone; `python3 /home/user/maps-architecture/tools/machine_profile.py --id`.
   Confirm the tree's three hydro sources and six hydro test files are still `cmp`-equal to mirror `m1` (the runs were
   made on them), and `m1` – `m3` equal to `pristine/`.
2. RELATED: read `chain/09-related.log`'s last lines (fold.py's sum: files, tests, passed, failed, every red named) and
   `chain/replay.results`. Judge each red:
   * `packages/site/test/water/mouths.test.ts` 'a tributary that already stood on the kernel's ring keeps every byte …'
     — the builder's REPORTED seam (48 → 49 points): expected RED on the tree, GREEN on `mB`. That is the round's
     declared effect on another item's pin (M0-e-03 S7's), reported for the joint landing, not a failing line.
   * `packages/layout/test/growth/s5ab/held.test.ts` (seed 13) and `q173.test.ts` — Q173's old pins, on the head's
     declared list; `bench/test/site/summary.test.ts`'s canary — declared (J772 (7)); expected red on tree AND on `mB`.
   * the other declared reds of the brief (Q152, Q191, Q282, Q226, Q263, J176, Q229's three 5 000 ms tests).
   * ANY OTHER red: green alone on the tree = a load flake (a note); red alone on the tree and green on `mB` = the
     round's — then decide by the blocker rule (a test of the item, or a file that existed before on that test's import
     path changed by the round = the item's red = FAIL with that line).
   Fill the RELATED row and the seam paragraph of the verdict (files, tests, passed, failed, seed 1223202602, the
   worker counts in `09-related.log`), and the verdict's first paragraph and word.
3. Notes: append `notes-draft.md` to `plat/docs/build/checks/M0-e-02-notes.md` (replace <VERDICT>; add a row for any
   RELATED note). Ledger: the next free L id (`grep -o '^| L-[0-9]*' plat/CLEAN-ROOM.md | sort | tail -1`), row from
   `cleanroom-draft.txt` (fill <NEXT>, <SEATS>, <SECOND SEAT>), appended after the last L row; copy it into the
   verdict's last section.
4. Gates after the docs, in `plat/`: `corepack pnpm scan` (0 unreviewed — reword OWN text if it hits, never edit the
   allow list), `corepack pnpm lint` (exit 0).
5. Records (read each record's `owns` first, J826 — `check-M0-e-02-notes.json` owns the notes file alone):
   `corepack pnpm landed -- check-M0-e-02-s6 --lane check/M0-e-02-close-s6 --wave flow-7 --owns plat/docs/build/checks/M0-e-02-s6.md`
   `corepack pnpm landed -- check-M0-e-02-notes --lane check/M0-e-02-close-s6 --wave flow-7 --owns plat/docs/build/checks/M0-e-02-notes.md`
   then `corepack pnpm lint` and `corepack pnpm landed:verify -- flow-7 --item M0-e-02` again; quote both in the verdict.
6. Delete `node_modules` of `m1 m2 m3 mB` (`rm -rf S/m*/plat/node_modules`); state it in the verdict's mirrors section.
7. `docs/lane-events.log`: "<date> check/M0-e-02-close-s6 LANDED plat/docs/build/checks/M0-e-02-s6.md (<verdict>) …".
8. Return the structured result: verdict pass / fail; the report names N-s6c-1 FIRST (the session must rule on it at
   the joint landing); failing_lines only for a blocker.
