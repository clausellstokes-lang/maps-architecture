# M0-a-06 S14: a removal that leaves a damaged map (queue rows Q230, Q231)

The managing session's own diagnosis and prototype (2026-12-23, first on commit 5aa10096, the filed second form on 8e6dafbe). `round-a06-s14.json` is the round;
everything else here may be opened by its seats.

* `relevel.diff`: the repair in `packages/kernel/src/tx/relevel.ts`. The record a demoted edge's side lies in is found by
  containment instead of by a shared half-edge, each record is read once a pass, and each side remembers its holder.
* `invariants.diff`: the suite's new row `face-records` (`rows.ts`, `whole.ts`).
* `probe/`: the generators and the hand cases. Each takes the path of a kernel package first and runs with Node and the
  tree's own loader: in `plat/`, `L=$PWD/$(ls -d node_modules/.pnpm/tsx@*/node_modules/tsx/dist/loader.mjs | head -1)`, then
  `node --conditions=plat-source --import "$L" <probe> $PWD/packages/kernel <arguments>`:
  `hand.mts`; `isl2.mts <sequences>`, `isl3.mts <sequences>`; `multi.mts <sequences> [first seed]`;
  `cells.mts <n,n,…>`; `one-entity.mts <n,n,…>`; `two.mts`.
  From the fresh reader: `hand2.mts`; `quad.mts <n,n,…>`; `corr.mts <sequences>`; `dbl.mts`; `gen.mts <sequences> [first seed]`.
  `seq.mts <seed> <steps> [along|default] [v]` replays one drawn sequence of `test/tx/fuzzgen.ts`.
* `out/measured.txt`: what they printed for today's kernel, for the form that asks every record again and for the first
  filed form; `out/second-form.txt` for the second filed form.

## What the measurements say

| probe | today | first form | filed form |
|---|---|---|---|
| eight hand cases | six damaged, two throw | not run | sound, load, equal bytes |
| `isl2.mts`, 1 200 sequences | 48 damaged | 0 | 0, equal bytes to the first form |
| `isl3.mts`, 1 200 sequences | 23 damaged | 0 | 0, equal bytes to the first form |
| `multi.mts`, 150 sequences | 76 damaged | 0 | 0, equal bytes to the first form |
| `cells.mts`, charge at 64 and 120 squares | 1 280, 2 400, damaged | 267 138, refused | 962, 1 802 |

The first form is the one the earlier draft carried (it asked every record again for every side). The new row of the
suite names every damaged commit of `multi.mts` and none of the sound ones; its first form (no half-edge on two records'
rings) missed four.

## What stays open

* The face records of a removal are the only thing that moves. No derivation of a town demotes an edge today.
* The kernel's own tests with the repair: `K05` in `test/tx/hardening.test.ts` pins the charge of one removal and moves;
  the list of rows in `test/invariants/fixtures.test.ts` gains a name. See the round's text for the rest.

## The second form (after a fresh reader, 2026-12-23)

A reader who had not written the repair tried to break it: 2 600 random histories, 56 928 commits, 3 424 of them demoting,
no damaged map (today's kernel fails 25 of 300), and every history that is sound today keeps its bytes. Four things were
mended; both diffs hold them.

* **The charge grew with the square of the closed shapes that leave one face**: each new record walked the cycles of all
  demoted sides beside it again. `cutOf` walks them once for a parent record and a new level. `quad.mts`: 11 210, 34 450,
  136 760 and 523 510 before at 64, 120, 250 and 500 squares, 2 890, 5 410, 11 260 and 22 510 now; the same arenas to the
  byte over 1 527 commits of `multi.mts` and 15 354 of `gen.mts`.
* **The suite's row passed a record that lists another face's hole.** Its fourth reading: every hole a record lists lies in
  its face. Of 95 arenas damaged that way (`corr.mts`) the first form passed 73; now none.
* **A missing hole was reported twice**, once from each side of its ring (`dbl.mts`); a ring with positive area is a face's
  outer ring and is no longer read as a hole.
* **Two mutants the round names lived through all eight hand cases**: the holes left out of the containment test, and an
  own child's sides not moved to it. `hand2.mts` holds the two cases that kill them.

The closing check of M0-d-04 S5 met one more damaging sequence by itself (`rng(1401663)`, ALONG_MIX, step 17):
`seq.mts 1401663 24` leaves today's kernel with two L2 records on one view face, and the repaired one sound.

Not shown here: the equality of whole towns at CITY (the reader finished the test size of relief-60 seed 1, five stage
roots equal). The round shows it.
