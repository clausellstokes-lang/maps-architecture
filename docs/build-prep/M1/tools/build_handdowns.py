#!/usr/bin/env python3
"""Part A's hand-downs (child FB, 2026-12-22): the rows below are the source; writes handdowns-2026-12-22.json (read by
validate.py) and handdowns-2026-12-22.md. Run from anywhere: python3 docs/build-prep/M1/tools/build_handdowns.py"""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = os.path.dirname(os.path.dirname(os.path.dirname(F)))
G, L, V, S = 'the first golden', "M2a's edit log", 'the first saved document', 'the first public preview'
P = 'plat/packages/'
# (group, what, where, source, cheap until)
H = [
# --- stages
('Stages', "S0's blueprint expansion: all three rungs, a population, an aspect other than 1, relief pick, geology and sewer draws; the base pipeline refuses each today", P+'layout/src/pipeline/base.ts', 'M0.md 4b; W78, W95, K43, K51; C-0264 (3)', G),
('Stages', 'S1 whole: coast, islands, harbour candidates, bank classes, oasis and spring, geology flag, mining, spur, ravine and hollow primitives, lakes from sinks, delta distributaries, river islands', P+'site/src/', 'M0.md 4b; W55-W61, K16, K49, K51, K53; C-0165, C-0173', G),
('Stages', "S2's roster and need propagation in place of the synthetic demand table and the default band shares", P+'layout/src/districts/s6.json', 'M0.md 4b; W52, W62, W66, K4, K9, K17; C-0035, C-0049', G),
('Stages', "S3 whole: centre scoring, polycentric forms, precinct, harbour, canals, castle site, moats, harbour route, market score, typed destinations, nuclei rungs, reservation rows moved from code to tables", P+'layout/src/siting/', 'M0.md 4b; W40-W43, K7, K55; C-0032, C-0201; Q156; M0-c-01 notes 37', G),
('Stages', "S7 whole: wall strips, band, towers, gatehouses, gate plazas, castle weld, condition at generation; the strip stand-in's setback lines go", P+'layout/src/enceinte/', 'M0.md 4b; W44, W46, K8; C-0033, C-0397 (3)', G),
('Stages', "the gate laws C-0397 leaves: gatehouse and band rows near water, a merged pair's cross wall, the harbour gate", P+'layout/src/enceinte/', 'C-0397 (3); M0-c-01 notes 238', G),
('Stages', 'the waterfront policy: quay-access water gates, sea gates, open chains anchored on a barrier, aroundStage traces, outer moats, the closing arcs', P+'layout/src/enceinte/trace.ts', 'M0.md 4b; W45, W49, K25; C-0087, C-0226', G),
('Stages', "F-WALL's later rungs (open chains, arterial diversion, postern, setback cut): lawful towns refused today; every pinned seed must commit or take a named rung", P+'layout/src/enceinte/trace.ts', 'Q46, Q52 E, Q88, Q173, Q190, Q202; KI-10; C-0474 (6); J637 RL2', S),
('Stages', "F-RIVER's later rungs (the centre moved to the bank, no crossing, a sink becomes a lake)", P+'site/src/hydro/', 'M0.md 4b; Q123; C-0498; J786', G),
('Stages', "F-ROUTE's extra bridge and the deck strip's geometry (S9's band on a span)", P+'layout/src/backbone/', 'M0.md 4b; W47, W51, W60, K22; C-0076, C-0236', G),
('Stages', 'an entrance split between S5a and S5d: the pull past the top-up tolerance capped and reported, and the walled top-up with its arc re-traced', P+'layout/src/growth/', 'C-0448 (10); C-0254 (11); M0-c-05 notes N-6', G),
('Stages', "S5c's seed lattice: its phase, gate plazas as seeds, small frames that draw no street", P+'layout/src/growth/', 'Q150, Q189 (d), Q149; C-0495; J783', G),
('Stages', "S5's slope term in legality (ramp grade) and the slope class of the infill band table", P+'layout/src/growth/legality.ts', 'M0-c-05 notes 32; W35, W38, W54, W89, W90', G),
('Stages', "the held set on an unwalled stage and a stage region of several rings", P+'layout/src/growth/', 'Q174 (d); J789; M0-c-04 notes', G),
('Stages', 'the ringed and american presets with their crossing matrices, and TradeFlow', P+'layout/src/growth/legality.ts', 'M0.md 4b; W48, W50, K45; C-0166', G),
('Stages', "a boundary finger kept off a bridge span; a junction stepped inward off the wall; the detour bar's promise at calibration", P+'layout/src/growth/', 'M0-c-04 notes 713, 730, 788', G),
('Stages', "the land wedge beside a grazing river: land, water or margin, decided by the first stage that claims it", P+'site/src/water/', 'Q193 (b); J800', G),
('Stages', 'an island inside a water body read as water by the fields driver', P+'layout/src/fields/', 'M0-e-05 notes N-s1c-1', G),
('Stages', "S6's count law on whole towns (M0 carries the fix, Q217); M1 re-reads it on its own towns and retires the rung only then", P+'layout/src/districts/', 'KI-11; Q217; J747, J822', G),
('Stages', "S7b's eager allocation with claimSubFace's score form", P+'kernel/src/faces/claim.ts', 'M0.md 4b; W9, W36, W62, K10; C-0192 (9), C-0036', G),
('Stages', 'S9 corridors: corridor and junction entities owning the strips, wedges and blocks; frontages; slopeP95', P+'kernel/src/arr/', 'M0.md 4b; W79; C-0212; M0-a-09 notes 494', G),
('Stages', 'S10 (step 0 band parts, plots), S10a pass 2, S10b, S11 with the frontage-band bar', P+'layout/src/infill/', 'M0.md 4b; W10, W12, W63, W65, W79, K31', G),
('Stages', "S13a names with the quarter tree and S14's display list, the cliff cell's drawn clause with it", P+'layout/src/districts/', 'M0.md 4b; W98, K34; C-0118', G),
('Stages', "S12's milestone conflict: M0 stages S12a-c to M1, the milestone table puts its content at M2b; the hinterland unit's access faces must be able to begin at a point", P+'layout/src/', 'M0.md 4b; W64, W77; gate row M12; compounding gap 13', G),
('Stages', "a kerb read whose run end lands off its window line refuses fail-safe on about 1 in 1 000 reads: re-measured at S9 and S10", P+'kernel/src/faces/', 'Q90', G),
# --- document
('Document', 'the .plat document: manifest, content-addressed chunks, gzip, stored root, root check, replay on a corrupt cache', P+'kernel/src/io/', 'M0.md 4b; W16, W21, K11, K44; C-0037', V),
('Document', 'a route that is a loop off one vertex cannot be written; the writer needs it for real rings; an all-L2 ring without endpoint is undecided', P+'kernel/src/io/encode.ts', 'Q75; C-0207 (3), C-0490; M0-a-15 notes N-s2c-1', V),
('Document', "the loader's policy: whether a cache written under an older role-registry version may be used at all (the decode refusal of a row newer than its chunk is M0's, M0-a-15 S3)", P+'kernel/src/io/', 'Q182 (b), Q215 (a) second half; J776 R17, J816', V),
('Document', 'zod schemas, the unit lint, the schema-level NaN refusal', P+'model/src/schema/', 'M0.md 4b; W2, W3, W6, W28, K2, K14, K37, K42; C-0012, C-0044', V),
('Document', 'the recipe schema: salts, reroll, table and pack pins covering every registered table', P+'tables/src/loader/', 'W19; Q99; C-0224, C-0416', V),
('Document', 'the archive and tombstone store; a tombstone that shares a live id refused or explained', P+'model/src/match/', 'W23, K57; Q176 (a); C-0179', V),
('Document', 'the frozen view of a document of another output version', P+'model/src/', 'ARCHITECTURE 2.9 step 2; scope clause 16', V),
# --- records
('Records', "every field still staged to M1 in the staged list (Terrain, Way, District, Block, Enceinte, Gate, Seam, SeamEdge), filled by its writer and struck from the list", P+'model/src/schema/staged.ts', 'C-0142 (2); K39; compounding map 3.1', G),
('Records', 'the records M0 only names or does not declare: building, passage, castle and the rest; M9 base and top elevations', P+'model/src/records/', 'W4; gate row M9', G),
('Records', 'the entity registry with its path-completeness test', P+'model/src/schema/', 'W5; K39', G),
('Records', 'the full SeamContract and SeamAmendment', P+'layout/src/infill/', 'M0.md 4b; W37, K15, K40; C-0046, C-0145', G),
('Records', 'one builder of the generated lifecycle stamp in the model; the copies go', P+'model/src/records/', 'L30', G),
('Records', 'QuarterNode moved from layout to model; the arena keys re-exported', P+'layout/src/districts/', 'L3, L4', G),
('Records', "standing records carry their own Identity: the determinism pair re-run through mint", P+'model/src/identity/', 'M0-d-09 notes 25, 42', G),
('Records', "the building row of the matching routine's anchor table and the later kinds' anchors", P+'model/src/match/', 'W24, W25, K27, K61', L),
('Records', 'the first writer of records digests: put, remove and rollback', P+'kernel/src/digest/', 'C-0295; W32', G),
('Records', "two table-data notes for the schema: a cell with unit 'none' that has one; notes naming a lane inside data", P+'tables/', 'L13', G),
('Records', "a preset's value checked against its cell's admissible words", P+'tables/src/cell/', 'M0-s-02 notes N3', G),
# --- API pass
('API pass', 'gate row K10: the document manifest names every version its blocks depend on', P+'kernel/src/io/', 'M0-world-sites-gate.md K10', V),
('API pass', 'gate row K12: the commit record carries the stage, the batch and what the stage read', P+'kernel/src/tx/', 'M0-world-sites-gate.md K12', V),
('API pass', 'gate row K14: a block decoded under a caller-named arena key with an id map', P+'kernel/src/io/decode.ts', 'M0-world-sites-gate.md K14; Q80', V),
('API pass', 'gate row M1: the address form takes a document segment', P+'model/src/identity/address.ts', 'M0-world-sites-gate.md M1', G),
('API pass', "gate row M2: the river carve keeps the pre-carve heightfield recoverable", P+'site/src/hydro/', 'M0-world-sites-gate.md M2', G),
('API pass', 'gate row M4: the water table read through one function; datumOf and one S1 entry beside it', P+'site/src/terrain/', 'M0-world-sites-gate.md M4, M3, M5', G),
('API pass', "gate rows M12 and M13: checked with evidence (a face's origin at a point; a way between two given points)", P+'layout/src/backbone/', 'M0-world-sites-gate.md M12, M13; compounding gap 7', G),
('API pass', 'placePoint gains an exempt parameter; it moves the placement-candidate counts', P+'kernel/src/insert/', 'L1; J372', G),
('API pass', "growth's index lists its exports by name", P+'layout/src/growth/index.ts', 'L29', S),
('API pass', "the kernel's not-built helper exported and its milestone list widened", P+'kernel/src/facade/types.ts', 'Q145', S),
('API pass', 'appendix B of the kernel API regenerated and the excuse list emptied; the unread exports decided', P+'kernel/API.md', 'Q51; J268 Q7, J263; L32', S),
('API pass', "a view's face list at a coarser level: held for its first reader", P+'kernel/src/facade/types.ts', 'J423; M0-a-16 notes 7', S),
('API pass', "the runner reads the transaction's text to name a failed check; due when a stage first uses the runner's door", P+'layout/src/pipeline/runner.ts', 'Q207; J803', G),
('API pass', "roles.json's simple-ring roles, so a self-crossing ring is refused by name", P+'kernel/src/arena/roles.json', 'K56; C-0177', G),
('API pass', "a kernel face gives the world's and the sites' ids room: registries appended, never renumbered", P+'kernel/src/registry/', 'compounding gap 8', G),
('API pass', 'the transient arena: open, read-back, release', P+'kernel/src/facade/notBuilt.ts', 'ARCHITECTURE 16 M1; compounding gap 4; Q81; C-0041', S),
# --- pool
('Pool', 'the derivation pool: overlays, merge, frozen base and copy, pool scope, pool sizes 0 to 3 in the contract tests', P+'kernel/src/facade/kernel.ts', 'M0.md 4b; W7, W8, W15, W18, W26, W31, W68, W77, W81, W83, K46, K60; Q167; C-0185', G),
('Pool', "a kept state must read the same whatever the pool size or reopening (no history in a kerb read)", P+'kernel/src/tx/', 'J739, J742; Q152', G),
('Pool', "the arena image's memory cost and the pool copy's size, measured", P+'kernel/src/arena/', 'L2; K41; C-0146', S),
# --- failure
('Failure', 'the consumer contract for a refused mandatory chain, settled with the last-resort record and the result envelope', P+'kernel/src/insert/', 'KI-3; J650', G),
('Failure', 'F-LAST, the accounted last resort on the public path; silent to the user, off in tests', P+'testkit/src/ladders/table.ts', 'ARCHITECTURE 5.5; J650, J652', S),
('Failure', "the per-town refusal budget, first measured on M1's first towns", P+'testkit/src/ladders/', 'KI-4; J650', S),
('Failure', "the carried forms re-checked on M1's first towns, named in the first B-CITY item's checks: insertChain forms (1') and (2) (a corner folding back beyond the corner bound of its own path; ten more cases of it join, sorted on wip/child-a05residual: a conflict of three design sentences, not a proof that no route exists), the wedge, the runner's text, the pinned later-rung seeds", P+'kernel/src/insert/', 'J238 (1); Q105, Q193, Q207; C-0456 (3)', G),
('Failure', 'the ladder table rows of every stage M1 builds (the six later classes named in the coverage table are done in M0, Q177 (b))', P+'testkit/src/ladders/table.ts', 'W96, W97; C-0085', S),
('Failure', 'edge rows whose mechanisms land at M1; island, fjord and narrow-valley fixtures; rung and preset sweeps', P+'testkit/src/edge/', 'M0.md 4b; W98-W100, K30; C-0100', S),
('Failure', 'fuzz classes tagged M1 (pool, arcs in the plot workload, polygon sampler)', P+'testkit/src/constructive/', 'W11, W74, K12, K59; C-0038, C-0182', S),
('Failure', "requestedVsBuilt and the report lists with an M1 writer", P+'layout/src/pipeline/', 'C-0224 (7), C-0273, C-0463 (7)', G),
# --- app, render
('Render and app', 'RH32, rendering, labels, exports: new packages', P+'kernel/src/hash/', 'M0.md 4b; W1, W20, W30', G),
('Render and app', "the app bundle keeps the debug switch's define; the font name tables under assets", 'plat/scripts/build.mjs', 'C-0200; W93; M0-a-14 notes 35', S),
('Render and app', 'a hover outline of the plot and a plot-lines overlay in the shell', 'docs/BACKLOG.md', 'PROGRESS 2026-10-04 (the owner)', S),
('Render and app', "the one plat command over parity, baselines check and scan", 'plat/scripts/', 'M0.md 4b; K32; C-0113', S),
('Render and app', "calibrate's browser parts and the host record's browser field", 'plat/bench/src/', 'W69, K18, K38; C-0050', S),
# --- evidence
('Evidence', 'golden tooling: stage-isolated goldens, shift, cascade and milestone records, the canonical text form', P+'testkit/src/', 'M0.md 4b; W22, W27, W85, K13; C-0042, C-0194', G),
('Evidence', "B-CITY and B-CITY-lite: seed families with the collision rule; M0's spike bars re-run on them", 'plat/bench/src/', 'M0.md 4b; W14, W33, W39, W73, W75, W87, W88, W91, W92, K3, K47; Q154, Q155, Q157-Q162, Q164-Q166, Q168', S),
('Evidence', "the fusion gate re-run on river, coast and relief", 'plat/bench/src/fusion/', 'W53, W67, W84; Q154', G),
('Evidence', "the deferred harness notes of M0's items, read again when M1 touches each harness", 'plat/docs/build/checks/', 'Q154-Q169 (Q163 has come due); Q175 (a), Q85 (only if a second narration guard is added)', S),
('Evidence', 'work-limit coefficients re-fitted on M1 towns, the flatness sweep and its fallback', P+'tables/src/workLimits/', 'W71, W72, K6, K54; C-0174, C-0309', G),
('Evidence', "volume 12's rig: measure, calibrate, the register check over M0's cells, the band rule's remaining forms, checks C8 to C10", P+'testkit/src/parity/', 'M0.md 4b; W76, K19, K28, K58; C-0070, C-0092', S),
('Evidence', 'lot-measured street rows; the known-defects entries (19 drafted)', P+'testkit/src/metrics/', 'M0.md 4b; W86, K5, K20, K33; J828 (7)', S),
('Evidence', 'the straight-first bend run under the parity preset', 'plat/bench/src/bentcut/', 'M0-b-05 notes 39; C-0432', S),
('Evidence', 'the nightly timing contents, in-browser re-measure, the scan inside the PR budget, the per-stage stamp', 'plat/bench/src/tiers/', 'M0.md 4b; W70, W80, W82, K21, K23-K26, K35, S1; Q170, Q172', S),
('Evidence', "the package and lint rules extended to M1's packages; the port's key scan; labels and render in the digest closure", 'plat/tools/lint/', 'W29, W30, W94, K36', G),
('Evidence', "S11's bar on real plots with the frontage-band intersection", P+'testkit/src/', 'K29, K31; C-0098, C-0107', S),
('Evidence', "the parity preset's step blend at each cut, and the full granularity law", P+'tables/', 'W34, K1, K50, K45; compounding gap 13', G),
('Evidence', "S8's reworked inside (plan first, write once) reaches M1 through its records only; its time budget may be re-declared after the reference-machine run", 'plat/bench/src/timing/', 'J824, J831, J558; Q120, Q128', G),
('Evidence', 'the dossier port in the tests only, with the frozen fixtures', P+'model/src/identity/', 'ARCHITECTURE 16 M1; K36; C-0194 (3)', L),
('Evidence', 'the open design findings touching raised ways, the switch list and derived fixtures', 'plat/docs/build/open-design-findings.md', 'open-design-findings.md (12 rows)', L),
('API pass, added 2026-12-22 (J836)', "a kernel-only subpath of the test kit (@plat/testkit/kernel), so a kernel bench loads no town code: a public-API addition", P+'testkit/src/index.ts', 'L15 (N-5 (b)); KI-9; J263, J836', S),
('Added 2026-12-22 (J839)', "one work law over both rungs of the block edge: a first rung's charged work must not exhaust a batch the construction alone would commit", P+'tables/src/workLimits/', "round 2B's binding, amendment draft 5 (4); item 989", G),
('Added 2026-12-22 (J839)', "the order in which districts commit: all of a district's kerb reads before any neighbour's commit on a shared seam, or the dependence declared", P+'layout/src/pipeline/', "round 2B's binding, amendment draft 5 (5)", G),
('Added 2026-12-22 (J839)', "the shape of the furnishing record settled in the document schema (the tier field, the semantic glyph key); the rows come much later", P+'model/src/schema/', 'Q121; J592', L),
('Added 2026-12-22 (managing seat, 19:43Z)', "when a fixture's frame first passes 8 km: measure the perimeter's sum check again (its pieces grow with the length of one straight ring edge: past about 8 km a fast edge falls to the next rung, past about 32 km an overlay edge could be refused for work); the way out is to split the ring edge before the check, or to raise the budget", P+'layout/src/districts/perimeter.ts', 'M0-e-04 notes N-s5c-4', G),
]
CLOSED = {'H-025': 'done in M0: counted by M0-a-09 S22, a count above zero is a fix line of S23', 'H-054': 'done in M0: the managing seat regenerates the appendix (J839)'}
CM = [
('identity','address ids and Identity: kind:token, parent a field, no stored seeds; the document segment'),
('identity','the lineage key, each stage\'s derivation unit, generated tokens, the collision rule'),
('identity','the random engine and key layout; append-only stage and concern ids; ordering rules'),
('identity','the kernel orderings the goldens freeze (tie-breaks, op order, insertion rules, split order, bands, levels, ranks, counts, leaves, snapshot block)'),
('identity','the engine choice settled before the first golden'),
('identity','part counters, the canonical field list, the document namespace'),
('records','the entity record anatomy, digest membership, the registry\'s columns, the digest byte layout'),
('records','ContextVector, Allocation, Plot, District with SeamContract, Reservation, Way, Building, height datum, classes, walls, terrain, water knots, households, lifecycle, naming, rungs, load steps'),
('records','the recipe, the table cell schema, slices, table and pack pins'),
('records','the staged fields filled; datumOf, waterTableCm, one s1(); K12 before reason records persist; K10 and K14'),
('records','label records, zoom stops, quarter tree, naming contract, roster ordinals, person keys, style schema, display-list columns, render keys, export identities, the three formats'),
('pipeline','the stage registry, the order, the level-write rule, the batch structure'),
('pipeline','the identity scheme of every stage'),
('pipeline','the records one stage writes and later stages read'),
('pipeline','the laziness contract, the eager first map, merge order, hinterland unit, shared-edge bands'),
('pipeline','S3 as one construction, trace before growth, and the hard rows later stages rest on'),
('pipeline','the division of labour between S5c and S8 as the fusion gate re-gates it'),
('pipeline','ladder keying, the tiers, the report fields the acceptance reads'),
('pipeline','the work-limit law form'),
('pipeline','the slots M1 fixes for M2b (two-pass fields, FieldBands, block interior, reach, exposure, PlacementSolver, band ids)'),
('evidence','the golden suite, the stage split, the three records, the store layout, the version stamp, the frozen view'),
('evidence','the determinism contracts and the closed set of model inputs'),
('evidence','the invariant contract, the named base invariants, the evidence keys'),
('evidence','coefficients, baseline, parity and metric schemas, D-5 formulas, cell format, presets, registry, off-forms, port, package chain, API reservations, Part II hooks'),
('evidence','the performance substrate: linear per building, O(touched) batches, first-map contract'),
('evidence','the stand-ins replaced before the first golden'),
('evidence','the section 5 gaps that fall in M1 settled'),
]
GAP = ['persisted stage rank versus append-only stage id','the op-kind rank behind the canonical op order','work-count identity for optimisations','the transient arena\'s milestone','clear regions used before their fixtures','the canonical-form list is stale','gate rows M12 and M13 without evidence','registries lack the world\'s and sites\' ids','the knowledge filter lands after the content','the in-page API has no version axis','GeoJSON\'s milestone tag','JSON plan blocks not reproducible','milestone conflicts (S12, granularity law, roofs, New random)','the rebind radius borrows the anchor radii','an additive schema change is an output shift','clone keeps the namespace','Assignment.placed at replay','upgrade hand-offs under a later version','water-gate ids across enceintes','the window between M2a and M3a','four fallbacks that move output or format','stage timings inside the core statistics record','the hydrology move','TradeFlow in the default preset; the frame cap','S10b at M1','hidden-share weights fitted at M1','secondary markets\' seeds','which batch rolls back on a stage-end hard row','arena part numbers in stage order','bands under a flat field','harbour, bridges, canals split']
rows = [dict(id=f'H-{i:03d}', group=g, what=w, where=p, source=s, cheapUntil=c) for i,(g,w,p,s,c) in enumerate(H,1)]
cm = [dict(id=f'CM-{i:02d}', group=g, what=w, source='COMPOUNDING-MAP 3.1') for i,(g,w) in enumerate(CM,1)]
gp = [dict(id=f'GAP-{i:02d}', what=w, source=f'COMPOUNDING-MAP 5 item {i}') for i,w in enumerate(GAP,1)]
bad = [r['where'] for r in rows if not os.path.exists(os.path.join(R, r['where']))]
assert not bad, bad
for r in rows:
    if r['id'] in CLOSED: r['closed'] = CLOSED[r['id']]
json.dump(dict(date='2026-12-22', handdowns=rows, compounding=cm, gaps=gp), open(F+'/handdowns-2026-12-22.json','w'), indent=1, ensure_ascii=False)
o = ['# What M0 hands down to M1 (2026-12-22)','',
"*Child FB, session side; read on the design branch at e98eed5d. One row per duty, in our own words. It refreshes `m0-deferrals.md` (October), whose W, K and S numbers the source column keeps; Q and L are rows of the fix queue, KI of the known issues, J of the progress record, C of `choices.md`. Written by `tools/build_handdowns.py`; the JSON twin is what the validator reads. Every path was checked to exist; what a row says of the code was read in the rows it cites, and in the code only for the `notBuilt('M1')` sites, `staged.ts` and the gate file.*",'',
f'{len(rows)} duties ({len(CLOSED)} of them closed since: done in M0), {len(cm)} compounding entries, {len(gp)} gaps. "Cheap until" is the moment after which a fix costs a declared shift or breaks something kept.','']
g0=None
for r in rows:
    if r['group']!=g0:
        g0=r['group']; o += [f'## {g0}','','| id | duty | where | source | cheap until |','|---|---|---|---|---|']
        first=True
    o.append(f"| {r['id']} | {'**CLOSED, ' + r['closed'] + '.** ' if r.get('closed') else ''}{r['what']} | `{r['where']}` | {r['source']} | {r['cheapUntil']} |")
    n=rows.index(r)+1
    if n==len(rows) or rows[n]['group']!=g0: o.append('')
o += ['## The compounding map, section 3.1: settled and hardened inside M1','','| id | group | entry |','|---|---|---|']+[f"| {r['id']} | {r['group']} | {r['what']} |" for r in cm]+['']
o += ['## The compounding map, section 5: each decided in M1','','| id | gap |','|---|---|']+[f"| {r['id']} | {r['what']} |" for r in gp]+['']
o += ['## What M1 rests on without owning','',"- S8, S5 and S4 are being reworked inside (J824, J831): M1 reads their records and contracts, never their inside.","- Nine M0 items have no landed record today: the two timing items, the exit record and its addendum, the two bent-cut and two fusion follow-ups that read the crossed numbers, and the deny-list run. M1 re-reads each when it lands.","- M-1's numbers, faces, deny-list and digest are in `plat/` (J828). Still outside: the panel's capture record, the palette's corpus targets and the frozen dossier fixtures.",'']
open(F+'/handdowns-2026-12-22.md','w').write('\n'.join(o))
print(len(rows),len(cm),len(gp))
