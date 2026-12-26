# M0-s-02 — the closing check's notes (not failing lines)

These notes come from the closing check of item M0-s-02 (lane `check/M0-s-02-close-r1`, 2026-10-04). Under the
session's rulings J162 and J169, the closing check fails the item only on a blocker. Every finding below is a
deliberate writer's escape, a hardening test or a claim to tighten, so none of them fails the item. Each row names its
handling and the milestone or item where it belongs. The verdict and its evidence are in `checks/M0-s-02.md` (the
closing round). The first check's open notes N-4 – N-8 (the village refusal by `TableError`, the vetted directive at
`bands.ts` 104, §4.5's parity step blend at M1, the golden test passing any content past a pin, and the root test
script's literal `--`) stay in `checks/M0-s-02.md` and are not repeated here; N-1 – N-3 were taken up by C-0162.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N1 | Past a table's golden version, `tables.test.ts` skips every default pin of that table, not only the handed-over cells. After M0-b-05a's `regimes.json` bump, nothing pins the separations, `a`, heading, bias, step lengths or the fusion switch (`regimesDefaults`, lines 163 – 181, gated at 187). After M0-b-05b's `cut.json` bump, nothing pins `cut.stop`, `cut.t`, `cut.arc`, the portal gap or their P-id provenance, nor the lane and alley widths' equality with `ways.json` (`cutDefaults`, 207 – 231, gated at 274). So a run item that changes a cell outside its hand-over under the same bump passes every test; the golden test only reports the bump. CONFIRMED by reading. | Each run item's checker diffs the handed-over file against version 1 and confirms that only the cells in the item's `handsOver` line moved. As test hardening, pin the cells outside each table's hand-over unconditionally, or compare them past the pin against a committed copy of the version-1 cells. | The run items' checks (M0-b-05a, M0-b-05b, M0-c-07a, M0-c-07b); test hardening M4 |
| N2 | The census snapshot (`census.test.ts` 13), the extension-cell list (`tables.test.ts` 403) and the key-value rule "never a new one" (455) are exact at every version. So a hand-over that ADDS a calibratable cell, a marker or a new key value, rather than rewriting an existing cell, turns the tables red, and a run item cannot edit this item's tests (C-0115, C-0117). Every hand-over in `M0-work.json` names existing cells, so the case is PLAUSIBLE only for M0-c-07b's "infill constants on a statistics miss" if a new constant is needed. | If a run item must add a cell, its brief routes the addition through an author-side fix lane of M0-s-02, which re-pins the snapshots. Otherwise gate the exact snapshot equality on `atGolden`, as C-0162 (1) does for the defaults, and hold "no calibratable cell lost" past the pin. | Before M0-c-07b lands (M0's AFTER-M-1 waves) |
| N3 | The categorical-option check (`cell.ts` 152 – 159) requires an `MFCG` and an `FTG` entry, but nothing checks a preset's value against the cell's admissible words. `rungProfile` reads only the default, so a preset `FTG: 'sometimes'` on `layers.sewers.existence` loads. The shipped presets are pinned to the off words by `tables.test.ts` 425 – 434: this round's mutant D05 (CITY's FTG preset set to `always`) was killed there. So only a writer who also edits that test escapes. CONFIRMED by reading and by the mutant. | M1's preset resolution (§7.6's one order) reads a preset value through the same reader as the default, for example `oneOf`'s word list, so a preset word outside II.7.4's or II.7.5's union is refused, naming the cell and the preset. | M1 (the parity presets, §4b) |

## Consolidation round C1 — the old → new map (lane `build/M0-s-02-consolidate-1`, 2026-10-11; J260, J263 Q8, J268)

Round R1 of `consolidation/model-tables-plan.md` (§1.1 T-1 – T-9, §2 C-tables-1 – 4, §3.1 T-tests-1); choices row C-0323.
No file was removed or renamed; one file was created (`test/loader/support.ts`, not a test file). `cell/index.ts`,
`loader/index.ts`, the package barrel, `loader/bands.ts` and the fourteen data files are byte-identical. The helpers
below are file-level exports imported by path, never index lines (J268 Q5).

| finding | before (file:lines of the tree read 2026-10-11) | after |
|---|---|---|
| T-1 | `cell/cell.ts:73` `KEY_VALUE`; `loader/table.ts:39` `CELL_KEY` | `cell/cell.ts` `export const STABLE_KEY` (the one regex, same source, no flag); `valueProblem` and `checkTable`'s cell-key test read it; `ROW_KEY` stays in `table.ts` with its own comment (digit-first) |
| T-2 | `cell/cell.ts` private `nonEmptyString`; `loader/table.ts:56` inline `typeof … && trim()` | `cell/cell.ts` `export function nonEmptyString`; `checkTable`'s `section` test calls it |
| T-3 | the three-way conditionals of `checkTable` (`table.ts:44–46`) and `Table.refuse` (`:158–160`); the literals of `loadTable` (`:247`), `View.table` (`view.ts:41`), `checkCell`'s closure (`cell.ts`) | `cell/cell.ts` `export function issueAt({ table, row?, cell?, reason })` → `{ table, reason }` / `{ table, row, reason }` / `{ table, row, cell, reason }`, keys in that order, an absent key left absent, a cell only within a row (the conditionals' rule); every site above builds through it |
| T-4 | `loader/census.ts:12–14` (the loop inside `calibratableCensus`) | `loader/census.ts` `export function tableCensus(t)` (reads `t.id`, which equals the loaded id); `calibratableCensus` spreads it per id. `workLimits/table.ts:220–224` stays a copy until R2 (M0-f-03a) imports `tableCensus` by path (W-2) |
| T-5 (a) | `cell/unit.ts:6–33` `type Unit` and `:36–64` `UNITS` | one private `UNIT_WORDS = [...] as const`; `export type Unit = (typeof UNIT_WORDS)[number]`; `export const UNITS: readonly Unit[] = Object.freeze(UNIT_WORDS)` — `UNITS` keeps its declared type `readonly Unit[]` (a tuple type would be a type change, J268 Q6) |
| T-5 (b) | `cell/cell.ts:17–20` the three types; `:69–71` the three sets | private `EXTENSION_OVERS`, `EXTENSION_MODES`, `PRESET_IDS` (`as const`), the types derived, the sets built from them; the lists are not exported (no reader outside the file; the plan's "file-level exports" left unexported, C-0323 (4)) |
| T-5 (c) | `cell/provenance.ts` `REFERENCES` | KEPT APART; its comment now says which of the three vocabularies it is |
| T-6 | `loader/registry.ts:20–34` `TABLE_IDS`, `:39–53` `TABLE_SOURCES`' second list | `TABLE_IDS` the one `as const` list (type unchanged); `JSON_OF: Readonly<Record<M0TableId, unknown>>` (the compiler requires every id, no other); `TABLE_SOURCES = new Map(TABLE_IDS.map(...))` — no cast |
| T-7 | `view.ts:63–64` the field slice's inline H128 | `loader/table.ts` `export function cellSliceHash(key, c)` beside `rowHash`, same template; one paragraph above `cellPinning` states both forms (C-0157 (1)) |
| T-8 | `ladder.ts:75, 117, 120, 123` literals | `refuseCell` and the two row/table refusals through `issueAt`; `:123`'s joinMaxDelta refusal through `refuseCell` (same issue, same text) |
| T-9 | `loader/bands.ts` | KEPT, unchanged |
| C-tables-1 – 4 | `unit.ts:1–3` ("the design correction of 2026-10-03, M0-spec-notes N-18"); `cell.ts:72` ("the checker's"); `table.ts:1–5`; `census.ts:4` ("M0.md §4b"); `cell.test.ts:1–3` ("(N-18)") | rewritten as the plan says; `view.ts:1–5` adjusted to the two slice forms (the old "that row's or cell's pinning content" omitted the field slice's key) |

Tests (T-tests-1). Every `describe`/`it` title is kept verbatim; no test file was merged or renamed.

| helper in `test/loader/support.ts` | replaces | readers |
|---|---|---|
| `refusal(f)` (failure path `'no refusal'`) | `loader.test.ts:17–25` (same body); `cell.test.ts:17–25` (`'the table loaded'`, now the local `refuseTable(raw, id)`); `ladder.test.ts:141–150` (`'the profile was read'`, now the local `refuseProfile(raw, rung)`, which still parses outside the catcher) | cell, loader, ladder tests |
| `deepCopy(x)`, `rawTable(id)` | `loader.test.ts:29–31`; `ladder.test.ts:140`'s `copy`; `tables.test.ts`'s copy inside `handOver` | loader, ladder, tables tests |
| `cell(value, unit, calibratable?)` | `bands.test.ts:26` | bands test |
| `oneCell(c)`, `ONE_CELL` | `cell.test.ts:12–14`; `loader.test.ts:27` `MIN` | cell, loader tests |
| `pinnedFile(file, id, pin)` | `golden.test.ts:25–40`'s body (the three expectations, both messages and the `console.info` line verbatim) | golden test; R2's `workLimits/table.test.ts` (W-3) |

New pins (oracles of this round; each green on the BEFORE sources too): `cell.test.ts` "derives the Unit type from the
list: the same union of words" (`expectTypeOf`, tsc) and "types the markers with §7.6's words" (types and every word
accepted); `loader.test.ts` "lists the thirteen ids once, typed as the literal tuple, and the sources in their order",
"builds each issue with its keys in order, an absent key left absent, never undefined" (T-3's rule), "refuses a blank
section" (T-2's trim), "hashes a slice in SliceRef's fixed forms: a row's pinning content; a field's key and its cell's
(C-0157 (1))" (with the first-'/' split); `ladder.test.ts` "refuses a granularity.joinMaxDelta without one entry per
band, naming the cell"; `census.test.ts` "counts the tables it is given, in their order, each by the one loop".

Mutant map after the round (the lane's mirror, `--bail=1` over `test/{cell,loader,data}`): every one of the 47 targeted
mutants red — the round's N01 – N27 (issueAt's shapes and key order, STABLE_KEY, trim, the census loop and its ids,
the slice form and split, the registry's map, the derived vocabularies, each ladder/view/loader refusal site) and the
earlier rounds' M01, M02, M04, M05, M08, M10 – M14, M17, M19 – M22, S01, S10 – S12, D08, D10, killed by the same titles
the checks list; three type mutants (a unit word dropped from the type, a preset id added, a table missing from
`JSON_OF`) refused by `tsc -b`.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N4 | `TableError` declares `row?` and `cell?` as class fields, so an instance carries them as own keys holding `undefined` (ES2022 class fields); the "absent, never undefined" rule holds for the `issues` objects, which is what the tests and any JSON of an issue read, not for the error object's own keys. Unchanged by this round. | If an error is ever serialised whole, assign the fields in the constructor only (no field declarations) and pin `Object.keys`. | hardening (M4) |
| N5 | `checkCell` now builds its issues through `issueAt`: identical for every `CellAt` (row and cell are strings by type); a JavaScript caller passing a `CellAt` without `row` would get an issue without the `row` key rather than `row: undefined`. No caller does. | none | — |

## Consolidation round C1 — the closing check's notes (lane `check/M0-s-02-consolidate-close-1`, 2026-10-11)

Verdict and evidence in `checks/M0-s-02-c1.md`. None of these rows is a blocker (J162, J169; N-45/J202: a further
hardening test or a stale comment that still matches the code is a note, never a fail).

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N6 | No test pins that the stable-key grammar refuses `/` (the pinned refusals are a space — `'bad key'`, `'two words'` — and a leading digit, `'1c'`): the closing check's mutant N07 (`STABLE_KEY` = `/^[A-Za-z][A-Za-z0-9_.\-/]*$/`) survives the consolidated tests, and the same widening of `KEY_VALUE` and `CELL_KEY` survives the BEFORE sources and tests (246/246) — a gap older than this round. Behaviour is unchanged: the regex text is identical before and after, and a probe of cell keys, key values and row keys `a/b`, `a/`, `a b`, `a,b`, `#f00`, `é`, `a\n` gives byte-identical issues on both trees. A cell key with `/` would still slice correctly (the view splits at the first `/`, and `ROW_KEY` has none), so nothing reads wrongly today. | One `it` in `loader.test.ts` (under the existing describe; a new title) refusing the cell key `a/b` and the key value `a/b`, naming the cell. | hardening (M4) |
| N7 | `test/data/tables.test.ts:281`'s section rule still reads "(M0.md §2's chains; the checker's F-1)" — a round citation of the kind §2's comment rule drops; the plan's C-tables-4 said "no other narration in this item's tests" and did not list it. The comment still matches the code (the simulated hand-overs below it). | Next touch of the file: "(M0.md §2's chains; C-0162 (1))". | next touch / M4 |
| N8 | The plan's T-6 NUANCE says "`Object.freeze` on `TABLE_IDS` as today"; `TABLE_IDS` was never frozen at runtime (an `as const` array, readonly at the type level only), before or after. The round kept it unfrozen, which is the identical behaviour (NO-SHIFT probe line `TABLE_IDS.frozen` false on both trees). Recorded so a later round does not "restore" a freeze that would be a behaviour change. | none (the plan's sentence is the error) | — |

## Hardening round S1 (lane `build/M0-s-02-fix-s1`, 2026-10-21; J237 (2), J186, J192, J264, J290 / N-58; merged round M3, third part)

The round takes the hardening inventory's FIX-NOW rows `M0-s-02:13 N1` and `M0-s-02:14 N2`, the row `M0-c-05:34 N-10`
(routed here by the re-triage of 2026-10-19, J423), the queue row L22 (N4, N6, N7 above) and e-04 s3's REPORTED s6
table-hash half (`checks/M0-e-04-s3.md` N-s3c-3, J431). Choices row C-0416. No data file changed: the thirteen tables,
golden.json, the census, extension and key-value snapshots are byte-identical; no export of a folder index or the barrel
was added, removed or renamed; no refusal message changed.

| row | outcome | change (inside the item's owns) | pin (test title) | mutants / plants |
|---|---|---|---|---|
| N1 | FIXED and PINNED | `test/data/handover.ts` (new, not a test file): `HAND_OVERS` (M0-work.json's five hand-overs; cut.json's chain is M0-b-05b's `flattenM` then M0-c-07b's `cut.*`, bands.json is M0-c-07b's whole table) and the hand-over law `handOverProblems(t)`: past its golden version a handed-over table keeps every version-1 cell; a cell that moved, or one added, lies in one of the table's hand-overs and carries 'M-1 ⟨date⟩' with its unit and flag kept; every other cell keeps its whole version-1 content (value, unit, provenance, flag, markers, note); cells never move without a bump; a table no item receives stays at its golden version. `test/data/handover-v1.json` (new): the version-1 content of the five handed-over tables, equal to the shipped files while they sit at their golden version. `tables.test.ts`: the design pins of the cells no hand-over writes run at every version (`granularityFixed`, `regimesFixed`, `interiorFixed`; ways.json's lane and alley widths equal cut.json's while cut's width cell is not re-signed, `cutWaysWidths`); the handed-over cells' defaults stay gated on `atGolden`; simulated hand-overs start from the version-1 copy (`simBase`), so they mean the same after a real hand-over | 'pins the frontage bands, the join maxima and the vacancy shares at every version …'; 'pins the separations, a, heading, bias, …: M0-b-05a writes only the floors (N1)'; "pins ways.json's lane and alley widths to cut.json's while no hand-over re-signs them, and the reach weights, …"; 'a hand-over that moves a cell outside its hand-over is refused past the golden version, re-signed or not (N1)'; "past M0-b-05b's bump, cut.stop, cut.t, cut.arc, the portal gap and their P-id provenance keep their version-1 content unless a hand-over re-signs them (N1)"; 'a version-1 cell lost, a cell added outside a whole-table hand-over, …'; 'names the hand-overs M0-work.json gives …'; 'holds every shipped table to it …'; the six simulations' new title | plants D1 – D8 (below) survive the OLD tests and are killed by the new; mutants T1 – T12, W1 killed |
| N2 | FIXED and PINNED | `census.test.ts` `censusProblems`, `tables.test.ts` `markerProblems` and `keyValueProblems`: each snapshot is exact for a table at its golden version; past it a hand-over may add a calibratable cell, a marker or a key value and never loses a committed calibratable cell or marker (a marker never changes); the whole-snapshot equality and its count hold while every table is at its golden version; the snapshot files' counts (182, 41) are pinned unconditionally | "past a table's golden version a hand-over may add a calibratable cell and never lose one; at it the snapshot is exact (N2)"; "… may add a marker and never take a committed one away; at it the list is exact (N2)"; "… may write a new key value; at it a new one is refused (N2)" | plants E1 – E3 (lawful additions) red on the OLD tests, green on the new; E4, E5 (a lost flag, a lost marker) red on both; mutants C1, C2, X1, X2, K1, K2 killed |
| M0-c-05:34 N-10 | REPORTED (contract/ownership reason) | none. `regimes.json` is M0-b-05a's at `flow-7`: `ownersAt(work, 'plat/packages/tables/data/regimes.json', Infinity)` = `['M0-b-05a']` (C-0318), and `dense_core.blockDepthFloorM` is exactly that hand-over's cell ("the regime block-depth minimums"). §4.4's row gives "37–45 m (applied by S8; the lo re-fitted at M-1 on MFCG's intramural blocks, E12)" — the design text already carries the M-1 re-fit, which M0-b-05a applies with provenance 'M-1 ⟨date⟩'. The cell stays [30, 45] at version 1 (`regimesDefaults` pins it at the golden version; the new law admits M0-b-05a's re-signed [37, 45], simulated as plant D1's first half) | — (the deliverable is choices row C-0416 (3)) | informative probe in the mirror (W=1): `regimes.json` v2 with `dense_core` [37, 45] re-signed: layout `test/growth/s5cd`, `test/infill/bands`, `test/pipeline/base/table.test.ts` 160/164 — `test/growth/s5cd/prune.test.ts` red on 4 (`blockWidthCm` 3700 where line 83 pins 3 000 for `dense_core`; 'over the three seeds the trim and the prune both ran': pruned 0); baseline 164/164 |
| e-04 s3 N-s3c-3 (s6 table-hash) | FIXED (the loader's half) and PINNED; the composer's half REPORTED | `src/loader/view.ts`: `tableView(ids = TABLE_IDS, registered: readonly Table[] = [])` — a package registers a table it keeps beside its code (layout's `s6`; `@plat/tables` cannot import layout's file, the dependency runs tables ← layout, and `tables/data/s6.json` is in no item's owns) by handing the checked `Table`; the view carries it after the shipped ids and its hash covers it in the one form (`⟨id⟩@⟨version⟩:⟨hash⟩` lines). Refused, naming it: a registered value that is not a `Table` ("a registered table must be a Table that parseTable checked", named `registered[i]`), a shipped id ("a shipped table is loaded by id, never registered"), an id the view already carries ("registered twice in this view"). The default view, its hash and S6's reading are unchanged | 'carries the registered table after the shipped ones …'; 'hashes two views that differ only in their s6 differently, and each apart from the view without it'; "hashes the registered table in the view's one form, after the shipped ids …"; 'refuses, naming it, a registered table that is no checked Table, …' | the four registration tests red on the BEFORE sources; mutants S1 – S6 killed |
| L22 N4 | FIXED and PINNED | `src/loader/table.ts`: `TableError`'s `row` and `cell` are `declare`d, never defined as class fields, so an error naming no row or cell carries no such own key (before: own keys holding undefined) | 'gives a TableError no own row or cell key it does not name — absent, never undefined, as its issues (L22, N4)' | red on the BEFORE sources; N4a, N4b killed |
| L22 N6 | PINNED | none in source (the grammar already refused '/') | "refuses a '/' in a row key, a cell key and a key value — the slice key's separator is never part of a key (L22, N6)" | N6a (`STABLE_KEY` admits '/'), N6b (`ROW_KEY` admits '/') killed |
| L22 N7 | FIXED (comment) | `tables.test.ts`'s section rule now reads "(M0.md §2's chains; C-0162 (1))" | — | — |

**Data plants** (the fault N1 and N2 name, planted in the mirror's `data/` and restored by `cp` + `cmp`; the tables
test folder at W=1, `--bail=1`):

| plant | what | OLD tests | NEW tests |
|---|---|---|---|
| D1 | regimes v2: floors re-signed and `dense_core.a` 1.3 → 1.4 re-signed | survives | killed |
| D1b | regimes v2: floors re-signed, `suburb.separationM.CITY` → 90 unsigned | survives | killed |
| D2 | cut v2: `flattenM` re-signed, `stop.uniforms` → 5 unsigned | survives | killed |
| D3 | cut v2: `flattenM` re-signed, `stop.uniforms`' P1 → P2 | survives | killed |
| D4 | granularity v2: depth re-signed, `modest.frontageM` moved | survives | killed |
| D5 | interior v2: `modest` reach weights moved, re-signed | survives | killed |
| D6 | cut v2: `width.laneM` moved unsigned (ways.json's equality) | survives | killed |
| D7 | ways.json bumped (no item receives it) | survives | killed |
| D8 | cut v2: `settings.flattenShare` deleted | survives | killed |
| E1 | cut v2: a calibratable cell added, re-signed | red | green |
| E2 | cut v2: an extension marker added, re-signed | red | green |
| E3 | cut v2: a cell with a new key value added, re-signed | red | green |
| E4 | cut v2: `flattenM`'s calibratable flag dropped | red | red |
| E5 | interior v2: a committed marker dropped | red | red |

**Targeted mutants** (the mirror, W=1, `--bail=1` over `test/{cell,loader,data}`; each restored and confirmed with `cmp`):
S1 (registered tables not carried), S2 (the hash over the shipped ids only), S3 – S5 (each refusal removed), S6 (the
registered tables before the ids), N4a/N4b (class fields back), N6a/N6b (the two key grammars admit '/'), T1 (every cell
handed over), T2 (no 'M-1' check), T3 (a lost cell unreported), T4 (no unit/flag check), T5 (an added cell anywhere),
T6 (no bump check), T7 (a table no item receives may move), T8, T9, T12 (regimes', interior's, granularity's hand-over
widened to the whole row), T10 (content compared by value only), T11 (the version-1 copy edited), C1/C2, X1/X2, K1/K2
(the N2 gates exact at every version, or the "never lost" half removed), W1 (the ways equality never checked): 30 of
30 killed. New tests on the BEFORE sources: 5 red (N4's and the four s6 registration tests), 266 green; the BEFORE tests on
the new sources: 254/254.

**Refusal census** (J264, N-58; one probe on both trees in the mirror): lawful 490 inputs (13 tables, 3 rung profiles,
the census, `tableView()`, 470 row and field slices, `tableView(TABLE_IDS, [s6])`) refused 0 before and 0 after;
unlawful 1 598 (every cell of the 13 tables without its unit, provenance, calibratable or value; an unknown table id;
a view's unknown table) refused 1 598 before and after; the probe's 2 088 lines byte-identical (sha256 `7c864f4b…`).
The round adds three refusal sites, all UNLAWFUL input to `tableView`'s new parameter, verdict REFUSE (typed
TableError naming the table; the caller's alternative is the lawful form: a `parseTable`d Table, a shipped table by id,
one id once). Lawful-input refusals 0 → 0.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N9 | cut.json's file cannot tell M0-b-05b's bump from M0-c-07b's, so the law holds cut.json at "version-1 content, or re-signed 'M-1 ⟨date⟩'" across the whole chain: a b-05b run that re-signs a cell outside `flattenM` passes the tables' tests. A version-staged reading (version 2 = b-05b's `flattenM` alone) would turn c-07b red whenever b-05b's run made no bump. | M0-b-05b's checker diffs cut.json against the version-1 copy (`test/data/handover-v1.json`) and confirms that only `settings/flattenM` moved (N1's first handling). | the run items' checks |
| N10 | When M0-c-07b's `cut.*` moves `width.laneM` or `width.alleyM`, ways.json's lane and alley widths (this item's, never handed over) no longer equal them, and the equality pin skips the re-signed cell; §4.6 P8 and C-0158 say they are one width. | A c-07b recalibration that moves a width goes with an author-side lane of M0-s-02 for ways.json (or a session ruling). | before M0-c-07b lands |
| N11 | For the session (N-10's class): §4.6's current text gives the deep-interior default shares already re-fitted ("poor: court 0.355, back lane 0.248, through-alley 0.298, rear plots 0.099; …", provenance "M-1 2026-10-04"), while interior.json holds the version-1 shares (0.35 / 0.25 / 0.3 / 0.1, …) — M0-c-07a's hand-over cells; and §4.6 cites "the re-fitted `modest` plot depth of 36 m" against granularity.json's [18, 30] — M0-b-05a's. Neither file is this item's at flow-7. | The receivers' briefs carry the design's re-fitted values; nothing for M0-s-02. | M0-b-05a, M0-c-07a |
| N12 | For the session (N-10): `layout/test/growth/s5cd/prune.test.ts:83` (M0-c-05's) pins the dense core's prune block width as the literal 3 000 cm; M0-b-05a's re-signed floor (37 m by §4.4's row) turns it red (the mirror probe above) — the N2 class in another item's tests. | M0-c-05's owner derives the expectation from `regimes.json` (`pair('dense_core', 'blockDepthFloorM')[0] × 100`), or b-05a's brief names the shift. | before M0-b-05a's wave |
| N13 | For the session (N-s3c-3's second half): the view now carries a registered `s6` with its hash, but no caller registers it: `layout/src/pipeline/base.ts`, `runner.ts` and `fixtures/flat.ts` take `tableView()`, and layout's test helper `withS6` builds a view that keeps `base.hash`. | Their owners pass `tableView(TABLE_IDS, [s6Table()])` (and `withS6` → `tableView(TABLE_IDS, [variant])`), threading one view through `siteFeatures` and S6. | M0-e-04 / the composer's owner |

## Hardening round S1 — the closing check's notes (lane `check/M0-s-02-close-s1`, 2026-10-21)

Verdict and evidence in `checks/M0-s-02-s1.md`. None of these rows is a blocker (J162, J169; N-45/J202: a contrived
or deliberate-writer escape, or a further hardening test, is a note, never a fail).

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N14 | `tableView`'s first registration refusal tests `t instanceof Table`, but `Table` is exported from the barrel and its constructor runs no check, so `tableView(TABLE_IDS, [new Table('s6', { version: 1, section: 'x', rows: { r: { c: { value: 1 } } } })])` is accepted and the view carries a cell with no unit (probe in this check: `parseTable` refuses the same raw, the view accepts the unchecked instance, `cell('r','c').unit` undefined). The message promises "a Table that parseTable checked". No source in `packages/*/src` or `bench/src` constructs a `Table` other than `parseTable` (grep), so only a deliberate writer reaches it. | Brand a checked Table (a module-private symbol or WeakSet that `parseTable` fills, read by `tableView`), or make the constructor private behind `parseTable`; pin it with the probe's instance. An export change, so it waits for a round that may touch the API (J263 Q1). | hardening (M4) |
| N15 | The hand-over law (`test/data/handover.ts`) compares a handed-over table cell by cell and its version, but not its table-level `section` field; a run item rewriting a handed-over file's `section` past the golden version passes the tables' tests. The field is design-section metadata, not read by any stage and outside the pinning hash, so nothing reads wrongly. | Hold `section` to its version-1 text in `handOverProblems` (one line and one simulated case). | hardening (M4) |

## Hardening round S2 (lane `build/M0-s-02-fix-s2`, 2026-12-25; J848, J865, J873; J237 (2), J238, J567, J264 / N-58)

The numbers of the one new layout of the back streets and their law. Choices row C-0780. Changed: granularity.json,
interior.json and cut.json (each version 1 → 2), `test/data/handover.ts`, `test/data/tables.test.ts`; nothing else of the
item. N11 above is answered by this round for interior.json and granularity.json.

| line | row | outcome | pin (test title in `tables.test.ts`) | mutants, all killed |
|---|---|---|---|---|
| 1 | Q250, J865 | FIXED and PINNED: the four `depthM` cells, version 2 | "granularity.json: version 2 and the four rows' plot depths" | prosperous and rich at 49 and 67.5; poor's lower end at 12; version 1; modest's provenance 'architecture 2026-09-25' (red by the pin and by "holds every shipped table to it …", where `handOverProblems` names it) |
| 2 | J865 | FIXED and PINNED: fifteen share cells, version 2; rich's through alley untouched | "interior.json: version 2 and the four rows' shares, rich's through alley left at 0 and 'own'" | poor's court + 0.01 and back lane - 0.01; modest summing to 1.001; rich's through alley re-signed |
| 3 | Q270 | FIXED and PINNED: the cell `laneFallsToAlley` on six rows; `OWN_CELLS`, its reading in `handOverProblems`, its cells in `simBase` | "interior.json: a refused back lane may fall to an alley in the squalid, poor, modest and comfortable bands alone" (literals); "a run item that changes or loses one of the item's own cells, or adds another cell to a band's row, is refused, each named" | the list ignored; the list read as any cell of the row; one value turned in the table, in the list, in both; the loss not asked; the content not asked |
| 4 | Q271, J857 | FIXED and PINNED: `arc/frontageFactor` | "cut.json: version 2, the corner rule's width factor and the smallest kept bend with its MFCG preset" | the flag false; 1.7; unit 'm' |
| 5 | J873 | FIXED and PINNED: `settings/flattenM` 1.6 | the same case | 0.7 with the new provenance |

18 mutants, 18 killed (the mirror, one worker, `packages/tables/test/{cell,loader,data}`; each file restored and compared
before the next).

**Refusal census** (J264, N-58; one probe over the round's base and its tree): lawful inputs (13 tables, 3 rung profiles, the
census, `tableView()`, every row and field slice) refused 0 of 504 before and 0 of 511 after; unlawful (every cell without
its value, unit, provenance or flag; an unknown table by id and in a view) refused 1 658 of 1 658 before and 1 686 of 1 686
after, each a `TableError`. The 7 and 28 more are the seven new cells.

**The tests of other items that are red by the new numbers, for M0-b-03 S13** (addendum (B); not repaired). The 368
related test files of other items, once, at PLAT_FUZZ_RUNS=10 and seed 20261225: 4 546 passed, 52 red. Each red file was
run again alone at one worker, on this tree and on a copy of the round's base: all 52 are red alone; 47 in 24 files are green
on the base, 5 in 4 files are red there too. The classes are those of docs/validation/s8-switch-2026-12-25/reds.md, which
was taken with the new cutter in the stage; here the old ladder still cuts, so the counts of a file can differ.

| file | red | class | tests |
|---|---|---|---|
| bench/test/bentcut-ng/cells.test.ts | 2 | B | "changes only the named cells, bumps the version, sets the provenance, and round-trips through the loader"; "the data files' own layout: the shipped hand-over tables reproduce byte for byte; a written one differs in the edited lines and the version alone" |
| bench/test/bentcut-ng/entry.test.ts | 1 | B | "--summary writes the run item's numbers-only summary with its reviewed block; --apply writes the searched cut.flattenM" |
| bench/test/bentcut-ng/ngruns.test.ts | 1 | B | "labels by the first class flag; seeds by the run seed, the face and the seed index; sets flattenM in memory only" |
| bench/test/bentcut-ng/phase-a.test.ts | 2 | B | "runs M0-b-04's signature on the M0 (b) faces, judges σ under the rule, proposes and applies the cells"; "--apply on a passing run prints the pass text beside each applied table and exits 0 (hardening S2, N11: probe P1)" |
| bench/test/bentcut/fcut.test.ts | 2 | C | "the bounded run’s depth-0 ladder is the whole run’s: the same rungs, kernel calls, outcome and faces left"; "on whole districts of the faces: each share is residue / built, flagged above 5 %" |
| bench/test/bentcut/signature.test.ts | 1 | C | "a rung-(c) lane is the ladder’s own: counted, never replayed as a planner cut (K12; F-CUT concave #106, seed 1)" |
| bench/test/determinism/pair.test.ts | 1 | not in reds.md: its case (an address handed on before the mint) is no longer met at seed 6, 0 where at least 1 is wanted | "a fresh entity whose natural address the batch retires and hands on takes ~k: 0 duplicate ids (the fusion spike at seed 6)" |
| bench/test/fusion/drift.test.ts | 1 | D there; here river seed 2 no longer meets its case | "base river seeds 2 and 4 (900 ha, 30 ha walled): no block beyond the bound — S9’s block read where L2 holds no record (the L1 face itself) and its faces’ pinched holes loop by loop" |
| bench/test/fusion-ng/phase-a.test.ts | 1 | B | "the seed's doc: every working block of S8 with its district, band, depth class and interior; the wall; the junction row equal to M0-c-06's measure" |
| bench/test/fusion-ng/phase-b.test.ts | 1 | B | "a recalibrated cut table reaches S8 in the real hood stage (S8Input.tables.cut, C-0442 (6)): the shipped table given explicitly changes nothing, settings.flattenM 30 changes the hood's lanes and blocks" |
| bench/test/fusion-ng/tables.test.ts | 4 | B | "the written table carries the shares with provenance M-1 ⟨date⟩ and a version bump, round-trips through M0-s-02's loader, and differs from the shipped one in those cells' lines and the version line alone"; "through the entry: --cells proposes the table into the output folder; --apply writes the scratch data folder — never the committed table"; "bumps each table it touches by one version, sets the cells and their provenance, and nothing else (a test over the diff)"; "through the entry: taken on this run's statistics miss and a phase-a summary's, the hood runs re-judged with the recalibrated cut table; refused with no miss; never the committed tables" |
| packages/layout/test/infill/fabric/holedStars.test.ts | 2 | C | "the shipped cells: ‘flatten’ and ‘far run’ are both met on faces with a hole; each such face ends cut, slit or, within rung (d)’s bound, a court; none stands unresolved, no district is refused"; "star 281: every rung (c) foot is refused, none for its arrival; a cut of rung (a) or (b), squared, cuts the face" |
| packages/layout/test/infill/fabric/holes.test.ts | 1 | C | "the 120 × 48 m land with a 6 × 2 m hole: the offset back lane cuts, two faces with a seed each, the hole in one, no slit, no court" |
| packages/layout/test/infill/fabric/partSeeds.test.ts | 1 | C | "three seeds: one in each of the two parts, one in the other child; each strictly inside its own part and the block, outside the spine’s band, and every part of a child’s kerb inside the block holds exactly one" |
| packages/layout/test/infill/fabric/splitSeeds.test.ts | 2 | C (reds.md names seed 2; seed 4 no longer splits either) | "fixture seed 4: the face splits; each child's seed lies in the block's part on its side, never in the other component"; "fixture seed 2: the face splits; each child's seed lies in the block's part on its side, never in the other component" |
| packages/layout/test/infill/plan/ladder.test.ts | 1 | C | "Q290, line 4: stars 281 and 340 under the MFCG preset cost at most one call a face, where the swapped children cost 19 and 87" |
| packages/layout/test/infill/planner/corner.test.ts | 2 | B | "drops K when the triangle A–K–foot is lower than max(0.7 m, 0.02 × \|A–foot\|), keeps it at or above"; "reads the preset: straightFirst, cut.flattenM 8 m" |
| packages/testkit/test/edge/repins.test.ts | 1 | B | "EP-01/S8/zero-length at 2521534151 ladders: S8's seam-portals refusal of the lawful arterial is gone (Q41 fixed by M0-b-03 s4, C-0329)" |
| packages/testkit/test/ladders/coverage.test.ts | 1 | B there; here a fixture no longer reaches its rung (`a@attempt>=1`), as in rungs-s8 | "every built stage rung is reached by its fixture (≥ 1) and left nowhere on the controls (0); covered" |
| packages/testkit/test/ladders/plain.test.ts | 1 | B | "reaches no stage rung outside F-CUT; F-CUT’s rungs counted (the baseline); bugs empty" |
| packages/testkit/test/ladders/rungs-s8.test.ts | 7 | C; reds.md counts 5: 'cut/antenna' and 'plain/s8-convex' are not among those it describes | "cut/turned-frame — the top face’s attempt-0 plan is refused and the frame turned once cuts (its turn 36°)"; "cut/mean-normal — the three frames refused, rung (b) cuts the face"; "cut/court — a face within (d)’s area bound that no rung cuts becomes a court block (the substitution, C-0036)"; "above (d)’s bound — F-CUT concave #106 (seed 1), 2.08 × e_hi²: every rung before (c) and every straight foot refused, (c) cuts it, never a court (§4.6 step 8 (d); M0-b-03 N-3)"; "cut/slide — a yard with two pads, above (d)’s bound: (a) and (b) refused, (c)’s foot slid 3 steps past refused feet, W_CUT_SLID 3 in S8’s record and in a generation report"; "cut/antenna — the small flat town (seed 5): a face whose ring carries a dead-end way’s antenna is split from its tip"; "plain/s8-convex — a regular hexagon district (110 m radius; convex, not a rectangle) takes no F-CUT rung beyond (a) at attempt 0, no work_cut (notes row 8)" |
| packages/testkit/test/layout/infill-fabric/abandon.test.ts | 2 | C | "F-CUT holed #330 with takeOutFails: E_INVARIANT 'a lane refused by the floor could not be taken out again', no lane, no block, the digests and widths unchanged"; "F-CUT holed #330 with faceLost: E_INVARIANT 'was not found as it was after a 'floor' refusal', no lane, no block, the digests and widths unchanged" |
| packages/testkit/test/layout/infill-fabric/relocate.test.ts | 3 | C (#330, #464); the property is not in reds.md, see below | "F-CUT holed #330 (seed 1): the rung after the 'floor' refusal cuts the live face"; "F-CUT holed #464 (seed 1): the rung after the 'floor' refusal cuts the live face"; "holed districts: S8 never throws; a district it cannot cut is a typed refusal; F-CUT’s per-face counts hold" |
| packages/testkit/test/layout/infill-fabric/squared.test.ts | 6 | C | "F-CUT concave #106 (seed 1; before: unresolved, every rung refused): the depth-0 ladder cuts, ≤ 6 kernel calls, every end square"; "F-CUT concave #748 (seed 1; before: unresolved, every rung refused): the depth-0 ladder cuts, ≤ 6 kernel calls, every end square"; "F-CUT concave #1274 (seed 1; before: unresolved, every rung refused): the depth-0 ladder cuts, ≤ 6 kernel calls, every end square"; "F-CUT concave #1361 (seed 1; before: unresolved, every rung refused): the depth-0 ladder cuts, ≤ 6 kernel calls, every end square"; "F-CUT concave #2015 (seed 1; before: unresolved, every rung refused): the depth-0 ladder cuts, ≤ 6 kernel calls, every end square"; "a face within (d)’s bound (x05/round-joined #25, M0-x-05’s cut/court face): (c)’s straight foot refused, the court of (d) as before, no squared end tried" |

The property of relocate.test.ts is no throw and no refusal: its 24 draws, run unshrunk on both trees, all return. At draw 21
one face (depth 3, outcome cut, 2 faces after) takes 7 kernel calls where the test allows 6; on the base no draw passes 6.
The 6 is the bar of §4.6 step 8 (F-CUT), so this red is a count over the bar with the old ladder, not a case no longer met.

Red on the base too, with the same message, and so not by the new numbers:

| file | red | known as | tests |
|---|---|---|---|
| bench/test/bentcut/planner-scalars.test.ts | 1 | red at 10 runs (a count of cases met); reds.md: deleted by S13 | "C-shaped: 20 faces with streets, under every context, and every question of the sides" |
| bench/test/site/summary.test.ts | 1 | the canary (J772 (7)) | "the canary CITY record re-derived on this tree is the run's: a stage change that moves it makes the summary stale (re-run, Q36)" |
| packages/layout/test/growth/s5cd/trim.test.ts | 2 | Q296 | "the site fixture at 2 000 ha / 160 ha walled, seed 5: stage 3's way:65 is final, its prune record holds no refusal, the batch's other trims and prunes stand"; "the site fixture at CITY (2 500 ha / 220 ha walled), seed 8 under { S5: 1 }: stage 3's way:82 is final, its prune record holds no refusal, the batch's other trims and prunes stand" |
| packages/layout/test/infill/plan/judge.test.ts | 1 | red at 10 runs (a count of cases met); reds.md says the same | "the inscribed circle, its pole and the interior drawn; the short side; the cut's judgement; the needle's pre-test" |

### The closing check of round S2 (lane `check/M0-s-02-close-s2`, 2026-12-25; verdict `checks/M0-s-02-s2.md`)

| id | observation | suggested handling | milestone |
|---|---|---|---|
| S2-c1 | No test asks the hand-over law about the version-1 interior table itself. A law that asks for the item's own cells at version 1 too (`t.version >= base.version` in `handOverProblems`) stays green; the source is right there. No table the law is asked about shows it: the shipped file is pinned at version 2, and every simulation holds the cells | one line beside the pin of the own cells: `handOverProblems(parseTable('interior', V1.interior))` is empty | M4 |
