# M0-a-06 S14: a removal that leaves a damaged map (queue rows Q230, Q231)

The managing session's own diagnosis and prototype (2026-12-23, on commit 5aa10096). `round-a06-s14.json` is the round;
everything else here may be opened by its seats.

* `relevel.diff`: the repair in `packages/kernel/src/tx/relevel.ts`. The record a demoted edge's side lies in is found by
  containment instead of by a shared half-edge, each record is read once a pass, and each side remembers its holder.
* `invariants.diff`: the suite's new row `face-records` (`rows.ts`, `whole.ts`).
* `probe/`: the generators and the hand cases. Each takes the path of a kernel package first and runs with Node and the
  tree's own loader: in `plat/`, `L=$PWD/$(ls -d node_modules/.pnpm/tsx@*/node_modules/tsx/dist/loader.mjs | head -1)`, then
  `node --conditions=plat-source --import "$L" <probe> $PWD/packages/kernel <arguments>`:
  `hand.mts`; `isl2.mts <sequences>`, `isl3.mts <sequences>`; `multi.mts <sequences> [first seed]`;
  `cells.mts <n,n,…>`; `one-entity.mts <n,n,…>`; `two.mts`.
* `out/measured.txt`: what they printed for today's kernel, for the repair's first form and for the filed one.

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
