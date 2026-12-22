# Batch 1 — the rounds that follow the role `shape` (lane `session/shape-rows-1`)

**What may move: nothing.** No digest, golden, snapshot or root. Edits 3, 7 change the text of a debug build's assertion on a copied
arena; edit 6 changes a production bundle's own text; edits 1 and 10 refuse unlawful input; edit 9 adds a clause no arena on the head
can fail. The API is frozen: no export of a folder index or the barrel is added, removed or renamed.

**"Red" means:** with the one mutant applied and everything else in place, at least one of that edit's own pins fails; and each pin of a
source edit fails on the base, before the edit. The base is `wip/child-a02s4b` at the commit the parent names: it must hold M0-a-02 S4
(registry version 2) and M0-a-06 S10 (a copy's negative restore generation). Paths are under plat/packages/kernel/.

**For every edit.** Inside the files its row names and nowhere else; a change another item's file needs is reported. No writer on the
base makes a `shape` row, so a test plants it with `addRole`, AND ONLY WHERE THE VERTEX DOES NOT CARRY IT YET: a later round of
M0-a-05 writes it, and a second one throws. Message texts are pinned whole. A new test that reads source text strips comments and
strings first. This brief is whole: no other file of docs/validation/ is opened. A session prototype of every edit passed its pins, and
each mutant named was red on it.

| # | item and line | files | the defect and the edit | the pins | the mutants |
|---|---|---|---|---|---|
@@ROWS@@

## Fixtures that worked (offered, not binding)

* **A guarded own point** (edits 1, 9): on `framed()` of test/tx/support.ts, role `invisible`, L2: base:A (3142, 2862) – (499, 2966), then
  base:C through (3142, 2862), V = (1800, 2915), (499, 2966). V is a split vertex of degree 2; plant `(shape, base:C)` there. At L1 the row
  lands in the routes chunk, at L2 in a partition. A crossing: base:D (1800, 1500) – (1800, 3600). C on a third edge: base:C again, V – (2300, 1000).
  A rider that leaves at V: (3142, 2862), V, (2300, 1000). C's edges finer than the row: A at L1, D through V at L2, the row planted at L1.
* **A copy** (edits 3, 7): `compactSlots(p)`, and `decodeArena(encodeArena(p), p.key, …)`; `restoreGeneration` by path from tx.
* **The lifecycle arena** (edit 4), on the 4 000 cm frame: way:h (0, 1300, 2700, 4000 on y = 2000), way:v (x = 2000), the L1 faces at (1000, 1000)
  and (3000, 3000) owned, kerbs y = 1000 west and y = 3000 east, an L3 line (1000, 0) – (1000, 1000), an L4 line (0, 500) – (1000, 500); way:v rekeyed
  from (2000, 2000) to (2000, 4000). Four chunks come out: the routes, L2, L3, L4.
* **splitThrough** (edit 10): QUARTERS of step1-2's support, L2, edge 11, at (510, 300) for a new vertex and (510, 20) for an existing one.

## NEAR

`packages/kernel/test/arena packages/kernel/test/io packages/kernel/test/facade packages/kernel/test/invariants packages/kernel/test/insert/step1-2 packages/kernel/test/tx/savepoint.test.ts packages/kernel/test/tx/shape.test.ts packages/kernel/test/gate/roles.test.ts packages/testkit/test/kernel/io packages/testkit/test/crosshost/production.test.ts packages/testkit/test/runner/judges.test.ts packages/site/test/water/references-row.test.ts packages/site/test/water/stage.test.ts bench/test/timing-phase/bundle.test.ts`

## Provenance

One row in plat/CLEAN-ROOM.md for the lane. Rows in plat/docs/build/choices.md for the edits that decide something: 1 (the refusal
and its text), 2 (such a ring is an invalid arena), 3 with 7 (the message for a copy), 6 (the switch starts from the define), 9 (where
the clause stands, and its level view), 10 (the refusal). One line per edit in its item's notes file (checks/<item>-notes.md), naming
the row it closes. Landed records the parent re-lands: M0-a-15, M0-a-02, M0-a-16, M0-a-14, M0-a-04, and each one's notes record.

## What each edit rests on

@@EVIDENCE@@
