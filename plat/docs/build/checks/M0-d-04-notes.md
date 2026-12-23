# M0-d-04 — minor notes for the hardening milestone M4

These notes come from lane `check/M0-d-04` on 2026-10-05. None of them fails the item (J180); the blockers are in
`M0-d-04.md`.

1. **N-1 `digestLeaf`'s signature.** M0-work.json lists `digestLeaf(record)`. The code has
   `digestLeaf(entry, geometry)`, where `entry` is the record with its kind, id and identity, and `geometry` resolves
   its references in the arena. C-0194 (3)–(4) implies this but does not name the signature change. A sentence in
   C-0194, or §14's line at M1, would close it.
2. **N-2 Reach paths the oracle shows redundant.** Four mutants survived the fuzz, removal and regression sequences:
   K3 (the promoted and demoted vertices left out of `Ev`), K5 (`pairReg` lookups dropped), M1 (`changedEntities`
   ignored in `onDirty`) and M19 (`dirty.roles` entities ignored). Each path is either a safety margin or covered by
   another path on these runs. A fixture that needs each one alone would pin it. The model test "a record whose face
   changed beside a batch that never named it" does not isolate `changedEntities`, because the batch's own `owners`
   already names `plot:1` (M1 survives it). Either rename the test or find a fixture outside `owners`.
3. **N-3 The chain item's entity.** Mutant K12 (the entity dropped from the chain item's lanes) survived. The entity
   still reaches the digest through the bucket and the sort, but two keys that differ only in entity and land in the same
   bucket hash alike in their items. Add a test that renames one chain's entity.
4. **N-4 The records leaf's kind.** Mutant M23 (the record kind dropped from `recordsLeaf`) survived. It is equivalent
   at M0, because derivation (7 fields) and naming (2 fields) never share a lane stream. When M3a adds the `order` kind,
   a test should pin the kind.
5. **N-5 Naming records.** No test changes a naming record and checks that the records digest moves. It does, since the
   leaf writes `salt`, `epoch` and the slices, but the excluded-fields test only exercises a derivation record.
6. **N-6 The face sort key's ties.** Bucket items with equal `rank` keep their Map insertion order. The key is total for
   live level-m faces (§3.3), but a degenerate face (an outer ring with no vertex of level ≤ m) would fall back to
   [0, 0, 0, 0]. Asserting the key's uniqueness in debug builds would make that visible.
7. **N-7 Equivalent survivor M16.** M16 did not match the code (a bad match: the indentation). The behaviour it aimed
   at, the object key count, is covered by M26 (keys dropped, killed).
8. **N-8 The timing harness has no arena.** `timeDigest`'s recompute does not include the plats layer's level-digest
   recomputation (C-0194 (11)). M0-t-00 times the bar on the spike city with geometry. When the record is read, it
   should say which workload it timed.
9. **N-9 `isOwnChild`'s silent exclusion.** An own child that is also owned differently from its parent is kept in. A
   test with a re-owned materialised own child would pin that rule.
10. **N-10 Test-name precision.** "the oracle catches a stale leaf" catches a stale model leaf only. B-1's test will add
    the kernel half, and the name could say which half it covers.
11. **N-11 Importer reds seen outside scope.** On 2026-10-05, `testkit/test/kernel/arr-booleans-buffers/` (M0-a-08,
    busy) held seven scratch `zz-debug*.test.ts` files that fail, plus 5 reds in `agreement.test.ts`. This is a note for
    the session, not this item's.

## Closing round (lane `check/M0-d-04-close-r1`, 2026-10-05)

None of these notes fails the item. Each is a further hardening test, and the hardening milestone is M4.

12. **N-12 A chain's x coordinates.** Probe mutant K13x (`W.i32(0).i32(q[i])`, so a chain point's x is written as 0)
    survived the kernel digest tests (50/50) and the model digest tests (51/51). The fix round's chain-geometry tests
    move the way only in y (y = 2000 against y = 2100). Its twin K13y (y written as 0) was killed by both tests. To
    pin the x half, add a pair of arenas whose way differs only in x, for example a slanted street whose interior
    point moves east.
13. **N-13 A hole's geometry, beyond its presence.** Probe mutant K16c wrote each hole ring as its length only
    (`for (const h of holes) W.u32(h.length)`). It survived both suites (50/50 and 51/51). The new tests show that a
    hole enters the face's digest and that holes are sorted, but not that moving a hole moves the digest. Add a test
    in which the same face has its hole at two positions, for example `HOLES[0]` shifted by 100 in x.
14. **N-14 A face's kind at the model leaf.** K11 (the face kind written as 0) is now killed by the kernel test, as
    B-3 (a) asked. It still passes the model digest suite (51/51), because no model test retypes a face. The kernel
    test is enough for the promise. A model test that moves a leaf through a retype would pin the end-to-end path.

## Closing check of session round S1 (lane `check/M0-d-04-close-s1`, 2026-10-11; verdict in `M0-d-04-s1.md`)

None of these fails the item (the blocker rule of the lane's brief; N-45, J202): each is a test gap on code that does
what its claim says, an equivalent survivor, or another item's case.

15. **N-15 `ModelDigest.layer()`'s restore sync is unpinned (mutant M6).** C-0305 (2) names `layer` among the reads
    that follow a restore. Mutant M6 (`layer()` without `this.syncGenerations()`) passes the item's own tests
    (`Tests 121 passed (121)`). The code is right, CONFIRMED by this seat's mirror probe `zz-close-s1b.test.ts`: on the
    tree, `md.layer(l)` for every layer, straight after a restore across n = 1 and 3 committed batches (no commit, no
    re-attach, no other read), equals a fresh twin's layers and differs from the pre-restore ones (green); under M6 both
    cases are red (`2 failed`). No honest path reads `layer()` there today: the runner re-registers the arena
    (`addArena`) right after a rollback (C-0295). **Handling:** add `layer()` reads to model.test.ts's "read at once, no
    commit and no re-attach" pin. Hardening milestone M4, or the item's next touch.
16. **N-16 Equivalent survivors of round S1 (judged by this seat).** K2 (the listener's generation skip dropped) and
    K8 (its compare inverted): a foreign state the listener patches keeps its old generation, so the next read rebuilds
    it and counts the build, and `changedEntities` answers [] (it checks the update's generation); the patch path has
    no throw site but the role-name check, so only work differs. M7 (`addArena` does not note the generation), M8 (the
    sync never records the new generation) and M9 (the sync runs only at depth 0): extra re-hashes only, same digests.
    C-0305 (2)'s "O(arenas) per step when nothing moved" is a cost claim; M8 would break it silently, and no timing is
    taken on this machine. **Handling:** if the cost claim is to be held, a count pin (leaves re-hashed per commit after
    a sync) at the hardening pass, M4.
17. **N-17 The dead-image case reaches this item's key (cross-reference: `checks/M0-a-06-notes.md` N-24).** An image
    taken before an earlier cross-commit restore, put back at the version the arena has reached again, does not bump the
    restore generation, so the (generation, version) key names two contents. This seat's mirror probe
    (`zz-close-s1b.test.ts`, A taken, one commit, B taken, restore A, one commit, read, restore B) printed
    `generation 1; read===fresh false; read===seenB true`: the maintained level digests read stale. It is the kernel's
    case (M0-a-06's `restoreSavepoint`, N-24) and is not reachable by the runner, which uses its images last-in
    first-out (C-0295). **Handling:** with N-24's round (M0-a-06). Once the generation also moves there, this item
    needs no change. If that round instead refuses a dead image, this item needs nothing either.

## Consolidation round C1 (R6; lane `build/M0-d-04-consolidate-1`, 2026-10-12) — the builder's map and notes

The round applies `consolidation/model-tables-plan.md` §1.6 D-1 – D-5, §2 C-model-4 and §3.3 T-tests-2 to the MODEL half
of the owns (`model/src/digest/`, `model/test/digest/`); the kernel half (`kernel/src/digest/`, `kernel/test/digest/`)
is untouched (J270 (a), kernel-plan §1.12 D-1). D-3's branch: **R4 had landed** (`identity/lineage.ts` exports the
`unknown`-form `isU32`), so `leaf.ts` and `records.ts` import it by path.

**What changed, file by file** (no test file merged, renamed or moved; every `describe`/`it` title kept — 64 = 64,
`vitest list` before and after):

| old | new |
|---|---|
| `src/digest/model.ts` `writeHash` (5 call sites), `sameHash` (4 call sites) | `src/digest/encode.ts` `writeHash128`, `sameHash` (file-level exports, not in the index); `model.ts` imports both |
| `src/digest/leaf.ts:149` inline four lanes; `:88` inline `>>> 0` lane tests | `writeHash128(W, d)` (the count lane `W.u32(digests.length)` stays outside); `!isU32(lin[0]) \|\| !isU32(lin[1])` from `../identity/lineage.js` (the length test kept) |
| `src/digest/records.ts:87`, `:93` inline four lanes; `:54` inline lane tests | `writeHash128(w, l.hash)`; `w.utf8(p)` then `writeHash128(w, h)` (the partition lane stays outside); `isU32` from `../identity/lineage.js` |
| `src/digest/timing.ts:51` `same` | `sameHash` from `./encode.js` |
| comments: `index.ts:1–5`, `model.ts:19–22`, `canonical.ts:2–4`, `workload.ts:39` (the generator), `records.ts:2` (its own tags) | C-model-4: design statements citing C-0194, C-0305, C-0299, C-0287 (2), C-0295, §6.1, §6.2; no round, note or checker narration |
| `test/digest/leaf.test.ts:32`, `model.test.ts:12`, `records.test.ts:22` — three local `hex` | `test/digest/support.ts` `hex(h: Readonly<Hash128> \| null \| undefined)` (`String(h)` for null/undefined, as `model.test.ts`'s and `records.test.ts`'s gave); `leaf.test.ts`'s `reference()` writer kept local as the independent oracle |
| `test/digest/model.test.ts:2–5` header ("N-16", "Round s1 (N-56 (5) …)") | the rule as it stands (C-0299, C-0305); the describe title `'N-56 (5): a savepoint put back …'` kept verbatim (the checks cite it) |
| `leaf.test.ts` "refuses an entry holding another record, a malformed lineage …", `records.test.ts` "refuses … a malformed slice hash" | the `toThrow(RangeError)` lines kept; added the message pins over `[1.5, 0]`, `[0, 1.5]`, `[-1, 0]`, `[1, 2, 3]` (D-3's promise "messages unchanged" — see N-c1-1) |

**Mutant-kill map** (by title; nothing moved). K1 – K16 (round 1, kernel) and K1 – K8 (s1, kernel) → `kernel/test/digest/
levelDigest.test.ts`, untouched. M1 – M28 (round 1) and M1 – M10 (s1) → `leaf.test.ts`, `model.test.ts`,
`records.test.ts` under the same titles. Re-killed in this round's mirror with the consolidated tests (`--bail=1`, the
model digest folder): M2/M3/M5 (owned digests dropped, as A3/A4: "the leaves of the shaped records are the
snapshot's …"), M6 (pinned flag: "the header: kind, id, lineage, parent, existence and every flag move the leaf …"), M20
(lineage: "every M0 kind has its order and its layer …"), M27 (parent: the snapshot test), M28 (children dropped, A5:
"the oracle catches a stale leaf …").

**This round's targeted mutants** (29 in the mirror, one at a time, restored by copy and `cmp`): A1 (`writeHash128`
drops lane 3), A2 (lanes 0 and 1 swapped), A3, A4 (leaf owned digests), A5 – A9 (model node children, node leaf, layer
tops, root layers, plats level digests), A10, A11 (records node leaves, root node hashes), B1 (`sameHash` always true),
B2 (always false), B5 (timing oracle flag always cleared), H1, H2 (`hex` constant, lane 0 only), P1 (`canonical.js`
imported on the digest path: the source scan), E1 – E3 (M27, M20, M6) — **killed**; C1 – C5 (D-3: a lane test or the
length test dropped in `leaf.ts` / `records.ts`, `isU32` admitting any number) — **killed after the message pins**
(before them they survived, on the pre-round sources too: N-c1-1); A12, B3, B4, H3 — **survive**, each also on the
pre-round sources (N-c1-2, N-c1-3).

**NO-SHIFT evidence.** A probe (mirror only) over the pre-round sources and over the consolidated ones: every model leaf,
layer, root and oracle verdict of `syntheticCity` seeds 1, 2 and 97, every records leaf, node and root, three
re-derived districts each, `timeDigest`'s record under a fake clock; twelve fuzz seeds × three switch sets × sixteen
steps (both roots, the oracle, the eleven layers, the five kernel level digests, every way leaf); the refusal texts of
malformed lineages, geometry digests and slice hashes; the digest index's runtime export names — 80 690 lines,
**byte-identical** (sha256 `ee6d9b14…`). The pre-round tests on the new sources 64/64; the new tests on the pre-round
sources 64/64. The digest index's non-comment lines are identical (exports unchanged; the barrel untouched).

**Refusals (J264, N-58).** Digest operations over the registered families (the twelve fuzz seeds × three switch sets,
the three CITY seeds): **0 refused before, 0 after**. The fuzz generator's kernel batches refused `E_KEPT` 72 times per
switch set, identically before and after: an L1 insert crossing kept finer content — UNLAWFUL by §3.3's kept-content
rule, the kernel's typed REFUSE (M0-a-06/M0-a-07's), not this item's operation; the run skips the batch, and no §11.4
door hands a raw kernel batch to a user (the stages route their inserts). The probe's malformed-input corpus (20
cases): refused 20 before, 20 after, the same `RangeError` texts — UNLAWFUL (a lineage or slice hash is minted, never
typed by a user), REFUSE.

N-c1-1. **D-3's refusal text was unpinned** (CONFIRMED). The two oracle `it`s asserted `toThrow(RangeError)`, which
`LaneWriter.u32`'s own RangeError also meets, so dropping the leaf's or the records leaf's lane or length test (C1 – C5,
and their twins C1b, C2b, C4b on the pre-round inline tests) passed. The `[1, 2, 3]` case is the fail-safety one: without
the length test a three-lane lineage would be digested on its first two lanes. This round adds the message pins inside
the two `it`s (green on the pre-round sources, red under C1 – C5).

N-c1-2. **Equivalent or golden-only survivors** (PLAUSIBLE equivalent in output on honest input). B3 (`sameHash` on lane
0 only: two digests differing in lanes 1 – 3 alone is a 2⁻⁹⁶ event), B4 (`timeDigest`'s oracle flag cleared only when
both trees differ: the workload's trees never differ), H3 (`hex(null)` as zeros: no test compares a null digest's text
with a hash's).

N-c1-3. **The records root's partition lane has no golden** (CONFIRMED survivor A12, and A12b on the pre-round
sources). Dropping `w.utf8(p)` from `rootHash` changes the persisted records root but not its equality with the
recomputation (both use the writer), and the node hash already commits to the partition. The same holds for any change
of the node, layer and root writers' lane forms that both the maintained and the fresh paths share: only
`leaf-snapshot.json` pins persisted bytes (the leaves). This round kept every byte (the probe). **Handling:** a
roots golden (`syntheticCity(1)`'s model and records roots) at the hardening pass, M4, or with M1's stored root (§2.9).

N-c1-4. **A comment in another item's file is now incomplete** (for the session). `model/src/identity/lineage.ts:14`
says `isU32` … are shared by "the identity and matching modules"; the digest module now imports `isU32` too (D-3). The
file is M0-d-05a's: one word at that item's next touch ("the identity, matching and digest modules").

## Closing check of consolidation round C1 (lane `check/M0-d-04-consolidate-close-1`, 2026-10-12; verdict in `M0-d-04-c1.md`)

None of these fails the item under the lane's blocker rule. Each one is a citation slip that comes from the brief and
the plan, a test gap on code that is right, or another item's case. Each test gap also survives on the pre-round
sources. These are this seat's own mutants (X…), run in its own mirror.

N-c1-5. **The comments cite C-0305 for the restore-generation reading, but that row is now C-0308** (CONFIRMED by
reading `choices.md`). C-0305 is now M0-e-04's collinear-perimeter row. The digest row was renumbered to C-0308, whose
own text says "Renumbered from C-0305 (collision) … (J266)". The stale id appears in this round's rewritten comments:
`model/src/digest/index.ts:5` ("Readings … C-0194, C-0305", new in this round), `model.ts:19` and
`test/digest/model.test.ts:5`. It also appears in the kept describe title `model.test.ts:272`, in the untouched kernel
half (`kernel/src/digest/levelDigest.ts:34, 111, 648`, `kernel/test/digest/levelDigest.test.ts:5, 326`), in C-0330's
cited rows and in notes N-15 and N-16 above. The plan (§2 C-model-4) and the lane's brief both prescribed "C-0305", so
the builder followed them. The comments describe the code correctly; only the row id is wrong. **Handling (belongs
before M4):** the session replaces C-0305 with C-0308 in the item's comments at its next touch, for example the kernel
plan's R13 or a session doc sweep. The session also decides whether the two describe titles change, since J263 Q8 keeps
cited titles, and corrects the plan's C-model-4 text.

N-c1-6. **The plats node's level-4 lane is unpinned** (mutant X22, PLAUSIBLE equivalent on the item's families). In
`model.ts` `platsHash`, `[0, 1, 2, 3, 4]` → `[0, 1, 2, 3]` passes the model digest tests (`64 passed (64)`). It also
passes `bench/test/determinism` at 1000 (`51 passed (51)`), and its twin X22b passes on the pre-round sources. The fuzz
generator writes levels 1–3 only, so L4's digest never moves in a test. The code is right: it reads `[0, 1, 2, 3, 4]`,
and the NO-SHIFT probe is byte-identical. **Handling:** at M4, a pin that a level-4 commit moves the model root and the
`plats` layer.

N-c1-7. **The subtree oracle's identity comparison is unpinned** (mutant X25; its twin X25b also survives on the
pre-round sources). Dropping `if (!sameHash(this.layer(layer), identityHash(…))) mismatches.push(layer)` passes the
model digest tests. No test makes the identity layer stale under `subtreeOracle`. **Handling:** at M4, a stale
tombstone or event-block pin under `{ subtreeOracle: true }` that the oracle must name `identity`.

N-c1-8. **Survivors on the round's own helpers** (judged by this seat; overlap with N-c1-2 and N-c1-3).
* X4 and X7 (`sameHash` ignores lane 3 or lane 0): equivalent in output on honest digests.
* X27 and X28 (`timeDigest`'s flag reads one tree only; X27b and X28b survive pre-round): the workload's trees never
  disagree, so only fault injection could tell. X29 (the flag inverted) is killed.
* X15 (the records root's partition lane dropped) is the builder's A12 / N-c1-3. This seat confirmed it independently,
  and it also survives `bench/test/determinism` at 1000 (`51 passed (51)`). The node hash already commits to the
  partition. This seat's NO-SHIFT probe shows the bytes kept.

**Handling:** with N-c1-3's roots golden (M4, or M1's stored root). A direct unit pin of `writeHash128`'s lane order and
`sameHash`'s four lanes would close X4 and X7 too.

N-c1-9. **A fourth copy of the digest equality sits outside this item** (for the session's bench consolidation plan).
`bench/src/determinism/records.ts:29` `same` is the same four `===` as `encode.ts` `sameHash`. The file is M0-d-09's.
Model-tables-plan §1.6 D-2 does not list it, because the plan covers @plat/model and @plat/tables only. Whether the
bench should import a model file-level helper is a dependency-direction question (the lint's bench-boundary).
**Handling:** the bench's consolidation plan.

N-c1-10. **A foreign RELATED red, routed to the session with its seed.** `testkit/test/edge/repins.test.ts`
"EP-01/S8/zero-length at 2521534151: S8's seam-portals row refuses lawful input — refused-lawful, named, rolled back
(Q41)" now reads `expected 'laddered' to be 'refused-lawful'`. The once-refused lawful input now succeeds, which lowers
the refusal count. Replayed red identically in this seat's pre-round mirror (`Tests 1 failed | 23 skipped (24)`), and
the test file is the same as the tree's. It is not this item's: the pin is stale after another item's Q41 fix.
**Handling:** that item's next round re-pins the cell to its laddered outcome.

## Hardening round S2 (lane `build/M0-d-04-fix-s2`, 2026-10-19; choices C-0412) — the builder's row-by-row outcome

The session's hardening round of the item (J237 (2)) on the inventory's FIX-NOW rows and the re-triage's rulings (J423:
N-6 KEPT; N-16 DEFERRED to M4, report only). Mutants ran one at a time in this lane's mirror with
`vitest run --maxWorkers=1 --bail=1` over both digest test folders (the item's own: `kernel/test/digest/`,
`model/test/digest/`), each file restored from the tree and checked with `cmp`. "Killed by" names the first red test.

| row | outcome | evidence (pin, or text) | mutant → verdict |
|---|---|---|---|
| N-1 `digestLeaf`'s signature | FIXED (text) | C-0412 (1) names `digestLeaf(entry, geometry)` as the item's `digestLeaf(record)`; `leaf.ts`'s doc says it | — (choices row) |
| N-2 reach paths | PINNED (K3, M1, M19), 2 equivalent | kernel "a promotion moves a face no dirty face names …" (the north L2 face is in no dirty face list and `owners` lacks its owner; only the record's `promoted` reaches it); model "a record whose face a promotion changed, in a batch that names it nowhere (owners, roles) …" (`changedEntities` alone); model "the model's own reach is the batch's owners and roles (§3.3) …" (the kernel half missed: `changedEntities` answers [], so `roles` and `owners` alone); the old test renamed to say its batch names the plot in `owners` | K3, K3a (promoted) → killed; M1 → killed; M19, M19o (`owners` dropped) → killed; K3b (demoted alone), K5 (pair registrations) → survive: PLAUSIBLE equivalent (N-s2-1) |
| N-3 the chain item's entity | PINNED | kernel "a chain's entity enters its chain item: 65 arenas …" (65 entities over 64 buckets: by pigeonhole two share a bucket, where only the entity lane tells their items apart) | K12 → killed (and by the arena golden, model folder alone) |
| N-5 naming records | PINNED | records "a naming record: its salt, its epoch and each cited slice move its leaf, its node and the records root" | N5m (a naming record's fields skipped) → killed |
| N-6 the face key's ties | FIXED + PINNED | `sortItems` refuses two face items with one key (message pinned verbatim); kernel "two faces of one level that share a sort key are refused …" (every vertex written to L4 in place: both L1 faces read [0, 0, 0, 0]; the level and the FaceRef both refuse) — red on the pre-round source (the reconstructed pre-round `levelDigest.ts`: `1 failed | 136 passed (137)`, that test only) | N6m (the check off), N6r (the FaceRef's own sort) → killed |
| N-9 `isOwnChild`'s re-owned child | PINNED | kernel "an own child re-owned is its own face again: it enters its level's tree, and leaves it when owned back" (L0, L1 equal; L2 – L4 move; owned back: every level as before) | N9m (the owner comparison dropped) → killed |
| N-10 the test's name | FIXED (title) | "the oracle catches a stale model leaf (the kernel half: the test above): a record changed in place without its write" | — (title) |
| N-12 a chain's x | PINNED | kernel "a chain's x coordinates enter its chain item: a slanted way whose bend moves 2 m east …" (ChainRef, with and without the ordinal) | K13x → killed (and by the arena golden) |
| N-13 a hole's place | PINNED | kernel "a hole's place enters its face item: the same face with its hole 1 m east, or 1 m north …" (three FaceRefs distinct) | K16c → killed |
| N-14 a face's kind at the model leaf | PINNED | model "a face's kind reaches its owner's leaf: two arenas equal but for one face's kind …" (leaf and root) | K11 → killed by the kernel test, and by this model test alone (model folder only) |
| N-15 `layer()`'s restore sync | PINNED | model 'read at once, no commit and no re-attach' (all six): the eleven `layer()` reads first, equal to a model registered now (under `deferLeaves` the plats node; the leaves wait for the boundary by design), the plats node (and, undeferred, the network node) unlike before the restore | M6 → killed |
| N-16 C-0308 (2)'s cost claim | REPORTED (DEFERRED to M4, J423) | no counter on `ModelDigest` (none built); the timing record carries it | M8 → survives (state confirmed) |
| N-c1-3 persisted roots | PINNED | `roots-golden.json` (recorded on the pre-round sources): syntheticCity(1)'s model root and layers, records root and nodes (records "the persisted roots of syntheticCity(1) …"); the arena's root, layers, five level digests (model "the persisted model root over an arena …"); `writeHash128`'s order and `sameHash`'s lanes (leaf.test.ts, two) | A12, RN1, NL1, LL1, RL1, A1, A2 → killed (golden); X4, X7 → killed (unit) |
| N-c1-6 the plats L4 lane | PINNED | model "an L4 commit moves the plats node and the root, and L0 – L3 stay …" | X22 → killed (and by the arena golden) |
| N-c1-7 the subtree oracle's identity | PINNED | model "the subtree oracle compares the identity node: a lifecycle event changed in place …" (subtrees: `['identity']`; root mode: `['root']`) | X25 → killed |
| L30 (with M0-m-01) | KEPT, no change | `workload.ts`'s frozen `LIFE` is the synthetic workload's constant, not a record writer (queue Q87: "M0-d-04 none") | — |

Mutants: 28 over both folders (25 killed; K3b, K5, M8 survive) and four replays over the model folder alone (K11, K12,
K13x killed; K16c survives there, killed by the kernel test). No output shift: every new test is green on the
reconstructed pre-round kernel source but the N-6 pin; the golden was recorded on the pre-round sources.

**Census (J264, N-58).** Digest operations over the registered families — model fuzz 12 seeds × 3 switch sets × 16 steps
(2 880 operations), kernel fuzz 38 sequences (5 420), syntheticCity 1, 2, 97 (24): **0 refused before, 0 after**, the probe's
output byte-identical. Kernel batch refusals in those families, the kernel's own and unchanged: model fuzz `E_KEPT` 72 per
switch set (UNLAWFUL by §3.3's kept-content rule, REFUSE, as in round C1); kernel fuzz `E_KEPT` 130 and `E_INVARIANT` 4 —
`55433/9`, `2264834/17`, `3310142/5` (a random `stretch` of a way into two parts, more than it declares: §3.10 role
consistency) and `42865547/28` (a removal leaving a vertex within minEdge of an edge: §3.10 clearance) — the generator's
random batches refused by M0-a-06's batch-local invariants, typed and rolled back; no §11.4 door hands a raw kernel batch to
a user. The round's one new refusal class, two face items with one key, is UNLAWFUL (no lawful arena holds it) → REFUSE.

N-s2-1. **K3b and K5 are safety margins** (PLAUSIBLE equivalent, by reading `updateLevelDigests`). A vertex demotes only
when a row at it leaves or moves to a finer level; that row's key is in `dirty.roles`, and step (3) adds its old item's
vertices to `Ev`, so the demoted vertex is reached without `record.demoted.vertices`. Every item registered on a pair is
also registered on both its end vertices, and an item's hash changes only through a dirty face (step 1), a named key
(step 3) or a vertex whose level, flags or place changed (step 2, `Ev`); the pair registrations add no reach those lack.
Both stay: a fail-safe margin costs O(touched).

N-s2-2. **For the session: the stale C-0305 citations (N-c1-5) are untouched** by this round; its new comments and titles
cite C-0308 or C-0412 only.

**Gates (the builder's, at W=1).** install --frozen-lockfile 0; lint 0 (probe-red ok, 9 whole-tree checks); build 0; NEAR
(`kernel/test/digest/`, `model/test/digest/`) 5 files 137/137; RELATED@1000 over `kernel/src/digest/levelDigest.ts` and
`model/src/digest/leaf.ts`: 410 files, 5476/5478 (exit 1). Its two reds are one test in two projects, foreign:
`kernel/test/insert/step3-5/sliver.test.ts` "Q53: corridorUnion over the three-chord sliver commits healthy …" in
`|kernel|` and `|kernel-tiny|` (corridorUnion's band/blocks classes differ from the pin: received band [4, 1, 3, 5, 2],
blocks [0], wholeBand [1, 3, 2]); identically red in a mirror with `levelDigest.ts` set to the pre-round source, so not
this round's (the tree's in-flight kernel edits of other items). The first RELATED run (08:03) died with the container at
09:33 and was re-run whole.

## Closing check of hardening round S2 (lane `check/M0-d-04-close-s2`, 2026-10-19; verdict in `M0-d-04-s2.md`)

This seat's own mutants (Y…) and probes ran in its own mirror (`scratchpad/waves/check-M0-d-04/`). The blocker this check
found (B-1, the maintained level digests miss a re-parented child on the removal path) is in the verdict file, not here.
These rows are not blockers.

N-s2c-1. **`isOwnChild`'s kind clause is unpinned** (CONFIRMED survivor Y7b). Dropping
`p.faces[m].kind[f] === p.faces[up].kind[parent] &&` from `kernel/src/digest/levelDigest.ts` `isOwnChild` passes both
digest folders (`Tests 137 passed (137)`). N-9's new pin holds the owner half only (Y7, the owner comparison dropped, is
killed). The code is right: §2.2 rule 2's own child is of the parent's kind and owner. **Handling:** a pin in which a
materialised own child is retyped in place (for example `FACE_KIND_RESIDUE`, as the N-14 pin writes it) and must enter its
level's tree, then leave it when retyped back. M4, or the item's next touch.

N-s2c-2. **For the session: the blocker B-1's kernel half** (cross-item; `kernel/src/tx/relevel.ts` is M0-a-06's).
`facePass` re-parents a freed record's children to the survivor (`relevel.ts:1025`, `Fu.parent[c] = sv.f`) and does not
list them in the commit record. The insert path does list them (`insert/rewalk.ts:575`: "§3.6 step 5: 'the commit record
lists them' — a re-parented record is in the batch's dirty set at its level … as `changed`"). This seat's mirror probe F2
(`t.log.faces[up].changed.push(c)` beside that write) turns B-1's repro green. So does F1 (inside this item's owns: the
digest re-reads the children of every removed record). The 3 000-sequence probe under F1 gives no mismatch. **Handling:**
the session rules which half is fixed (or both); B-1's failing line names both.

N-s2c-3. **Kernel batch refusals the wider probe met** (kernel's, not this item's; outside the registered families). In
3 000 sequences of the kernel fuzz generator (1 500 × 30 steps DEFAULT_MIX from seed 104 729·s + 3, 1 500 × 24 steps
ALONG_MIX from seed 1 299 709·s + 11; 80 982 batches): `E_KEPT` 29 460, `E_INVARIANT` 564, and `E_DEGENERATE` 3 —
seeds `115935006` step 6, `454898161` step 17, `1655829277` step 19, each "insert lane L2" refused with the detail `empty`
(PLAUSIBLE: the generator's two random lane points give a chain with no extent — UNLAWFUL, the kernel's typed REFUSE;
not replayed further by this seat). Digest operations
refused: 0 of 50 955 reads (the maintained and the fresh state at every level). **Handling:** none for this item; the
seeds are for the session's census of the kernel's own classes.

Re-run on 2026-10-20 (the same lane, resumed under the CONTINUE RULE in a new container): Y7b survives again
(`Tests 137 passed (137)`); B-1 and its fix probes F1 and F2 re-confirmed (`M0-d-04-s2.md` section 3).

## Fix round S3 (lane `build/M0-d-04-fix-s3`, 2026-10-20; choices C-0413) — the builder's outcome on the closing check's B-1

The closing check of round S2 (`M0-d-04-s2.md`) failed the item on one line, B-1: on the item's own oracle sequence
`oracleRun(44_509_828, 12, DEFAULT_MIX)` the maintained L2 – L4 digests differed from the recomputation after step 11
(`stretch (rekeyed)`, L1). Mutants ran one at a time in this lane's mirror (`waves/selfcheck-build-M0-d-04-fix-s3`,
isolation proved: no link into the tree, `@plat/kernel` resolving inside the mirror) with
`vitest run --maxWorkers=1 --bail=1` over both digest folders, each file restored and checked with `cmp`.

| row | outcome | evidence (pin) | mutant → verdict |
|---|---|---|---|
| B-1 a child re-parented on the removal path | FIXED + PINNED | `levelDigest.ts` `updateLevelDigests` step (1a): every child of every removed level-m record (m < 4), read from `st.children[m + 1]`, joins the faces re-read, so its item carries its new parent and `placeFace` judges its own-child standing on the survivor. Pin: kernel "a removed record's children are re-read: a re-level that re-parents them unlisted keeps L2 – L4 as recomputed (B-1, seed 44509828)" (the verdict's repro, `oracleRun(44_509_828, 12, DEFAULT_MIX)`). On the pre-round source in the mirror it fails with the verdict's message and digests: `seed 44509828 step 11 (stretch (rekeyed), L1)`, maintained `7ce7fb7b…`, `c216a1ab…`, `b59419c9…` against recomputed `1234d1cc…`, `784008cf…`, `a5c8617e…` (L0, L1 equal); with the fix, NEAR `Tests 138 passed (138)` | F1m (step (1a) removed: the pre-round source) → killed; F1n (`d.changed` read in place of `d.removed`) → killed; F1q (the children re-read at the parent's level) → killed; F1r (removed records of level 0 only) → killed — each by the pin |

No output shift: the fix changes which items are re-read, not any item, lane or node form; the recomputation is
untouched, and the persisted goldens (`roots-golden.json`, `leaf-snapshot.json`) stay green (NEAR). The maintained
reading now equals the recomputation where it did not (a correction, C-0413).

**Wide probe (informative, mirror).** 10 000 kernel fuzz sequences under the fix (8 000 × 30 steps `DEFAULT_MIX` from
seed 104 729·s + 44 509 828, 2 000 × 16 steps `ALONG_MIX` from seed 1 299 709·s + 17; 272 000 level reads): mismatch 0,
digest refusals 0. A smaller run of the same generator (1 500 × 14 steps `DEFAULT_MIX`, 500 × 16 steps `ALONG_MIX`) met no
mismatch on the pre-round source either: B-1 is rare, and the pin is its one known sequence.

**Census (J264, N-58).** The kernel fuzz family with the pin's sequence added (39 sequences): before (pre-round source)
`digestRefused 0, mismatch 1` (`44509828/11`), after `digestRefused 0, mismatch 0`; the kernel batch refusals unchanged,
seed for seed (`E_KEPT` 132 — the 130 of round S2 and 2 in the new sequence — and `E_INVARIANT` 4 at `55433/9`,
`2264834/17`, `3310142/5`, `42865547/28`). Model fuzz (12 seeds × 3 switch sets × 16 steps) and syntheticCity 1, 2, 97:
0 refused before and after (`E_KEPT` 72 per switch set, the kernel's). **Digest refusals 0 → 0: not risen.** B-1 was a
wrong maintained reading, never a refusal. The wide probe's kernel batch refusals (`E_KEPT` 99 223, `E_INVARIANT` 1 986,
`E_DEGENERATE` 6 — seeds `115935006/6`, `447507020/25`, `542182036/17`, `630468583/1`, `798453899/26`, `841916434/1`) are
the kernel's own classes, outside the item's registered families, and unchanged by this round (the same counts' kind as
N-s2c-3); for the session's census of the kernel.

N-s3-1. **For the session (N-s2c-2 stands): the kernel half of B-1** is not this item's file. `kernel/src/tx/relevel.ts`
(`facePass`, `Fu.parent[c] = sv.f`) still re-parents a freed record's children without listing them, unlike
`insert/rewalk.ts`'s "the commit record lists them". The digest no longer depends on it (step (1a)); another commit
listener that reads `dirty.faces` for a record's parent may. The session rules whether M0-a-06 journals the re-parent.

N-s3-2. **Step (1a) reads removed records only.** A record that stays live but loses a child to another parent without
listing it would not be covered; the kernel journals no such move today (the insert path lists its re-parented records as
`changed`, and relevel's re-parent is from a freed record). The wide probe met none. A hardening note for M4, not a fix.

**Gates (the builder's, at W=1).** install --frozen-lockfile 0; lint 0 (probe-red ok, 9 whole-tree checks); build 0
(`tsc -b ok`); NEAR (`kernel/test/digest/`, `model/test/digest/`) 5 files 138/138; RELATED@1000 over
`kernel/src/digest/levelDigest.ts`: 410 files, `Tests 2 failed | 5477 passed (5479)` (7 678 s), the two reds the known
foreign pair — `kernel` and `kernel-tiny` `test/insert/step3-5/sliver.test.ts` Q53 — red identically in the mirror with
`levelDigest.ts` at its pre-round source (`Tests 1 failed | 2 passed (3)`), so not this round's; no B-FUZZ or J176 file
red. The mirror's `node_modules` and the mirror itself removed after.

## Re-check 3 (closing checker, lane check/M0-d-04-close-s3, 2026-10-20)

B-1 confirmed FIXED + PINNED (verdict `checks/M0-d-04-s3.md`). One new row, not a blocker:

N-s3c-1. **The B-1 pin holds step (1a) at level 1 only.** This seat's mutant F1s (step (1a) applied to removed level-1
records only) survives NEAR (`138 passed`) and a 5 001-sequence wide probe of the item's generator (4 000 × 30 steps
`DEFAULT_MIX` from seed 104 729·s + 7 777 777, 1 000 × 16 steps `ALONG_MIX` from seed 1 299 709·s + 99, plus the pin's
sequence). Not equivalent in principle (a removed level-0, -2 or -3 record's re-parented children need the same re-read),
but no sequence of the item's generator reaches one. The same probe on the pre-fix source found two further independent
B-1 sequences, both at L1 and both cleared by the fix: `260488854/23` (`stretch (rekeyed)`) and `370140117/13`
(`remove way`). Suggested handling: add the two sequences as regressions and a constructed removal at another level that
re-parents unlisted children, pinning F1s. Hardening, M4.

## Hardening round S4 (lane `build/M0-d-04-fix-s4`, 2026-12-22; choices C-0553) — the builder's outcome on queue row Q227

One line: a level digest read while a batch is open on the arena is wrong, and can stay wrong afterwards. The source read
whole: `kernel/src/digest/levelDigest.ts`, its callers, `kernel/src/tx/tx.ts`, `savepoint.ts`, `io/compact.ts`,
`io/encode.ts`, `index/spatial.ts`. The managing seat's file Q227 names under docs/validation/ was not opened.

**The defect, on the pre-round source** (mirror; the L0 – L4 digests' first eight hex digits; the batch is one L1 way
across the frame):

| case | L0 | L1 | L2 | L3 | L4 |
|---|---|---|---|---|---|
| (a) no state attached: read inside the batch | 88d6a6fc | 86116848 | 5430dfbe | 1ce66cd0 | b7cdd0e4 |
| (a) read after the batch was refused | 88d6a6fc | 86116848 | 5430dfbe | 1ce66cd0 | b7cdd0e4 |
| (a) the twin that never ran the batch, and a fresh reading | 88d6a6fc | ca0e6af4 | b7b8b625 | 4c432604 | 05204291 |
| (b) a state attached: read inside the batch, after its write | 88d6a6fc | ca0e6af4 | b7b8b625 | 4c432604 | 05204291 |
| (b) a fresh reading at the same place | 88d6a6fc | 86116848 | 5430dfbe | 1ce66cd0 | b7cdd0e4 |

So (a) serves the undone content as current from then on, and (b) tells the content before the batch. A view taken before
the batch (`levelDigests(p)`) is worse than old: with one L1 face re-owned to `district:b` inside the batch,
`ref({ owner: 'district:b', level: 1 })` read `418eec6d…`, neither the answer before the batch (`963ddfe6…`) nor the
overlay's (`6e52b0ca…`): the reference resolves on the half-made arena, the items hashed are the old ones. After a way
split the face the same read threw `digest: face 3 at L1 has no item`.

| row | outcome | evidence (pin) | mutant → verdict |
|---|---|---|---|
| Q227, the doors | FIXED + PINNED | `betweenBatches(p)`, called first by `attachLevelDigests` and by `current` (so by `levelDigest` and `levelDigests`): a plain throw in every build, the text of the brief verbatim. Kernel pins (P1) every door, before the batch's first write and after it, with and without a state, the arena and index bit for bit, the batch then commits and the read is current; the throw uncaught, rethrown with its place; (P2) the twin; (P5) the debug assertions off; an arena with no index; a second arena read while the first has a batch open | Q1 (dropped from `current`), Q2 (from `attachLevelDigests`), Q3 (debug only), Q7, Q8 (only with, only without a state), Q9 (only after the first write), Q10 (no index refused), Q14 (the text) → killed |
| Q227, a held view | FIXED + PINNED: the view refuses as well | `levelDigests`'s `level` and `ref` call `betweenBatches` at each read (the reason is the mixed answer above); between batches the view answers as before. Pins: (P1) with a state, and "a view held from before a batch would answer true of neither content …" | Q5 (`level`), Q6 (`ref`) → killed |
| Q227, the fresh readings | KEPT lawful, PINNED | `recomputeLevelDigest`, `freshLevelDigests`: the comments say so; (P3) they read the overlay as it stands, `hasLevelDigests` false, `levelDigestBuilds` 0 | Q11 (refused), Q12, Q13 (a state kept) → killed |
| Q227, the listener | KEPT, PINNED | the log is already closed there: `tx.ts` `run` calls `endIndexBatch(p)` and `commitVersion(p)` before `env.onCommit`. (P4) builds stays 1, the digest equal to a fresh one, also when read in the same `onCommit` | Q4a (the listener refuses a state one version behind), Q4c (a state not current refused) → killed; Q4b (`betweenBatches` in `updateLevelDigests`) → survives, EQUIVALENT for every call the transaction makes, the log being closed there |
| the model tree beside it | FIXED + PINNED (needed by the refusal) | `model/src/digest/model.ts`: a batch on a second registered arena may commit inside the callback of a batch on the first (lawful: the façade's tests commit both). Its listener re-computes the `plats` node, which reads every arena's level digests, and would now throw after the inner commit. The maintenance (`settle`) leaves that node for the next maintenance or read while a batch is open on a registered arena; a read (`layer`, `flush`, `finaliseRoot`) refuses. Pins: "a batch nested in another registered arena's open batch …" (outer committed; outer refused), and "a record written inside a batch, its faces re-owned by it, hashes no leaf there …" (red before: the leaf kept the mixed answer) | Q15 (never waits), Q16, Q17 (a read waits too, so answers without the node) → killed |

19 mutants over both digest folders, `--maxWorkers=1 --bail=1`, one at a time in the lane's mirror (isolation proved),
each file restored and checked with `cmp`: 18 red, Q4b equivalent. The new tests on the pre-round source of both files
(rebuilt from the edit, each SHA-256 equal to the S3 record's): 11 of the 14 red; the three green are the controls (P3),
(P4) and the arena without an index.

**The callers: none reads inside an open batch.** `kernel/src/io/decode.ts` attaches to the arena it has just built;
`io/compact.ts` and `testkit/src/determinism/renumber.ts` refuse an open batch at entry and attach to their copy;
`layout/src/pipeline/runner.ts` `rollBack` re-attaches after `restoreSavepoint`, which itself refuses an open batch;
`model/src/digest/model.ts` reads in the listener (after the log closed) and between batches; `testkit/src/determinism/print.ts`
uses the fresh reading; `bench/src/determinism/spike.ts` reads in the façade watch, after `tx` returned. The runs below
are the dynamic half: over RELATED@1000's 476 test files no failure message names the refusal (8 reds, each classed under
**Gates**), nor does one in NEAR, the consumers or the scan tests, all green.

**No shift.** `bench/src/determinism/spike.ts` `spikeRun` at the determinism tests' size (400 ha, 12 ha walled), seeds 1, 2, 3,
spikes site and fusion, the oracle after every batch: root, every stage root, report digest and commit count byte-equal
before and after (site roots `617866b6…`, `cc784eab…`, `218d65a5…`; 103 commits, 0 oracle mismatches). The goldens
(`roots-golden.json`, `leaf-snapshot.json`) are untouched and green.

**Census (J264, N-58).** Kernel fuzz (39 sequences, 6 880 digest operations) and model fuzz (12 seeds × 3 switch sets,
686 operations each): refused 0 before, 0 after, mismatches 0 and 0, the probe's output byte-identical; the kernel's own
batch refusals unchanged (`E_KEPT` 132 and `E_INVARIANT` 4; `E_KEPT` 72 per switch set). The round's new refusal class, a
kept state asked for inside an open batch, is UNLAWFUL (a programming error) → REFUSE, a throw; the alternative is named
in its text (a fresh reading) and no §11.4 door reaches it.

**The kernel's other state keyed on the version or the restore generation, inside an open batch** (grep
`restoreGeneration(` and `.version` over `kernel/src`; no change made; measured where marked with a probe on an L1 way
inserted in a batch that is then refused):

| where (owner) | what it answers inside an open batch | the fault? |
|---|---|---|
| `geom/neighbours.ts`, the half-edge → face maps (M0-a-10) | the overlay's neighbours: a map built or kept there is current by its key, but every claim taken from a kept map is checked against the arena as it is at the query, and a failed claim rebuilds (C-0163). Measured: inside `0:1/3 1:2/0 2:1/3 3:2/0`, after the refusal `0:1 1:0`, the twin's | no |
| `arena/resolve.ts` `stamp`, `isCurrent`, `assertStamp` (M0-a-02) | a stamp taken inside carries the version the batch started from, so it reads current after the batch is refused, whatever its slots now name | **shares it** |
| `facade/stamp.ts`'s side table and `assertStamped` (M0-a-16) | the same stamp. The façade re-stamps the values its WRITERS returned (never current after a refusal), not those of `index.query`, `resolve` and the other reads. Measured: a query and a resolve taken inside a refused batch are accepted as current after it, naming vertices 6, 7 and 8 and half-edges 20 and 22 that are gone | **shares it** |
| `index/query.ts` `stamp` (M0-a-03); the inline stamps of `faceNeighbours` and of the façade's `resolve` and `view` | the key and version written into an answer read at the call: right of the overlay, and the same stale stamp after a refusal. A view's members read the arena at each call and keep nothing | the stamp only, as above |
| `tx/tx.ts`, `invariants/expect.ts`, `invariants/batch.ts` | the provisional record's version (one more than the arena's), a report's label | no: nothing is kept under it |
| `tx/savepoint.ts`; `arena/write.ts`'s mark; `io/compact.ts`'s copy | an image's own version, put back between batches only; the mark's, put back by the undo; the copy refused inside a batch | no |
| `arena/registry.ts`, `registry/index.ts` | a registry file's version, not an arena's | no |

N-s4-1. **For the session: the slot stamps share Q227's fault** (M0-a-02 `arena/resolve.ts`; M0-a-16 `facade/stamp.ts`,
`facade/kernel.ts`). §3.3 states the case as a rule on readers ("no reader holds a slot stamp across an undo (a stamp read
inside a frame still reads current after the undo …)"), and the stamps are a debug build's assertion, not an answer, so
nothing silently wrong is committed by it; but the façade's re-stamping of a refused batch's writer values has no
counterpart for its reads. **Handling:** the session rules whether the façade lists a batch's reads with its writers'
values, or §3.3's rule is enough.

N-s4-2. **The listener called by hand inside a batch is not refused** (Q4b's other face). `updateLevelDigests(p, dirty,
record)` from inside a batch (for instance from `TxEnv.invariants`, with the provisional record) would write the half-made
items under the next version. No code does it, its contract is `onCommit`, and the brief leaves the listener alone.
**Handling:** one call of `betweenBatches` there, green on the whole of both folders (Q4b). M4, or the item's next touch.

N-s4-3. **For the session: `packages/kernel/API.md` §7.11's digest entry** (not this item's file) says nothing of the refusal;
one sentence, "between batches only; inside one use `recomputeLevelDigest` or `freshLevelDigests`", would help a reader. Its
line references into `levelDigest.ts` have moved.

**Gates** (`PLAT_FUZZ_SEED=20261222` throughout; logs, JSON reports and exit codes in the scratch folder
`maps-scratch/waves/build-M0-d-04-s4/`; the sources unchanged since before the first run).

| gate | result |
|---|---|
| install `--frozen-lockfile`, lint (9 whole-tree checks, `probe-red ok`), build | 0, 0, 0; run again after the last run below: 0, 0, 0 |
| NEAR, full strength: `packages/kernel/test/digest`, `packages/model/test/digest` | 5 files, 152 / 152 |
| the consumers, full strength: `packages/testkit/test/determinism`, `packages/layout/test/pipeline` | 16 files, 198 / 198 |
| the scan tests (J812) @1000: 31 files of `packages/kernel/test` | 679 / 679 (39 suites: 8 of the files run in the project `kernel-tiny` too) |
| RELATED@1000 over the two sources: 476 files in 40 chunks | 7 046 passed, 8 failed, 1 skipped (509 suites: 33 of the files run in `kernel-tiny` too); 35 chunks exit 0, chunks 04, 06, 07, 08 and 27 exit 1 |

The 8 reds are all on the head's declared list; being declared, they were not re-run alone nor on the round's base:

- Q152, the six of `packages/kernel/test/arr/bands`: `closing.test.ts` ×2, `dryrun.test.ts`, `hardening-s15.test.ts`,
  `restage.test.ts` ×2.
- `bench/test/site/summary.test.ts`'s canary (J772 (7)): received `4c9647bf…665ac05d` against the summary's
  `eb2046dd…6db6b0e2b0`, the received digest that `checks/M0-e-02-notes.md` records on earlier sources; the summary neither
  re-run nor edited.
- Q210, `packages/site/test/terrain/range.test.ts`'s one-door scan: three hits, all in `hydro/strategy.ts` (M0-e-02's).

## Closing check of hardening round S4 (closing checker, lane `check/M0-d-04-close-s4`, 2026-12-22; verdict in `M0-d-04-s4.md`)

Q227 confirmed FIXED + PINNED with this seat's own evidence (mirrors and receipts under
`maps-scratch/waves/check-M0-d-04/s4/`): the defect on the round's sources with the two guards neutralised (after a
refused batch the digests differ from a twin's at L1 – L4; an attached state tells the content before the batch), gone
on the tree; a wide probe of 400 sequences / 4 000 batches (10 863 door calls inside callbacks: all answered before, 1 956
of them not the overlay's and 1 028 batches left the maintained digests unequal to the recomputed ones; all throw the
text now, 0 unequal); 25 mutants, 23 red; site and fusion roots of seeds 1 – 3 byte-equal; digest refusals over the
registered families 0 → 0. New rows, none a blocker:

N-s4c-1. **The nested-batch pin holds the model's wait from one side only.** Mutant M22 (`ModelDigest.batchOpen()`
reading the FIRST registered arena only) survives both digest folders: the two pins open the outer batch on the first
registered arena and nest the commit on the second. Not equivalent — with the outer batch on the second arena the inner
commit's listener throws the refusal after the commit stood (this seat's probe, 12 of 48 combinations) — but the tree's
loop is right there (0 bad of 48: root = recomputed = an un-nested twin's, on either arena, outer committed, refused or
thrown, four switch sets). Suggested handling: the pin once more with the two arenas' roles exchanged. Hardening, M4.

N-s4c-2. **For the session (it bears on the dry run's documentation): the MODEL tree's own reads are not uniformly refused
inside an open batch.** `ModelDigest.layer` / `finaliseRoot` there serve every layer node that still stands (the root of
the last committed content: with no nested commit and nothing pending, `layer('plats')` and `finaliseRoot()` answered in
this seat's probe), and refuse with the kernel's text only when a node must be re-read (after a nested commit, or with
deferred leaves pending). Nothing is kept from the half-made content and the tree is current after the batch either way
(48 of 48), so it fails safe; C-0553 (5)'s "a read … there refuses" is true after a nested commit, not in general.
Beside it: `put` of a record whose references resolve in the arena with the open batch throws the kernel's text AFTER it
registered the record (the record is then hashed at the next maintenance or read — the builder's own pin shows the leaf
equal to a twin's). Suggested handling: the session rules whether the model tree's reads refuse whenever a batch is open
on a registered arena (one call of `batchOpen()` in `layer`, `flush` and `put`, before any write), or the present
"serves what stands, refuses what it would have to read" is the contract and is written into §6.2's reading (C-0553).
Hardening, M4, or with the dry run's round.

N-s4c-3. **A maintained view held across a REBUILD reads the replaced state** (older than this round; PLAUSIBLE, from the
code). `levelDigests(p)` closes over the state object it was given; `current` replaces that object when a commit ran
without the listener or a savepoint was put back across committed batches, and the held view is not told. The round's
view guard checks the open batch only. No `src` caller holds a view (`model.ts` asks afresh at every read). Suggested
handling: the view fetches `current(p)` at each read, and a pin beside "(P1) … the held view answers again". Hardening, M4.

N-s4c-4. **M15 is equivalent in results** (`batchOpen()` always true: the `plats` node hashed only at a read): the same
roots, `plats` nodes and oracle verdicts in all 48 combinations; no test owed. And for the session: the builder's ledger
row L-0933 discloses one read-only `git status --short` by its second seat (nothing written); a working-rule slip, no
clean-room matter.

This seat agrees with the builder's N-s4-1 (the slot stamps of `arena/resolve.ts` and `facade/stamp.ts` share Q227's
fault: REPORTED to the session and the owners M0-a-02 / M0-a-16; re-read, no change made here), N-s4-2 (the listener
called by hand inside a batch) and N-s4-3 (API.md §7.11's entry).

N-s4c-5. **The declared reds this check's RELATED@1000 met** (`PLAT_FUZZ_SEED=22704`, 476 files in 40 chunks, 7 046
passed, 8 failed, 1 skipped; receipts `maps-scratch/waves/check-M0-d-04/s4/chain/chunk-NN.json`), all on the head's list
of 2026-12-22 and none this round's — no failure message of the chain names the refusal: Q152's six of
`packages/kernel/test/arr/bands` (`closing.test.ts` ×2, `dryrun.test.ts`, `hardening-s15.test.ts`, `restage.test.ts`
×2); `bench/test/site/summary.test.ts`'s canary (relief-60 coarse seed 46, received `4c9647bf…`; J772 (7), not re-run);
Q210's one-door scan of `packages/site/test/terrain/range.test.ts` (three hits). The seed-dependent ones (Q191 / Q206,
Q211 / Q212, Q226) did not fall at this seed. Handling: none here; their own rounds.

## Hardening round S5 (lane `build/M0-d-04-fix-s5`, 2026-12-23; choices C-0569) — the builder's outcome on its two lines

Line 1: the level digest's upkeep is 13 to 19 % of S8 in the plan-first form. Line 2: what S4 left of Q245. The base is the
main line with S4. Of the plan-first folder `docs/validation/s8-plan-first-2026-12-22/` only its `README.md` and files of
its `proto/` were opened. No root moves.

### Line 1 — the profile on the base, and the form taken

The hand arena (`packages/kernel/test/digest/lanes.ts`): an L0 frame, two crossing L1 streets, 200 bent L1 lanes, each cut
by `splitFace` across the largest face (204 faces, 733 vertices). Production bundle (`PLAT_DEBUG_BUILD` false), Node
24.12, this container: informative figures, never a gate. Where `updateLevelDigests` spent its time before the round:

| share of the update (self time) | one batch of 200 lanes | 200 batches of one lane | fusion 3 and integrated 3 at CITY, whole runs |
|---|---|---|---|
| the registration by text (`register`, `unregister`: a Set of strings per pair and vertex) | 17 % | 31 % | 29 % |
| the update's own loops (four Sets per dirty face, a string per face and key, `take`) | 22 % | 17 % | 20 % |
| `chainItem` (a Set, a Map and tuples per key and level) | 13 % | 12 % | 13 % |
| `setChain`, `refreshKey` (five texts and five lookups per key, whatever its rows) | 14 % | 13 % | 13 % |
| `setFace`, `refreshFace`, `faceItem`, `placeFace`, the children | 10 % | 11 % | 9 % |
| the ring walks | 2 % | 2 % | 1 % |
| the hash itself (blocks, words, UTF-8) | 8 % | 5 % | 4 % |

So the walks and the hashing, which the digest needs, are a tenth or less; most of the rest is bookkeeping by text.

**Form (a): the update's own loops on slots.** Why not (b), a fold of several commits: it moves the point where the digest is
computed, so the model tree's `plats` node, `changedEntities` and the restore rule would each need a second state ("folded,
not yet read"), and line 2's refusals a third; it saves nothing where a stage reads between commits; and the cost it
folds away is mostly the text above, which (a) removes for every caller. (a) changes no contract and no point of reading.

Built in `kernel/src/digest/levelDigest.ts`: the tables are arrays by slot; a chain key is one entry found by its numbers
(handle, role, ordinal), its address id read once; sets of slots are marks under a serial; a registration is moved by its
difference, not taken out and put back; an item whose hash did not change leaves its bucket's digest standing; a key the
record names is read once. The reach is the one before the round, clause for clause. The items, words, trees and texts of
refusal are unchanged.

| measured, base and round on the same commits, in turn; ms | base | round | share |
|---|---|---|---|
| one batch of 200 lanes, warm median of 30, three runs | 3.94 / 3.80 / 3.82 | 1.58 / 1.55 / 1.54 | 0.40 – 0.41 |
| the same, the first call of a process | 14.6 / 18.4 / 19.2 | 8.0 / 7.9 / 8.4 | 0.43 – 0.55 |
| 200 batches of one lane, summed, warm median | 120.8 / 114.0 / 117.3 | 33.0 / 31.6 / 32.1 | 0.27 – 0.28 |
| the reads of L4 after each of the 200 | 13.6 / 12.6 / 12.6 | 6.6 / 6.3 / 6.3 | 0.49 – 0.50 |
| fusion 3 at CITY, S8's 32 commits: update (reads) | 594.7 (89.2) | 179.3 (48.0) | 0.30 (0.54) |
| integrated 4 at CITY, all 43 commits: update (reads) | 1 150.8 (103.8) | 322.7 (61.0) | 0.28 (0.59) |

The bar (one batch of 200 lanes at most half the base's time) is met warm in every run; other runs of the same bench, while
the machine was busier, read 0.35 – 0.46. The first call of a process, which compiles, lies on both sides of a half.
S8's 150 ms at CITY is M0-b-03 S13's figure. The harness (`bench.ts`, `lanes.ts`, `s8.ts`, `build.mjs`) and the base's two
sources are kept in the scratch folder `maps-scratch/waves/build-M0-d-04-s5/` for the closing check.

**No shift.** `spikeRun` at the determinism tests' size, site and fusion, seeds 1, 2, 3, the oracle after every batch: root,
every stage root, report digest and commit count byte-equal between the base's two sources and the round's (site roots
`617866b6…`, `cc784eab…`, `218d65a5…`, S4's); so are the stage roots of 24 small towns (fusion and integrated, seeds 1 –
12). On the two CITY towns above the five level digests and `changedEntities` were compared at every commit: equal. The
goldens are untouched and green.

**Wide probe** (the kernel's generator, up to five operations of one level in one batch, base and round listening to the same
commits, the recomputation as the judge): 16 000 sequences, 177 888 committed batches, 375 087 operations, 0 mismatches, 0
differing `changedEntities`, 0 throws, 1 build each. The last 6 000 sequences ran on the final source, the 10 000 before
them on a form before the keys were read at once.

### Line 2 — the doors of the model tree, and the held view

(a) Every door of `ModelDigest` that writes the tree or serves a maintained node asks first, before any write, whether a batch
is open on ANY registered arena, and refuses by calling `levelDigests` of that arena (the kernel's text; no export added):
`addArena` (the arena handed in as well), `put`, `remove`, `putTombstone`, `removeTombstone`, `setEvents`, `flush`, `layer`,
and through them `finaliseRoot`, `oracle`, and `stageEnd` where it finalises. Not asked, and why: the listener (a commit is
no read); `recomputeRoot` (reads from nothing, keeps nothing); `leaf` and `size` (they hand out what is stored and compute
nothing); `batch` (its writes ask for themselves); `stageEnd` under fallback (ii) (reads nothing). No caller in the tree
uses a door inside a batch. S4's pin is rewritten: after the refused `put`, `leaf(id)` is undefined.

(b) The view of `levelDigests(p)` holds no state: each `level` and `ref` asks `current(p)`.

**Found on the way, fixed: a lawful commit's listener threw.** A savepoint put back over a committed batch of arena A, no read
of the tree after it, a batch opened on A, and a commit on arena B nested in it: the tree's maintenance met A's new restore
generation, re-hashed A's leaves there and threw the open-batch text after B's commit stood (reproduced on S4's source).
Now a pending leaf that resolves in an open arena waits, as the `plats` node does, for the next maintenance or read.

### The rows

| row | outcome | evidence (pin) | mutant → verdict |
|---|---|---|---|
| line 1, the update on slots | FIXED + PINNED | kernel "a face removed and made again within one batch, on the very slots it was read from …", "a face removed and its slot taken by a face elsewhere …", 12 seeds "batches of up to five operations of one level …", "200 lanes cut by splitFace …", "a closed chain with no vertex of its level …"; the existing oracle fuzz | R1, R3 (a re-made face kept when its slots, owner and parent are the old ones), R2 (changed slots not read), S1, S4 – S10, S12, P1 → killed |
| line 2 (a), the nested commit, roles exchanged (N-s4c-1) | PINNED | model "a batch nested in another registered arena's open batch … (the outer batch on the arena registered second)" | M22 (the first registered arena only) → killed |
| line 2 (a), the doors (N-s4c-2, Q245) | FIXED + PINNED | model "… every door refuses inside a batch open on the arena registered first / second, with nothing pending …" (three switch sets, committed and refused, against a twin never asked); "an arena with a batch open on it is not registered …"; S4's `put` pin rewritten | D1 (the first arena only), D2 (`put` does not ask), D2b (asks after registering), D3 – D9 (each door), D10 (the arena handed in) → killed |
| line 2 (b), the held view (N-s4c-3) | FIXED + PINNED | kernel "a maintained view held across a rebuild …" (a commit without the listener; a savepoint put back, `level` first and `ref` first; a state attached anew) | V1 (`level` closes over the state), V2 (`ref`) → killed |
| the throwing listener | FIXED + PINNED | model "a commit nested in the open batch of an arena a savepoint was put back on …" | W1 (no wait: S4's form), W2 (the waiting leaf forgotten) → killed |
| the pin with a DRY RUN | OWED | M0-a-06 S11 has not landed (its record's last lane is S10): no dry run exists to pin against. When it lands: each door of the kernel and of the tree refused inside a dry run, and the digests after its undo equal to a twin's | – |

36 mutants, one at a time in the lane's mirror (isolation proved, removed at the end) over both digest folders,
`--maxWorkers=1 --bail=1`, on the final source; the unmutated control green; 29 red, 7 survive, each a margin of the reach
rather than a hole a pin could show:

- S2, S3, S23 (the pairs and vertices a dirty face gained or lost not touched) and P2 (a named key's old pairs and vertices not
  touched) each cover the other; S11 (a key's vertices not registered) is N-2's K5 again. S23 and S11 also gave 0
  mismatches in 53 494 batches of the wide probe.
- F1m (a removed record's children not re-read, S3's B-1): `kernel/src/tx/relevel.ts` lists the children it re-parents now
  (N-s2c-2's kernel half is in), so step (1a) is a margin.
- P3 (a row's key taken as met when only its entity is among the slot's readers): a row not registered on its slot is a new
  one, and the record names its key.

**Census** (J264, N-58). Digest refusals over the registered families (the kernel's and the model's oracle fuzz): 0 before, 0
after; the wide probe 0 and 0. A lawful class made to succeed: the throwing listener above (1 → 0). The doors' new refusal is
of UNLAWFUL use (a programming error) → REFUSE, a throw whose text names the alternative; no §11.4 door reaches it. The
kernel's own batch refusals cannot move: no writer is touched.

### Notes

N-s5-1. **For the session: the update still reads far more than changes.** Over S8's 32 commits of fusion 3 at CITY it reads 6 073
faces for 1 486 dirty ones, and 11 870 keys for 3 737 named, of which 3 913 entities changed: a street or a wall trace a
batch splits is a named key, and every pair and vertex of it, up to 900, reaches the faces and keys beside it. The survivors
above say that the difference alone would do while the kernel's record is complete. Not taken: B-1 was a wrong digest that
only this reach had any chance to hide or to heal, and the bar is met without it. **Handling:** if S13's 150 ms needs more,
narrow step (3) to the named keys' differences, with a check of each re-read vertex's place and level against the last
reading (a slot taken again keeps its number), judged by the wide probe.

N-s5-2. `keyCode` holds a key exactly up to 2²² address ids in one arena, and throws beyond (METROPOLIS has some 10⁵).

N-s5-3. N-s4-3 stands (`packages/kernel/API.md` §7.11 names no refusal). For the seats of later stages: a record written from
inside a batch callback is refused at once now, where before S4's text came only from some writes; records are written
between batches.

**Gates** (`PLAT_FUZZ_SEED=20261223` throughout; logs, JSON reports and exit codes in the scratch folder
`maps-scratch/waves/build-M0-d-04-s5/chain/`; the sources unchanged since before the first run). A container restart cut the
chain once, inside RELATED's chunk 04: that chunk was run again whole, no finished part was.

| gate | result |
|---|---|
| install `--frozen-lockfile`, lint (9 whole-tree checks, `probe-red ok`), build | 0, 0, 0; lint and build run again after the last run below: 0, 0 |
| NEAR, full strength: `packages/kernel/test/digest`, `packages/model/test/digest` | 5 files, 187 / 187 |
| the consumers, full strength: `packages/testkit/test/determinism`, `packages/layout/test/pipeline` | 209 / 209 (18 suites) |
| the scan tests (J812) @1000: 31 files of `packages/kernel/test` that read sources, none of them in `test/digest` | 789 / 789 (39 suites: 8 of the files run in the project `kernel-tiny` too) |
| RELATED@1000 over the two sources: 487 files in 41 chunks | 7 611 passed, 7 failed, 1 skipped (522 suites: 35 of the files run in `kernel-tiny` too); 38 chunks exit 0, chunks 04, 07 and 08 exit 1 |
| the content scan (J844) | 0 unreviewed |

The 7 reds are all on the head's declared list; being declared, they were not re-run alone nor on the round's base:

- Q152, the six of `packages/kernel/test/arr/bands`: `closing.test.ts` ×2, `dryrun.test.ts`, `hardening-s15.test.ts`,
  `restage.test.ts` ×2.
- `bench/test/site/summary.test.ts`'s canary (J772 (7)): received `4c9647bf…` against the summary's `eb2046dd…`, the received
  digest of round S4 and of `checks/M0-e-02-notes.md`; the summary neither re-run nor edited.

No failure message names the refusal of the open batch, here or in NEAR, the consumers or the scan tests.

## Closing check of hardening round S5 (closing checker, lane `check/M0-d-04-close-s5`, 2026-12-23; verdict in `M0-d-04-s5.md`)

Both lines confirmed with this seat's own evidence (mirrors and receipts under `maps-scratch/waves/check-M0-d-04/s5/`).
Line 1: the tree's module against the recomputation and against the base's module on the same commits, 1 500 sequences
/ 19 854 committed batches, 0 mismatches in levels, references and `changedEntities`; the spike roots byte-equal to the
base mirror's and to S4's verdict's; the bar met warm (one batch of 200 lanes 0.45 – 0.49 of the base's time in four
measurements). Line 2: 25 056 door calls inside open batches on the tree, 24 840 the kernel's text and 216 `stageEnd`
under fallback (ii), none answered, 0 of 324 runs unequal to a twin never asked (the base: 6 183 answered); the held view
right across 612 restores and 602 commits without the listener. 45 mutants: 34 red in NEAR, all 15 of line 2 among them;
of line 1's eleven NEAR survivors K27 is red in RELATED and ten are margins of the reach. The DRY RUN pin stays owed
(M0-a-06 S11 has not landed). Digest refusals over the registered families 0 → 0. New rows, none a blocker:

N-s5c-1. **For the session, with its seed (J264): a sequence of the kernel's own generator leaves an arena the digest
refuses — on the base and on the tree alike, maintained and recomputed.** `rng(1401663)` (= 177 × 7919), `ALONG_MIX`, one
operation a batch (`test/tx/fuzzgen.ts`'s `randomBatch` on `framed()`): step 17, a committed L1 'remove way', leaves two
L2 records on one view face — L2 f0 and f1, both children of L1 f1, both reading the frame's ring, f0 with the hole and
f1 without — and the kernel's own oracle says so (`allProblems`: "two L2 records share one view face", "L2 face 1's holes
are not its view face's (0 recorded, 1 in the view)", "L3 face 0's holes are not its view face's"). Every level digest
from L2 up then throws `digest: two L2 face items share the sort key 0,0,0,4000 (§3.3: the key is total; a degenerate
face)` (N-6's refusal, doing its work: a digest that depended on history would be worse). Input kind OUR OWN
INTERMEDIATE (the transaction's removal and re-level made it from lawful operations); verdict MAKE-IT-SUCCEED upstream,
in the kernel's removal (M0-a-06's files), not in the digest. Outside the item's registered families (those are 14 – 16
steps at other seeds; this is step 17 of 24); not this round's (base = tree, 4 refused reads each). Replay:
`s5/probe/diag-seed-1401663.out`. Handling: a queue row for M0-a-06; the digest's side needs nothing.

N-s5c-2. **Line 1's reach: ten clauses no test of the item's folders holds, each a margin; and K27's pin lies in another
item's test.** Dropped one at a time, these survive NEAR and give 0 mismatches in 19 854 commits against the
recomputation and the base's module: the touch of a pair or vertex a dirty face gained (K06a) or lost (K06b); `meetRow`
told a row's key is met when another entity's key of the role is on the slot (K07b); step (1a), the children of a
removed record (K08: `relevel` lists them now, so S3's B-1 pin no longer needs the clause); the moved (K10) and the
demoted (K10c) vertices of step (2); a named key's old pairs and vertices (K11); the edges at a touched vertex (K12); a
key's registration on its pairs (K24a) or on its vertices (K24b). Each is in the base word for word, so the round kept
the reach as it said; each is equivalent in results while the kernel's commit record is as complete as it is today
(this seat's judgement, on its own probe; it agrees with the builder's S2, S3, S23, P2, P3, S11, F1m and adds K10, K10c,
K12). K27 (the ordinal left out of `keyCode`: two ordinals of one (role, entity) share one entry) is NOT equivalent —
a bridge's two `deck_end` rows are such keys — and is red only in RELATED (`packages/layout/test/pipeline/base/run.test.ts`
"river: equal roots …"), not in the item's own folders: the oracle cannot see it, since the recomputation finds its
keys by the same code. Suggested handling: a pin in `kernel/test/digest` — a way whose two ends are deck ends 0 and 1 of
one bridge; each ordinal's reference answers for itself, moving end 1 moves `ordinal: 1` and the level digest and leaves
`ordinal: 0`, removing end 1 leaves end 0 (this seat's `s5/probe/zzord.test.ts` is that test: green on the tree, red
under K27) — and N-s5-1's narrowing only together with the wide differential. Hardening, M4.

N-s5c-3. **The bar's margin on this container.** One batch of 200 lanes, the kernel half of the listener alone, base
module and tree in turn under vitest: 0.49 and 0.47 of the base's median with the debug assertions on, 0.45 and 0.45 with
them off (31 reps after 8 warm-ups, twice); a first run of 15 reps after 3 warm-ups read 0.58. The builder's bundle read
0.40 – 0.41. Met warm, thinly; 200 batches of one lane read 0.31 – 0.34. Informative only (this is not §12.1's machine);
S8's 150 ms at CITY is M0-b-03 S13's figure. Handling: none.

N-s5c-4. **For the session: a round's base cannot be attested without git.** The item's landed record is overwritten by
each round and no other record on disk keeps the previous round's hashes, so this check's base sources are the builder's
own copies (`build-M0-d-04-s5/base/`), read against the tree but not attested; *no shift* rests independently on the
goldens' dates and on the roots S4's verdict quotes. Suggested handling: the session's stage tool keeps the superseded
record (or its file hashes) beside the new one, so that a closing checker can verify a base copy by its SHA-256.

N-s5c-5. **For the session:** the builder's ledger row L-0973 discloses two read-only git commands by its second seat
(`git status --short`, `git log --oneline`), run before it had read the no-git rule; nothing written. The same
working-rule slip as N-s4c-4's, no clean-room matter. This seat agrees with the builder's N-s5-1 (the update reads more
than changes; narrow it only with a differential as the judge), N-s5-2 (`keyCode` throws above 2²² address ids in one
arena: a size no M0 arena comes near; the text `entity handle … is above the digest's key range` has no pin and no line
in `packages/kernel/API.md`) and N-s5-3.

N-s5c-6. **The declared reds this check's RELATED@1000 met** (`PLAT_FUZZ_SEED=51223`; 487 files in 41 chunks, 7 619
tests, 7 611 passed, 7 failed, 1 skipped; `maps-scratch/waves/check-M0-d-04/s5/chain/`, `python3 chain/sum.py`): Q152's
six of `packages/kernel/test/arr/bands` (`closing.test.ts` × 2, `dryrun.test.ts`, `hardening-s15.test.ts`,
`restage.test.ts` × 2) and the canary of `bench/test/site/summary.test.ts` ("relief-60 coarse seed 46 moved"). All on
the head's list, the same seven the builder's chain met; none names the digest. The canary run once on the round's base
(mirror `m3`, `s5/re1/canary-base.log`) is red with the same received digest as in the tree (`4c9647bf…c05d`), so the
canary's red is the head's and that CITY record is equal on base and tree. Seed-dependent declared reds (Q191, Q206,
Q211, Q212, Q226, Q263) did not show at this seed. Handling: none for this item.
