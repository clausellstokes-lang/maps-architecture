# M0-a-16: minor notes for the hardening milestone M4 (check/M0-a-16, 2026-10-06)

Under J180 and N-45 none of these fails the item. Each is a KI row for the hardening pass.

1. **A stale overlay writes outside a transaction.**
   * **What happens:** an `Overlay` captured inside a callback and handed to a façade writer after its batch committed
     changes the arena. No transaction is open, and the version is not bumped.
   * **Evidence:** probe P6: "returned ok=true state same: false version 0".
   * **Whose behaviour:** M0-a-06's module does the same without the façade. The façade inherits it.
   * **Suggestion:** the façade already tracks its open frames, so `writer()` could refuse an overlay that is no open
     frame's (detect-and-refuse). The same guard belongs in `tx/`. This is a session note for M0-a-06.
2. **Slot numbers carry no stamp (C-0220 (3)).**
   * §3.4 asks the debug build to assert key and version "wherever the slot is passed".
   * The façade stamps returned objects and asserts them only through an explicit `assertCurrent`.
   * A stale or foreign `FaceId` passed to a writer is checked only for liveness by the module. A reused slot is
     therefore not caught.
   * The reading is declared in a choices row. The hardening pass could carry handles in the debug build.
3. **Mutant K22 survives.** It weakens the overlay check from "this kernel's arena object" to "an arena under this
   key".
   * **Why it survives:** facade.test.ts shares one Plat between the two kernels, so a second kernel over a different
     ground arena (same key, other object) is never tried.
   * **Suggestion:** add that case. This is a debug-build refusal of a programming error.
4. **Mutant S05 survives.** It makes `stampOf` prefer the inline stamp over the side table.
   * **Why it is not a blocker:** it is equivalent on today's paths, because no batch value the façade re-stamps
     carries an inline `{ key, version }`.
   * **When it would matter:** a later writer or service that returns an inline-stamped object from a rejected batch
     would read as current under the mutant.
   * **Suggestion:** a pinning test.
5. **`resolveVertexAt`'s design signature is carried by no type.**
   * C-0089 says "present under its design name and signature".
   * The stub is `NotBuiltStub<'M2a'>`, and only `CarryMap` is declared.
   * **Suggestion:** a `ResolveVertexAt` type alias (`(key, at, sig, carry: CarryMap) => …`) beside `CarryMap` would
     let M2a's signature compile unchanged.
6. **The mixer census has gaps.**
   * It is a vitest test (`mixer.test.ts`), not a rule of `corepack pnpm lint`.
   * It counts named and namespace calls of `mixInto` / `streamKey`, but not element-access calls (`m['mixInto']`).
   * It does not count a `Stream` built from a key that never went through the mixer. `testkit/src/constructive/draw.ts:50`
     builds `new Stream(H128(utf8Bytes(\`constructive/...\`)))` from a string. That is test infrastructure, not a model
     path, but it is a stream outside the one mixer. This is a session note.
7. **LevelView reads.** `LevelView.faces()` omits a coarser face that is its own child at the level (C-0220 (4)). A
   reader that wants the whole level-n tiling must add `pointLocate`'s answers. A `tiling()` or an `includeOwnChildren`
   reading would remove the trap.
8. **The `notBuilt` site census can miss refusals.** It matches only `notBuilt('M…',` with single quotes. A refusal
   written with double quotes, as a template, or through another helper escapes it. The stub table would then miss a
   site silently.
9. **The §4b kernel-entry filter is the author's own.** `KERNEL_MARKS` matches substrings of the hook cell. My
   independent reading gives the same 8 rows today, but a future §4b kernel row worded otherwise would escape the
   equality. A marker column in §4b, or an explicit row list, would be firmer.

**Session note (not the item's).** Two reds in the related run, `testkit/test/kernel/arr-booleans-buffers/agreement-buffer.test.ts`
and `agreement-faces.test.ts`, are insertChain N-43 ("no route … keeps clearance … within the fidelity bound"). That is
M0-a-05's fix-s6 work in flight, and integration g9 logged the same two reds.

## Closing round 3 (check/M0-a-16-close-r3, 2026-10-06): KI test-gap notes under N-48 (J214)

10. **KI — mutant N11 survives: the lattice-point `signature` on an arena WITHOUT an index is tested only where it
    finds nothing.**
    * **Mutant N11** (`src/facade/kernel.ts`): in `geom.signature`'s no-index branch,
      `return w === -1 ? { v: [], e: [] } : vertexSignature(p, w);` becomes `return { v: [], e: [] };`. It survives the
      item's whole test set ("Test Files 5 passed (5) · Tests 78 passed (78)"), because the only unindexed test
      ('signature routes a lattice point … scans one without an index') reads pt(5, 5) on a bare `createPlat`, which
      has no vertex.
    * **The code is correct (CONFIRMED).** Probe P14 (`~/maps-scratch/waves/check-M0-a-16/close/r3/probes/zz-r3-probe.test.ts`)
      builds an indexed arena with an L1 `way:7` chain and an `entrance` knot at (500, 500), round-trips it through
      `encodeArena` / `decodeArena` without `opts.index` (an honest unindexed arena with content; a transaction
      refuses an arena without an index, so a decoded arena is the only way to get one), and asserts that
      `k.geom.signature(GROUND, pt(500, 500))` equals the scan `signature(p, pt, GROUND)` and holds
      `{ role: 'entrance', entity: 'way:7', ordinal: 0 }`. On the real code: "Tests 1 passed (1)". Under N11:
      "Tests 1 failed (1)", "expected { v: [], e: [] } to deeply equal { …(2) }".
    * **Why a note, not a blocker (N-48):** a new own mutant on probe-confirmed-correct code; no listed test id or exit
      bar of M0-a-16 is left unproven, and the lattice-point signature contract is covered on indexed arenas (the
      L3-knot and L4-only-knot tests).
    * **Suggested handling (M4 hardening, or M1 when the document first loads arenas through `decodeArena`):** add
      P14 as a façade test.

## Closing check of session fix round s1 (check/M0-a-16-close-s1, 2026-10-08): N-55 (5) (1) notes under N-45

11. **Session note — the round's guard is C-0290's closed-overlay test, not N-55 (5) (1)'s "no open frame of this
    kernel"; the ruled line is MEASURED to break three committed tests of other items and one of this item's own.**
    * **Observation (CONFIRMED, own mirror `~/maps-scratch/waves/check-M0-a-16/close-s1/`, mutant K06 = the ruling's
      exact line `if (!frames.some((f) => f.o === o)) fail(…)`):** the façade folder "3 failed | 81 passed (84)" —
      the two acceptance pins and the pre-existing `owner() names the entity whose interned handle is 0` (which hands
      `k.geom.setOwner` a MODULE `commit()` overlay: the risk N-55 (5) (1) named); `bench/test/fuzz-bar/entry.test.ts`
      + `testkit/test/layout/growth-s5cd/derivation-unit.test.ts` "3 failed | 3 passed (6)" (green, 6/6, on the
      round's code). The harnesses: `testkit/src/invariants/primitives.ts` `writer()` (opens on a fresh kernel, writes
      through another) and `testkit/src/determinism/issue.ts` `runBatch` (module `tx()`, S5c writes through
      `kernel.geom.insertChain`, `layout/src/growth/proposals.ts:592`).
    * **Why not a fail:** an open overlay, however opened, writes inside its transaction (probe: "other kernel open:
      ok=true v=1", "module tx open: ok=true v=1" — the version moves, the batch commits or rolls back whole), so N-45
      (a)'s silent write is closed by the closed-overlay test alone; refusing a foreign OPEN overlay is hygiene, and the
      brief's own "no behaviour shift on any lawful path" forbids breaking those three lawful paths.
    * **Suggested handling (the session; veto path already written in C-0290):** if the ruled line is wanted, open
      rounds for M0-k (primitives.ts `writer()` through the writing kernel's `k.tx`) and M0-d-08 (`issue.ts`
      `runBatch` through `kernel.tx`), then M0-a-16 moves its `owner()` test to `k.tx` and flips the two acceptance
      pins. Otherwise M4 hardening.
12. **KI — a fabricated overlay (an `InsertTx` shell with `open: true`) still writes through a façade writer outside
    any transaction.**
    * **Repro (CONFIRMED, probe `zz-check-s1.test.ts` in the mirror):** `k.geom.insertChain(Object.assign(shell(p, 1),
      { open: true }), …)` → "RETURNED ok=true | v 0->0 | bits same false", on the old code and on the fix, debug on
      and off. `insertTx` is a public export of `@plat/kernel` (`insert/index.ts:13`), and `{ ...insertTx(p, 1), open:
      true }` type-checks as an `Overlay` without a cast. No production path does this (grep: `insertTx(` outside
      `insert/` only in `arr/winding.ts:162` and `testkit/src/determinism/fixtures.ts:105`, neither through the façade).
    * **Why a note:** a deliberate-writer escape (N-45's deferred class); `closed` is never set on a shell that no
      transaction minted.
    * **Suggested handling (M4, or with M0-a-06 when convenient):** `tx/state.ts` exports `isOpenTx(o)` (its `open`
      WeakSet ∧ `!closed`) and `writer()` checks that instead of `closed === true` — it refuses the shell and still
      accepts every open transaction, so the two harnesses of note 11 stay green.
13. **KI (PLAUSIBLE, reasoning only) — a value a writer returns through a kernel that did not open the batch is not
    re-stamped at the commit.** `batchValue` keeps the value only in a frame of the writing kernel whose overlay is
    `o`; with note 11's harness shape (open on kernel A, write through kernel B) B has no such frame, so the value
    keeps the in-batch version and a later `B.assertCurrent(value)` would assert it stale in the debug build. Fail-loud,
    debug-only, no committed state touched; the hardening pass can pin it or route the stamp through the transaction.
14. **KI (closing check s2, `check/M0-a-16-close-s2`; M4) — the in-batch stamp after a cross-commit restore has no
    pin.** Mutant M22 (`batchValue` stamps `{ key, version }` through `stampWith` instead of `stamp(o.plat, value)`,
    dropping the generation for a value an op returns inside a batch) SURVIVES the five façade files (90/90) and, by
    grep, RELATED (no other test pairs `assertCurrent` with `restoreSavepoint`). The tree is right (CONFIRMED, mirror
    probe `zz-inbatch.test.ts`): after `takeSavepoint`, one commit and `restoreSavepoint` (generation 1), an op's result
    asserted inside the next batch is current (`m: null`); under M22 it throws `kernel: a stale slot: stamped at version 0
    in restore generation 0, arena ground/0 is at version 0 in restore generation 1 …` — a loud false refusal of a fresh
    in-batch read, debug build only, healed by the commit's re-stamp. Not one of the round's stated lines (C-0317 (2)
    lists the doors it stamps; the in-batch value is not among them), so a further hardening test, not a fail.
    * **Suggested handling (M4):** add to stamps.test.ts's Q38 block: restore across one commit, then inside the next
      batch `k.assertCurrent(ins, GROUND)` passes and `stampOf(ins)` carries `generation: 1`.
15. **KI (closing check s2; consolidation pass or M4) — the façade keeps its own copy of the arena's stamp form.**
    `facade/stamp.ts`'s `stampNow` repeats `arena/resolve.ts`'s module-private `stamp(p)` line for line (key copy,
    version, generation only when not 0), and `assertStamped`'s generation message repeats `assertStamp`'s text. The
    two agree today (CONFIRMED: P4 messages match after the `kernel:` / `arena:` prefix; C-0317 (1) records why — the
    brief's "arena/resolve.ts exports stamp" is not so on this tree). Two copies of one law can drift.
    * **Suggested handling:** M0-a-02 exports `stamp` (or a `stampOf(p)`) through the arena barrel and the façade calls
      it; or a test that compares `stampNow(p)` with a `Resolved`'s inline stamp across a restore.

## Consolidation round C1 (build/M0-a-16-consolidate-1, 2026-10-13): the builder's map and evidence (J263 Q8, J183)

Round R13's façade part of `consolidation/kernel-plan.md` (§1.12 E-1, §1.4 A-2 / A-4, §2's façade row and index rule,
§3.4 T-facade-new-1); rulings J263 Q1, Q6, Q8 and J270 (a) – (c); choices row C-0351.

**What changed.** (1) E-1: `facade/stamp.ts`'s private `keyName` is gone; `stamp.ts` and `kernel.ts` import the
arena's (`arena/resolve.ts`, by path; the identical `${layer}/${part}`), and `kernel.ts`'s own `keyText`
(`${layer}/${String(part)}`, the same text for every number) is gone with it. `stampNow` returns the arena's `stamp(p)`
(the same body line for line; it closes note 15's "two copies of one law"). (2) C-facade-1: `kernel.ts`'s module
comment, `isClosed`'s and `writer`'s docs state the rule ("a closed overlay is no open transaction; refused in every
build", §3.3, C-0290) without the ruling narration; `isClosed` reads the declared `InsertTx.closed` instead of a
structural cast (the same property, the same `=== true`); the pinned text at `kernel.ts:158` is byte-identical.
`stamp.ts`'s header drops the queue ids (Q38, Q28, Q33). (3) `facade/index.ts` carries no scaffold sentence on this
tree: it is untouched (byte-identical). (4) T-facade-new-1 (A-4, J270 (c)): a new `it` in `facade.test.ts` — the
lattice-point `signature` on an arena with content and no index (the block decoded without one) finds the live vertex,
its own rows and its edges' structural rows, and empty off a vertex, as on its indexed twin; written from §3.4's
`signature` contract and `VertexSig`'s fields. (5) `NO_OPEN` now pins the closed-overlay refusal's whole text (it pinned
the prefix only). (6) Test section comments lose their round history (fix rounds 1 – 3, s1, Q13, Q38, probe P6); no
describe or it title changed.

### Old file → new file map (J263 Q8)

No file was renamed, merged or split; every describe and it title is kept (facade 8 describe / 34 it before, 8 / 35
after: T-facade-new-1 added; mixer 2 / 5, reflection 3 / 11, stamps 3 / 15, stubs 3 / 9 unchanged; vitest 90 → 91 cases).

| old file | new file | change |
|---|---|---|
| `src/facade/stamp.ts` | same | E-1 `keyName` and `stampNow` from `arena/resolve.ts`; header comment |
| `src/facade/kernel.ts` | same | E-1 `keyText` → the arena's `keyName`; C-facade-1 comments; `isClosed` reads `InsertTx.closed` |
| `src/facade/{index,types,notBuilt,engine}.ts` | same | unchanged (byte-identical) |
| `test/facade/facade.test.ts` | same | + T-facade-new-1; `NO_OPEN` the whole text; section comments |
| `test/facade/stamps.test.ts` | same | one section comment |
| `test/facade/{mixer,reflection,stubs}.test.ts`, `support.ts` | same | unchanged |

### NO-SHIFT and API (J260 (3), J263 Q1)

* **Before-image:** the tree before the first edit, equal file for file to `landed/M0-a-16.json` (lane
  build/M0-a-16-fix-s2) — kept in the lane's scratch, outside plat/.
* **Probe** (mirror only, `zz-noshift.test.ts`): every façade output, stamp (`stampOf`), thrown message text, level
  digest (L0 – L4), arena block ref and runtime export name it reaches, in the debug build and with the assertions off —
  the crossing arena's keyed doors and services, the lattice-point signature on a 17 × 9 grid (indexed) and a 9 × 9 grid
  (decoded, no index), a commit sequence with in-batch, committed, rejected and closed-overlay values, the stale /
  foreign / unstamped / no-arena / restore-generation assertions after a cross-commit restore, a second arena's
  transaction: 608 lines, sha256 `010cd4d09c707c2584030d32bc1d54e8d7caca7d9035ebcd30bbcc5e11f56f77` before and after —
  byte-identical.
* **Exported names:** `facade/index.ts` 8 runtime names and the barrel's runtime names identical (probe); the emitted
  declarations `facade/index.d.ts`, `kernel.d.ts`, `types.d.ts`, `notBuilt.d.ts`, `engine.d.ts` and the barrel's
  `index.d.ts` byte-identical before (the pre-round build) and after; `stamp.d.ts` differs in `stampNow`'s doc comment
  only.
* **Refusals (J264 (5), J290 / N-58):** the façade refuses only programming errors. Census of every `kernel: `-prefixed
  error constructed while the five façade files run (mirror-only setup hook): 192 before, 192 after, the identical
  multiset — closed overlay 111, stale / generation / foreign / unstamped / no-arena stamps, a dead face at a view's
  level, an unknown or mis-keyed arena, both op forms, a service outside a transaction, a missing spineWidths. Every one
  is UNLAWFUL input (a caller's programming error, §3.11) with verdict REFUSE (a throw, visible); no user reaches them
  through §11.4's doors — the stages call the façade. Lawful-input refusals: 0 before, 0 after.

### Self-check (J183): faults re-introduced in the lane's mirror

Each mutant applied alone to the lane's one mirror (isolation shown: no link into the tree; testkit's `@plat/kernel`
resolves inside the copy), run as `vitest run --maxWorkers=1 --bail=1` over the five façade files, restored from the
tree with a `cmp -s` check. Controls: the new tests are green on the pre-round sources (91/91 — the pins hold the
behaviour that was there); N11 SURVIVES the pre-round tests (90/90), as note 10 recorded, and TXT survives them too.

| id | file | fault | result |
|---|---|---|---|
| N11 | kernel.ts | the no-index scan always returns empty (note 10) | KILLED by T-facade-new-1 |
| N11b | kernel.ts | the no-index scan drops the vertex's own rows | KILLED by T-facade-new-1 |
| N09 | kernel.ts | the indexed lattice-point signature always empty | KILLED |
| N10 | kernel.ts | the index / scan routing inverted | KILLED |
| K01 | kernel.ts | the closed-overlay guard dropped | KILLED |
| K03 | kernel.ts | the guard after the op | KILLED |
| K04 | kernel.ts | the wrong field read | KILLED |
| K05 | kernel.ts | `closed !== false` (an absent `closed` reads closed) | SURVIVED — before and after alike (equivalent: every overlay a transaction mints carries `closed` as a boolean, `tx/state.ts`; only a fabricated shell has none, note 12's class) |
| K07 | kernel.ts | the guard debug-only | KILLED |
| K10 | kernel.ts | a silent typed refusal instead of the throw | KILLED |
| TXT | kernel.ts | the pinned text loses its ruling id | KILLED (by the whole-text `NO_OPEN`; survived the pre-round tests) |
| K21 | kernel.ts | a map entry's key need not name its arena | KILLED |
| KN1 | arena/resolve.ts | `keyName` re-spelt `layer:part` | KILLED in `facade.test.ts` (the façade's own messages now follow the arena's `keyName`; on the pre-round code only `stamps.test.ts`' direct `assertStamp` pin fell) |
| KN2 | stamp.ts | the foreign-slot message names the arenas swapped | KILLED |
| M02 | arena/resolve.ts | a version-only arena stamp | KILLED |
| M02f | stamp.ts | a version-only `stampNow` | KILLED |
| M05 | arena/resolve.ts | the generation always written | KILLED |
| M01 | stamp.ts | the generation compare dropped | KILLED |
| M20 | stamp.ts | the generation message text changed | KILLED |
| S01 | stamp.ts | the version check dropped | KILLED |
| S02 | stamp.ts | the foreign check dropped | KILLED |
| S04 | stamp.ts | an unstamped value passes | KILLED |
| M07 | stamp.ts | the version checked before the generation | KILLED |

**RELATED@1000** (the tree, `PLAT_FUZZ_RUNS=1000 vitest related --run --maxWorkers=1` over `src/facade/stamp.ts` and
`src/facade/kernel.ts`): Test Files 326 passed (326), Tests 4 002 passed (4 002), exit 0 (8 447 s) — no red (the
session's known foreign reds did not appear in this run).

## Closing check of consolidation round C1 (check/M0-a-16-consolidate-close-1, 2026-10-13): hardening notes (N-45, J202)

16. **KI (closing check C1; M4) — `stampNow`'s "a copy of its key" has no pin.** Own mutant X14 (`stampNow` returns
    `{ ...arenaStamp(p), key: p.key }`: the stamp's key is the arena's own key object, not a copy) SURVIVES the five
    façade files (91/91); the same aliasing on the pre-round body (`const key = p.key;`, X14o) survived the pre-round
    tests (90/90) alike, so it is no shift of this round. The tree is right (CONFIRMED by reading: `arena/resolve.ts`'s
    `stamp` builds `{ layer: p.key.layer, part: p.key.part }`). Only a deliberate writer that mutates a stamp it was
    handed (`stampOf(v).key.part = …`) would see the difference: it would re-key the arena.
    * **Suggested handling (M4):** in stamps.test.ts, `expect(stampOf(r)?.key).not.toBe(p.key)` and, after mutating the
      returned stamp's key, `p.key` unchanged and `assertCurrent` still current.
17. **KI (closing check C1; M4; with note 15) — the generation message's tail is not pinned.** Own mutant X19 (the
    façade's `(a savepoint was put back across committed batches since)` shortened to `(a savepoint was put back)` in
    `assertStamped`) SURVIVES 91/91, and survived the pre-round image (90/90) alike; the pinned part (`… in restore
    generation g, arena ground/0 is at version v in restore generation g'`) is held (X19b, M20's form: 4 red). The text
    is byte-identical before and after this round (CONFIRMED, this check's NO-SHIFT dump). It is the second copy of the
    arena's `assertStamp` text (note 15's remaining half), so the two can drift unseen.
    * **Suggested handling (M4):** pin the whole generation message (as `NO_OPEN` now pins the closed-overlay text), or
      a test that compares the façade's text with the arena's after the `kernel:` / `arena:` prefix.
18. **KI (closing check C1, resumed seat; M4) — the foreign-arena writer message's arena name is not pinned.** Own
    mutant KN7 (`onArena`'s `kernel: the transaction acts on the arena ${keyName(p.key)}, which this kernel does not hold
    (§3.4)` naming `${p.key.layer}` only) SURVIVES the five façade files (91/91); the same change on the pre-round
    `keyText` body (KN7b) survived the pre-round image (90/90) alike, so it is no shift of this round, and the text is
    byte-identical before and after (CONFIRMED, this check's NO-SHIFT dump: `… acts on the arena ground/0, which this
    kernel does not hold (§3.4)`). The other `keyName` messages are held (KN1 – KN6, K21 red). Equivalent survivors seen
    in the same sweep, no test needed: K05 (`closed !== false`: every overlay a transaction mints carries a boolean
    `closed`, `tx/tx.ts:116`); N11e (`arena/resolve.ts` `vertexAt` without its liveness test: an arena without an index
    holds no dead vertex slot — a fresh one has none and a decoded one is compact, probe: 3 dead slots before
    encode, 0 after decode — and a removal needs a transaction, which needs an index).
    * **Suggested handling (M4):** pin the whole text in `facade.test.ts`' foreign-overlay case, as `NO_OPEN` pins the
      closed-overlay text.

## Hardening round S3 (build/M0-a-16-fix-s3, 2026-10-19): the row-by-row outcome (J237 (2), J263, J264, J290 / N-58)

The session's hardening round on the inventory's FIX-NOW rows for this item (`checks/hardening-inventory.md` § M0-a-16:
notes 2 – 9, 11, 13, 14, 16 – 18) and note 12, moved in from M0-a-06 (J423 R3) with the ruling RQ4
(`checks/rulings-hardening-1.md` §4, N-61 (4)). Re-triage rulings applied: row 2 DEFERRED to M4 and row 7 HELD for M1
(report only); row 5 allowed as an additive type. Choices row: C-0396 (seat cell `build/M0-a-16-fix-s3`). Every pin was run red against its fault in the lane's one scratch mirror
(`waves/selfcheck-build-M0-a-16-fix-s3`, isolation shown: no link into the tree, testkit's `@plat/kernel` resolving
inside the copy), each mutant alone, restored from the tree with a `cmp` check; deleted after.

### What changed

* `src/facade/kernel.ts`: `writer()` checks `isOpenTx(o)` (`tx/state.ts`, by path; the export is M0-a-06's round S7,
  C-0372 (7)) in every build in place of `o.closed === true`. A closed overlay keeps its refusal text byte for byte
  (`… its batch committed, was rejected or threw (§3.3; N-55 (5); C-0290)`); an overlay no transaction minted — a
  fabricated `InsertTx` shell, a copy of an open overlay — gets its own: `kernel: the overlay is no open transaction: no
  transaction minted it (kernel.tx or tx hands the callback its overlay; §3.3; RQ4)` (pinned whole). The values an open
  batch's writers return are kept in a list keyed by the batch's overlay (a module-level `WeakMap`, registered by the
  kernel whose `tx` minted it when its first op or its callback runs), so any kernel's writer handed that overlay pushes
  to it and the opening kernel's commit re-stamps it.
* `src/facade/types.ts`: `ResolveVertexAt`, §3.4's signature verbatim (`(key: PlatKey, at: LatticePoint, sig:
  VertexSig, carry: CarryMap) => { vertex: VertexId } | { orphaned: true; nearest?: LatticePoint }`), beside `CarryMap`.
  `facade/index.ts` is untouched (byte-identical): see row 5.
* Tests: `facade.test.ts` (the shell, the copy, the closed shell; K22; the foreign-arena text whole), `stamps.test.ts`
  (M22, X19, S05, note 13 ×2, X14), `reflection.test.ts` (the `ResolveVertexAt` type test), `mixer.test.ts` (the widened
  census), `stubs.test.ts` (the AST site census, the explicit §4b lists). No describe or it title of an earlier round
  changed; vitest 91 → 106 cases.

### Rows

| row (source note) | outcome | evidence | mutant / probe |
|---|---|---|---|
| 12 (note 12; RQ4) | **FIXED** | facade.test 'a fabricated InsertTx shell carrying open: true …' (all 17 writers, debug on and off, the arena bit for bit), 'a copy of an open transaction's overlay …', 'a shell that says it is closed …'; red on the pre-round `kernel.ts` (control OLDK: 3 red, the shell, the copy, note 13) | M12a (the old `closed` guard) KILLED; M12b (guard debug-only) KILLED; M12c (texts swapped) KILLED; M12d (one text) KILLED; M12e (text cut) KILLED |
| 11 (note 11; RQ4) | **FIXED** (as ruled) | N-55 (5) (1)'s "no open frame of this kernel" read as "an open transaction" by the round's choices row; the open-set test is the guard; the acceptance pins (module `tx()` overlay, another kernel's open transaction) and `owner()` stay green; no M0-k-04 / M0-d-08 round | M11a (the struck line added on top) KILLED by exactly those three tests — the pins hold the reading |
| 13 (note 13) | **FIXED** (routed through the transaction, RQ4's first option) | stamps.test 'a value another kernel's writer returns inside a batch is re-stamped at that batch's commit, or never current when it is rejected' (red on the pre-round code, OLDK); 'a value a kernel's writer returns inside the module's tx() keeps its in-batch stamp …' pins the remaining case as the debug assertion it is (loud, stale after the commit: no kernel's commit runs) | M13a (the old search of this kernel's frames) KILLED; M13b (no registration) KILLED |
| 14 (note 14) | **PINNED** | stamps.test Q38 block 'inside the next batch after a cross-commit restore, an op's result is current and carries generation 1' | M22 KILLED |
| 16 (note 16) | **PINNED** | stamps.test 'a stamp carries a copy of its arena's key …': `not.toBe(p.key)`, the stamp's key written, `p.key` unchanged, a fresh read current, the old value foreign (`ground/9`) | X14 KILLED |
| 17 (note 17) | **PINNED** | stamps.test Q38 'the generation message is the whole text, the arena's own after the prefix' (the whole text, then `kernel: ` / `arena: ` stripped and compared with `assertStamp`'s) | X19 KILLED |
| 18 (note 18) | **PINNED** | facade.test 'plat(key) is the arena …': the whole text read where the writer throws (`FOREIGN('ground/0')`), and the rethrown form's tail; the K22 test pins it too | KN7 KILLED (both tests) |
| 3 (note 3) | **PINNED** | facade.test 'a second kernel's transaction on another ground arena under the same key: this kernel's writers refuse it …' (two crossings, one key; neither arena written; the control kernel accepts) | K22 KILLED |
| 4 (note 4) | **PINNED** | stamps.test 'the side-table stamp wins over a value's inline stamp: an inline-stamped value of a rejected batch is never current'. Correction to note 4: S05 is no longer equivalent on today's paths — since round S2's generation two Q38 tests fail under it too (a no-index `Resolved` / `QueryResult` read inline reads generation 0) | S05 KILLED (3 tests, the pin among them) |
| 5 (note 5; C-0089) | **FIXED** (the type) / index export **REPORTED** | reflection.test 'ResolveVertexAt is §3.4's signature …' (tsc -b holds it: arity 4, the parameter types, the return union, four `@ts-expect-error` lines). Not exported by `facade/index.ts`: M0-a-01's `test/num/api-surface.test.ts` holds every folder index's names to `API.md` Appendix B ("No other name is excused"), neither of them this item's file; M2a's service is a kernel member and imports the type by path. Exporting it is the API pass's (API.md Appendix B or its AFTER_APPENDIX_B list) — a note for the session | T5a (carry dropped), T5b (`orphaned: boolean`), T5c (`carry: unknown`), T5d (a bare number in the union) KILLED by tsc; OLDTY (no alias) tsc red |
| 6 (note 6) | **FIXED** (the census widened; a lint rule would be M0-d-07's `tools/lint`) | mixer.test: a call is counted however written (element access added); a new census of streams built from a key directly (`new Stream`, `streamFromKey`, aliases, namespaces, element access) outside the rng module: none in a model package, the seven harness sites listed by file (testkit ×6 — `constructive/draw.ts:50` among them — and bench ×1); the planted-text unit test | probes P6a (an element-access `mixInto` call in layout), P6b (`new Stream` in layout), P6c (a new testkit harness stream): red under the new tests, green under the pre-round test file (the escape); M6m1 (element access dropped), M6m2 (`new` not read) KILLED |
| 7 (note 7) | **REPORTED** (HELD for M1's first reader, J423) | the state confirmed: `LevelView.faces()`'s doc (types.ts:128 – 131) says a coarser own-child face is not listed and `pointLocate` names it; stamps.test 'a view asserts its own stamp …' (line 135) asserts `faces()` empty at L1 on a framed arena while `pointLocate` answers the L0 face. No API added | — |
| 8 (note 8) | **FIXED** | stubs.test: the site census reads the sources with TypeScript's parser — every call of a refusal helper (any quote, a template, an alias, a namespace or element access), every literal holding a `notBuilt('<M>')` text with any quote, every helper found by its parametrised template; a computed milestone or a helper handed on as a value is unreadable (`?line`) and lists no row. The tree's sites are unchanged (5 file / milestone pairs; helpers `notBuilt` only); the planted-text unit test | probes P8a (`notBuilt("M4", …)`), P8b (a template milestone), P8c (a new helper), P8d (a literal `"notBuilt('M4'): …"`): red under the new tests, green under the pre-round file; M8m1 (one quote form), M8m2 (aliases), M8m3 (handed-on helper) KILLED |
| 9 (note 9) | **FIXED** (an explicit row list) | stubs.test: `KERNEL_ROWS` (8) and `OTHER_ROWS` (32) hold §4b's first cells verbatim; every §4b row must be in exactly one, so a row §4b gains turns the census red until it is judged; `KERNEL_MARKS` kept as a one-way cross-check (a marked row filed with the others fails) | probe P9 (an unmarked kernel-ish row appended to §4b in the mirror): red under the new tests, green under the pre-round file; M9m1 (the union line dropped) SURVIVES on today's M0.md — equivalent while no row is unjudged; its fault is P9's |
| 2 (note 2) | **REPORTED** (DEFERRED to M4, J423; nothing built) | the state confirmed by reading: `writer()` (kernel.ts:168 – 172) checks the overlay only and forwards slot numbers unstamped; `assertStamped` is reached only from `assertCurrent` and the view's reads (kernel.ts:293 – 319, 370, 375). C-0220 (3)'s reading stands | — |

### Behaviour, API, refusals

* **Declared shift (debug build only):** a value another kernel's writer returns inside a `kernel.tx` batch was stamped at
  the in-batch version and never re-stamped (`{ key, version: v0 }`, stale after the commit); it is now re-stamped at
  the commit (`{ key, version: v0 + 1 }`), or at −1 when the batch is rejected or throws, as the opening kernel's own
  values always were. No committed state, digest, golden or production-build output moves: the side table is debug-only.
* **NO-SHIFT elsewhere:** the pre-round test files run on the round's sources 91/91, and the census of every `kernel: `
  and `notBuilt(` error they construct is the identical multiset before and after (202 = 202). The closed-overlay text
  is byte-identical.
* **API:** `facade/index.ts` and the barrel byte-identical (no runtime or type name added, removed or renamed, J263
  Q1); `facade/types.ts` gains one type not exported by the folder index.
* **Refusal census (J264, N-58):** the five façade files construct 192 `kernel: ` and 10 `notBuilt(` errors before the
  round; after, 255 and 10 — the 63 added are the new pins' planted inputs (38 the unminted-overlay text, 17 the
  closed-overlay text, 3 the foreign-arena text, 5 stamp assertions), all UNLAWFUL (a programming error, §3.11), verdict
  REFUSE (a throw, visible; no user reaches them through §11.4's doors — the stages call the façade). Lawful-input
  refusals: 0 before, 0 after. The fabricated shell's class was a silent write outside any transaction before the round
  (N-45 (a)); it is now refused.
* **Session notes:** (1) the `ResolveVertexAt` index export waits on the API pass (row 5); (2) the test kit's and the
  bench's harness streams built from a key directly (row 6's list, `constructive/draw.ts:50` among them) are test
  infrastructure outside this item's files; (3) the §4b census now asks every new §4b row to be judged in `stubs.test.ts`
  (row 9), by design.

## Closing check of hardening round S3 (check/M0-a-16-close-s3, 2026-10-20): hardening notes (N-45, J202)

19. **KI (closing check S3; M4, or M2a when it fills the stub) — the `ResolveVertexAt` type test does not hold `nearest?`.**
    Own mutants T3 (`nearest?: LatticePoint` made required) and T6 (`nearest?: unknown`) in `facade/types.ts` SURVIVE
    `tsc -b packages/kernel/test` (exit 0, 0 errors); T1, T2, T4, T5, T7, T8, T10 and the alias removed (T9) are red.
    The tree is right (CONFIRMED: the alias's parameter list and return type equal §3.4's `resolveVertexAt` line, the
    design's comment stripped, text for text). Only a later edit of the alias would go unseen: M2a's service that returns
    `{ orphaned: true }` without `nearest` would then stop compiling, or a non-point `nearest` would compile.
    * **Suggested handling (M4):** in `reflection.test.ts`'s `ResolveVertexAt` test, a `bind` that returns
      `{ orphaned: true }` (no `nearest`) and a `// @ts-expect-error` line returning `{ orphaned: true, nearest: 0 }`.
20. **KI (closing check S3; M4) — a kernel module that refuses through the façade's own `refuseNotBuilt` escapes the
    `notBuilt` site census.** Own probe P8e (in the mirror, `tx/state.ts` appended `import { refuseNotBuilt as zzRNB } from
    '../facade/notBuilt.js'; export function zzP8e(): never { return zzRNB('M4', 'x'); }`) leaves `stubs.test.ts` green
    (11/11): the census drops `facade/` files and seeds its helper set from the other files only, so the façade's helper
    is not in it. Probes P8a – P8d, P8f and P8g (double quotes, a template milestone, a new helper, a literal text, a
    computed milestone, a known milestone in a new file) are red. No production path does this today (by grep: no file
    outside `facade/` imports `facade/notBuilt.js`), and a module below the façade importing the façade inverts the
    kernel's layering, so this is a contrived escape, not a fail.
    * **Suggested handling (M4):** seed the helper set with `refusalHelpers` over `facade/notBuilt.ts` too (it finds
      `refuseNotBuilt` by its parametrised template), keeping `facade/` out of the site scan.

## Hardening round S4 (build/M0-a-16-fix-s4, 2026-11-10): the row-by-row outcome (J237 (2), J263, J264, J290 / N-58)

Leg 2 of the merged round M0-a-15 S2 → M0-a-16 S4 → M0-m-01 S2 (J443; RL9 of J637 as J733 orders it). The session's
rows for this item: queue row Q75 (M0-a-16's half) and note 19. Choices row: C-0491 (seat cell `build/M0-a-16-fix-s4`).
**Base:** the tree carries leg 1 (`io/encode.ts:114` throws `notBuilt('M1', …)` for a route that is a loop off one
vertex). The before-image of the three files this round edits equals `landed/M0-a-16.json` hash for hash (`notBuilt.ts`
b495c9a1…, `stubs.test.ts` 111b9425…, `reflection.test.ts` e3736920…). The declared red was confirmed first: on that
base `stubs.test.ts` gave "1 failed | 10 passed (11)", and the census case's diff was exactly `+ "io/encode.ts M1"`.
Every mutant ran alone in the lane's one mirror (`/home/user/maps-scratch/waves/selfcheck-build-M0-a-16-fix-s4/`).
Isolation was shown first: no link into the tree, and testkit's `@plat/kernel` resolved inside the copy. Each mutant was
restored from the tree with a `cmp -s` check, and the mirror was deleted after.

### What changed

* `src/facade/notBuilt.ts` gained one REFUSED row, placed after the last refused row and before the two hooks:
  `{ member: 'encodeArena (a route that is a loop off one vertex)', milestone: 'M1', form: 'refused', deferred: DOCUMENT,
  choices: ['C-0207'], sites: ['io/encode.ts'] }`. `DOCUMENT` is §4b's first cell verbatim: ``the `.plat` document, `zod`
  schemas, the unit lint (§2.9, §2.1)``. The header comment names the branch and C-0207. The member text avoids the word
  "block": the lint's kernel-boundary check refuses that town noun in a kernel string. A first draft that read "an
  arena-block route" was red there, so the member is named by the arena block's encoder, `encodeArena`.
* `test/facade/stubs.test.ts`:
  * That first cell left `OTHER_ROWS` (32 → 31). It joined `KERNEL_ROWS` at its place in §4b's order, after the S7b / S9
    row and before the derivation pool's row (8 → 9). The list's doc comment names the arena block.
  * Every count the file pins moved, each for one reason:
    * `expect(kernel).toHaveLength(8)` → `9`, because the `.plat` row is now a kernel entry (line 251).
    * The member list gained `'encodeArena (a route that is a loop off one vertex)'` after `geom.sampleProfile`'s row
      (12 → 13 rows).
    * `thrown.size ≥ 5` → `≥ 6`: six file / milestone pairs, named in a comment at line 304.
  * The helper list stays `['notBuilt']`, because `io/encode.ts` imports `tx/state.ts`'s helper.
* `test/facade/reflection.test.ts` gained the note 19 pin inside the existing `ResolveVertexAt` type test (lines 165 – 172).
  * The bind `lost: ResolveVertexAt = () => ({ orphaned: true })` compiles, returns `{ orphaned: true }` and has no
    `nearest` key.
  * The line `// @ts-expect-error` over `() => ({ orphaned: true, nearest: 0 })` holds that a non-point `nearest` does
    not compile.
* Nothing else changed:
  * No describe or it title changed.
  * `facade/index.ts`, the barrel, `kernel.ts`, `types.ts` and `M0.md` were not edited.
  * Vitest 106 → 106 cases (no `it` was added).

### Rows

| row (source) | outcome | evidence | mutant / probe |
|---|---|---|---|
| Q75, M0-a-16's half (queue row Q75; leg 1's `encode.ts:114`) | **FIXED** | `notBuilt.ts:72`, the REFUSED row. `stubs.test.ts:290` is the census case 'every notBuilt('…') the kernel's sources throw is a refused row's site with its milestone, and every site throws it'. It is green with both halves: the tree's facade folder is 5 files, 106/106. It is red with either half reverted. | **Q75a** (the row removed): KILLED, census case red; the stubs file had 3 failed \| 8 passed (the census case, 'the §4b rows the table answers…' and the member list). **Q75b** (`encode.ts`'s call put back to `fail(…)`, mirror only): KILLED, census case red (1 failed \| 10 passed, `- "io/encode.ts M1"`). **Q75c** (the row's `sites: []`): KILLED. **Q75d** (the row's milestone `'M3a'`): KILLED. **Q75e** (the lists not moved: the `.plat` cell back in `OTHER_ROWS`): KILLED ('the §4b rows the table answers are exactly §4b's kernel entries'). |
| Q75, the M0.md reading (the session's, RL9) | **CONFIRMED** (no M0.md change needed; nothing REPORTED) | On M0.md as it stands, every assertion of `stubs.test.ts` is green. The marks' cross-check only constrains rows that carry a mark, and the `.plat` row's hook cell (`the arena block (C-0037); C-0012, C-0044`) carries none. With the session's future text, the row's third cell appended with ``; `encodeArena` refuses a route that is a loop off one vertex, `notBuilt('M1')` (C-0207)`` in the mirror's copy of M0.md only (probe **PM0**), the file stays green: 11/11. With that text plus the pre-round lists (**PM0-Q75e**), it is red: 2 failed, the cross-check ('every §4b row is judged…') and 'the §4b rows the table answers…'. So the list move is what lets the session's hook text land green. | PM0 green (the closing checker's proof, made here in the mirror too); PM0-Q75e KILLED |
| Q75's second sentence = note 12 (writer()'s check of the exported `isOpenTx`) | **CONFIRMED** (built by S3; nothing changed) | `src/facade/kernel.ts:170` holds `if (!isOpenTx(o)) fail(isClosed(o) ? CLOSED_OVERLAY : UNMINTED_OVERLAY);`. The helper is imported at `kernel.ts:43` from `tx/state.ts:91` (`export function isOpenTx(o: object): boolean`). The pins are `facade.test.ts:981` 'a fabricated InsertTx shell carrying open: true: every writer throws, …', `:1003` (a copy of an open overlay) and `:1020` (a shell that says it is closed). | **N12a** (the old guard, `if (isClosed(o)) fail(CLOSED_OVERLAY);`): KILLED, by `facade.test.ts:981` first (`--bail=1`: 1 failed) |
| a-16:19 (note 19: `ResolveVertexAt`'s `nearest?` unheld) | **PINNED** (pin only; no source change, as asked) | `reflection.test.ts:165 – 172`. The tree compiles: `tsc -b packages/kernel/test` exits 0, and the facade folder is 106/106. | **T3** (`nearest?: LatticePoint` made required): KILLED by tsc, exit 2, `reflection.test.ts(166,41): error TS2322: Type '{ orphaned: true; }' is not assignable to type '{ vertex: number; } \| { orphaned: true; nearest: LatticePoint; }'`. **T6** (`nearest?: unknown`): KILLED by tsc, exit 2, `reflection.test.ts(170,5): error TS2578: Unused '@ts-expect-error' directive`. Controls: T3 and T6 each SURVIVE the pre-round `reflection.test.ts` (tsc 0), so the pin is what kills them. |

### Behaviour, API, refusals

* **NO-SHIFT:** a table row and tests only. No source line on any path moved, and no digest, golden or record format
  changed. The only runtime change is that `STUB_TABLE` gains one frozen row. Q145 was held back (J722 (5)): no export
  and no `Milestone` member changed.
* **API frozen (J263 Q1):** `facade/index.ts` and `src/index.ts` were not edited. `STUB_TABLE`'s row type is unchanged.
* **Refusal census (J264, N-58):** the census counts every `kernel: ` and `notBuilt(` error the five façade files
  construct. It used a mirror-only setup hook over `Error`.
  * Before the round: 255 + 10. After: 255 + 10. The sorted lists are byte-identical, so the multiset is the same.
  * The 10 `notBuilt(` errors are M1 ×2 (claimSubFace's score form), M3a ×2 and M6-P ×6. All are UNLAWFUL or staged
    input, and every verdict is REFUSE (a typed throw, visible). A named notBuilt milestone is the alternative.
  * Lawful-input refusals: 0 before, 0 after.
  * The loop refusal itself (`io/encode.ts`, REFUSE as `notBuilt('M1')`) is leg 1's family. The item has no B-FUZZ
    family of its own.
* **Gates (the tree, W=1):**
  * `install --frozen-lockfile`: 0.
  * `lint`: 0, with "eslint 1283 files, 0 errors, 0 warnings", "lint: probe-red ok", "lint: kernel-boundary ok" and
    "lint: 9 whole-tree checks".
  * `build`: 0.
  * NEAR (`packages/kernel/test/facade/`, PR size): 5 files, 106/106.
  * RELATED@1000 over `src/facade/notBuilt.ts` (`PLAT_FUZZ_RUNS=1000 vitest related --run --maxWorkers=1`, seed
    -520558125): Test Files 377 passed (377), Tests 4910 passed (4910), exit 0 (8 791 s). No red; the session's known
    foreign reds did not appear.
* **Session note:** M0.md §4b's hook-cell text is still the session's to write at the landing (RL9). The suite is
  proven green both before and after that text (PM0).

## Closing check of hardening round S4 (check/M0-a-16-close-s4, 2026-11-10): hardening notes (N-45, J202)

21. **KI (closing check S4; M4) — a stub-table row's `choices` cell is held by its form only.**
    Own mutants QI (the new row's `choices: ['C-0207']` → `[]`), QI2 (→ `['C-0041']`) and QI3 (an old row,
    `geom.transientArena`'s `['C-0041']` → `['C-9999']`, an id no row of `choices.md` carries) leave `stubs.test.ts` green
    (11/11): the file checks each id against `/^C-\d{4}$/` and nothing else. The tree is right (CONFIRMED by reading: the
    new row cites C-0207, whose clause (3) stages the loop route to M1, refined by C-0466), and the gap is the same for
    all thirteen rows and older than this round, so it is a hardening test, not a fail.
    * **Suggested handling (M4):** in the case 'a stub row's member is a façade stub of its milestone; …', pin the cited
      ids per member (a `toEqual` beside the member list), or read `docs/build/choices.md` and require a row of each id.
22. **KI (closing check S4; M4; with note 8) — an aliased helper import written BELOW its call escapes the `notBuilt`
    site census.** Own probe QLlate (in the mirror, `io/decode.ts` appended `export function zzQL(): never { return
    zzNB('M1', 'a second io site'); }` and, after it, `import { notBuilt as zzNB } from '../tx/state.js';`) leaves
    `stubs.test.ts` green (11/11): `refusalSites` learns an alias when its walk meets the import specifier, and the call
    was walked first. The same site with the import above the call (QL) and as a literal throw (QL2) is red, as is an
    unaliased helper wherever its import stands (the helper's own name is in the set from the start). No source does
    this today (every kernel import stands at the head of its file), and it takes a deliberate writer, so this is a
    contrived escape, not a fail.
    * **Suggested handling (M4):** collect the import aliases of a file in a first pass, then walk the calls.

## Lane `session/shape-rows-1`, batch 1 (the build seat, 2026-12-22)

* **Edit 7 (closes Q183, the façade's half; C-0541).** `assertStamped`'s generation message says what a negative one is, in
  the arena's words; the header has the sentence on copies. Pins in `test/facade/stamps.test.ts`, which also hold the two
  texts equal. Mutants, all red: the seven of `checks/M0-a-02-notes.md`, edit 3, on this file.
* **Edit 8 (closes notes 21 and 22).** (a) `test/facade/stubs.test.ts` compares the whole stub table, member to cited ids.
  Red: QI, QI2, QI3. (b) `refusalSites` collects the import aliases before it walks the calls, and the planted census has
  a source whose aliased import stands below its call. Red: QLlate.
