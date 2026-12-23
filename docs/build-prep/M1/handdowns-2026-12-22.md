# What M0 hands down to M1 (2026-12-22)

*Child FB, session side; read on the design branch at e98eed5d. One row per duty, in our own words. It refreshes `m0-deferrals.md` (October), whose W, K and S numbers the source column keeps; Q and L are rows of the fix queue, KI of the known issues, J of the progress record, C of `choices.md`. Written by `tools/build_handdowns.py`; the JSON twin is what the validator reads. Every path was checked to exist; what a row says of the code was read in the rows it cites, and in the code only for the `notBuilt('M1')` sites, `staged.ts` and the gate file.*

95 duties (2 of them closed since: done in M0), 27 compounding entries, 31 gaps. "Cheap until" is the moment after which a fix costs a declared shift or breaks something kept.

## Stages

| id | duty | where | source | cheap until |
|---|---|---|---|---|
| H-001 | S0's blueprint expansion: all three rungs, a population, an aspect other than 1, relief pick, geology and sewer draws; the base pipeline refuses each today | `plat/packages/layout/src/pipeline/base.ts` | M0.md 4b; W78, W95, K43, K51; C-0264 (3) | the first golden |
| H-002 | S1 whole: coast, islands, harbour candidates, bank classes, oasis and spring, geology flag, mining, spur, ravine and hollow primitives, lakes from sinks, delta distributaries, river islands | `plat/packages/site/src/` | M0.md 4b; W55-W61, K16, K49, K51, K53; C-0165, C-0173 | the first golden |
| H-003 | S2's roster and need propagation in place of the synthetic demand table and the default band shares | `plat/packages/layout/src/districts/s6.json` | M0.md 4b; W52, W62, W66, K4, K9, K17; C-0035, C-0049 | the first golden |
| H-004 | S3 whole: centre scoring, polycentric forms, precinct, harbour, canals, castle site, moats, harbour route, market score, typed destinations, nuclei rungs, reservation rows moved from code to tables | `plat/packages/layout/src/siting/` | M0.md 4b; W40-W43, K7, K55; C-0032, C-0201; Q156; M0-c-01 notes 37 | the first golden |
| H-005 | S7 whole: wall strips, band, towers, gatehouses, gate plazas, castle weld, condition at generation; the strip stand-in's setback lines go | `plat/packages/layout/src/enceinte/` | M0.md 4b; W44, W46, K8; C-0033, C-0397 (3) | the first golden |
| H-006 | the gate laws C-0397 leaves: gatehouse and band rows near water, a merged pair's cross wall, the harbour gate | `plat/packages/layout/src/enceinte/` | C-0397 (3); M0-c-01 notes 238 | the first golden |
| H-007 | the waterfront policy: quay-access water gates, sea gates, open chains anchored on a barrier, aroundStage traces, outer moats, the closing arcs | `plat/packages/layout/src/enceinte/trace.ts` | M0.md 4b; W45, W49, K25; C-0087, C-0226 | the first golden |
| H-008 | F-WALL's later rungs (open chains, arterial diversion, postern, setback cut): lawful towns refused today; every pinned seed must commit or take a named rung | `plat/packages/layout/src/enceinte/trace.ts` | Q46, Q52 E, Q88, Q173, Q190, Q202; KI-10; C-0474 (6); J637 RL2 | the first public preview |
| H-009 | F-RIVER's later rungs (the centre moved to the bank, no crossing, a sink becomes a lake) | `plat/packages/site/src/hydro/` | M0.md 4b; Q123; C-0498; J786 | the first golden |
| H-010 | F-ROUTE's extra bridge and the deck strip's geometry (S9's band on a span) | `plat/packages/layout/src/backbone/` | M0.md 4b; W47, W51, W60, K22; C-0076, C-0236 | the first golden |
| H-011 | an entrance split between S5a and S5d: the pull past the top-up tolerance capped and reported, and the walled top-up with its arc re-traced | `plat/packages/layout/src/growth/` | C-0448 (10); C-0254 (11); M0-c-05 notes N-6 | the first golden |
| H-012 | S5c's seed lattice: its phase, gate plazas as seeds, small frames that draw no street | `plat/packages/layout/src/growth/` | Q150, Q189 (d), Q149; C-0495; J783 | the first golden |
| H-013 | S5's slope term in legality (ramp grade) and the slope class of the infill band table | `plat/packages/layout/src/growth/legality.ts` | M0-c-05 notes 32; W35, W38, W54, W89, W90 | the first golden |
| H-014 | the held set on an unwalled stage and a stage region of several rings | `plat/packages/layout/src/growth/` | Q174 (d); J789; M0-c-04 notes | the first golden |
| H-015 | the ringed and american presets with their crossing matrices, and TradeFlow | `plat/packages/layout/src/growth/legality.ts` | M0.md 4b; W48, W50, K45; C-0166 | the first golden |
| H-016 | a boundary finger kept off a bridge span; a junction stepped inward off the wall; the detour bar's promise at calibration | `plat/packages/layout/src/growth/` | M0-c-04 notes 713, 730, 788 | the first golden |
| H-017 | the land wedge beside a grazing river: land, water or margin, decided by the first stage that claims it | `plat/packages/site/src/water/` | Q193 (b); J800 | the first golden |
| H-018 | an island inside a water body read as water by the fields driver | `plat/packages/layout/src/fields/` | M0-e-05 notes N-s1c-1 | the first golden |
| H-019 | S6's count law on whole towns (M0 carries the fix, Q217); M1 re-reads it on its own towns and retires the rung only then | `plat/packages/layout/src/districts/` | KI-11; Q217; J747, J822 | the first golden |
| H-020 | S7b's eager allocation with claimSubFace's score form | `plat/packages/kernel/src/faces/claim.ts` | M0.md 4b; W9, W36, W62, K10; C-0192 (9), C-0036 | the first golden |
| H-021 | S9 corridors: corridor and junction entities owning the strips, wedges and blocks; frontages; slopeP95 | `plat/packages/kernel/src/arr/` | M0.md 4b; W79; C-0212; M0-a-09 notes 494 | the first golden |
| H-022 | S10 (step 0 band parts, plots), S10a pass 2, S10b, S11 with the frontage-band bar | `plat/packages/layout/src/infill/` | M0.md 4b; W10, W12, W63, W65, W79, K31 | the first golden |
| H-023 | S13a names with the quarter tree and S14's display list, the cliff cell's drawn clause with it | `plat/packages/layout/src/districts/` | M0.md 4b; W98, K34; C-0118 | the first golden |
| H-024 | S12's milestone conflict: M0 stages S12a-c to M1, the milestone table puts its content at M2b; the hinterland unit's access faces must be able to begin at a point | `plat/packages/layout/src/` | M0.md 4b; W64, W77; gate row M12; compounding gap 13 | the first golden |
| H-025 | **CLOSED, done in M0: counted by M0-a-09 S22, a count above zero is a fix line of S23.** a kerb read whose run end lands off its window line refuses fail-safe on about 1 in 1 000 reads: re-measured at S9 and S10 | `plat/packages/kernel/src/faces/` | Q90 | the first golden |

## Document

| id | duty | where | source | cheap until |
|---|---|---|---|---|
| H-026 | the .plat document: manifest, content-addressed chunks, gzip, stored root, root check, replay on a corrupt cache | `plat/packages/kernel/src/io/` | M0.md 4b; W16, W21, K11, K44; C-0037 | the first saved document |
| H-027 | a route that is a loop off one vertex cannot be written; the writer needs it for real rings; an all-L2 ring without endpoint is undecided | `plat/packages/kernel/src/io/encode.ts` | Q75; C-0207 (3), C-0490; M0-a-15 notes N-s2c-1 | the first saved document |
| H-028 | the loader's policy: whether a cache written under an older role-registry version may be used at all (the decode refusal of a row newer than its chunk is M0's, M0-a-15 S3) | `plat/packages/kernel/src/io/` | Q182 (b), Q215 (a) second half; J776 R17, J816 | the first saved document |
| H-029 | zod schemas, the unit lint, the schema-level NaN refusal | `plat/packages/model/src/schema/` | M0.md 4b; W2, W3, W6, W28, K2, K14, K37, K42; C-0012, C-0044 | the first saved document |
| H-030 | the recipe schema: salts, reroll, table and pack pins covering every registered table | `plat/packages/tables/src/loader/` | W19; Q99; C-0224, C-0416 | the first saved document |
| H-031 | the archive and tombstone store; a tombstone that shares a live id refused or explained | `plat/packages/model/src/match/` | W23, K57; Q176 (a); C-0179 | the first saved document |
| H-032 | the frozen view of a document of another output version | `plat/packages/model/src/` | ARCHITECTURE 2.9 step 2; scope clause 16 | the first saved document |

## Records

| id | duty | where | source | cheap until |
|---|---|---|---|---|
| H-033 | every field still staged to M1 in the staged list (Terrain, Way, District, Block, Enceinte, Gate, Seam, SeamEdge), filled by its writer and struck from the list | `plat/packages/model/src/schema/staged.ts` | C-0142 (2); K39; compounding map 3.1 | the first golden |
| H-034 | the records M0 only names or does not declare: building, passage, castle and the rest; M9 base and top elevations | `plat/packages/model/src/records/` | W4; gate row M9 | the first golden |
| H-035 | the entity registry with its path-completeness test | `plat/packages/model/src/schema/` | W5; K39 | the first golden |
| H-036 | the full SeamContract and SeamAmendment | `plat/packages/layout/src/infill/` | M0.md 4b; W37, K15, K40; C-0046, C-0145 | the first golden |
| H-037 | one builder of the generated lifecycle stamp in the model; the copies go | `plat/packages/model/src/records/` | L30 | the first golden |
| H-038 | QuarterNode moved from layout to model; the arena keys re-exported | `plat/packages/layout/src/districts/` | L3, L4 | the first golden |
| H-039 | standing records carry their own Identity: the determinism pair re-run through mint | `plat/packages/model/src/identity/` | M0-d-09 notes 25, 42 | the first golden |
| H-040 | the building row of the matching routine's anchor table and the later kinds' anchors | `plat/packages/model/src/match/` | W24, W25, K27, K61 | M2a's edit log |
| H-041 | the first writer of records digests: put, remove and rollback | `plat/packages/kernel/src/digest/` | C-0295; W32 | the first golden |
| H-042 | two table-data notes for the schema: a cell with unit 'none' that has one; notes naming a lane inside data | `plat/packages/tables/` | L13 | the first golden |
| H-043 | a preset's value checked against its cell's admissible words | `plat/packages/tables/src/cell/` | M0-s-02 notes N3 | the first golden |

## API pass

| id | duty | where | source | cheap until |
|---|---|---|---|---|
| H-044 | gate row K10: the document manifest names every version its blocks depend on | `plat/packages/kernel/src/io/` | M0-world-sites-gate.md K10 | the first saved document |
| H-045 | gate row K12: the commit record carries the stage, the batch and what the stage read | `plat/packages/kernel/src/tx/` | M0-world-sites-gate.md K12 | the first saved document |
| H-046 | gate row K14: a block decoded under a caller-named arena key with an id map | `plat/packages/kernel/src/io/decode.ts` | M0-world-sites-gate.md K14; Q80 | the first saved document |
| H-047 | gate row M1: the address form takes a document segment | `plat/packages/model/src/identity/address.ts` | M0-world-sites-gate.md M1 | the first golden |
| H-048 | gate row M2: the river carve keeps the pre-carve heightfield recoverable | `plat/packages/site/src/hydro/` | M0-world-sites-gate.md M2 | the first golden |
| H-049 | gate row M4: the water table read through one function; datumOf and one S1 entry beside it | `plat/packages/site/src/terrain/` | M0-world-sites-gate.md M4, M3, M5 | the first golden |
| H-050 | gate rows M12 and M13: checked with evidence (a face's origin at a point; a way between two given points) | `plat/packages/layout/src/backbone/` | M0-world-sites-gate.md M12, M13; compounding gap 7 | the first golden |
| H-051 | placePoint gains an exempt parameter; it moves the placement-candidate counts | `plat/packages/kernel/src/insert/` | L1; J372 | the first golden |
| H-052 | growth's index lists its exports by name | `plat/packages/layout/src/growth/index.ts` | L29 | the first public preview |
| H-053 | the kernel's not-built helper exported and its milestone list widened | `plat/packages/kernel/src/facade/types.ts` | Q145 | the first public preview |
| H-054 | **CLOSED, done in M0: the managing seat regenerates the appendix (J839).** appendix B of the kernel API regenerated and the excuse list emptied; the unread exports decided | `plat/packages/kernel/API.md` | Q51; J268 Q7, J263; L32 | the first public preview |
| H-055 | a view's face list at a coarser level: held for its first reader | `plat/packages/kernel/src/facade/types.ts` | J423; M0-a-16 notes 7 | the first public preview |
| H-056 | the runner reads the transaction's text to name a failed check; due when a stage first uses the runner's door | `plat/packages/layout/src/pipeline/runner.ts` | Q207; J803 | the first golden |
| H-057 | roles.json's simple-ring roles, so a self-crossing ring is refused by name | `plat/packages/kernel/src/arena/roles.json` | K56; C-0177 | the first golden |
| H-058 | a kernel face gives the world's and the sites' ids room: registries appended, never renumbered | `plat/packages/kernel/src/registry/` | compounding gap 8 | the first golden |
| H-059 | the transient arena: open, read-back, release | `plat/packages/kernel/src/facade/notBuilt.ts` | ARCHITECTURE 16 M1; compounding gap 4; Q81; C-0041 | the first public preview |

## Pool

| id | duty | where | source | cheap until |
|---|---|---|---|---|
| H-060 | the derivation pool: overlays, merge, frozen base and copy, pool scope, pool sizes 0 to 3 in the contract tests | `plat/packages/kernel/src/facade/kernel.ts` | M0.md 4b; W7, W8, W15, W18, W26, W31, W68, W77, W81, W83, K46, K60; Q167; C-0185 | the first golden |
| H-061 | a kept state must read the same whatever the pool size or reopening (no history in a kerb read) | `plat/packages/kernel/src/tx/` | J739, J742; Q152 | the first golden |
| H-062 | the arena image's memory cost and the pool copy's size, measured | `plat/packages/kernel/src/arena/` | L2; K41; C-0146 | the first public preview |

## Failure

| id | duty | where | source | cheap until |
|---|---|---|---|---|
| H-063 | the consumer contract for a refused mandatory chain, settled with the last-resort record and the result envelope | `plat/packages/kernel/src/insert/` | KI-3; J650 | the first golden |
| H-064 | F-LAST, the accounted last resort on the public path; silent to the user, off in tests | `plat/packages/testkit/src/ladders/table.ts` | ARCHITECTURE 5.5; J650, J652 | the first public preview |
| H-065 | the per-town refusal budget, first measured on M1's first towns | `plat/packages/testkit/src/ladders/` | KI-4; J650 | the first public preview |
| H-066 | the carried forms re-checked on M1's first towns, named in the first B-CITY item's checks: insertChain forms (1') and (2) (a corner folding back beyond the corner bound of its own path; ten more cases of it join, sorted on wip/child-a05residual: a conflict of three design sentences, not a proof that no route exists), the wedge, the runner's text, the pinned later-rung seeds | `plat/packages/kernel/src/insert/` | J238 (1); Q105, Q193, Q207; C-0456 (3) | the first golden |
| H-067 | the ladder table rows of every stage M1 builds (the six later classes named in the coverage table are done in M0, Q177 (b)) | `plat/packages/testkit/src/ladders/table.ts` | W96, W97; C-0085 | the first public preview |
| H-068 | edge rows whose mechanisms land at M1; island, fjord and narrow-valley fixtures; rung and preset sweeps | `plat/packages/testkit/src/edge/` | M0.md 4b; W98-W100, K30; C-0100 | the first public preview |
| H-069 | fuzz classes tagged M1 (pool, arcs in the plot workload, polygon sampler) | `plat/packages/testkit/src/constructive/` | W11, W74, K12, K59; C-0038, C-0182 | the first public preview |
| H-070 | requestedVsBuilt and the report lists with an M1 writer | `plat/packages/layout/src/pipeline/` | C-0224 (7), C-0273, C-0463 (7) | the first golden |

## Render and app

| id | duty | where | source | cheap until |
|---|---|---|---|---|
| H-071 | RH32, rendering, labels, exports: new packages | `plat/packages/kernel/src/hash/` | M0.md 4b; W1, W20, W30 | the first golden |
| H-072 | the app bundle keeps the debug switch's define; the font name tables under assets | `plat/scripts/build.mjs` | C-0200; W93; M0-a-14 notes 35 | the first public preview |
| H-073 | a hover outline of the plot and a plot-lines overlay in the shell | `docs/BACKLOG.md` | PROGRESS 2026-10-04 (the owner) | the first public preview |
| H-074 | the one plat command over parity, baselines check and scan | `plat/scripts/` | M0.md 4b; K32; C-0113 | the first public preview |
| H-075 | calibrate's browser parts and the host record's browser field | `plat/bench/src/` | W69, K18, K38; C-0050 | the first public preview |

## Evidence

| id | duty | where | source | cheap until |
|---|---|---|---|---|
| H-076 | golden tooling: stage-isolated goldens, shift, cascade and milestone records, the canonical text form | `plat/packages/testkit/src/` | M0.md 4b; W22, W27, W85, K13; C-0042, C-0194 | the first golden |
| H-077 | B-CITY and B-CITY-lite: seed families with the collision rule; M0's spike bars re-run on them | `plat/bench/src/` | M0.md 4b; W14, W33, W39, W73, W75, W87, W88, W91, W92, K3, K47; Q154, Q155, Q157-Q162, Q164-Q166, Q168 | the first public preview |
| H-078 | the fusion gate re-run on river, coast and relief | `plat/bench/src/fusion/` | W53, W67, W84; Q154 | the first golden |
| H-079 | the deferred harness notes of M0's items, read again when M1 touches each harness | `plat/docs/build/checks/` | Q154-Q169 (Q163 has come due); Q175 (a), Q85 (only if a second narration guard is added) | the first public preview |
| H-080 | work-limit coefficients re-fitted on M1 towns, the flatness sweep and its fallback | `plat/packages/tables/src/workLimits/` | W71, W72, K6, K54; C-0174, C-0309 | the first golden |
| H-081 | volume 12's rig: measure, calibrate, the register check over M0's cells, the band rule's remaining forms, checks C8 to C10 | `plat/packages/testkit/src/parity/` | M0.md 4b; W76, K19, K28, K58; C-0070, C-0092 | the first public preview |
| H-082 | lot-measured street rows; the known-defects entries (19 drafted) | `plat/packages/testkit/src/metrics/` | M0.md 4b; W86, K5, K20, K33; J828 (7) | the first public preview |
| H-083 | the straight-first bend run under the parity preset | `plat/bench/src/bentcut/` | M0-b-05 notes 39; C-0432 | the first public preview |
| H-084 | the nightly timing contents, in-browser re-measure, the scan inside the PR budget, the per-stage stamp | `plat/bench/src/tiers/` | M0.md 4b; W70, W80, W82, K21, K23-K26, K35, S1; Q170, Q172 | the first public preview |
| H-085 | the package and lint rules extended to M1's packages; the port's key scan; labels and render in the digest closure | `plat/tools/lint/` | W29, W30, W94, K36 | the first golden |
| H-086 | S11's bar on real plots with the frontage-band intersection | `plat/packages/testkit/src/` | K29, K31; C-0098, C-0107 | the first public preview |
| H-087 | the parity preset's step blend at each cut, and the full granularity law | `plat/packages/tables/` | W34, K1, K50, K45; compounding gap 13 | the first golden |
| H-088 | S8's reworked inside (plan first, write once) reaches M1 through its records only; its time budget may be re-declared after the reference-machine run | `plat/bench/src/timing/` | J824, J831, J558; Q120, Q128 | the first golden |
| H-089 | the dossier port in the tests only, with the frozen fixtures | `plat/packages/model/src/identity/` | ARCHITECTURE 16 M1; K36; C-0194 (3) | M2a's edit log |
| H-090 | the open design findings touching raised ways, the switch list and derived fixtures | `plat/docs/build/open-design-findings.md` | open-design-findings.md (12 rows) | M2a's edit log |

## API pass, added 2026-12-22 (J836)

| id | duty | where | source | cheap until |
|---|---|---|---|---|
| H-091 | a kernel-only subpath of the test kit (@plat/testkit/kernel), so a kernel bench loads no town code: a public-API addition | `plat/packages/testkit/src/index.ts` | L15 (N-5 (b)); KI-9; J263, J836 | the first public preview |

## Added 2026-12-22 (J839)

| id | duty | where | source | cheap until |
|---|---|---|---|---|
| H-092 | one work law over both rungs of the block edge: a first rung's charged work must not exhaust a batch the construction alone would commit | `plat/packages/tables/src/workLimits/` | round 2B's binding, amendment draft 5 (4); item 989 | the first golden |
| H-093 | the order in which districts commit: all of a district's kerb reads before any neighbour's commit on a shared seam, or the dependence declared | `plat/packages/layout/src/pipeline/` | round 2B's binding, amendment draft 5 (5) | the first golden |
| H-094 | the shape of the furnishing record settled in the document schema (the tier field, the semantic glyph key); the rows come much later | `plat/packages/model/src/schema/` | Q121; J592 | M2a's edit log |

## Added 2026-12-22 (managing seat, 19:43Z)

| id | duty | where | source | cheap until |
|---|---|---|---|---|
| H-095 | when a fixture's frame first passes 8 km: measure the perimeter's sum check again (its pieces grow with the length of one straight ring edge: past about 8 km a fast edge falls to the next rung, past about 32 km an overlay edge could be refused for work); the way out is to split the ring edge before the check, or to raise the budget | `plat/packages/layout/src/districts/perimeter.ts` | M0-e-04 notes N-s5c-4 | the first golden |

## The compounding map, section 3.1: settled and hardened inside M1

| id | group | entry |
|---|---|---|
| CM-01 | identity | address ids and Identity: kind:token, parent a field, no stored seeds; the document segment |
| CM-02 | identity | the lineage key, each stage's derivation unit, generated tokens, the collision rule |
| CM-03 | identity | the random engine and key layout; append-only stage and concern ids; ordering rules |
| CM-04 | identity | the kernel orderings the goldens freeze (tie-breaks, op order, insertion rules, split order, bands, levels, ranks, counts, leaves, snapshot block) |
| CM-05 | identity | the engine choice settled before the first golden |
| CM-06 | identity | part counters, the canonical field list, the document namespace |
| CM-07 | records | the entity record anatomy, digest membership, the registry's columns, the digest byte layout |
| CM-08 | records | ContextVector, Allocation, Plot, District with SeamContract, Reservation, Way, Building, height datum, classes, walls, terrain, water knots, households, lifecycle, naming, rungs, load steps |
| CM-09 | records | the recipe, the table cell schema, slices, table and pack pins |
| CM-10 | records | the staged fields filled; datumOf, waterTableCm, one s1(); K12 before reason records persist; K10 and K14 |
| CM-11 | records | label records, zoom stops, quarter tree, naming contract, roster ordinals, person keys, style schema, display-list columns, render keys, export identities, the three formats |
| CM-12 | pipeline | the stage registry, the order, the level-write rule, the batch structure |
| CM-13 | pipeline | the identity scheme of every stage |
| CM-14 | pipeline | the records one stage writes and later stages read |
| CM-15 | pipeline | the laziness contract, the eager first map, merge order, hinterland unit, shared-edge bands |
| CM-16 | pipeline | S3 as one construction, trace before growth, and the hard rows later stages rest on |
| CM-17 | pipeline | the division of labour between S5c and S8 as the fusion gate re-gates it |
| CM-18 | pipeline | ladder keying, the tiers, the report fields the acceptance reads |
| CM-19 | pipeline | the work-limit law form |
| CM-20 | pipeline | the slots M1 fixes for M2b (two-pass fields, FieldBands, block interior, reach, exposure, PlacementSolver, band ids) |
| CM-21 | evidence | the golden suite, the stage split, the three records, the store layout, the version stamp, the frozen view |
| CM-22 | evidence | the determinism contracts and the closed set of model inputs |
| CM-23 | evidence | the invariant contract, the named base invariants, the evidence keys |
| CM-24 | evidence | coefficients, baseline, parity and metric schemas, D-5 formulas, cell format, presets, registry, off-forms, port, package chain, API reservations, Part II hooks |
| CM-25 | evidence | the performance substrate: linear per building, O(touched) batches, first-map contract |
| CM-26 | evidence | the stand-ins replaced before the first golden |
| CM-27 | evidence | the section 5 gaps that fall in M1 settled |

## The compounding map, section 5: each decided in M1

| id | gap |
|---|---|
| GAP-01 | persisted stage rank versus append-only stage id |
| GAP-02 | the op-kind rank behind the canonical op order |
| GAP-03 | work-count identity for optimisations |
| GAP-04 | the transient arena's milestone |
| GAP-05 | clear regions used before their fixtures |
| GAP-06 | the canonical-form list is stale |
| GAP-07 | gate rows M12 and M13 without evidence |
| GAP-08 | registries lack the world's and sites' ids |
| GAP-09 | the knowledge filter lands after the content |
| GAP-10 | the in-page API has no version axis |
| GAP-11 | GeoJSON's milestone tag |
| GAP-12 | JSON plan blocks not reproducible |
| GAP-13 | milestone conflicts (S12, granularity law, roofs, New random) |
| GAP-14 | the rebind radius borrows the anchor radii |
| GAP-15 | an additive schema change is an output shift |
| GAP-16 | clone keeps the namespace |
| GAP-17 | Assignment.placed at replay |
| GAP-18 | upgrade hand-offs under a later version |
| GAP-19 | water-gate ids across enceintes |
| GAP-20 | the window between M2a and M3a |
| GAP-21 | four fallbacks that move output or format |
| GAP-22 | stage timings inside the core statistics record |
| GAP-23 | the hydrology move |
| GAP-24 | TradeFlow in the default preset; the frame cap |
| GAP-25 | S10b at M1 |
| GAP-26 | hidden-share weights fitted at M1 |
| GAP-27 | secondary markets' seeds |
| GAP-28 | which batch rolls back on a stage-end hard row |
| GAP-29 | arena part numbers in stage order |
| GAP-30 | bands under a flat field |
| GAP-31 | harbour, bridges, canals split |

## What M1 rests on without owning

- S8, S5 and S4 are being reworked inside (J824, J831): M1 reads their records and contracts, never their inside.
- Nine M0 items have no landed record today: the two timing items, the exit record and its addendum, the two bent-cut and two fusion follow-ups that read the crossed numbers, and the deny-list run. M1 re-reads each when it lands.
- M-1's numbers, faces, deny-list and digest are in `plat/` (J828). Still outside: the panel's capture record, the palette's corpus targets and the frozen dossier fixtures.
