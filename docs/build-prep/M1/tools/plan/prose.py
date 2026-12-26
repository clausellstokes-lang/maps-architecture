BEFORE = {
 'M1-port-06': 'the manifest type, the bench and the standalone arm (M1-port-05) on made-up dossiers',
 'M1-fonts-01': 'the metrics reader and the outline writer on a test face; the name-table check on a fixture',
 'M1-rig-12': 'every product-side bar of W2 runs inside plat/',
 'M1-time-07': 'every harness (M1-time-02 to M1-time-06), run contended and never read as a verdict',
 'M1-par-01': 'the walled share and ribbon share, and the report on every row that needs no histogram',
 'M1-dfive-01': 'seeds, blind renders and the engine (M1-rig-09); the record as provisional',
 'M1-det-02': 'the town table, the Node x86 leg and the planted difference; a leg this container cannot run is named as blocked',
 'M1-gold-03': 'every other line of its gate list',
 'M1-exit-02': 'the folder, every command run once, the empty result slots',
}

TEXT = r'''# M1, a viewable town: the build spec at plan level

*Planning seat of milestone M1, 2026-12-22. Implementer side, clean room: read were `docs/ARCHITECTURE.md` (by section), `docs/volumes/` (INDEX and the cited sections), `plat/` and `docs/build-prep/M1/`; nothing else. No git command was run. The authority is `M1-index.json`. Every table of this file, the figures, the longest chain and every wave number are printed from it by `tools/plan/build_md.py`, so they agree with it; the sentences are written by hand. `tools/validate.py --full` prints 0 red on the index and the items. The design is a reference, not a contract: where it is open or says two things this spec decides, writes a row in `choices-M1.md`, and adds no design. Each item is written out in full in `work/<group>.json`; a build seat reads its one item there (`tools/show_item.py <id>` prints it with everything it carries). This file fixes what the items are, what each owns, and in what order they can start. Four readers checked the plan on 2026-12-22; their findings and the answers are in `check/`. A review of 2026-12-23 wrote 93 corrections (`docs/validation/m1-plan-review-2026-12-23/`); they are worked into the items and into this file.*

**The figures.** {{N}} items, {{H}} hours of sittings, {{NW}} waves. The first picture is in wave {{PICW}}, after a chain of {{PICH}} hours and {{NBEFOREPIC}} items. The first golden is in wave {{GOLDW}}, after a chain of {{GOLDH}} hours and {{NBEFOREGOLD}} items. {{NWAIT}} items wait for something from outside the project. {{NCM}} items carry a compounding id; what they build is hardened once for each compounding entry (section 7, rule 2). {{NVIS}} items change what the owner sees. {{NTAKES}} files are handed from one item to a later one.

## 1 Scope, and what is not M1's

**What M1 is** (section 16, the M1 row; section 1.1). A town the owner can look at beside the two references. In our words:

* The stages S0 to S11 and S13a run on one pipeline at TOWN, CITY and METROPOLIS, and S14 reads the finished town as its one view step. A stage that belongs to a later milestone is absent and leaves its neighbours unchanged.
* S0 expands a blueprint. S1 makes the site: coast, lakes, islands, delta, harbour candidates, bank classes, resources, geology, the oasis. S2 makes the roster. S3 sites the centre, plaza, precinct, gates, castle, inner moat and harbour as one construction. S4 and S5 lay the streets, each wall trace before its stage grows. S6 types districts. S7 builds wall strips, towers, gatehouses, gate plazas and the castle. S7b allocates. S8 infills, as M0 leaves it after its rebuild. S9 makes corridors and frontages. S10 cuts plots, S10b places classes plainly, S11 makes site plans, outlines and heights. S13a names things and gives labels their geometry. S14 writes the display list.
* Two more street presets, ringed and american, are built with the S5 seam (M1-C-0075). No control of the M1 panel asks for them; a blueprint in a test does.
* The `ink` look at the city and district bands on a Canvas2D tile pyramid, unlit. SVG and PNG export. Labels placed per zoom stop. Map furniture.
* The `.plat` document for generated towns: writer, reader, root check, frozen view of another version. Links marked preview. The report panel.
* The app shell (volume 9, AP1). The `plat` command. The dossier port, in the tests only.
* The evidence: B-CITY at three rungs, the golden suite with shift, cascade and milestone records, determinism on whole towns, the calibration rig of volume 12 (W2 and the M1 part of W7), B-ZOOM, the timing harnesses, the first D-5 run.
* The API pass: what the world, the sites and the later volumes need reserved before the first saved file and the first golden (gate rows K10, K12, K14, M1, M2, M4, M9, M12, M13; registry appends; reserved schema slots).
* The accounted last resort, before the first public preview.

**What the plan carries.** The scope file has 209 clauses; 189 stand and each is carried by at least one item. The hand-down file has 95 rows; two were closed in M0 on 2026-12-22, and each of the 93 open ones is carried or ruled out. All 27 compounding entries, all 31 gaps, all 67 owed shares and all 173 bars are carried or ruled out. The validator checks these counts on every run; if a file changes, a new row shows as one red line.

**Ruled out of M1** ({{NRULED}} entries; the reasons are also in the JSON):

{{RULED}}

**Not M1's by decision** (each has a choices row; section 9 lists them by milestone, and section 6 says what the owner will not see): the transient arena; all of S12, so no tree and no planting anywhere; the siting of farms, mills and quarries; the solver of S10b; compounds and the packer; roof forms; the full granularity law; the prosperity field's drivers; houses that step down a slope; doors; relief drawn on the map; harbour and bridge furniture; canals; outer moats; closing arcs on a barrier; the light pass and every shadow; path labels for ways; the knowledge filter; GeoJSON; New random; the records digest in the snapshot; METROPOLIS judged on population and degraded features.

**The line numbers.** `l.<n>` in an item, a clause, a share or a bar is a line of the design (`docs/ARCHITECTURE.md`, or the volume the item names) as it stood at commit 6789ae51 of 2026-10-31. The design has been edited since, so read the line in that version: `git show 6789ae51:docs/ARCHITECTURE.md`. After M0's last design edit one script moves every such number to the commit M1 is bound on, and that commit takes the place of this one here, in the README and at the head of what `tools/show_item.py` prints (`docs/validation/m1-plan-review-2026-12-23/index-edits/newline.py` maps one line).

**The eight groups.** One seat wrote out each, in `work/<group>.json`.

{{GROUPS}}

## 2 Packages and their dependency order

The order is section 14's, cut to the packages M1 has:

`kernel <- model <- tables <- {site, content} <- layout <- plots <- labels <- render <- export <- port <- api <- app`

`docs` reads `model` and `tables` only. `testkit` may import every package and is imported by nothing shipped. `bench` imports `testkit` and the packages. `render` never imports `layout`. `labels` never imports `render`: the two meet through `ObstacleSource` and `RoleIndex`, which `labels` declares and `render` implements. `port` imports `kernel`, `model`, `tables` and `content` (one more import, `edit`, exists from M2a). `world`, `buildings`, `edit`, `hood`, `under`, `sky`, `evolve`, `village`, `sim`, `clerk`, `cli` and `bridge-client` are not created at M1.

The last column is exact. It is the package's `dependencies` and its row of the lint's direction table, both written by M1-scaf-01.

| package | state | what M1 puts in it | imports (exactly) |
|---|---|---|---|
| @plat/kernel | M0 | registries appended, the commit record, decode under a key, loop routes, the score claim, RH32, Poisson, overlays, the unit frame and the pool | the vendored libraries only |
| @plat/model | M0 | every M1 record, the view vocabulary, reserved slots, the edit schema, Document and Recipe, the entity registry, factTier, zod schemas, the canonical form, chunks, reader, frozen view, derivation records, archive, controls, statistics | kernel; zod, cbor-x and the platform's gzip through one adapter file each |
| @plat/tables | M0 | the compiler and registry, the override layer, packs, presets, every authored row, the style sheets as data | kernel, model |
| @plat/site | M0 | coast, islands, lakes, delta, banks, harbour candidates, oasis, contours, S1 as one entry | kernel, model, tables |
| @plat/content | new | S2 roster and demand, households, the scores of relation, affinity and spread, S7b and S10a allocation, the naming engine, the culture key, the creation prefix | kernel, model, tables |
| @plat/layout | M0 | S0, S3 whole, S6 on M1 inputs, fields, S7, S7b claims, S9, crossings, TradeFlow, growth terms, seams, the stage table | kernel, model, tables, site, content |
| @plat/plots | new | S10 (0), the granularity law, S10, S10b, S11, the plots and buildings of reserved ground, the plots stage | kernel, model, tables, site, content, layout |
| @plat/labels | new | S13a names, spines, font metrics, S13b, the ladder, the job, furniture | kernel, model, tables, content, layout |
| @plat/render | new | S14, the sheet loader, programs, Canvas2D and SVG backends, the pyramid, the tile worker, the compositor, stamps, obstacles | kernel, model, tables, labels |
| @plat/export | new | SVG, PNG, text outlines, permalinks | kernel, model, tables, labels, render |
| @plat/port | new | the digest, one adapter, the binding table, the creation half | kernel, model, tables, content |
| @plat/api | new | the registration table and town runner, the worker host, the facade, view and query, the saved state, the pool, the exporter set, the last resort, the CLI | every package above |
| @plat/app | new | the shell of AP1 | model, tables, labels, render, export, api |
| @plat/docs | new | known-defects.json | model, tables |
| @plat/testkit | M0 | the tier switch, the one function that opens a browser, the rig, goldens, determinism, ladders, invariants, edge and property suites | every package; dev tools |
| @plat/bench | M0 | the picture, the town check, B-CITY, B-ZOOM, tiers, timing, refits, exit bars | testkit and the packages |

**Where a town is made.** `@plat/layout` cannot register the stages of `plots` or `labels`, which sit above it. So the one registration table of a whole town is `@plat/api`'s (`api/src/town`, item M1-town-01, wave {{w:M1-town-01}}): it calls layout's `registerTown`, then registers the plots and labels slots, and names S14 as its view step (M1-C-0066). `generateTown` is what the worker host, the CLI and every harness call; `generateTownPooled` runs the same stages and hands the districts to the pool (M1-C-0065, wired by M1-host-10). A harness never builds its own pipeline.

## 3 The contracts between the packages

A contract item lands types and stubs only. A stub refuses by name: `notBuilt('M1:<item id>')`. A writer and a reader are then built side by side from the contract and its fixtures, without each other's code. There are two contract waves, because a package contract needs the model's new record types to compile: wave {{w:M1-con-01}} lands the model-side contracts and the table contract (and the render and export interfaces with them, so the picture is not delayed), wave {{w:M1-con-07}} the package contracts. The growth terms are a thirteenth contract, inside layout, in wave {{w:M1-net-03}}.

{{CONTRACTS}}

**Rules of a contract.**

1. **One home for a stub** (M1-C-0064). The contract item writes the type files in its `contract` folder. Every stub, a stage slot's body or a function, stands in a file of its own there: `contract/stubs/<name>.ts`. The lists (the slot lists of layout, plots and labels, `EMITTERS` of render, the sources of the tables) import the stub files. The item that fills a stub takes that one file over: the index names it in `takesOver`, and the file then re-exports the body from the filler's own folder under the same name. So a package exports one binding of each name, the barrel needs no edit, and no item writes in another's folder.
2. **A stage is a slot**: a named export `(stage, inputsOf, lineage unit, op form, data keys)`. The tables in layout and api walk the slots. A slot that still holds a stub is absent. So a stage shows in the town the day its owner lands, with no edit to a table. For S1, S3 and S6, whose M0 stage exists, an absent slot takes the M0 row until its owner lands (M1-lay-01). The M0 row of S3 knows the CITY frame alone. S14 is no slot: it is the view step of the town table. The seven emitters of the display list follow the same rule: one that is still a stub is skipped and named.
3. **Data files.** M1-con-06 writes every new M1 data file as an empty source and holds the one static import list. The item that authors a file takes it over. The thirteen data files of M0 go through the cell pass of M1-tab-03 first; an item that rewrites one takes it over from there. No author adds a file to a list.
4. **Forward names.** The wave-{{w:M1-con-01}} model contracts name each other's types. The scaffold writes each such name once, in `model/src/forward/<item>.ts`. A contract item takes its own file over and empties it when it lands the real names.
5. Each side pins the contract with a test (section 7). A contract test holds for a stub and for a filled slot.
6. A contract changes only by a fix round on the contract item, with a choices row; both sides' contract tests run again.

## 4 The item index, by wave

*Printed from `M1-index.json`. `out`: `moves` means the item moves model output, placement digests or golden PNGs, so the first golden waits for it; `WAITS` means it waits for something from outside the project (section 11). `carries`: c = scope clauses, H = hand-down rows, CM = compounding entries, GAP = gaps, then shares and bars by id. Item ids drop the `M1-` prefix in the depends-on column. Three fields of the index are not printed here: `owns` (the files), `takesOver` (a file handed on from an earlier item, {{NTAKES}} in all) and `restates` (the M0 tests an item may change, named by {{NRESTATES}} items). Read them in the JSON or with `tools/show_item.py`. A fourth, `batch`, is printed under rule 15 of section 7.*
{{INDEX}}

## 5 The waves

An item's wave is one more than the highest wave of the items it depends on. A dependency is listed where the item needs the other's code to be built or tested, or takes a file over from it; where a contract and a fixture are enough, it depends on the contract. Up to twenty sessions run at once, so a wide wave takes more than one round; the column says how many.

{{WAVES}}

The longest chain is {{CHAIN}} hours over {{NCHAIN}} items: {{CHAINIDS}}. In words: the scaffold, the table contract, the table compiler, the roster, need propagation, the plots stage, assembly, the closed table, the one refit sitting, the work limits, the golden, the timing verdicts, the exit record.

The width is not the limit: {{ROUNDS}} rounds of twenty cover every wave. The count allows each item one sitting, one check and one landing, and no fix round, no hardening round and no wait. M0's items needed a median of four checks each (section 12). What sets the calendar is the chain, the checks between its links, and the three things the golden waits for (section 11).

**Order inside a wave.** Landings go in groups (section 7). An item starts when the items it depends on have landed, or when their first check has run and asks for no change of an interface. It then starts on a seed branch that holds their last build. It lands after them, and its closing check runs on the landed tree. M1-refit-01, M1-wl-01 and M1-gold-03 read landed towns only.

* Wave {{w:M1-scaf-01}}: M1-scaf-01, M1-scaf-04, M1-scaf-05 and M1-kern-00 stand side by side on disjoint files. The first three land before any item of wave {{w:M1-scaf-02}}, because every landing uses the tools of M1-scaf-04 and every check the command of M1-scaf-05. M1-kern-00 lands before M1-kern-02 and M1-pool-01.
* Wave {{w:M1-con-03}}: M1-con-03, M1-con-06 and M1-pic-00 first, then the rest. M1-con-06 uses a type of M1-con-02 and M1-con-04 one of M1-con-01, so those types are written before them. Of M1-con-06 and M1-tab-03 the second to land works on the landed data-folder test.
* Wave {{w:M1-ren-01}}: first what the picture needs: M1-lay-00, M1-ren-01, M1-ren-02, M1-ren-05, M1-ren-07, M1-ink-01, M1-con-11. M1-lay-00 first; M1-ren-01 may start beside it on viewFixture and lands after it.
* Wave {{w:M1-pic-01}}: M1-pic-01 first. Then what M1-town-01 depends on: M1-lay-01, M1-lay-02, M1-lay-03, M1-tab-02, M1-cre-01, M1-ren-10. Then M1-blu-01 and the parts of S1 that M1-site-06 joins: M1-site-01, M1-site-02, M1-site-03, M1-site-05.
* Wave {{w:M1-town-01}}: M1-town-01 first, so that every item after it files its pictures from the full table. Then M1-site-06, M1-sit-07, M1-wall-06, M1-name-02, M1-plot-11, M1-plot-12, and M1-fonts-01 as soon as the faces are in the tree.
* Wave {{w:M1-plot-10}}: M1-plot-10 first.
* Wave {{w:M1-refit-01}}: M1-refit-01 is the one refit sitting; M1-thr-01 reads after it (wave {{w:M1-thr-01}}). M1-city-05 makes its towns and pins its labour figures on the tree that holds the patch of that sitting. M1-wl-01 follows in wave {{w:M1-wl-01}}, last of the refits.

## 6 The first picture, and how it grows

**The path, item by item.** {{NBEFOREPIC}} items stand before M1-pic-01, in a chain of {{PICH}} hours. The path needs no font, nothing from outside the project and no later stage. It draws the stages as M0 closes with them.

**An early picture comes before it.** M1-pic-00 (wave {{w:M1-pic-00}}, after a chain of {{EARLYH}} hours) draws M0's town in plain tones, without the renderer: streets, blocks, walls, gates, the river and its bridges. The same item gives the one function that opens a browser, which the first picture and every later harness use.

| step | item | wave | what it adds to the path |
|---|---|---|---|
| 1 | M1-scaf-01 | {{w:M1-scaf-01}} | the packages `render`, `export` and `api`; `bench/src/picture` and `testkit/src/browser` with an empty index each; the row `picture` of `scripts/bench.mjs`, which names M1-pic-00 as its owner; `playwright-core` as a dependency of the bench; the script `picture` |
| 1 | M1-kern-00 | {{w:M1-kern-00}} | nothing drawn: M1-pool-01 stands on its unit frame |
| 2 | M1-pic-00 | {{w:M1-pic-00}} | the early picture, by the harness in `bench/src/picture`; `openChromium` in `testkit/src/browser`, the one function that opens a browser |
| 2 | M1-con-03 | {{w:M1-con-03}} | `TownView`, `MarkTable`, `DisplayList`, the seven emitter slots as stubs in `EMITTERS`, the sheet rows and slots, `Backend`, `Exporter` |
| 2 | M1-con-06 | {{w:M1-con-06}} | the table contract with `STYLE_SOURCES`; `ink.city.json` as an empty source that M1-ink-01 takes over |
| 2 | M1-kern-05 | {{w:M1-kern-05}} | RH32 for the render keys |
| 2 | M1-con-01, M1-con-02, M1-con-04, M1-con-05, M1-pool-01 | {{w:M1-con-01}} | nothing drawn: M1-ren-07 needs the types of M1-con-02 to compile, and M1-con-11 those of the other four |
| 3 | M1-lay-00 | {{w:M1-lay-00}} | `townViewOf`: the pipeline model of the M0 stages read as a `TownView`; a missing key is an empty list |
| 3 | M1-ren-01 | {{w:M1-ren-01}} | S14's core and the base emitter: water faces, block ground, way casings and bodies, the river, bridges, the curtain, gates |
| 3 | M1-ren-02 | {{w:M1-ren-02}} | the sheet loader and slot resolution |
| 3 | M1-ink-01 | {{w:M1-ink-01}} | the ink city sheet; its nine slots 1, 2, 3, 5, 6, 7, 14, 18 and 19 are written first |
| 3 | M1-ren-05 | {{w:M1-ren-05}} | the SVG backend |
| 3 | M1-ren-07 | {{w:M1-ren-07}} | `massesOf`, the closing of footprints that the SVG writer is handed; it has nothing to close until plots exist |
| 3 | M1-con-11 | {{w:M1-con-11}} | `generateTown` as a stub, so the tool can take the full table the day it exists |
| 4 | **M1-pic-01** | {{w:M1-pic-01}} | `corepack pnpm bench -- picture` (also `corepack pnpm picture`), the harness of M1-pic-00 taken over: while `generateTown` is a stub it runs M0's base run, S1, S3, S4, S5, S6 and S8, on the flat fixture blueprint or its river variant at CITY, reads it through `townViewOf`, builds the list, resolves the slots, writes the SVG and rasters a PNG through `openChromium` of M1-pic-00 |

**What the first picture shows.** Two pictures: the flat CITY of seed 101 and the river CITY of seed 303 (at seed 101 the river runs outside the frame). Streets as paper between toned blocks and the wall line with gaps at its gates; in the second, the river with its bridge. Marks stand in seven slots (3, 5, 6, 7, 14, 18, 19) over the pair. Slot 1 is the paper. Slot 2, still water and sea, stays empty, because no M0 site makes either. A caption strip names seed, rung, water, band, the path taken and the absent emitters. Without an installed browser the tool keeps the SVG and ends with exit code 3.

**What it lacks.** Buildings, plots, towers, the castle, names, a coast, a lake, and the rungs TOWN and METROPOLIS.

**How the rest gets into it.** The tool is not edited again. Until M1-town-01 lands (wave {{w:M1-town-01}}) it can only draw M0's base run of the two fixture towns. So it shows a part built in wave {{w:M1-pic-01}} only where that part changes a folder the base run already calls. A part that fills a new slot, and anything that needs a coast, a castle or another rung, is in no town picture before M1-town-01. Its seat files what its item names (a fixture, a sheet, a CITY picture), and its picture bar names the item it waits for. From M1-town-01 on the tool calls `generateTown`, and each stage is in the picture the day its slot is filled. Each row names the item that files the re-drawn picture:

| what appears | built by | drawn by | the item that re-draws the picture | wave |
|---|---|---|---|---|
| the town drawn from the full table; until S3 is whole, a CITY | M1-lay-01, M1-lay-02 | the emitters as they are | M1-town-01 | {{w:M1-town-01}} |
| coast, lakes, islands, delta, the oasis pond | M1-site-01 to M1-site-05, joined by M1-site-06 (wave {{w:M1-site-06}}) | M1-ren-06 (shores, water kinds) | M1-site-06, once M1-town-01 has landed | {{w:M1-town-01}} |
| walls as strips, towers, gatehouses, gate plazas, the castle | M1-wall-01 to M1-wall-04 | M1-ren-06 | M1-wall-06 | {{w:M1-wall-06}} |
| castle site, plaza, precinct, inner moat, harbour basin and its road; TOWN and METROPOLIS, frames that are not square | M1-sit-01 to M1-sit-06, M1-sit-08; the frames by M1-blu-01 (wave {{w:M1-blu-01}}) | the base emitter and M1-ren-06 | M1-sit-07 | {{w:M1-sit-07}} |
| names of districts, quarters, water, landmarks, gates, in the browser's serif face | M1-name-01, M1-label-01 | M1-ren-09 | M1-name-02 | {{w:M1-name-02}} |
| the same names in the shipped faces | M1-label-02 | M1-ren-09 | M1-fonts-01 (waits for the font files) | {{w:M1-fonts-01}} |
| streets from gate plazas, on slopes, over bridges | M1-net-01, M1-net-03, M1-net-09 | the base emitter | M1-net-04 | {{w:M1-net-04}} |
| plots and building masses; the keep, the temple or cathedral and the large institutions on their reserved ground | M1-plot-01 to M1-plot-09, M1-plot-11, M1-plot-12 | M1-ren-07 | M1-plot-10 | {{w:M1-plot-10}} |
| scale bar, compass, title and legend in an exported SVG or PNG | M1-label-05 (wave {{w:M1-label-05}}) | M1-ren-09 | M1-host-09 | {{w:M1-host-09}} |
| the same furniture on the screen, with three switches | M1-label-05 | the app | M1-app-12 | {{w:M1-app-12}} |
| the whole CITY, twelve seeds; four of them at the district band, single buildings with outlines | every stage | every emitter; the district band by M1-ren-10 (wave {{w:M1-ren-10}}) | M1-town-02 | {{w:M1-town-02}} |
| three rungs by four water settings | every stage | every emitter | M1-town-03 | {{w:M1-town-03}} |
| the town of the first golden | the S4 and S5 seams and the later wall rungs added | every emitter | M1-town-04 | {{w:M1-town-04}} |

The bench picture itself carries the title row only. Scale bar, compass and legend are in the exports and on the screen, not in the pictures of the check protocol.

**Every item that changes the picture**, with what the owner sees because of it. The wave is the wave the item lands in. The third column says what the item adds to the picture, not that it shows on the day the item lands: what a wave-{{w:M1-ren-01}} or wave-{{w:M1-pic-01}} item adds is seen in a town once M1-town-01 and its stage's integration item have landed, as the table above says.

{{VISIBLE}}

**Who re-draws.** The picture tool is one tool and is not edited when a stage lands. Every item in the table above runs it when it lands and files the PNGs (section 7, rule 4). The three full re-draws are M1-town-02 (a CITY on twelve seeds, 16 pictures), M1-town-03 (three rungs by four water settings, 42 pictures) and M1-town-04 (the town before the refits, 36 pictures). When M1-refit-01 or M1-wl-01 moves a cell, M1-wl-01 draws those 36 again (wave {{w:M1-wl-01}}). Names appear in the browser's serif face until M1-fonts-01 puts the label faces in the tree; the tool marks such a picture *provisional face* in its caption and its file name.

**What the owner will not see at M1** (decided; the owner rows are in section 10):

* No fields, woods or greens outside the built edge, and no tree, planting or park inside the walls either (M1-C-0002, M1-C-0082).
* No farm, mill or quarry outside the town. They are counted in the report and never sited.
* No relief. Contours, hachures and hillshade are M2b, so a hilly town looks flat. Only the streets, the water and the castle's place answer to the ground (M1-C-0088).
* No rich and no poor quarter. The field is flat, so every plot has one width and depth band and one house size by value; blocks, courts and back lanes even out too (M1-C-0014, M1-C-0069). Towns are more uniform than M0's pictures.
* No joined plots, no extra alleys and no empty lots (M1-C-0015).
* Each trade goes to a quarter that suits it. Inside the quarter plots are given by hard rows and capacity alone, so a tannery can still have homes next door (M1-C-0009).
* No roof forms: every building is one flat rectangle (M1-C-0004). A house on a steep slope stays in one piece (M1-C-0093). No doors and no entrance ticks (M1-C-0091).
* No wall or fence between the yards of row houses, only at their rear (M1-C-0087).
* No shadows and no light.
* One market, on the main plaza (M1-C-0090). No canals. A moat round the first wall only. No wall that ends on a cliff (M1-C-0061).
* Walls of one kind: round towers at every outward bend, beside every gate, on both banks where a river passes and along the straight lengths, 35 m apart at most, and one moat width for each size. The keep is square, oblong or eight-sided by the weights of the size. Wall kinds by era are M2b (M1-C-0070).
* No harbour or bridge furniture: no moles, quays or piers.
* No street names on the map. The names are written and not drawn.
* One region's way of building, western Europe (M1-C-0016).
* Two of the twelve basic controls, wealth and greenery, are drawn disabled, with the reason (M1-C-0089).
* METROPOLIS is drawn and run, and not judged on population or on degraded features (M1-C-0074).
* Every link and saved file is marked preview: a later version may draw the same town differently (M1-C-0019).

## 7 The check protocol: what M1 adds

These rules are in force; where `plat/docs/build/M0.md` section 3 says otherwise, they hold. (1) The builder checks their own work before they hand it in and files the list. (2) The first check is the full one. The second closes the item: a new finding fails it only if it is a blocker (a gate that exits non-zero, a missing interface or test id, an undeclared stub, a wrong result, a refusal of lawful input, a town that differs between two runs, a clean-room breach, a path outside plat/). (3) When a fix only adds tests, the re-check plants the named faults again and searches for nothing new. (4) At most two more fix rounds; then the managing seat rules. (5) Test runs: the item's own tests at full size, the related tests at 1 000 seeds, the whole suite only at the end of the milestone. (6) Tests that read source files from disk are run by name. (7) The content scan runs before the hand-in and at the landing. (8) Landings go in groups; each group gets one gate on the merged tree: install, lint, build, content scan, the related tests at 1 000 seeds and the tests that read sources from disk, read against the one list of declared reds. An item without a compounding id takes one full check, one closing check and at most one more fix round; what is left and fails safely is a row in M1-known-issues.md; a blocker still blocks; in doubt, treat the item as compounding.

As in M0: read the brief and the code, attribute files by the landed record without git, run the gates as `corepack pnpm ...`, the checklist, the verdict in `plat/docs/build/checks/<item id>.md`, an item landed only on a pass, a fix round under `<lane>-fix<n>`. The landing tools read the M1 plan from M1-scaf-04 on (`plat/docs/build/M1-work.json`, the index and the items in one file). Tests that read `@plat/testkit` lie under `plat/packages/testkit/test/<package>/<folder>/` (C-0122); bench tests under `plat/bench/test/<harness>/` (C-0114). M1 adds fifteen rules.

1. **Contract tests on both sides.** A writer's item has a test that its output satisfies the contract on the contract's fixtures. A reader's item has a test that runs on the contract's fixtures alone, never on the writer's code. Both stay in the PR tier. The checker of a contract item compiles one writer stub and one reader stub against it and quotes `tsc -b`. The builder files one row for each test that holds a promise before they hand in: the promise, the test, and a small break in the source that must turn it red (`plat/docs/build/breaks/<item id>.json`). `corepack pnpm breaks -- <item id>` of M1-scaf-05 makes each break in a copy of the tree and prints the table. The checker first writes down their own breaks, then runs the file, then adds theirs.
2. **The compounding hardening.** An item that carries a CM id pins its piece in a contract test: names, order, bytes, check vectors. One hardening round for each compounding entry, when the last item that builds a part of it before M1-gold-03 has landed (for CM-21 that is M1-gold-01; CM-27 gets no round, M1-hard-04 judges it): {{HROUNDS}} rounds. An independent seat runs it, neither author nor checker. It attacks the pinned contract with inputs the author did not write: permutation, renumbering, pool sizes 0 to 3, reopening, field-by-field mutation, fuzz. Its findings go back as a fix round. A second round only when the first found a blocker. What is open after that is a queue row; the golden waits for the rows that are blockers. A closing check that passes on the evidence is the closing PASS, written to `plat/docs/build/hardening/M1/<item id>.md` under the id of the item that completed the entry; an item that completed several has one section for each. An item is landed on its closing check; the first golden waits for the closing PASS of each entry. Four closing passes on assembled towns, M1-hard-01 to M1-hard-04 (identity, records, pipeline, evidence), are items of the plan and come before the golden. They read the records of the rounds and do not repeat them. The compounding entries are the list in `handdowns-2026-12-22.json`.
3. **The registered-column check.** An item that adds a table column marked calibratable writes its register entry in its own file under `plat/calibration/register/`. The checker runs `corepack pnpm register:check` and quotes it. The command exists from wave {{w:M1-rig-08}} (M1-cli-01, M1-rig-07 and M1-rig-08); before that the checker reads the entry file by hand against the register form of M1-con-12, and M1-rig-08's check reads every entry when it lands.
4. **A screenshot for every item that changes the picture.** An item whose `visible` field is not empty, and any fix round that changes a drawn mark, runs `corepack pnpm picture` on the three fixed seeds (101, 202, 303; `--set`) at the rungs and water settings it touches and files the PNGs under `plat/docs/build/pictures/<item id>/`, beside the previous ones. An item that lands before the picture can show its work files them when its picture bar falls due (section 6). The checker opens them and writes in one line what it sees. The owner judges by eye, so the pictures are the first evidence, not an afterthought. The pictures of M1-pic-01, M1-town-02 and M1-town-03 go to the owner the day they land. Every harness opens its browser through openChromium of @plat/testkit. The caption and picture.json name the browser's version, and pixels are compared only between runs of one version. The pinned version stays for the cross-host runs. The items of waves {{w:M1-lay-00}} and {{w:M1-pic-01}} file with the tool of M1-pic-00. An item that fills a slot of the town table files the output of `towncheck --set` beside its pictures, once M1-inv-02 has landed (wave {{w:M1-inv-02}}). A count above that of the tree before it is a failing line. An item whose picture must show a river or a bridge files it at seed 303 and says so.
5. **The fail-safe-now rule** (clause 209). A throw, a silently wrong result or nondeterminism in the item's own code: no pass. If the checker shows that the same input fails on the tree without the item, it is a row in M1-known-issues.md with its repro, written the same day; the item that owns the code is fixed at once, and the finder's item can pass. M1-town-02, M1-town-03, M1-town-04 and M1-city-02, whose bars count faults in whole towns, still wait for the repair, and M1-gold-03 does not start while such a row is open. A refusal of lawful input is a fault like a throw (J264). A shortfall that already fails safely, a reported tier or the named refusal of something a later milestone builds, is a row in `plat/docs/build/M1-known-issues.md` with its repro, kept for M4. A checker never passes an item with a known throw of its own code.
6. **Stubs.** A stub is `notBuilt('M1:<item id>')` and is gone when its owner lands. A member of a later milestone refuses with that milestone's name. After M1-town-04 a search of the sources for an M1 stub finds none, and a stub in the town table is a registration error.
7. **Output movers.** An item marked `moves` lands before the first golden. After the golden only a declared repair of a fault moves output, with its shift record; no item of the plan does. A registry version that adds rows to standing towns moves the output version. A pre-decided fallback applied before the golden is named in the golden's record by its id; from the golden on it is a shift record (M1-C-0081).
8. **Waiting items.** An item with `waitsFor` is built and checked on fixtures as *built, verdict pending*; it is landed when what it waits for exists. A timing harness is checked as at M0: it exists, stamps its record, and refuses to gate on a contended result. A timing bar reads its budget from the bar table by name, because a budget may be re-declared after the reference-machine timing.
9. **Files.** The validator's rule is the rule: an item touches only the paths it owns. A file passes from one item to a later one only by a `takesOver` row of the index; the later item depends on the first, and the landing tool gives the file to the later item once that item has landed. What must be wired into a shared file belongs to a named item: the barrels, the direction rows and the bench manifest (M1-scaf-01), the lint index (M1-scaf-02), the table source list (M1-con-06), the emitter list (M1-con-03), the layout stage table (M1-lay-01), the town table (M1-town-01, closed by M1-town-04), the kernel stub table (M1-pool-02), the rig command table (M1-rig-07), the message catalogue (M1-cnt-11), the work-limit table (M1-wl-00, with the fitted values in a file M1-wl-01 takes over), the tier lists and the bar schedule (M1-tier-01), the staged-field list (M1-int-01). The scaffold creates the empty index of every new module folder, and five empty record files, for the items that then own them: the hand-over M0 used (C-0013), with no row. The records this protocol asks of an item stand under the item's own id and are in no `owns`: its check file, its file of planted breaks, its pictures folder, its hardening record, its landed record. A choices row is a permitted append, as at M0.
10. **An M0 test that goes red.** An item may restate an M0 test outside its owns only under a path of its `restates` list in the index, or with the owner's written agreement in the check file. The check file quotes the old assertion, the new one and the clause that asks for the change. Of two items of one wave that restate one file, the second to land works on the landed text. The `restates` lists were made by reading, and a trial of the scaffold found two tests no list named (`check/scaffold-probe.md`), so they will miss more. When an unlisted M0 test that no M1 item owns goes red only because it pins a list, a count or a text that the item's own clause changes, the seat may restate it with `corepack pnpm landed ... --restated <test file>`, quoted in the check file in the same way; the checker judges that the pin moved and not the promise behind it. A test whose promise breaks is a fault of the change. Two kernel lists that many items touch are read from one small file per item (`kernel/test/num/after-appendix-b/`, `kernel/test/facade-built/`), so no two sessions edit one list.
11. **A bar timed after another item.** An exit bar whose time reads `after <item>` is run by that item's seat when that item lands. It enters `M1_BAR_SCHEDULE` (M1-tier-01) under an id, with the item that runs it, so the exit record asks for it. The bars other items time after B-CITY-lite are the rows of `TOWN_READINGS` in M1-city-02, each with its number and its owner.
12. **A number of our own.** A number or a rule the design does not give is one choices row, grouped by table, marked OWNER when it changes the picture. The checker lists the item's own cells and their rows. M1-gold-03 does not take the golden while a cell of our own that moves output has no row. A seat appends its rows to `choices-M1.md` after the planning rows. Seats work at once and land one by one, so M0's id rule holds: read the last id just before appending, append in one write, and the later writer renumbers on a collision.
13. **Nightly sizes.** A test with a nightly size reads it through `tierSize` of `@plat/testkit` (M1-scaf-01), which reads the one switch `PLAT_TIER`. No other switch and no `*.nightly` file name exists. The nightly tier runs the package suites at that size (M1-tier-01), and the bar schedule fails a nightly bar whose test file never calls `tierSize`. The nightly tier runs on the build container; its legs on other machines run on the owner's Mac or a rented arm64 runner.
14. **The notes of a passed check.** Before an item lands, each note of its check ends in one of four ways, written in the check file. (a) Fixed now by the author: own files, text or tests only, at most an hour for all of them. (b) One line in the batch list of its package: the edit, the test that will hold it, the planted break. (c) Handed by id to the later item that takes the file over. (d) Closed, with the reason. A change of output or a new design is a queue row. No item gets a round of its own for notes. From wave 3 on, a package's list runs as one batch, one build and one check, each time the last item of a wave has landed. The record of the wave counts the open notes.
15. **Batches.** The index marks {{NBATCHED}} small items in {{NBATCHES}} batches (its field `batch`; the table below). One independent seat checks a batch in one sitting. It goes through every member's own check lines and writes one section and one verdict for each. A member that fails goes back alone; the others land. The related test run, and the test lines that read a sibling's rows, run once for the batch. J841 allows no batch for a change of output; one exception stands here: rows that no landed stage reads yet.

{{BATCHES}}

## 8 The scaffold delta (M1-scaf-01, with M1-scaf-02 to M1-scaf-05)

M0's scaffold stands (`M0.md` section 4). This is what changes. Nobody has to choose. M1-scaf-01 reads this section and the table of section 2 as its brief, and writes them into `plat/tools/scaffold/m1-workspace.json`, which its workspace test reads. Five items share the work:

| item | wave | what it does |
|---|---|---|
| M1-scaf-01 | {{w:M1-scaf-01}} | the nine packages, every barrel and module index, the root files, the direction rows, the forward names, the tier switch |
| M1-scaf-04 | {{w:M1-scaf-04}} | the landing tools read the M1 plan: `plat/tools/landed/` and `plat/docs/build/M1-work.json` |
| M1-scaf-05 | {{w:M1-scaf-05}} | the command for planted breaks: `plat/tools/breaks/` (section 7, rule 1) |
| M1-scaf-03 | {{w:M1-scaf-03}} | zod and cbor-x vendored, the three adapter files, the vendored scan, the notices |
| M1-scaf-02 | {{w:M1-scaf-02}} | the lint delta |

**Root files** (M1-scaf-01).

* `package.json`: description to M1. Scripts added: `plat` (`tsx --conditions=plat-source scripts/plat.mjs`), `picture` (`tsx --conditions=plat-source scripts/bench.mjs picture`), `register:check` (`... scripts/plat.mjs calibrate register --check`), `golden` (`... scripts/plat.mjs golden`), `breaks` (`node tools/breaks/breaks.mjs`), `app:dev` (`vite packages/app`), `app:build` (`vite build packages/app`). devDependencies added: `axe-core`, `pixelmatch`, `ssim.js`. Nothing else changes; `packageManager`, `engines` and every M0 pin stay.
* `pnpm-workspace.yaml`: unchanged (`packages/*`, `bench`, `vendor/*`).
* `tsconfig.json`: references added for `packages/{content,plots,labels,render,export,port,api,app,docs}` and each one's `test`, in the dependency order of section 2.
* `vitest.config.ts`: one `pkg(...)` project for each new package.
* `eslint.config.js`: the new packages parsed; browser globals allowed in `render`, `export`, `api` and `app` only.
* `scripts/build.mjs`: `tsc -b`, the library bundles per package, the app bundle and the CLI bundle; the debug switch's define is kept in the app bundle (hand-down H-072); `THIRD-PARTY-NOTICES.txt` is copied into every bundle. While the entry file of a bundle is missing (`packages/app/src/main.ts`, `packages/api/src/cli/main.ts`) the build skips that bundle and prints which it skipped, so `corepack pnpm build` is green from the first day. M1-cli-01 writes the CLI entry in wave {{w:M1-cli-01}}; M1-app-01 writes a first `main.ts` in wave {{w:M1-app-01}} and M1-app-10 takes it over.
* `scripts/bench.mjs`: one row per new harness, with its owner. `scripts/plat.mjs` is M1-cli-01's.
* `plat/goldens/README.md`, `plat/assets/README.md`, `plat/calibration/README.md`: the folder layouts (`goldens/{store,png,shifts,noop,parity,d5,milestones}`, `assets/{fonts,stamptiles}`, `calibration/register/<table>.json`). The first also says where the bytes of the golden live (M1-C-0102).
* `tools/lint/rules/dependency-direction.mjs` and `tools/lint/rules/shared.mjs`: `MAY_IMPORT` gets one row per new package, equal to its row of section 2, and `MODEL_PACKAGES` gains `content` and `plots`. The scaffold must write them, because the rule refuses every file of a package it does not know. M1-scaf-02 takes both files over.

**Third-party packages** (only from section 17.4).

| package | where | version | rule |
|---|---|---|---|
| `zod` | production, vendored to `plat/vendor/zod@<v>/` by M1-scaf-03, imported only by `packages/model/src/adapters/zod.ts` | the version the seat pins at the move | the latest stable release on the registry that day: no prerelease, MIT, no runtime dependency; exact pin; tarball integrity and file hashes in `vendor.lock.json`; a row in `kernel/vendor-audit.json`; scanned by the vendored scan |
| `cbor-x` | production, vendored to `plat/vendor/cbor-x@<v>/` by M1-scaf-03, imported only by `packages/model/src/adapters/cbor-x.ts` (the lint allows a library in the one file that bears its name) | the version the seat pins at the move | the same rule; its optional native companion is stripped from the vendored copy, so the production closure adds no package; a build the adapter does not reach is stripped on import |
| gzip and deflate | no library: the platform's streams, behind `packages/model/src/adapters/gzip.ts` (M1-scaf-03) | n/a | one adapter file; nothing hashes compressed bytes |
| `axe-core` | dev, testkit; pinned by M1-scaf-01 | pinned at the move | latest stable, MPL-2.0, a listed dev exception in `tools/notices/dev-exceptions.json` |
| `pixelmatch`, `ssim.js` | dev, bench (one adapter file each in `bench/src/bzoom`); pinned by M1-scaf-01 | pinned at the move | latest stable, ISC and MIT |
| `playwright-core` 1.60.0, `vite` 8.3.2, `vitest` 5.0.3, `typescript` 6.0.3, `esbuild` 0.28.2, `tsx` 4.23.15, `fast-check` 4.10.2 | as M0 pins them | unchanged | no upgrade inside M1 |
| `@napi-rs/canvas`, `earcut`, `rbush`, `d3-contour`, `@resvg/resvg-js` | not adopted at M1 | n/a | no M1 reader (choices row {{CSCAF}}) |

The index writes the two vendored folders as `zod@pinned` and `cbor-x@pinned`; the seat replaces `pinned` by the version. The seat writes each pinned version into a choices row with its integrity hash. `corepack pnpm vendor:verify`, `notices:check` and `lint` (licences) must be green. The test that pins the production closure names seven libraries in place of five.

**Every new package** has the same `package.json` fields as `@plat/layout` today: `name`, `version` 0.0.0, `private` true, `description`, `license` UNLICENSED, `type` module, `sideEffects` false, `exports` with the `plat-source`, `types` and `default` conditions, `files` [dist], and `dependencies` as `workspace:*` for exactly the packages of its row in section 2. Its `tsconfig.json` extends `../../tsconfig.base.json` with `rootDir` src, `outDir` dist/types/src, and one reference per dependency. Its `test/tsconfig.json` copies layout's: `types` [node], a reference to the package and to each of its dependencies. Its `test/scaffold/` holds one test that imports its own barrel. `lib` is the base's ES2022 for `content`, `plots`, `labels`, `port` and `docs`; `render`, `export` and `api` add `DOM`; `app` adds `DOM` and `DOM.Iterable`. `@plat/app` also has `index.html` and `vite.config.ts` (M1-app-01).

**Changes to the M0 packages' files** (all by M1-scaf-01, except the first).

* `@plat/model` gains the dependencies `zod` and `cbor-x` when M1-scaf-03 vendors them; that item takes `model/package.json`, the lock file and the notices over for it.
* `@plat/layout` gains `@plat/content`.
* `@plat/testkit` gains the nine new packages, the dev tool `axe-core`, and the subpath export `./kernel` (`src/kernel.ts`: the kernel-only part of the kit, so a kernel bench loads no town code, hand-down H-091).
* `@plat/bench` gains the nine new packages, `playwright-core`, `pixelmatch` and `ssim.js`.
* `DOM` is added to the `lib` of `testkit/test`, `bench` and `bench/test`, whose browser tests name `document` and the canvas. The lint still refuses DOM names in a model package.
* Each barrel gets one export line per new module folder. `model/src/records/index.ts` gets the lines for `buildings`, `people`, `relations`, `labels` and `reserved`, created empty.
* `model/src/adapters/`: `stub.ts` with `refuseStub(item, what)`, which throws `notBuilt('M1:<item>'): <what>` as an error of a class of its own, `NotBuiltError`, with the item's id, and a second class, `AbsentStageError`, which a stage table throws for a stage that is absent; and `index.ts`. The barrel test counts the folder `adapters` of `model` and of `port` as a module folder with its line, so their names leave the package.
* `model/src/forward/<item>.ts`, one file for each of M1-con-01 to M1-con-05, with the forward names of section 3 rule 4. `model/src/types/staged.ts` keeps its M0 alias `RaisedWayRecord`; M1-con-02 replaces it with the real record there.
* `testkit/src/tier/`: `tierSize({ pr, nightly })` and `TIER_VARIABLE = 'PLAT_TIER'` (section 7, rule 13); the subpath `./kernel` exports it too.
* `bench/manifest.json` classifies every new harness folder as `town`.

**Module folders.** The scaffold creates each with an `index.ts` that holds one comment line and `export {}`, its test folder with a `.gitkeep`, and the barrel line. The folder then belongs to the item in brackets. Where a folder is owned file by file, the bracket names the owner of its index and then the items that own other files in it. A stub of a contract is not here: it is a file of the `contract` folder (section 3, rule 1). Folders that exist today keep their place; the index says which item owns each.

{{MODS}}

**The lint delta** (M1-scaf-02, wave {{w:M1-scaf-02}}). The direction rows and `MODEL_PACKAGES` stand since the scaffold; this item takes the two rule files over and pins every forbidden pair of section 2. The digest closure is seeded with `labels/src`, and with the `render` and `export` folders whose output reaches a digest (`displaylist`, `emitbase`, `emitfort`, `emitshore`, `emitbuilt`, `emitlabels`, `obstacles` and `pyramid` of render, `permalink` of export). Two whole-tree checks join `corepack pnpm lint`: `units` and `port-keys`, each with a planted red fixture. The kernel-boundary lint gains the phrases of the last resort, read over `kernel/src` and `model/src`.

**Commands** (the only forms documented; all as `corepack pnpm ...`). M0's stay. Added:

* `plat <command>`. The product's commands are `generate` and `export` (M1-cli-01). The rig's are `measure`, `baselines check`, `baselines aggregate`, `parity`, `calibrate register`, `calibrate --trial`, `d5 seeds`, `d5 render`, `d5 verdict`, `golden take`, `golden check`, `golden re-sign`, `tables compile` and `scan` (M1-rig-07). A command whose module is not built answers `not built: <item>` with exit code 2. `plat export --format png` answers 2 at M1: a PNG is made in the browser.
* `picture --seed <n> --rung <TOWN|CITY|METROPOLIS> --water <none|coast|river|coast+river>`, with `--band <city|district>`, `--px <n>`, `--frame <town|bounds>` (the town by default), `--out <folder>` and `--set` for the three fixed seeds. It is the same harness as `bench -- picture`.
* `register:check`; `golden`; `breaks -- <item id>` (M1-scaf-05); `app:dev`; `app:build`; `bench -- <harness>` for each new harness, among them `bench -- towncheck --set`, the town check of M1-inv-02.

## 9 What is staged later, by milestone

| milestone | what M1 leaves to it | what M1 leaves in place for it |
|---|---|---|
| M-ENC (right after M1) | the transient arena: open, read-back, release | the stubs in the not-built register; B-CITY-lite, the register check, the view state, the pipeline |
| M2a | the fold of the log beyond the creation prefix; New random and Same kind, new seed; the records digest in the snapshot; load verification; selection; Assignment.placed at replay; the warp and rename forms of the pin fixture | the document format and reader; the creation prefix; `Assignment.state`; the edit schema with `verb` |
| M2b | S12a, S12b, S12c and the suburb regime, so every tree, green and field; the sites of farms, mills and quarries; the one placement solver with its relation and supply scores; compounds and the packer; roof forms; doors, entrance ticks and cellars; houses that step down a slope; the full granularity law; the field drivers (`fields.flat` set false) and the match of household band to plot band; live wealth and greenery controls; relief drawn: contours, hachures, hillshade; the water pull and wells; hidden-share weights and passages; N markets, the trade-convergence score, secondary markets; moles, quays, piers, the harbour mouth, quay and sea gates; bridge furniture; canals; closing arcs, stretch grades, the run condition; tower kinds, spacing and moat width by era; the light pass, `lit`, shadows; ink's close-up and building bands; path labels for ways; METROPOLIS tuned, and judged on population and degraded features (M1-C-0074); the MFCG-worst timing row as a gate; the full statbar engine | the `PlacementSolver` slot; `FieldBands` and the two-pass fields; the slope class table; `RoofSpec`; the absent S12 slots; `market.siting` portRef; the staged Enceinte fields; the era table shipped whole |
| M3a | outer moats; generated raised ways; the knowledge filter; GeoJSON; the `frozenImport` rebase; the public embedding API; the full pin engine; deck plots | the refusal by name; the records; the `knownTo` column; the metric file form; the frozen view |
| M3b | the choice of a town with more than one centre (M1-C-0099); the export dialog, VTT, the furniture tray, the ruler, the progress bar T119-3 with R12-32 as a gate | SVG and PNG exporters on the registry |
| M4 | output version 1; M1's known-issue rows | the `o0.<n>` stamps and the preview flag; `M1-known-issues.md` |
| M4b | the relation store's content | its schema, empty |
| M5 | S7c, S9b, the hood package; more culture rows; II.5 held again | the culture tables and key; SeamContract; the reserved ids |
| M6 and later | the sky, the underground tail, plans, epochs | part counters at 1; `Features.sewers`; geology and mining |
| M-W0h, M-W1, M-SITE | the carve delta map, water surfaces, groundwater; the world and site stages and their concern rows | the declared fields; the three readers; the appended stage ids; `SiteAnchor`, `WorldSite`, `ZDecl`, the namespace |
| M-CAL | the steeper slope rows; the register's measurements | the register entries; the slope multipliers M1-city-05 reports |

## 10 The open questions, each decided

**For the owner first.** These touch the owner's own words, what the owner will see, or money. The managing seat decides them (J854): each stands as recommended, the owner is told them in plain words and may overturn any. Only three things need the owner in person: a look of about fifteen minutes before the golden (M1-look-01), an hour for the blind comparison after it (M1-dfive-01), and their Mac twice, one evening before the golden (M1-det-02) and some hours near the end (M1-time-07, with M1-time-02 and M1-city-06). The plan is written on the recommended answers.

{{OWNER}}

**Decided by this seat and by the seats that wrote the items.** The full rows, with reason and test, are in `choices-M1.md`. The numbers of the rows do not move.

{{REST}}

## 11 What waits, row by row

M1 starts when M0 has closed: after the final report and the five runs against the reference data. The table holds only what comes from outside the project. Eight M0 items have no landed record today: M0-t-01, M0-t-02, M0-x-01, M0-x-03, M0-b-05a, M0-b-05b, M0-c-07a, M0-c-07b. They are those last steps of M0, and no item waits for them here.

{{WAITS}}

**What this means.** The first golden waits for {{NGOLDWAITS}} of these rows: the four font files (M1-fonts-01), which any seat may fetch now; the machine run (M1-det-02); and the palette verdict (M1-gold-03). Until the faces are in, assembly runs, the picture is whole but for the faces, and every bar that does not depend on them is judged. Among what stands still are the closing of the table (M1-town-04), the refit sitting, the first look, three of the four closing passes, the golden, and everything after it. The machine run holds up less: the last refit (M1-wl-01), the closing pass on evidence (M1-hard-04), the ledgers (M1-docs-02), the golden, and everything after it. The palette verdict holds up the golden alone, and what comes after it. {{NNEVER}} of the {{N}} items never wait for anything from outside the project, neither themselves nor through an item they depend on.

**What M0's last rounds still change.** Ten items own files that M0's last rounds change: M1-net-04, M1-net-05 and M1-net-10 (growth/, backbone/), M1-wall-01, M1-wall-04 and M1-wall-05 (enceinte/), M1-sit-07 (siting/), M1-dist-01 (districts/), M1-dist-02 (two files of infill/) and M1-site-06 (site/src/water/). Each is re-read against M0's last landing on its folder before its seat starts. The validator holds this list. Inside S8 M1 changes one reading and no more: M1-dist-02 lets its two readers take the shares a roster brings.

**Only if the managing seat lets items be built before M0 closes.** "M0 first" is the owner's own word (J237, J567). An early start needs a ruling of the managing seat, and the owner is told first (J854). These items then wait for M0:

| items | rest on |
|---|---|
| M1-net-04, M1-net-10 | M0-c-04 S7 and S8, M0-c-05 S8, the batches s5-speed-1 and s5-speed-2, M0-a-05 S22, and the one change of J848: every stored town root moves with it |
| M1-net-05 | M0-c-03 S5 and S6: both change backbone/, which this item owns |
| M1-wall-01, M1-wall-05 | M0-c-02 S9, the exact strips and the new line of the walls, as the one change of J848 leaves them: every stored town root moves with it |
| M1-wall-02, M1-wall-04, M1-wall-05 | M0-c-03 S6, after which the water gates of the first wall stand in the model's `gates` as those of the later walls do (Q275); M1-wall-02 also M0-c-02 S9, whose line has its points at most 70 m apart and none within 12 m of a bank point |
| M1-dist-02, M1-plot-02, M1-plot-10 | M0-b-03 S13, by which S8 reads a quarter by its place in the town's order (Q279, J866) |
| M1-city-04 | the runs of M0-b-05a, M0-b-05b and M0-c-07a |
| M1-city-05 | the runs of M0-c-07a and M0-c-07b |
| M1-city-06 | the timing of M0-t-01 |
| M1-time-08 | the runs of M0-b-05a and M0-c-07a, the timing of M0-t-01, and the one change of J848: every tier time rests on it, and every stored town root moves with it |
| M1-city-02, M1-tier-01, the refits (M1-refit-01, M1-wl-01), M1-gold-03, M1-time-06 | the one change of J848: every tier time rests on it, and every stored town root moves with it |

The one change of J848 is one landing of M0. It lays the back streets, the main roads and the walls anew, a single time, and makes the cutting of blocks fast. By the review's count of 2026-12-23, 63 of the 74 items of waves 0 to 2 as they stood then touch no file that an open M0 round still changes. M1-wl-00 is not one of them, and M1-scaf-01's edits of the kernel's API.md and its test are merged by hand after M0-a-06 S11.

Timing verdicts are read against the reference score of M0-t-01, which stands when M1 starts. If the reference-machine timing leads M0 to re-declare a budget, no M1 item changes: each timing item reads its budget from the bar table and its record names the row it read. A row that still waits at the exit is written *provisional-not-rated* with what is missing; a row that fails stops the exit (M1-C-0078).

## 12 The estimate, against section 16's 40.25 to 52.25 person-weeks

| line | hours | person-weeks at 40 h |
|---|---|---|
| the {{N}} sittings of this plan | {{H}} | {{PW}} |
| with one closing check an item, at a quarter of a sitting | | {{C125}} |
| the low end: fix and hardening rounds at a further fifth, the managing seat's landings and wave closes at a further tenth | | {{C155}} |
| measured on M0: the first loops (build, check, fix, re-check) | {{L1}} | {{P1}} |
| measured on M0: with one joint check for each group | {{L2}} | {{P2}} |
| measured on M0: if every later round of M0 is repeated | {{L3}} | {{P3}} |

**The three measured lines** are lane hours: the hours a seat was open, waits for test runs included. They are this plan's {{H}} hours times what M0 took for each hour of its estimate: {{R1}}, {{R2}} and {{R3}}, from the dated lines of `docs/lane-events.log` for 62 M0 items. Rules 2 and 14 decide between the second and the third. The ratios hold only if these hours are estimated on the scale of M0's.

**What the tree records about rounds.** M0's check files are in `plat/docs/build/checks/`. 63 M0 items have 305 of them: a median of 4 an item, 51 of the 63 with three or more, one with 21. So one check an item is the least that can happen, not the likely case.

**What rules 2 and 14 cost.** A later round of M0 took a median of 5.2 hours for build and check. At that price the hardening of rule 2 is {{HR1}} hours for one round on each of {{HROUNDS}} entries, and {{HR2}} for two. The batches of notes of rule 14 are {{NOTEB}} at most, one for each package of a wave from wave 3 on: {{NOTEH}} hours. Both come on top of the second measured line.

Read honestly: the sittings alone are at the bottom edge of the design's range. With one check an item they are near its top. The measured first loops end a little above that top. With joint checks the plan takes about one and a half times the top, and if M0's later rounds are repeated, about five times. The two prices, a quarter of a sitting for a check and a fifth for a fix round, are this seat's assumptions; in M0 a first check cost 0.70 to 0.74 of its first build and a fix 0.31 to 0.35. Section 16 prices two implementers and a verifier and does not say how many rounds it assumes. Its 9 to 12 person-weeks for M0 are an estimate too.

Where this plan is likely **low**:

* Content. Section 16 gives it 3 to 4 person-weeks; the {{NCONTENT}} content items here are {{CONTENT}} hours. Word lists and roster rows grow when they are scanned and played.
* The port. Section 16 gives 2.5 to 3 person-weeks; here {{PORT}} hours. The adapter was sized from the clause, not from every row of volume 8's field table.
* The shell. Section 16 gives 2 to 3 person-weeks; here {{APP}} hours with its rows.
* S3 and S5. S3 is built in six parts on fixtures and joined in one item; the join may send parts back. The S5 seam is two sittings on code that M0's last rounds change.
* The scaffold at 8 hours is at the limit, after two items were split off it.

Where it holds **more than the design's row names**: the API pass and the reserved slots ({{APIPASS}} hours), which came from the world and sites gate after section 16's row was written; four hardening closing passes ({{HARD}} hours) and the rounds behind them; the M0 bars run again on B-CITY.

The rig share is {{RIG}} hours against the design's 1.75 to 2.25 person-weeks: in range. Bars are {{BARS}} hours and timing {{TIMING}} hours.

**Calendar.** Closed wave by wave, the plan needs {{ROUNDS}} rounds of twenty seats, and its chain is {{CHAIN}} hours of sittings. With twenty seats the first loops take about 198 hours (one run in ten under 164, one in ten over 246); M0 ran 5.7 lanes at once on average, and at that width they take {{CAL}}. The first figure is a simulation of 1 200 runs on this index, each item at its hours times one of M0's measured first loops; with the start rule of section 5 it gives about 169 (138 to 213). The calendar is set by how fast one item is checked, fixed and landed, and by section 11's waits, not by the count of items.

**Machine hours.** Between the closed table (M1-town-04) and the golden many items read the same towns. These shared runs are about 5 300 whole towns: 1 200 in the refit sitting, 1 245 for the fit of the work limits, 2 400 in the one run on which M1-wl-01 reads the bars, and 432 for the golden, whose 144 towns are made three times. The review of 2026-12-23 had counted about 13 000, with 6 000 harbour towns among them; its corrections put the readers of whole towns on one run. Today S4, S5 and S8 alone take a median of 98.7 to 126.5 seconds for a CITY (`docs/validation/runs-seed-router-2026-12-22/README.md`). At that rate, with every town counted as a CITY, the shared runs cost 145 to 185 core hours, or 48 to 62 hours on one container with three workers. After the one change of J848 the same three stages are expected to take about 4 seconds for a flat town (`docs/validation/s5-s4-speed-2026-12-22/README.md`, section 7; measured apart, not yet in one run), which makes about 6 core hours. The golden also waits for runs that items make for themselves. The largest is the sweep of M1-ctl-02, read in the sitting of M1-wl-01: 3 150 towns for each continuous control that acts at M1. That is 86 to 111 core hours a control at today's rate and about 3.5 after the one change; how many controls it is, the list of M1-ctl-01 settles. Among the others are 12 000 harbour towns that stop after S4 (M1-harb-01), 2 400 towns of M1-host-07, 1 200 of M1-par-01, 1 000 of M1-city-05 and the ends of the population bands for M1-thr-01. The stages M1 adds come on top of all these figures.

**On the count.** The brief expected 110 to 170 items. This plan has {{N}}. No item may pass 8 hours and the sittings sum to {{H}} hours, so fewer than {{MINN}} items is not possible without under-stating hours. The check of 2026-12-22 added eleven items: six split off items that were too full, five for work no item held. The review of 2026-12-23 added eleven more: M1-kern-00, M1-scaf-05, M1-pic-00, M1-dist-05, M1-lay-04, M1-plot-12, M1-inv-02, M1-wl-03, M1-app-13, M1-refit-01 and M1-look-01. When the corrections were joined, one more was split off M1-dist-01, whose text had outgrown its hours: M1-dist-06.

## 13 Confirmed versus plausible

**CONFIRMED** (executed or read in place on 2026-12-22; the figures of the index and the folder of landed records again on 2026-12-23):

* `python3 docs/build-prep/M1/tools/validate.py --full` prints 0 red on `M1-index.json` and the eight work files: disjoint owns, no cycle, waves in order, every hand-over from an item the taker depends on, every clause, hand-down, compounding entry, gap, share and bar carried or ruled out, every output mover before the golden or declared, every written item with its sections, tests and bars, every name an item rests on existing or made by an item it depends on, every folder that an item owns or names existing or made by the plan, every M0 test that an item restates existing, no item but the nine of section 11 in a folder that M0's last rounds change.
* `python3 docs/build-prep/M1/tools/edges.py` prints 0: where the text or a test of an item names a table data file, or a file or folder of another item, that item comes first, or the tool's list gives the reason why no edge is needed. On the plan as it stood before the review the same tool names 43 missing edges.
* The tree: six packages and the bench exist with the module folders this plan names as M0's; `layout/src/pipeline/base.ts` is the one file that names every M0 stage and runs S1, S3, S4, S5, S6, S8; the lint's direction rule allows a library only in `adapters/<library>.ts`; `bench/manifest.json` must classify every bench folder; `Layer` has three values; the kernel's stub table holds the pool, the transient arena and `resolveVertexAt`; the landing tools read `M0-work.json` alone today.
* Eight M0 items have no landed record (the folder `plat/docs/build/landed/` was listed against `M0-work.json`).
* M0's check files: 305 for 63 items, median 4 (the folder `plat/docs/build/checks/` was counted).
* The first picture needs no font, nothing from outside the project and no later stage: the text of M1-pic-01 and of the items on its path was read, and `@plat/layout` exports `runBase`, `PipelineModel` and the two fixture blueprints today.
* The design's figures cited here were read in the scope file's clauses and in sections 14, 16 and 17.4.
* The four checks of 2026-12-22 (coverage, buildability, consistency, clean room) and their answers in `check/`; the review of 2026-12-23 with its evidence in `docs/validation/m1-plan-review-2026-12-23/`.

* The scaffold delta in miniature, tried on a scratch copy of the tree: install, `tsc -b` and lint exit 0 with nine empty packages and every new module folder; of the tests that pin a list, eight went red, and M1-scaf-01 restates each (`check/scaffold-probe.md`).
* One file per stub, re-exporting its filler's binding, compiles beside the filler's barrel line and runs; two bindings of one name fail (M1-C-0064).
* On 2026-12-22 `zod` 4.6.7 has no dependency and `cbor-x` 1.6.9 only an optional one, which the vendoring strips. Both are MIT.

**PLAUSIBLE** (reasoned, not executed):

* Every hour figure, and the totals of section 12 by name: {{PW}}, {{C125}} and {{C155}} person-weeks. The ratios behind {{P1}}, {{P2}} and {{P3}} are measured on M0; that they hold for M1 is a guess.
* Everything an item is said to do. No item of M1 is built, so each such sentence is a reading of the item's text, not of code.
* That a stub-tolerant table needs no change inside S4, S5 or S8. The slots wrap the stages M0 exports; this was read in `base.ts`'s header, not tried. M0's last rounds change those three stages, so what they export may change before M1 reads it.
* That S5's M1 terms can all sit behind one `GrowthTerms` interface with two wiring items. It rests on `LegalityRules` and `GrowthRules` being data today.
* That gate rows M12 and M13 pass on M0's code. If M13 fails, M1-net-05 grows.
* That six parts of S3 can be built on fixtures and joined in one sitting.
* That the render path can be built from the contract before the stages exist.
* That the scaffold holds with the libraries, axe-core and the forward names in it; the trial left them out.
* That the label faces can be fetched by a build seat.
* That S10b's M1 share, a plain placement by hard rows and capacity, is what clause 112 means. The scope file itself marks this reading plausible.
* That M1 passes the population bar on a flat field, within 5 % on 95 % of seeds. It rests on M1-C-0069: with one plot band a household of any band may take any plot.
* The M1 subset of the api facade; the reading that the world's and sites' concern rows are not appended at M1; T16-4's band of 0.10; the label count gate on the crossed rows; the chances of a one-click town (M1-C-0068). Each is a choices row.
* The hand-down file changed on 2026-12-22 (two rows closed, three added). The index follows it as of the last validator run. If it changes again, run the validator again.

**The clean-room scan.** `tools/scan_folder.mts` reads every string of `M1-work.json`, the index, the scope, the hand-downs and `exports.json`: 0 token, 0 colour and 0 file hits. It also counts some hundreds of three-word runs and list hits, which ordinary English prose makes in number; nobody has judged them one by one, and at their place under `plat/docs/build/` the product's own scan reads these files by their bytes only. `tools/snapshot.sh` is the managing seat's own script and is not part of what is handed on.

**The validator.** No rule of it was found wrong. The review of 2026-12-23 found two it lacked, and both stand now: which items may own a file in a folder that M0's last rounds change, and that a folder which an item owns or names, or an M0 test which it restates, is there or made by the plan. Three things it does not check and this plan keeps by hand: at most eight groups; at least 2 hours an item; and every sentence of this file.
'''
