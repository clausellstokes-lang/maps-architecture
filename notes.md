
## Hardening round S9 (lane `build/M0-c-01-fix-s9`, 2026-12-23) — the builder's outcome

The session's round on queue row Q268 (J855) and on the finding about the gate picks' draws, the first of a chain that lands
as one piece (J848, J878). Choices row C-0602; ledger row @LEDGER@. Sources read beyond the design: the README,
`design-sentences.json` and `probe/prototype.diff` of `docs/validation/spec-river-towns-2026-12-23/`, named by the brief.
Mutants ran only in the lane's mirror; probes, logs and stores: `/home/user/maps-scratch/waves/build-M0-c-01-s9/`.

### LINE 1 — stage 1's edge is the rounded one, its gates on it: FIXED (DECLARED SHIFT), PINNED

* **What stands.** `LevelSetOptions.round` (`reachCm`, `keep`, `first`) and `LevelSet.rounded` (the shares, the level, the
  rim's end value). `levelSet` rounds `selectNodes`' selection with the triangles of `keepClear` held beside `round.keep`
  (copied, never written), and asks for the dry nodes with T ≤ t. Contour and gates read one function, `crossingPoint`
  (levelset.ts), so a gate is the contour's vertex by construction. `movedOutline` reads its guard nodes from the set it is
  given and no longer asks for the selection again: asked without the rounding it would have checked another line.
* **The regime** is read once a slice (`stageOneRound`): `walls.json` `trace.edgeReachM` where `regimes.json` says stage 1 is
  walled, else nothing. `stageOneSet` holds no branch; one-selection.test.ts keeps its force, `round` in its list.
* **The one remembered selection** has the reach, the held nodes (by identity), first or later, and `spanReachCm` in its key;
  the options object is copied. The reading of the sources for writes (kept-arrays.ts) covers the held nodes, the shares, the
  rim and the nodes the town grows from.
* **N-s8c-1 decided:** the value of a node with no land within the reach is 0, a share like any other, not `landShare`'s
  mark −1 (`roundSelection`; pinned by hand in rounded.test.ts). It moves no town of the lists: no crossing meets such a node.
* **Promises stated anew:** clear.test.ts (the slice holds every node near the plaza and has t₁'s land exactly, no longer T's
  selection plus one node; seed 136 of the small frame lost its case when the picks moved, 164, 1445, 1785 and 2689 have it),
  levelset.test.ts (each promise for T's own set and for the slice's), gates.test.ts, picks.test.ts (the dry gate on a deck
  edge), selection.test.ts, rounded.test.ts (the slice stands on the rounding computed beside it).
* **New made towns:** the reroute, tilted sites (seeds 9 and 8 at 8 % east and 3 % north, 17 at 12 % and 5 %, 11 at 20 % and
  5 %; 36 of 160 tilted sites reroute); the deck rule, the river at CITY seed 62 (the one town of 1 – 120 it acts on; none of
  the seven old seeds puts a gate on a deck any more, nor do seeds 1 – 400 of the small river frame) and small site 2; the
  shore sites 100, 16, 3 and 4.
* **Digests recorded again** (all of this item): the 23 of shore.test.ts and the seven of decks.test.ts, one added.

### LINE 2 — a pick's number hangs on its place: FIXED (DECLARED SHIFT), PINNED

`bearingDraws` (gates.ts, a file export): 360 uniforms a pick, one per whole degree of bearing from the nucleus. Pins in
picks.test.ts: the count, whatever the number of candidates; the first pick stands in the degree with the greatest number;
a candidate added beside a pick already taken changes no pick, over 200 keys.

### LINE 3 — a slice takes its gates' new places: FIXED (a new function, NO SHIFT by itself), PINNED

`withGatesAt(slice, points)` (slice.ts, a file export), a `KernelResult`: `E_INVARIANT` for a point more than 60 cm from its
gate's route and for a list of another length. Nothing calls it yet; M0-c-02 S10 imports it from the file. moved-gates.test.ts.

### LINE 4 — the water of an unwalled stage: FIXED (an option, NO SHIFT), PINNED

`spanReachCm`, by the line's words: water already chosen STAYS only where both hold. The trial also ADDED water that the
selection had not reached; on nine made rivers (60, 100 and 200 m wide, three places each) the two give the same nodes. The
triangles of `keepClear` are laid again after it, else the outline could cross a ring it was asked to keep clear.
span-water.test.ts.

### The round's mutant table (the lane's mirror; each source restored from the tree and compared)

Each ran against the test files that hold its line, and against the whole folder where those stayed green.

@MUTANTS@

### Census, behaviour, notes

@CENSUS@

@NOTES@

### The round's gates (this machine; after the last source edit)

@GATES@
