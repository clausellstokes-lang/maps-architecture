# M0-k-07 — the first review of the deny-list scan (lane `build/M0-k-07`, flow flow-7, 2026-12-22)

M0-k-06's scanner was run over plat/ with M-1's committed deny-list, and every hit was read in our own file. A hit is
named here by its check, file, line and list number. Nothing here says, or knows, what a digest stands for.

## The ground

| check | result |
|---|---|
| `corepack pnpm baselines:check -- packages/testkit/baselines/denylist.json` | exit 0: C1 pass, C3 pass, record pass |
| `normalisationVersion` | the file's 1 = the scanner's 1 |
| sha256 | `7b3d79936f32dccd0770bf37cf7381a747555a1a0a543b185749842f18c223c6`: the file, its CrossingRecord and generation record G-0001 agree |

## The runs

| run | files | token | phrase | colour | file | list | all | unreviewed | exit |
|---|---|---|---|---|---|---|---|---|---|
| before the loan (the reader as round S2 left it) | 2 630 | 8 | 51 | 0 | 0 | 59 | 118 | 118 | 1 |
| the first run: with the loan, the run reviewed here | 2 630 | 8 | 51 | 0 | 0 | 61 | 120 | 120 | 1 |
| the final run: with the entries | see the summary | 8 | 51 | 0 | 0 | 61 | 120 | 0 | 0 |

The loan's changes to the reader are in `M0-k-06-notes.md`, 'Loan to M0-k-07 F0'. The final run's file count and
wall-clock are in `docs/build/summaries/M0-k-07.json`; each record landed after it adds a file that is digested whole.

## How the hits were judged

* **A, ours: 120. B, a true reuse: 0. C, undecided: 0.** No source text was changed for a hit, so no other item needs a
  fix round and N-10 does not arise.
* **Token hits (8 rows, 6 entries).** Every one is the platform API name `postMessage`.
* **Phrase hits (51 rows, 48 entries).** 39 are our own sentences or test titles, most about geometry, order or
  repeatability. Three are one row text of §6.1's concern table, held word for word in our registry. Five are number
  cells of our tables, whose values §1.1 and §4.5 print. Two are the macOS path of the Chrome program, and two a doc
  comment of the adopted library delaunator in a lint fixture. The extent of each run was taken with the scanner's own `checkTexts`
  over our own line, because an entry must give the whole run.
* **List hits (61 rows over 24 places, 23 entries).** Each column or line was read whole. Where the design has the same
  table, the order was compared too. By script: the 93 concern names stand in §6.1's order, the roles in §2.2 rule
  7's, and the edge rows run from EP-01 to EP-27. The ladder table puts the classes M0 builds first, then the deferred
  ones in §5.2's order. A script also looked for every word of four or more letters
  of the 24 places in `ARCHITECTURE.md`, M0.md and choices.md. Outside `baselines.json`, what it did not find are
  shortened case ids of ours, names from our own code, and two plain words of our lint's reasons.
* **The numbers the countersigning seats asked to be read first.** List 2 stands at one place, `baselines.json`:6. That
  column is the strings of the `Baseline` rows. Its metric ids are our registry's, which attachment A of
  `M0-handoff-M1.md` states, and each measures a row of §13.5's table; the rows are grouped by reference and size. Lists
  66, 102 and 154 stand there too, and in `concerns.json` (§6.1's order), `roles.json` (66) and the other places below.
  Each is our own vocabulary in our own order.
* **What a list entry's text is.** It holds all the words of the column, each once, in the order they stand, or the
  whole line. It does not hold only the words that met the list: this seat did not look them up, and a text cut to them
  would write them down in plat/. So a list entry stops covering its column as soon as a further listed word enters it.

## The job

| state | the PR manifest's `deny-list scan` |
|---|---|
| before the summary | `after-M-1: denylist.json (review pending: M0-k-07)`, not run |
| with the summary | `built`; run alone through `runTier`: pass, 6.7 s wall (contended) |
| the summary's sha256 changed by one digit (lane mirror) | `after-M-1: denylist.json (review pending: M0-k-07)`, not run |

No test pins the job as pending on the real tree. `bench/test/tiers/manifest.test.ts` and `bench/test/scan/scan.test.ts`
take either state, and the others use fixture trees. So there is no declared shift.

## No leak

Every line of the first run's console text matches one of the scanner's line forms: a count line, or a check, file,
line and list number. Every hit in the report has only the members `check`, `file`, `line`, `where`, `list` and
`allowedBy`. The summary holds numbers, keys, our paths and one sha256.

## The entries, broken on purpose (lane mirror)

| fault | what comes back |
|---|---|
| a token entry's text with one letter more; the same entry with another `file` | the one token hit (each time) |
| a phrase entry with one word changed; one with its last word cut | the one phrase hit (each time) |
| a table entry with one number changed | both phrase hits it covers |
| two words of a rung line changed; the roles column cut to its first half | the one list hit (each time) |
| the `baselines.json` entry removed | its nine list hits |
| an empty reason | the scan stops, exit 2, naming the entry |
| each of the 77 entries removed, one at a time | at least one hit comes back, 77 of 77 times |

## Gates (in the tree, 2026-12-22)

| gate | command | result |
|---|---|---|
| install | `corepack pnpm install --frozen-lockfile` | exit 0 |
| lint | `corepack pnpm lint` | exit 0: 1 325 files, 0 errors, `lint: probe-red ok`, `lint: 9 whole-tree checks` |
| build | `corepack pnpm build` | exit 0 |
| NEAR (full strength) | `vitest run --maxWorkers=3 bench/test/scan bench/test/tiers bench/test/tier-jobs packages/testkit/test/scanner tools/landed` | exit 0: 12 files, 301 / 301 |
| the bar | `corepack pnpm scan` | exit 0: 120 hits, 120 allowed, 0 unreviewed, no unused entry |

RELATED over the loan's two sources is the landing's gate and was not run here.

## Notes (none fails the item)

| id | note | handling |
|---|---|---|
| K7-1 | **From this landing the PR tier fails on any unreviewed hit.** New text of a later round can add one, most likely a run of eight ordinary words in a comment. | Every later round runs `corepack pnpm scan` and rewords what its own text adds. A new entry is this item's file and goes through the session. |
| K7-2 | **A rewording that touches an allowed run or column can leave its entry unused.** The report lists it in `unusedAllow`, and the console gives the count. It never fails the run. | Whoever rewords the text tells the session, which removes the entry. |
| K7-3 | **A new version of `baselines.json` or of the deny-list needs a new look.** New strings in the first can bring its column's hits back. A new deny-list also turns the job pending (C-0121). | The crossing's seat runs the scan, and this item is re-run under a new lane key. |

## The hits, one row each

`entry` is the index in `packages/testkit/baselines/denylist-allow.json`. Lines and order are the final report's.

| # | check | place | list | class | entry | reason |
|---|---|---|---|---|---|---|
| 1 | phrase | `bench/src/bentcut-ng/tbars.ts`:9 | — | A | 0 | Our gloss of §4.6 steps 3 and 4 for the T36-1 bar: the bent cut starts on a run of the face's boundary, and its first leg leaves a straight run at a right angle. |
| 2 | phrase | `bench/src/fusion/ramp.ts`:21 | — | A | 1 | The doc comment of the fusion ramp's variable d, the distance from a face's centroid to the plaza that §4.6's ramp grows with. |
| 3 | phrase | `bench/src/site/receipts.ts`:357 | — | A | 2 | The doc comment of a helper that measures a point against the nearest edge of several rings, for the site report's distance receipts. |
| 4 | token | `bench/src/timing/sampler.ts`:32 | — | A | 3 | The web and Node API `Worker.postMessage`, by which the sampler's worker thread sends each reading of the machine to the timing run (lines 32, 40 and 42; §12.1's contention watch). |
| 5 | token | `bench/src/timing/sampler.ts`:40 | — | A | 3 | as row 4 (one entry covers both) |
| 6 | token | `bench/src/timing/sampler.ts`:42 | — | A | 3 | as row 4 (one entry covers both) |
| 7 | token | `bench/test/site/entry.test.ts`:28 | — | A | 4 | The web and Node API `Worker.postMessage`, by which the test's stand-in worker answers the site bench's parent with a planned result. |
| 8 | phrase | `bench/test/site/spike.test.ts`:97 | — | A | 5 | The doc comment of the spike test's own copy of the point-to-rings distance, kept apart from the receipt helper it checks. |
| 9 | phrase | `bench/test/site/spike.test.ts`:361 | — | A | 6 | Says which shore edge the case picks: one with the river on one side and land on the other, by S1's land and water faces (§4.2 S1). |
| 10 | phrase | `bench/test/skeleton/corpus.test.ts`:2 | — | A | 7 | The header states the skeleton corpus's contract: its counts can be repeated because the generator depends on nothing but its seed and count. |
| 11 | phrase | `bench/test/skeleton/corpus.test.ts`:77 | — | A | 8 | The title of the case that holds the skeleton corpus's contract: the same seed and count give the same corpus. |
| 12 | phrase | `bench/test/tiers/modes.test.ts`:209 | — | A | 9 | The path of the Chrome program inside its macOS application folder, as the process table prints it, for a planted process of the contention watch (§12.1). |
| 13 | phrase | `bench/test/timing/contention.test.ts`:124 | — | A | 10 | The path of the Chrome program inside its macOS application folder, one of the process names the contention watch must class (§12.1). |
| 14 | token | `bench/test/timing/sampler.test.ts`:56 | — | A | 11 | The web and Node API `Worker.postMessage`, by which the test's probe worker reports the sampling interval it was given. |
| 15 | phrase | `docs/digest/README.md`:6 | — | A | 12 | The scaffold's own note on this folder: a section number of `CLEAN-ROOM.md` ends one sentence, and the next says that the digest is the one research-derived text our side reads (§17.1 (2)). |
| 16 | list | `packages/kernel/src/arena/roles.json`:5 | 66 (column) | A | 54 | List 66: the column holds the names of the kernel's role registry in the order of §2.2 rule 7's table, the edge roles and then the vertex roles. |
| 17 | phrase | `packages/kernel/src/arr/kerb.ts`:881 | — | A | 13 | Defines a clip half-plane of the kerb construction by the lattice points left of a directed line, the sign rule of `orient2d` (§3.2). |
| 18 | phrase | `packages/kernel/src/faces/fan.ts`:145 | — | A | 14 | The assertion's text in the fan cut: a leg's landing point must be on one of the rings of the region being cut (§3.4). |
| 19 | phrase | `packages/kernel/src/faces/split.ts`:201 | — | A | 15 | Says when `connectHole` refuses with E_HOLE_CONTACT: its cut must join the outer ring to a hole (§3.4, §3.6 (4)). |
| 20 | phrase | `packages/kernel/src/insert/placement.ts`:140 | — | A | 16 | Describes a candidate record of §3.6's placement rule: a lattice point with a flag for the lattice point closest to the exact crossing. |
| 21 | list | `packages/kernel/src/invariants/rows.ts`:14 | 8 (column) | A | 55 | List 8: the column holds the names, scopes, moments and statements of §3.10's invariant table, row by row. |
| 22 | phrase | `packages/kernel/src/registry/concerns.json`:859 | — | A | 17 | The key text of the `plan.program`, `plan.roles` and `plan.furnish` rows (lines 859, 872 and 885), copied word for word from our own concern table in §6.1. |
| 23 | phrase | `packages/kernel/src/registry/concerns.json`:872 | — | A | 17 | as row 22 (one entry covers both) |
| 24 | phrase | `packages/kernel/src/registry/concerns.json`:885 | — | A | 17 | as row 22 (one entry covers both) |
| 25 | list | `packages/kernel/src/registry/concerns.json`:8 | 8 (column) | A | 56 | Lists 8, 10, 32, 43, 66, 102, 108 and 154: the column holds the string values of our concern registry, whose 93 names stand in the order of §6.1's table with that table's key texts. |
| 26 | list | `packages/kernel/src/registry/concerns.json`:8 | 10 (column) | A | 56 | as row 25 (one entry covers both) |
| 27 | list | `packages/kernel/src/registry/concerns.json`:8 | 32 (column) | A | 56 | as row 25 (one entry covers both) |
| 28 | list | `packages/kernel/src/registry/concerns.json`:8 | 43 (column) | A | 56 | as row 25 (one entry covers both) |
| 29 | list | `packages/kernel/src/registry/concerns.json`:8 | 66 (column) | A | 56 | as row 25 (one entry covers both) |
| 30 | list | `packages/kernel/src/registry/concerns.json`:8 | 102 (column) | A | 56 | as row 25 (one entry covers both) |
| 31 | list | `packages/kernel/src/registry/concerns.json`:8 | 108 (column) | A | 56 | as row 25 (one entry covers both) |
| 32 | list | `packages/kernel/src/registry/concerns.json`:8 | 154 (column) | A | 56 | as row 25 (one entry covers both) |
| 33 | list | `packages/kernel/src/registry/ids.ts`:10 | 154 (column) | A | 57 | List 154: the column holds the concern names of §6.1's table in registry order, the source of the `ConcernName` type. |
| 34 | token | `packages/kernel/test/arena/frozen.test.ts`:3 | — | A | 18 | The web and Node API `Worker.postMessage`, named in the header to say that the frozen arena is copied by the same structured serialisation (§3.9, §6.5). |
| 35 | list | `packages/kernel/test/facade/stubs.test.ts`:58 | 102 (column) | A | 58 | Lists 102 and 154: the column holds the deferral rows of our own build spec, M0.md §4b, which the test holds against the stub table. |
| 36 | list | `packages/kernel/test/facade/stubs.test.ts`:58 | 154 (column) | A | 58 | as row 35 (one entry covers both) |
| 37 | phrase | `packages/kernel/test/geom/hull-obb.test.ts`:173 | — | A | 19 | The title of the oriented-box property: the box contains the convex hull and has the least area over the directions of the hull's edges (§3.4's obb). |
| 38 | list | `packages/kernel/test/rng/registry.snapshot.json`:6 | 154 (column) | A | 59 | List 154: the column holds the snapshot of our own registries: §6.1's concern names and then the pipeline's stage ids of §4.1. |
| 39 | list | `packages/kernel/test/rng/registry.test.ts`:41 | 154 (column) | A | 60 | List 154: the column holds the test's own list of §6.1's concern names in the table's order, held against the registry. |
| 40 | phrase | `packages/kernel/test/skeleton/property.test.ts`:6 | — | A | 20 | The header states the skeleton's repeatability: calling it again gives the same output, since it stores nothing (§3.8). |
| 41 | phrase | `packages/kernel/test/skeleton/support.ts`:284 | — | A | 21 | Describes the test's crossing predicate: the ends of one segment must be clear of the other segment's line, one on each side. |
| 42 | phrase | `packages/layout/src/districts/perimeter.ts`:224 | — | A | 22 | Argues that dropping collinear vertices in one pass finds them all, whatever order they are visited in (§3.4's perimeter ring, N-56). |
| 43 | phrase | `packages/layout/src/districts/table.ts`:7 | — | A | 23 | Says that a table the registry's view does not list has no part in that view's hash, a fact of our own table loader (`TableView`). |
| 44 | phrase | `packages/layout/src/growth/boundary.ts`:3 | — | A | 24 | Restates §4.4 S5a's rule in its own symbols: the boundary of growth stage k is a level set of the time field T. |
| 45 | phrase | `packages/layout/src/infill/planner.ts`:11 | — | A | 25 | Step 3 of the bent cut in our own numbered list of §4.6's steps: where the line along the minor axis meets the face F. |
| 46 | phrase | `packages/layout/src/siting/field.ts`:6 | — | A | 26 | Argues that the siting field does not depend on the order of the routes, only on the lattice and the set of route edges (§4.2 S3). |
| 47 | phrase | `packages/layout/src/siting/geom.ts`:4 | — | A | 27 | The header's note on where this package keeps its geometry helpers: the folder's index lists five, and other folders have some of their own. |
| 48 | phrase | `packages/layout/test/enceinte/strips.test.ts`:182 | — | A | 28 | Says what the case expects of a closed wall: a setback line on its town side and another on its field side (§4.8). |
| 49 | list | `packages/layout/test/enceinte/ways.test.ts`:69 | 10 (line) | A | 61 | List 10: this line holds one comment sentence that places the case's way beside the wall, with ordinary compass and size words and §2.5's way classes `lane` and `street`. |
| 50 | phrase | `packages/layout/test/fields/sources.test.ts`:29 | — | A | 29 | States the source rule of the main-street field: each segment is part of a primary or through way that runs from the plaza to a gate or the frame (§4.5). |
| 51 | phrase | `packages/layout/test/growth/s5ab/checks.ts`:205 | — | A | 30 | Defines a crossing for the S5a oracle: the way is on opposite sides of the closed ring before and after they meet (§4.4). |
| 52 | phrase | `packages/model/src/records/districts.ts`:223 | — | A | 31 | Our own digest vocabulary, stated by §2.8 in these words: a record that the model digest leaves out and the records digest takes in (§6.2). |
| 53 | phrase | `packages/model/src/schema/order.ts`:21 | — | A | 32 | The written reason for leaving `DerivationRecord` out of the digest order, in §2.8's own words on the model and records digests (§6.2). |
| 54 | list | `packages/model/src/types/vocabulary.ts`:33 | 42 (line) | A | 62 | List 42: this line holds the six rungs of our own size ladder, in the order in which §1.1 writes the type `Rung`. |
| 55 | phrase | `packages/model/src/types/vocabulary.ts`:84 | — | A | 33 | §2.8's own words on the persisted names of S13a: not in the model digest, but in the records digest (§6.2). |
| 56 | phrase | `packages/model/test/match/split.test.ts`:25 | — | A | 34 | The title of a case of §3.6 (5): when a split passes through a face's anchor, the left child keeps the id. |
| 57 | list | `packages/model/test/stage/stage.test.ts`:141 | 42 (line) | A | 63 | List 42: this line holds the six rungs of §1.1's type `Rung` in its order, which the type test states again. |
| 58 | phrase | `packages/site/test/hydro/river.test.ts`:980 | — | A | 35 | Says where a tributary must end: at the middle of the hydrology-grid cell of the river it joins (§4.2 S1). |
| 59 | phrase | `packages/site/test/hydro/river.test.ts`:1018 | — | A | 36 | Names what the confluence check reads: the last point of the tributary against the cell centres of the river's course (§4.2 S1). |
| 60 | phrase | `packages/site/test/water/support.ts`:189 | — | A | 37 | The doc comment of a helper that measures how squarely a deck a→b crosses the direction of flow, for the crossing checks (§4.3). |
| 61 | phrase | `packages/tables/data/district.json`:16 | — | A | 38 | The cell of our S6 district-count band, the two factors 0.5 and 1.5 that §4.5 prints for its count law, followed by the cell's `unit` key. |
| 62 | phrase | `packages/tables/data/ladder.json`:21 | — | A | 39 | The six prosperity-band values of a rung's `joinMaxDelta`, all zero because §1.1 changes no join maximum at TOWN and at CITY (lines 21 and 55). |
| 63 | phrase | `packages/tables/data/ladder.json`:55 | — | A | 39 | as row 62 (one entry covers both) |
| 64 | phrase | `packages/tables/data/ladder.json`:77 | — | A | 40 | The walled shares 0.30, 0.30 and 0.28 that §1.1's METROPOLIS row prints for its three walled stages. |
| 65 | phrase | `packages/tables/data/ladder.json`:83 | — | A | 41 | The six prosperity-band values of METROPOLIS's `joinMaxDelta`, with §1.1's + 1 in the last (rich) band, followed by the cell's `unit` key. |
| 66 | list | `packages/tables/src/workLimits/report.ts`:18 | 42 (line) | A | 64 | List 42: this line holds the six rungs of §1.1 from the smallest settlement to the largest, the row order of our work-limit report. |
| 67 | list | `packages/tables/test/data/string-values.json`:2 | 25 (column) | A | 65 | List 25: the column holds every string value our version-1 tables may hold, sorted by code unit: §1.1's sizes and law keys, and the lifestyle bands and regimes of §4.4 and §4.5. |
| 68 | list | `packages/testkit/baselines/baselines.json`:6 | 2 (column) | A | 66 | Lists 2, 10, 66, 73, 102, 108, 147 and 154: the column holds the strings of the `Baseline` rows of §13.5: the metric ids of our own registry (attachment A of M0-handoff-M1.md), grouped by reference and size, with units, estimators and notes on the measures of §13.5's table; the entry covers the id list from line 24058 (list 102) as well. |
| 69 | list | `packages/testkit/baselines/baselines.json`:6 | 10 (column) | A | 66 | as row 68 (one entry covers both) |
| 70 | list | `packages/testkit/baselines/baselines.json`:6 | 66 (column) | A | 66 | as row 68 (one entry covers both) |
| 71 | list | `packages/testkit/baselines/baselines.json`:6 | 73 (column) | A | 66 | as row 68 (one entry covers both) |
| 72 | list | `packages/testkit/baselines/baselines.json`:6 | 102 (column) | A | 66 | as row 68 (one entry covers both) |
| 73 | list | `packages/testkit/baselines/baselines.json`:6 | 108 (column) | A | 66 | as row 68 (one entry covers both) |
| 74 | list | `packages/testkit/baselines/baselines.json`:6 | 147 (column) | A | 66 | as row 68 (one entry covers both) |
| 75 | list | `packages/testkit/baselines/baselines.json`:6 | 154 (column) | A | 66 | as row 68 (one entry covers both) |
| 76 | list | `packages/testkit/baselines/baselines.json`:24058 | 102 (column) | A | 66 | as row 68 (one entry covers both) |
| 77 | list | `packages/testkit/src/constructive/cases/deferred.ts`:25 | 66 (column) | A | 67 | List 66: the column holds the names and texts of §13.1's constructive cases that later work of ours still has to build, in that section's order. |
| 78 | list | `packages/testkit/src/constructive/cases/limits.ts`:535 | 8 (column) | A | 68 | Lists 8 and 66: the column holds the edge-case statements of §3.11 and the F-NUM classes with the outcome our kernel owes for each. |
| 79 | list | `packages/testkit/src/constructive/cases/limits.ts`:535 | 66 (column) | A | 68 | as row 78 (one entry covers both) |
| 80 | phrase | `packages/testkit/src/constructive/cases/moves.ts`:20 | — | A | 42 | The doc comment of a containment test between a point and the box of one of the generator's square regions (§13.1's constructive cases). |
| 81 | list | `packages/testkit/src/constructive/coverage.ts`:38 | 8 (column) | A | 69 | Lists 8, 10, 38, 66, 102, 108, 147, 148 and 154: the column holds the clauses of §13.1's constructive families in that section's order, each beside the id we gave its case. |
| 82 | list | `packages/testkit/src/constructive/coverage.ts`:38 | 10 (column) | A | 69 | as row 81 (one entry covers both) |
| 83 | list | `packages/testkit/src/constructive/coverage.ts`:38 | 38 (column) | A | 69 | as row 81 (one entry covers both) |
| 84 | list | `packages/testkit/src/constructive/coverage.ts`:38 | 66 (column) | A | 69 | as row 81 (one entry covers both) |
| 85 | list | `packages/testkit/src/constructive/coverage.ts`:38 | 102 (column) | A | 69 | as row 81 (one entry covers both) |
| 86 | list | `packages/testkit/src/constructive/coverage.ts`:38 | 108 (column) | A | 69 | as row 81 (one entry covers both) |
| 87 | list | `packages/testkit/src/constructive/coverage.ts`:38 | 147 (column) | A | 69 | as row 81 (one entry covers both) |
| 88 | list | `packages/testkit/src/constructive/coverage.ts`:38 | 148 (column) | A | 69 | as row 81 (one entry covers both) |
| 89 | list | `packages/testkit/src/constructive/coverage.ts`:38 | 154 (column) | A | 69 | as row 81 (one entry covers both) |
| 90 | list | `packages/testkit/src/constructive/properties.ts`:9 | 8 (column) | A | 70 | Lists 8, 38, 66 and 147: the column holds the statements of our constructive properties, each citing the clause of §3 or §13.1 it checks, in the order of our own property list. |
| 91 | list | `packages/testkit/src/constructive/properties.ts`:9 | 38 (column) | A | 70 | as row 90 (one entry covers both) |
| 92 | list | `packages/testkit/src/constructive/properties.ts`:9 | 66 (column) | A | 70 | as row 90 (one entry covers both) |
| 93 | list | `packages/testkit/src/constructive/properties.ts`:9 | 147 (column) | A | 70 | as row 90 (one entry covers both) |
| 94 | token | `packages/testkit/src/crosshost/browser-main.ts`:5 | — | A | 43 | The web and Node API `Worker.postMessage`, named in the header as one of the host calls the cross-host harness reads and the stages do not (§6.5 (3)). |
| 95 | token | `packages/testkit/src/crosshost/runner.ts`:161 | — | A | 44 | The web and Node API `Worker.postMessage`, by which the cross-host runner hands a job to its worker (§6.5 (10)). |
| 96 | list | `packages/testkit/src/edge/coverage.ts`:39 | 154 (column) | A | 71 | List 154: the column holds the rows EP-01 to EP-27 of §4.13's edge table in their order, with the milestones that build them. |
| 97 | phrase | `packages/testkit/src/fuzz/field.ts`:7 | — | A | 45 | States the contract of the warp fields the fuzzer draws: their value depends on the point alone (§7.1's pointwise kernels). |
| 98 | phrase | `packages/testkit/src/invariants/constructive.ts`:552 | — | A | 46 | The doc comment of the query box taken around one ring of a constructive draw (§13.1). |
| 99 | list | `packages/testkit/src/ladders/fixtures.ts`:199 | 10 (column) | A | 72 | Lists 10, 66, 108, 147 and 154: the column holds the ids and descriptions of our own ladder fixtures, one for each rung of §5.2 that M0 reaches. |
| 100 | list | `packages/testkit/src/ladders/fixtures.ts`:199 | 66 (column) | A | 72 | as row 99 (one entry covers both) |
| 101 | list | `packages/testkit/src/ladders/fixtures.ts`:199 | 108 (column) | A | 72 | as row 99 (one entry covers both) |
| 102 | list | `packages/testkit/src/ladders/fixtures.ts`:199 | 147 (column) | A | 72 | as row 99 (one entry covers both) |
| 103 | list | `packages/testkit/src/ladders/fixtures.ts`:199 | 154 (column) | A | 72 | as row 99 (one entry covers both) |
| 104 | list | `packages/testkit/src/ladders/table.ts`:66 | 8 (column) | A | 73 | Lists 8, 10, 66, 108, 147, 148 and 154: the column holds the failure classes of §5.2's table with each ladder's stage, rungs, outcome and milestone: the classes M0 builds first, then the deferred ones in that table's order. |
| 105 | list | `packages/testkit/src/ladders/table.ts`:66 | 10 (column) | A | 73 | as row 104 (one entry covers both) |
| 106 | list | `packages/testkit/src/ladders/table.ts`:66 | 66 (column) | A | 73 | as row 104 (one entry covers both) |
| 107 | list | `packages/testkit/src/ladders/table.ts`:66 | 108 (column) | A | 73 | as row 104 (one entry covers both) |
| 108 | list | `packages/testkit/src/ladders/table.ts`:66 | 147 (column) | A | 73 | as row 104 (one entry covers both) |
| 109 | list | `packages/testkit/src/ladders/table.ts`:66 | 148 (column) | A | 73 | as row 104 (one entry covers both) |
| 110 | list | `packages/testkit/src/ladders/table.ts`:66 | 154 (column) | A | 73 | as row 104 (one entry covers both) |
| 111 | phrase | `packages/testkit/src/metrics/blocks.ts`:3 | — | A | 47 | Defines a built block for our block metrics by its content kinds, which are §2.5's: not a square, not a green, not a yard (§13.5). |
| 112 | list | `packages/testkit/src/parity/baselines.ts`:12 | 42 (line) | A | 74 | List 42: this line holds the six rungs of §1.1's type `Rung` in its order, the values a baseline row's rung may take. |
| 113 | list | `packages/testkit/src/parity/ours.ts`:19 | 42 (line) | A | 75 | List 42: this line holds the six rungs of §1.1's type `Rung` in its order, the values a row of our own side may take. |
| 114 | phrase | `packages/testkit/test/kernel/arr-bands/harness.test.ts`:18 | — | A | 48 | Names the oracle's planted answer in the band harness, the union of the two fixture shapes it draws. |
| 115 | phrase | `packages/testkit/test/kernel/arr-booleans-buffers/harness.test.ts`:95 | — | A | 49 | Explains the planted comparison of the boolean harness: our output with a repeated piece against the oracle's union of the same two fixture shapes. |
| 116 | phrase | `packages/testkit/test/ladders/table.test.ts`:181 | — | A | 50 | The title of the case on the deferred ladders: each one named is found in §5.2's table and has a milestone. |
| 117 | phrase | `tools/lint/fixtures/no-nondeterminism/pass-unread-code-neighbours.ts`:2 | — | A | 51 | The header of the no-nondeterminism rule's passing fixture: a banned name used only as a type, a local binding or a member's name must be accepted. |
| 118 | phrase | `tools/lint/fixtures/vendor-scan/delaunator@5.1.0-unpatched/delaunator.js`:336 | — | A | 52 | The doc comment of `hull` in the adopted open-source library delaunator 5.1.0, its bundled build kept unpatched as the vendor scan's red fixture (§17.4). |
| 119 | phrase | `tools/lint/fixtures/vendor-scan/delaunator@5.1.0-unpatched/index.js`:67 | — | A | 53 | The doc comment of `hull` in the adopted open-source library delaunator 5.1.0, its module source kept unpatched as the vendor scan's red fixture (§17.4). |
| 120 | list | `tools/lint/kernel-boundary.allow.json`:6 | 154 (column) | A | 76 | List 154: the column holds our own lint's list of town words the kernel may use, with the kernel files that hold them and the reason written for each. |

## The check's notes (lane `check/M0-k-07`, 2026-12-22; verdict in `checks/M0-k-07.md`; none fails the item)

| id | note | proposed handling | when |
|---|---|---|---|
| K7-4 | **Five guards of the lexer's enum, union and interface reading have no pin.** Mutants LF, LK, LM, LN and LQ survive `packages/testkit/test/scanner` (the table is in the verdict). LK and LQ can lose a column, in an interface whose generics hold `keyof { … }` and in a union with template literal types. The others can only add or regroup columns. | Add one layout for each: the `keyof` interface, a union member after a template with a substitution, a template whose substitution is a string, and `enum` as a property name before a class. | M4 |
| K7-5 | **A union of template literal types that each hold a substitution is no single column.** The code after `${` ends the union, so each member starts a new one. | Decide whether a substitution should keep a union open. | M4 |
| K7-6 | **An interface's quoted member names, written without semicolons, split between two columns.** The first name goes to the names and the later ones to the values, so a list of exactly five words is missed; six are found. The loan's section names the layout. The tree writes semicolons. | Let a line end close an interface member. | M4 |
| K7-7 | **Four reasons cite the design loosely.** Entry 1: the ramp is C-0034's, and section 4.6 does not mention the plaza. Entry 18: section 3.9 does not speak of the frozen copy. Entry 45: "pointwise" is our source's word, not section 7.1's. Entry 54: `composition` and `access_point` stand the other way round in section 2.2 rule 7. Each judgment stands. | Correct the four sentences when the file is next opened. | M4 |
| K7-8 | **No test asks that a committed entry names its `file`.** The rule is K6-5's, and all 77 entries keep it. An entry without it would silence its text everywhere. | Add the check to the case 'the committed denylist-allow.json is a valid allow file'. | M4 |
| K7-9 | **Our build records are not read for tokens (C-0247 (1)).** Read as text they show 18 token rows besides the platform name our entries quote: `profile-s8-after-q18.md` 16, `M0-e-04-notes.md` 2. All are a debugger protocol's field name or our own mutant ids. | None needed; read them again if docs/build/ ever comes into the scan's scope. | M4 |
| K7-10 | **A list entry covers its words anywhere in its file.** A second column or line of the same file made only of words the entry holds would be silent. The entries of the long registries hold several hundred words each. | Consider a `line` or `where` member for list entries. | M4 |
