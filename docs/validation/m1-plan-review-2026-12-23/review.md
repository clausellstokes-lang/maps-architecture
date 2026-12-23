# Review of M1's plan (docs/build-prep/M1)

*2026-12-23. Five readers, one refuter, one writer. The repository was only read. Evidence was checked at 0e7314eb (J854) and again at 4e0feb2e (M0-a-03 S2). Item ids are printed as in the plan; "l." is a line.*

117 findings came in. None fell whole; 45 stand as written and 72 stand changed. Findings that say the same are merged: **93 corrections, of them 11 blockers, 56 faults and 26 improvements.** corrections.json holds the same list in the same order.

**In short.** Keep the plan: its order is sound. But do not start it as written: eleven faults would stop a seat, empty a saved town or break a word given to the owner.

**What stands**

* The order: 245 items, 13 waves, no red line in the plan's own validator, the longest chain 93 hours.
* The names: no name that the plan takes from M0 has drifted. Every name on the road to the first picture exists or is made on that road.
* The design: of 40 passages drawn by lot 31 are kept whole, 7 lose something, 2 are twisted. Of 30 items drawn by lot 12 are clean, 9 lose something, 9 are twisted. So expect more small faults in the items that no reader read whole (up to about 100).
* The owner's words: two are broken, both blockers below (streets moved a second time, the mills). Kept are plot lines on hover, the silent safety net, ink first, their sitting, tablets and desktops only, and western Europe first.

**What must change before M1 starts** (the blockers)

1. The first picture cannot be filed: no browser is found where the seats build (PIC-02), its river town has no river in the frame and no bridge (PIC-01), the town view must give two answers that have no source (PIC-03), and one contract item cannot land over an M0 test (PIC-05).
2. A saved town would hold no streets, blocks, walls, gates or districts, and the bars that should see it are blind (PIC-04).
3. Two kernel steps cannot be built as written: the new role's number is taken (A2-01), and the overlay needs a door the kernel does not have (A2-02).
4. The map lacks its landmarks: nobody builds the keep, the temple by the square or a large institution (A5-F36). The mills follow the rule from before the owner's change (A2-03).
5. Two bars ask for exactly 0 where M0 itself has a bound (A2-04).
6. On a missed time the plan moves streets a second time. The owner allowed it once (OW-01).

Among the faults, take first those that are cheap now and dear later: the rules for checks (OW-09, A4-01, A4-09, A4-10), one sitting for all refits (A4-04), a look for the owner before the freeze (OW-02), and the missing edges (A4-07).

**What to do now, while M0 still runs**

1. One line in the brief of M0-c-02 S9, which is being drafted: the wall runs out to some river gates in a sharp point, and the street beside the gate cuts through it (PIC-08). The brief does not name it. If it is not cured in the one change, a later cure moves the walls a second time. **This is the most urgent line of the review.**
2. The same trap as OW-01 stands in M0: plat/bench/src/fusion/timing.ts l.20 and C-0080. Change both before M0-t-01 runs.
3. Two queue rows for the oddities of the first river pictures (PIC-24), and one line for M0-a-09 S23 (A2-13).
4. Three things need not wait for M1: the four font files, the tool for planted breaks (A4-12), and a page with M0's town for the owner (PIC-02, point 8).

**What must be re-read when M0 closes.** Section 3 has the table. Four rows weigh most: the one change (blocks cut in groups, walls laid anew, plot depths), the contracts round M0-a-06 S11, the districts round M0-e-04 S7, and the river's outline M0-e-03 S7, which may move the river out of the seeds chosen for the pictures.

**The plan with everything applied** (computed in a copy of the index): 256 items and 1 679 hours, before 245 and 1 616. No item over 8 hours, 0 red, still 13 waves and 93 hours. The first golden stays at hour 82. A first picture comes after 13 hours instead of 29.

**The owner.** Since J854 the owner leaves the choices to the managing seat, and M1's thirteen stand as recommended. Nothing waits for them. This review changes what four of them say: 7 must name their Mac too, for an evening before the freeze and for some hours near the end; 8 gets a look before the freeze beside the sitting after it; 9 falls away with OW-01; 11 lets chance pick the shape of the castle's tower, if OW-11 is taken. So owner.md mostly tells them, and asks for the three things that only they can give. It also says what the thirteen leave out: the editing step (M2a) stands between the first towns and the step with green, roofs and rich quarters (M2b). Its text is true only once OW-01, OW-02, OW-08, OW-11, OW-14 and OW-15 are in the plan, and its six weeks only with the new rules for checks and rounds in force (the end of section 5).

## 1. The confirmed corrections

Each entry gives the items, the files to edit, the evidence and the exact correction. Where a correction says "old" becomes "new", the old text was found by script exactly once at its place. The numbers run as in corrections.json. Joined ids are findings that say the same.

### Blockers (11)

**1. PIC-01. The river town of the first picture shows no river and no bridge.**

Items: M1-pic-01.  
Files: docs/build-prep/M1/work/render.json (M1-pic-01); docs/build-prep/M1/tools/plan/prose.py (sections 6 and 7 of M1.md).

Evidence: M1-pic-01 draws seed 101 for both towns. Measured on M0's own stages at CITY, twice, by two readers: at river seed 101 the river runs 3 573 m from the middle of the town, the frame's half side is 2 500 m, 18 crossing sites, 0 built bridges. At seed 303 it runs at 540 m, 45 sites, 1 built bridge. Of ten seeds (101, 202, 303, 1 to 7) only 303 and 1 have a bridge. So slot 14 (bridges) stays empty and the bar "7 of 7 slots over the pair" cannot be met. Pictures: /home/user/maps-scratch/m1review/pic/river-101-city-town.png and river-303-city-town.png.

Correction:

1. work/render.json, M1-pic-01, tests[0].what: "seed 101 at CITY, water none and river: an SVG and a PNG" becomes "CITY, water none at seed 101 and water river at seed 303: an SVG and a PNG".
2. Same item, exitBars[0].bar: "two pictures (flat and river CITY, seed 101) written" becomes "two pictures (flat CITY at seed 101, river CITY at seed 303) written".
3. Same item, checker: "and in the second the river with bridges" becomes "and in the second (river, seed 303) the river with at least one built bridge".
4. Same item, builds, after the sentence that ends "(101, 202, 303)." add: "The pair filed as the first picture is the flat town of seed 101 and the river town of seed 303: at seed 101 the river runs outside the frame and no bridge is built."
5. tools/plan/prose.py, the paragraph "What the first picture shows": "Two pictures, seed 101: the flat CITY and its river variant." becomes "Two pictures: the flat CITY of seed 101 and the river CITY of seed 303 (at seed 101 the river runs outside the frame).", and "in the second, the river with its bridges" becomes "in the second, the river with its bridge".
6. tools/plan/prose.py, rule 4 of section 7, at its end: "An item whose picture must show a river or a bridge files it at seed 303 and says so."
7. The README needs no edit: its line 9 names no seed.
8. One line for the re-read at M0's close: count the built bridges of river seed 303 again on M0's last tree (S3, S4 and S5 are still open, and the rows Q248, Q249 and Q261 move the river's outline). If there is none, name another seed.

**2. PIC-02+PIC-17. No browser is found where the seats build, so no picture can be filed; and the picture can come in wave 1 instead of wave 3.**

Items: M1-pic-00 (new), M1-pic-01, M1-scaf-01, M1-kern-05, M1-time-09, M1-ren-04, M1-time-03, M1-time-06, M1-exp-02, M1-exp-03, M1-zoom-01, M1-app-01.  
Files: docs/build-prep/M1/M1-index.json; docs/build-prep/M1/work/render.json; work/base.json; work/rig.json; work/plots.json; tools/plan/prose.py (rule 4).

Evidence: playwright-core is pinned to 1.60.0. A plain start looks for headless shell revision 1223 under /opt/pw-browsers and fails with "Executable doesn't exist"; the container holds revision 1243 (version 159.0.8154.112). Opened by its path, /opt/pw-browsers/chromium_headless_shell, it draws, and two shots of one page are byte-equal (pic/launch.mjs; run again by the refuter). M1-pic-01 then ends with exit code 3 and keeps only the SVG, and so does every later item that owes a picture. M1-time-09 and the browser bar of M1-kern-05 need a browser in wave 1, M1-ren-04 in wave 2. Beside it: M0's town can be drawn today with exported names only (pic/look.mts, about 130 lines, drew four towns); as planned the first picture comes after 29 h, with this item after 8 + 5 = 13 h. The pictures already showed four findings no check of the plan had (PIC-01, -07, -08, -24).

Correction:

1. New item in M1-index.json: id M1-pic-00, title "The early picture, and the one function that opens a browser", package @plat/bench, group render, kind integration, wave 1, hours 5, dependsOn [M1-scaf-01], movesOutput false, firstPicture false, visible "M0's town in plain tones: streets, blocks, walls, gates, river, bridges", owns [plat/bench/src/picture/, plat/bench/test/picture/, plat/packages/testkit/src/browser/, plat/packages/testkit/test/browser/]. The scaffold then creates the two new folders with their barrel line, because the folder table of M1.md section 8 is printed from the owns lists.
2. Its item in work/render.json. builds: (a) openChromium() in testkit/src/browser/: it takes the path in PLAT_CHROMIUM if set, else the pinned build if it is there, else /opt/pw-browsers/chromium_headless_shell; it returns the browser and its version; none found is a named answer, never a throw. (b) `corepack pnpm bench -- picture` draws M0's base run with exported names only: runBase, the kerbs of S8, the way spines with wayWidthCm, the wall traces, each gate at its own vertex (PIC-07), the water faces, the built bridges, as one SVG with one group per slot, and a PNG through openChromium. Both frames, `--set` for the three fixed seeds, picture.json with the counts and the browser's version, a caption that says what is not there yet. tests: the same SVG bytes twice; marks = records less those reported as left out; no browser = exit code 3 with the SVG kept; PLAT_CHROMIUM wins over the other two paths. exitBars: "2 pictures (flat CITY seed 101, river CITY seed 303) filed as PNG" (here); "0 bytes differ between two shots of one page in one browser version" (pr). checker: open both pictures; take the browser's path away and read exit code 3.
3. M1-pic-01 (index and work): strike plat/bench/src/picture/ and plat/bench/test/picture/ from owns, add takesOver for both from M1-pic-00, add M1-pic-00 to dependsOn. Its builds: "rasters that SVG in the installed Chromium through playwright-core" becomes "rasters that SVG through openChromium of M1-pic-00".
4. Add M1-pic-00 to the dependsOn of M1-ren-04, M1-time-03, M1-time-06, M1-exp-02, M1-exp-03, M1-zoom-01 and M1-app-01 (tried: no item moves, 0 red). Each opens a browser only through openChromium.
5. M1-kern-05 exitBars[0] and M1-time-09 exitBars[0] and [1] get the time "after M1-pic-00" (they stand in the same wave).
6. M1-scaf-01 builds (8): the harness row `picture` of scripts/bench.mjs names M1-pic-00 as its owner.
7. tools/plan/prose.py, rule 4: add "Every harness opens its browser through openChromium of @plat/testkit. The caption and picture.json name the browser's version, and pixels are compared only between runs of one version. The pinned version stays for the cross-host runs. The items of waves 2 and 3 file with the tool of M1-pic-00."
8. At once and outside plat/: one page for the owner under docs/validation/ with the flat town of seed 101 and the river town of seed 303, once before and once after the one change of J848.
9. The refuter ran this in the index: 0 items move, 0 red.

**3. PIC-03. Two answers the town view must give, keyOf and revisionOf, have no source in a finished M0 town.**

Items: M1-lay-00, M1-con-03, M1-ren-01.  
Files: docs/build-prep/M1/work/layout.json (M1-lay-00); docs/build-prep/M1/work/base.json (M1-con-03).

Evidence: M1-lay-00 says keyOf gives "the cached entity key of an id" and revisionOf "its leaf digest". The runner's key table is private to one run and holds the town root only (plat/packages/layout/src/pipeline/runner.ts l.271). Nothing in layout, site or tables puts a record into the model digest, so its leaf of every M0 record is undefined. M0's ways, junctions, gates, walls and bridges have fixed names and no lineage. The design wants the revision to be the low 32 bits of the entity's leaf digest (docs/ARCHITECTURE.md l.13744), and M1-host-08 must find the same values again from a saved town.

Correction:

1. work/layout.json, M1-lay-00, builds: "keyOf gives the cached entity key of an id, revisionOf its leaf digest, nameOf its name when a naming stage has run." becomes "keyOf(id) is words 0 and 1 of entityKey(seed key, lineage, arena) where the model holds a lineage (districts, blocks, lanes), else words 0 and 1 of H128 over the seed key and the id's text. revisionOf(id) is the low 32 bits of the entity's leaf digest by the leaf rule of section 6.2: view.ts computes it with digestLeaf of @plat/model over levelDigests while the model digest holds no leaf for the id, and reads it from the digest once it does (M1-lay-04). Both are pure functions of the seed, the id and the record, so the view of a decoded town gives the same values. nameOf gives its name when a naming stage has run."
2. Same item, extends: add @plat/kernel:entityKey, @plat/kernel:H128, @plat/kernel:levelDigests, @plat/model:digestLeaf.
3. Same item, tests, new: "view-keys: flat and river at seeds 1 to 6: keyOf and revisionOf answer for every id of the view; the revision moves when a field of the record moves; the key does not." File plat/packages/layout/test/pipeline/view/keys.test.ts.
4. work/base.json, M1-con-03, builds, where TownView is described: add "keyOf and revisionOf follow the rule written in M1-lay-00; no reader computes another key."
5. M1-index.json, M1-lay-00: 3 hours become 5 (the writer's estimate, because PIC-07, PIC-09 and PIC-10 add to the same item; tried: the first picture stays at hour 29).

**4. PIC-04. Nobody puts the streets, blocks, walls, gates and districts into the town's digest, so a saved town would be empty of them and three kinds of bars would pass blindly.**

Items: M1-lay-04 (new), M1-id-01, M1-lay-02, M1-host-08, M1-doc-03, M1-gold-03, M1-inv-02 (new).  
Files: docs/build-prep/M1/M1-index.json; docs/build-prep/M1/work/layout.json; work/base.json; work/doc.json; work/exit.json; work/rig.json.

Evidence: A search over all 245 items: only M1-plot-10 puts records into the model digest (plots, buildings). M1-id-01 makes mintStanding for the stage writers and says "no writer changes here"; no other item names it. model.digest.size is 0 after a run of M0's stages. M1-host-08 saves "every record of the model digest by kind": for a town of M0's stages that is an empty list. Its test "both views" cannot pass, and its test "whole" passes with nothing in the file. Every bar on identical model digests and stage roots is blind to a changed street class, gate or district type. The first test that could see it is in wave 9, one wave before the first golden. M1-lay-02, which owns the runner, is at 8 hours, so it cannot take the work.

Correction:

1. New item in M1-index.json: id M1-lay-04, title "The standing records enter the digest", package @plat/layout, group layout, kind build, wave 4, hours 6, dependsOn [M1-lay-02, M1-id-01, M1-reg-03], takesOver plat/packages/layout/src/pipeline/runner.ts from M1-lay-02, movesOutput true, owns [plat/packages/layout/src/pipeline/records.ts, plat/packages/layout/test/pipeline/records/].
2. Its item in work/layout.json. builds: after each stage the runner mints (mintStanding, M1-id-01) and puts every record of that stage's output keys into the model digest, in address order; a stage that is rolled back takes its records back. The model root and the stage roots move once, here, declared, before any golden. tests: for each kind the records in the digest equal the records in the data keys, flat and river, seeds 1 to 6; one changed field of a street, a gate and a district each moves the root; a rolled-back stage leaves the root as it was. exitBars: "0 kinds whose records differ between the digest and the data keys on 12 of 12 towns" (here). checker: leave one kind out of the walk in a copy: the first test must fail.
3. M1-gold-03 gains M1-lay-04 in dependsOn, and its entry conditions (builds, "Before the act the seat checks the gate") gain: "for each kind the records in the digest equal the records in the data keys".
4. work/base.json, M1-id-01, builds: "(terrain, water bodies, enceintes, gates, bridges, plazas)" becomes "(terrain, water bodies, ways, junctions, enceintes, gates, bridges, plazas)".
5. work/doc.json, M1-host-08: the bar "identical root and identical display list after snapshot, encode and decode on 12 of 12 towns" gets the time "after M1-lay-04"; so do its tests "both views" and "whole". M1-doc-03: its tests on whole towns (save-load-save) get the same time.
6. work/rig.json, M1-inv-02 (new, see A2-18): one more row, "for each kind the records in the digest equal the records in the data keys", and an edge on M1-lay-04. Not M1-inv-01: it is full and stands a wave before the records are there.
7. The refuter ran items and edges in the index: 0 items move, 0 red, both chains unchanged. (As edges of M1-host-08 and M1-doc-03 on M1-lay-02 it would move 34 items.)

**5. PIC-05. M1-con-06 turns an M0 test red without saying so, and cannot be landed over it.**

Items: M1-con-06, M1-tab-03.  
Files: docs/build-prep/M1/M1-index.json (M1-con-06, restates); docs/build-prep/M1/work/base.json (M1-con-06).

Evidence: plat/packages/tables/test/data/golden.test.ts l.19 to 23 pins the tables' data folder: "pins exactly the thirteen tables, and the data folder holds nothing else of ours". M1-con-06 adds 26 names at the top of that folder and lists no restated test. The test's folder belongs to M1-tab-03 of the same wave, so the landing tool would refuse it (section 7, rule 10).

Correction:

1. M1-index.json and work/base.json, M1-con-06: restates gains plat/packages/tables/test/data/golden.test.ts.
2. work/base.json, M1-con-06, builds, add: "The one assertion of tables/test/data/golden.test.ts on the folder's content is widened: the thirteen tables stay pinned by digest, workLimits.json stays, and the names in M1_TABLE_SOURCES and STYLE_SOURCES and the folders packs and presets are allowed."
3. M1-tab-03 owns the test folder in the same wave: the second of the two to land works on the landed text (rule 10). M1-scaf-01 needs no change.
4. Tried in the index: 0 red, no item moves.

**6. A2-01+PIC-16. The number of the new role is taken: M0 landed another role there on 2026-12-22.**

Items: M1-kern-01, M1-kern-03, M1-kern-07, M1-doc-01, M1-hard-01.  
Files: docs/build-prep/M1/M1-index.json; docs/build-prep/M1/work/base.json (M1-kern-01, M1-kern-03, M1-kern-07); work/doc.json (M1-doc-01); work/exit.json (M1-hard-01); docs/build-prep/M1/m0-deferrals.md l.185; docs/build-prep/M1/wbs-skeleton.md l.69, l.304.

Evidence: plat/packages/kernel/src/arena/roles.json is at version 2 and its last row is id 56, shape, rank 56 (57 rows; landing e684bd4c). M1-kern-01 says "roles.json goes to version 2: one new edge role, passage, id 56, structural, rank 56". The loader wants dense ids and refuses a shared rank. Two M0 tests pin the version and are in nobody's restates: kernel/test/arena/registry-version.test.ts (l.131 and l.149, a chunk of version 3 is refused) and kernel/test/io/corrupt.test.ts (l.258, shape is the only role past version 1). The version stands in every chunk, so M1-kern-03's bar of the same wave, "0 of their chunk hashes moved", cannot hold across this step.

Correction:

1. work/base.json, M1-kern-01, builds: "roles.json goes to version 2: one new edge role, passage, id 56, structural, rank 56 at the end so no existing rank moves" becomes "roles.json goes to its next version: one new edge role, passage, structural, at the next free id and rank at M0's close (today id 57, rank 57, since 3; version 3, 58 rows), at the end so no existing rank moves". Add: "simple is false on shape."
2. Same item, tests[0].what (T-V14-32): "the ids, names, kinds and ranks of version 1 are the first rows of every registry, unchanged" becomes "the ids, names, kinds and ranks of every version M0 closes with (roles: versions 1 and 2, 57 rows) are the first rows of every registry, unchanged".
3. M1-index.json and the item: restates gains plat/packages/kernel/test/arena/registry-version.test.ts and plat/packages/kernel/test/io/corrupt.test.ts. The second lies in M1-kern-03's folder, same wave: the second to land works on the landed text (rule 10).
4. M1-kern-03, exitBars[2].bar: "0 of their chunk hashes moved" becomes "0 of their chunk hashes moved under one registry version".
5. M1-kern-07 (it also writes API.md's line "57 named roles"), M1-doc-01 and M1-hard-01 read the registry version by its exported name, never as a number.
6. m0-deferrals.md l.185 and wbs-skeleton.md l.69 and l.304: "roles.json version 2" becomes "roles.json, the next version".

**7. A2-02+PIC-12. The overlay of a derivation unit cannot be built as written: it leans on a door the kernel does not have, in files nobody owns.**

Items: M1-kern-00 (new), M1-pool-01, M1-pool-02, M1-kern-02.  
Files: docs/build-prep/M1/M1-index.json; docs/build-prep/M1/work/base.json.

Evidence: M1-pool-01 "opens an outer frame on the arena's existing write log", then runs ordinary batches inside it, then "takes the whole frame back". In the code the write log belongs to one batch: tx/frames.ts l.249 throws "a recorder is already attached to this arena", arena/write.ts l.787 refuses a second recorder, index/spatial.ts l.380 a second index log, tx/tx.ts l.100 a second open batch. kernel/src/tx/ is M1-kern-02's; arena/write.ts and index/spatial.ts are in no item's owns. A second trap: taking a frame back does not move the arena's restore generation, and kept digests are keyed on generation and version (digest/levelDigest.ts l.629), so a digest kept in unit 1 would read as current in unit 2. The other way, one takeSavepoint for each unit, copies the whole arena. M1-pool-01 and M1-kern-02 are both at 8 hours, so neither can take a kernel round.

Correction:

1. New item in M1-index.json: id M1-kern-00, title "The unit frame: a write log that stays open across commits", package @plat/kernel, group base, kind build, wave 0, hours 6 (an estimate, at most 8), dependsOn [], movesOutput false, owns [plat/packages/kernel/src/tx/frames.ts, plat/packages/kernel/src/arena/write.ts, plat/packages/kernel/src/index/spatial.ts, plat/packages/kernel/test/unitframe/].
2. Its item in work/base.json. builds: a frame that stays open across commits: the recorder and the index log are kept, a batch's frame is a mark inside it, an index rebuild inside it is logged by reference; without the outer frame a batch behaves byte for byte as today. Closing it takes everything back and moves the restore generation of the levels it touched. tests: a digest and a stamp kept inside unit 1 are refused after it closes; the frame check of kernel/test/tx/support.ts run over whole units of several batches; a throw half way; every M0 test of the transaction unchanged. exitBars: "0 bytes of the arena, its index and its version differ after 200 units opened and closed" (pr); "0 vectors of M0's transaction tests moved" (here). checker: leave the generation where it is: the stale-digest test must fail.
3. M1-kern-02: in owns, plat/packages/kernel/src/tx/ becomes the list chains.ts, index.ts, ops.ts, profile.ts, relevel.ts, savepoint.ts, state.ts, tx.ts, types.ts, writers.ts and the new order.ts, each with the folder's path and without frames.ts (with the folder the validator says "lies under"). dependsOn gains M1-kern-00.
4. M1-pool-01: dependsOn gains M1-kern-00. builds: "opens an outer frame on the arena's existing write log" becomes "opens the unit frame of M1-kern-00". closeOverlay moves the restore generation; attachBase starts a generation of its own (startCopyGeneration). It stays at 8 hours.
5. M1-pool-02, builds (3): add "The merge raises each version once and hands on one commit record."
6. Tried in the index: 0 items move, 0 red, both chains unchanged. No order line between M1-pool-01 and M1-kern-02 is needed.

**8. A2-04. Two bars ask for exactly 0 between the block cut by S8 and the block of S9. M0 itself does not reach that.**

Items: M1-net-07, M1-city-03.  
Files: docs/build-prep/M1/work/layout.json (M1-net-07); docs/build-prep/M1/work/exit.json (M1-city-03).

Evidence: plat/docs/build/summaries/M0-c-06.json, longRunFindings.bars.s8s9: 350 blocks on 79 seeds (fusion) and 270 on 88 seeds (integrated) lie beyond the bound of 73.54 cm; the exact share is 0.986. M0's own contract is the bound S8S9_BOUND_CM and the floor S8S9_EXACT_FLOOR = 0.95 (plat/bench/src/fusion/measure.ts l.73, l.81). The drafts of the one change (J848) promise the bound and the same number of blocks, not 0. M1-net-07 asks "Hausdorff 0 ... on 12 of 12 seeds", M1-city-03 "Hausdorff 0 on 50 of 50 towns", and its test fails a block moved by 1 cm. Both would stop the seat.

Correction:

1. work/layout.json, M1-net-07, exitBars[0].bar: "Hausdorff 0 between S8's working block and S9's block on 12 of 12 seeds" becomes "on 12 of 12 seeds: the same number of blocks in S8 and S9, 0 blocks beyond the bound (2 times the square root of 2 times LATTICE.attractCm), the exact share at or above its floor cell, every block that is not equal listed with its cause; M0's closing count is the ceiling".
2. Same item, tests[0].what: "each S9 block equals S8's working block, Hausdorff 0" becomes "each S9 block against S8's working block by the bar's four numbers". The test computes the bound from LATTICE.attractCm, because the test kit may not import the bench, and holds the floor as a named cell.
3. Same item, checker: "Shift one spine width by 2 cm in S9 only: block-equals-s8 must fail." becomes "Shift every spine width by 2 cm in S9 only: the exact share must fall below the floor."
4. work/exit.json, M1-city-03, exitBars[2].bar: "S8 block equals S9 block, Hausdorff 0 on 50 of 50 towns" becomes "S8 block against S9 block on 50 of 50 towns: the same number, 0 beyond S8S9_BOUND_CM, the exact share at least S8S9_EXACT_FLOOR, both read by name from the bench". In builds, "S8's working block equals S9's committed block: Hausdorff 0 on every block of 50 towns" changes the same way.
5. Same item, tests[3].what: "a block moved by 1 cm gives Hausdorff 1 and fails" becomes "a block moved by 74 cm fails; one moved by 1 cm is counted as not equal and passes".
6. Re-read both when M0-a-09 S23 and S8 planned first are in.

**9. A2-03+OW-04+A5-F2. The mills are written by the rule from before the owner's change: a windmill only where no watermill can stand, and no mill worked by animals.**

Items: M1-cnt-02, M1-ros-01, M1-ros-02, M1-cnt-12, M1-cnt-07, M1-port-04, M1-con-02, M1-con-04, M1-con-06.  
Files: docs/build-prep/M1/work/content.json; work/doc.json (M1-port-04); work/base.json (M1-con-02, M1-con-04); docs/build-prep/M1/tools/plan/choices.py (one new row).

Evidence: docs/volumes/V11-content.md l.1535 to 1558, as amended on 2026-12-22 (ledger row J844): watermill, windmill and horsemill share one count, 1 per 1 500, written on the watermill row alone; the other two take [0, 1]; each member draws one of the forms the place affords with equal chance on roster/watermill/<ordinal>, "there is no ladder among them"; none open means no mill and flour brought in, reported. The plan has 14 food rows and "the tag alt.watermill ... only when the watermill's own gate fails" (M1-cnt-02), the test "no water: 0 tanneries, 0 watermills, windmills instead" (M1-ros-01) and "watermill or windmill" (M1-cnt-12). The third mill occurs in no item. M1-cnt-02's own bar, "equal to V11 cell for cell", cannot pass. Three readers found it apart. No mill is drawn on the map at M1, but the roster and the tables are frozen by the first golden.

Correction:

1. work/content.json, M1-cnt-02, builds: the food list gains horsemill after windmill, "the 52 rows" becomes "the 53 rows"; "windmill's condition 'where no watermill site' is requires [farmland] and the tag alt.watermill, which the roster run reads as: only when the watermill's own gate fails." becomes "watermill, windmill and horsemill share one count, 1 per 1 500, written on the watermill row alone; the other two take [0, 1]; their requires cells (water; farmland; farmland) gate a form, never the count; there is no alt. tag." tests[1].what: "exactly 14 food rows and 38 craft rows" becomes "exactly 15 food rows and 38 craft rows". tests[2].what: "the 13 rows with a requires cell" becomes "the 14 rows with a requires cell". exitBars[1].bar: "52 class rows equal to V11 cell for cell" becomes "53 class rows equal to V11 cell for cell".
2. M1-ros-01, builds: "0 when a site gate fails (requires against the site's resource shares) or an alt. tag's class has its own gate open;" becomes "0 when a site gate fails (requires against the site's resource shares);" and add "Mills: the shared count gives the number of mills. Mill number n draws its form on roster/watermill/<n> with equal chance among the open forms; its ordinal is its place inside the class it takes (0, 1, 2 without a gap), so the prefix rule holds. No form open: no mill, and one line that flour is brought in. The run's input carries three yes/no answers: mill seat, open wind, work stock." tests[2].what: "no water: 0 tanneries, 0 watermills, windmills instead; no farmland: 0 windmills and a line that flour is brought in" becomes "no water: 0 tanneries, 0 watermills and the same number of mills; no form open: 0 mills and the line that flour is brought in; all three open: about a third each over 1 000 mill numbers".
3. M1-ros-02, builds, add: "s2Slot fills the three answers from the requires gates at M1 (water; farmland; farmland). A mill added for need takes its form the same way." defers, add: "the tests for a mill seat with a fall, open wind and work stock -> M2b, with the sites of the outside classes".
4. M1-cnt-12, tests[2].what: "each has a producing class of M1 (watermill or windmill; maltings)" becomes "each has a producing class of M1 (watermill, windmill or horsemill; maltings)". supply.json names all three as producers of flour, each with its grain edge.
5. M1-cnt-07, builds, add: "A mill takes a water name only when it is a watermill."
6. M1-port-04, builds, add: "A class cell that joins the three mills by + stands for one of them per member by V11's mills rule, in the kinds and in the absent rows."
7. work/base.json, M1-con-02: RelationRule.kind takes openWind and RelationRule.to takes landuse:workstock (docs/ARCHITECTURE.md l.16628 and l.16633); M1-con-06 re-uses the type. M1-con-04: LandUse takes workStock (l.2388). M1-con-01 needs nothing.
8. tools/plan/choices.py, one new row (next free id, item M1-ros-02): "At M1 the three answers are the resource gates water, farmland, farmland; the exact tests of the site come with the outside sites at M2b."

**10. OW-01. When the time target is missed, the plan changes streets a second time, after the towns are frozen. The owner allowed that one time only. M0 holds the same trap and meets it first.**

Items: M1-city-06, M1-gold-02, M1-net-04, M1-C-0007, M0-t-01, M0-t-02, C-0080.  
Files: plat/bench/src/fusion/timing.ts l.20 and plat/docs/build/choices.md l.91 (M0, before M0-t-01 runs); docs/build-prep/M1/M1-index.json; docs/build-prep/M1/work/rig.json; work/layout.json; tools/plan/choices.py (row 7); tools/plan/prose.py (rule 7); README-2026-12-22.md (question 9); docs/ARCHITECTURE.md l.6919 and l.22180.

Evidence: M1-city-06 step (3): "Miss: apply the first pre-decided change, outside the last wall growth stops at the class secondary", the golden signed again, and only then the budget re-declared. The same order stands in M1-C-0007, in M1-gold-02's class-boundary row, in M1-net-04's last sentence and in the design (docs/ARCHITECTURE.md l.6919, l.22180). J848 (docs/PROGRESS.md l.906): "no later speed round may re-lay back streets again without a new question". The miss is almost certain: J845 (l.903) says of S4 with S5 "100 ms cannot be reached: about 1.2 s cold". M0: plat/bench/src/fusion/timing.ts l.20, changeOnMiss "extramural growth stops at secondary (lanesInfillOnly, regimes.json settings) in a T-fix round", and C-0080. README question 9 speaks of a time budget only and does not say that streets would move. J618 (d) (l.675) already lets the seat sign a re-declared budget as an entry the owner can veto.

Correction:

1. M0, before M0-t-01 runs: plat/bench/src/fusion/timing.ts l.20, changeOnMiss: "extramural growth stops at secondary (lanesInfillOnly, regimes.json settings) in a T-fix round and the gate re-runs in T2 (§4.4; C-0080)" becomes "the budget is re-declared at the measured p95 (J618 (d)); lanesInfillOnly is measured on three towns and applied only on a new yes of the owner (J848)". C-0080 in plat/docs/build/choices.md gets one dated line that says the same for the fusion gate.
2. work/rig.json, M1-city-06, builds step (3), from "Miss: apply the first pre-decided change" to "the bar table's row gets the new number and its date." becomes: "Miss: re-declare the CITY model budget at the measured p95, inside ten seconds, decided by the seat under J618 (d) and told to the owner in one line; the bar table's row gets the new number and its date. The lane switch (settings/lanesInfillOnly) is measured on three towns and shown as a before-and-after pair; it is applied only on a new yes of the owner." The last sentence, "This is the one item that may move the output after the first golden.", is struck.
3. Same item: movesOutput becomes false and declaredShift is struck, in M1-index.json and in the work file in one edit (one without the other is red). tests[1] "declared" becomes "the golden check gives 0 moves". exitBars[2].bar: "the statistics verdict green again after any changed cell, 3 of 3 configurations" becomes "the statistics verdict of M1-city-05 quoted for 3 of 3 configurations". interfaces: the fallback word 'class boundary' becomes 'class boundary shown'.
4. work/rig.json, M1-gold-02, builds: "The class-boundary row names M1-net-04 and the cell settings/lanesInfillOnly of regimes.json." gets the addition "It is applied only on a new yes of the owner."
5. work/layout.json, M1-net-04, builds: "its cell settings/lanesInfillOnly is the fusion gate's time fallback, which M1-city-06 may set through a fix round here." becomes "its cell settings/lanesInfillOnly stays false; it is set only on a new yes of the owner."
6. tools/plan/choices.py, row 7 (M1-C-0007): "If the fusion time verdict misses after the class-boundary move, the CITY model budget is re-declared at the measured p95 as a D-18 amendment." becomes "If the fusion time verdict misses, the CITY model budget is re-declared at the measured p95 as a D-18 amendment. No street moves for it: the class-boundary move is shown as a picture pair and applied only on a new yes of the owner."
7. tools/plan/prose.py, rule 7: "After the golden nothing moves output without a shift record; the index names the one item that may ({{SHIFTITEM}}, `declaredShift`)." becomes "After the golden only a declared repair of a fault moves output, with its shift record; no item of the plan does."
8. README, question 9 is worded again: see owner.md.
9. The design (l.6919, l.22180) at the next design pass.

**11. A5-F36. Nobody builds on reserved ground: the castle gets walls and towers but no keep, the temple's ground beside the main square stays bare, and every institution too large for a block stays an empty hole.**

Items: M1-plot-12 (new), M1-plot-10, M1-wall-03, M1-wall-06, M1-dist-04, M1-cnt-03, M1-town-02, M1-inv-01.  
Files: docs/build-prep/M1/M1-index.json; docs/build-prep/M1/work/plots.json; work/layout.json; work/content.json (M1-cnt-03); work/exit.json (M1-town-02); work/rig.json (M1-inv-01); tools/plan/choices.py (one new row).

Evidence: The design (docs/ARCHITECTURE.md l.8614 to 8621): "The S3 bailey reservation becomes the castle's plot", "the keep and gatehouse footprints are S11's"; l.6302: the cathedral precinct is "sized from its institution row"; l.7175: "100 % of institutions and parks larger than one block placed at their requirement". Scope clause 9 names the castle "with curtain, keep, inner ward". In the plan M1-wall-03 says "`plot` names the reservation's face until S10 makes the plot, `keep` the id S11 will build", but M1-plot-05 gives a block held by a reservation capacity 0, M1-plot-03, -06 and -10 work on built blocks and free plots, M1-wall-06 hands on band, tower and gatehouse footprints and not the keep, and M1-dist-04 ends at the Reservation. No item reads CastleParts.keep. M1-ren-06 paints a keep nobody makes. M1-town-02's third fact even asks for "every reservation empty of plots". These are the landmarks of the picture. M1-plot-10 is at 8 hours and cannot take it.

Correction:

1. New item in M1-index.json: id M1-plot-12, title "Reserved ground: the plot and the building of castle, precinct and institution", package @plat/plots, group plots, kind build, wave 4, hours 6, dependsOn [M1-con-08, M1-con-09, M1-plot-07, M1-plot-08, M1-plot-09], movesOutput true, visible "the keep in the castle, the temple or cathedral on its ground beside the main square, and every institution too large for a block", owns [plat/packages/plots/src/reserved/, plat/packages/plots/test/reserved/, plat/packages/testkit/test/plots/reserved/].
2. Its item in work/plots.json (with a scopeNote, because validate.py takes the block field `interior` for rooms inside houses, the work of a later milestone). builds: for each reservation of kind castle, precinct or institution: one Block (interior 'reserved'); one plot on its free face, designated with its class (castle; the cathedral or the first church on the precinct; the class of the S7b row); access from its gate or from the square; one S11 building. The castle's building is CastleParts.keep as a fixed wing, the others take the detached plan. Its height comes from the heights table (A5-F20). tests, on the contract fixtures: one block, one plot and one building for each of the three kinds; the keep's ring unchanged; a reservation of kind plaza, market or park gets none; a refused building leaves the plot vacant and reported. exitBars: "exactly 1 plot and 1 building on every castle, precinct and institution reservation of the fixtures, 0 on the other kinds" (here).
3. M1-plot-10: dependsOn gains M1-plot-12; builds, add "Reserved ground is built by M1-plot-12, called before the built blocks of the district."
4. M1-wall-06, builds: "Tower, gatehouse and band footprints are L3: the stage hands their rings on as data and S10 (0) cuts them." gets the addition "The keep's ring (CastleParts.keep) is handed on the same way, for M1-plot-12."
5. M1-wall-03, builds: "`plot` names the reservation's face until S10 makes the plot, `keep` the id S11 will build." becomes "`plot` names the reservation's face until M1-plot-12 makes the plot and the keep's building; `keep` is that building's id."
6. M1-dist-04, builds: after "claimRequestsOf lists every allocated item larger than one block" add "but no class S3 has already reserved ground for (the castle, the cathedral or first church on the precinct)".
7. M1-cnt-03, builds: "its footprint is the claim's" becomes "its footprint is CastleParts.keep".
8. M1-town-02, builds (3): "every reservation empty of plots" becomes "every square, market and park reservation empty of plots and every castle, precinct and institution reservation with exactly one plot and one building". The same fact in crossStageFacts of M1-inv-01 (it stays one of the eight). M1-town-02, tests, new: "landmarks: keep and temple stand in 12 of 12 towns that ask for them".
9. tools/plan/choices.py, one new row: who makes the plot and the building of reserved ground (M1-plot-12), because the design names no stage.
10. The refuter ran item and edge in the index: 0 items move, 0 red.

### Faults (56)

**12. PIC-06. A test of the model package refuses imports that two contract files need, and neither item lists that test.**

Items: M1-scaf-01, M1-con-03, M1-con-04.  
Files: docs/build-prep/M1/work/base.json (M1-scaf-01); docs/build-prep/M1/M1-index.json (its restates).

Evidence: plat/packages/model/test/types/types.test.ts l.377 lets a file import only ../(types|records|schema|stage)/index.js, a sibling or the kernel. records/labels.ts (M1-con-03) needs LodBand of src/view, records/reserved.ts (M1-con-04) needs MsgRef of src/edit, and M1-scaf-01 (6) itself tells every contract item to import forward names from the package's own index.ts. Only M1-con-01 and M1-con-02 list the test.

Correction:

1. M1-scaf-01, builds, part (12), add: "The import rule of plat/packages/model/test/types/types.test.ts is widened in this item: beside types, records, schema and stage a file may import view, ground, built, edit, doctypes and the package's own index.ts."
2. M1-scaf-01, restates (index and work file), add: plat/packages/model/test/types/types.test.ts.

The one expression today: /^\.\.\/(types|records|schema|stage)\/index\.js$/ (l.377).

**13. PIC-07. More than half of all gates name a junction that is in no list. A seat that goes from the gate to its junction draws the outer wall without gates.**

Items: M1-con-03, M1-lay-00, M1-ren-01.  
Files: docs/build-prep/M1/work/base.json (M1-con-03); work/layout.json (M1-lay-00).

Evidence: plat/packages/layout/src/enceinte/trace.ts l.277 writes the gate's own id as its junction, on purpose (C-0226 (8)); backbone/commit.ts l.683 puts the real junction in for the first wall only; growth/boundary.ts l.601 fills in the way and not the junction. Counted: 50 of 86 gates in 12 small towns, 8 of 15 at CITY seed 101, 10 of 17 at CITY river seed 303; the refuter found 4 of 7 on another small town. The gate's own vertex resolves for every one of them. The opening and the bearing M1-ren-01 draws are not on the record, and a water gate and a postern have no way.

Correction: Write into the builds of M1-con-03 (at TownView's reader `point`) and of M1-lay-00: "A gate stands at the vertex { role: gate, entity: its id, ordinal: 0 }; a water gate stands between its two bank vertices (Gate.banks). Its opening is the width of its way; for a water gate the distance between its two banks; for a gate without a way the lane width of the ways table. Its bearing is the normal of the trace at that place. No reader goes from the gate to Gate.junction." M1-lay-00, tests, new: "gates: on flat and river seeds 1 to 6 every gate has a point, an opening above 0 and a bearing".

**14. PIC-08. In M0's river towns a main street runs through the town wall beside its own gate: the wall runs out to the gate in a sharp point. The design forbids it, the first picture shows it, and no item mends it.**

Items: M0-c-02 S9 (its brief), M1-net-05, M1-wall-05, M1-wall-02, M1-inv-01, M1-net-04.  
Files: docs/validation/spec-c02-s9-2026-12-22/brief.md (M0, now) and docs/M0-FIX-QUEUE.md (one new row); if M0 leaves it: docs/build-prep/M1/M1-index.json, work/layout.json, work/rig.json.

Evidence: Counted at CITY, seeds 101, 202, 303 and 1 to 7 (pic/offgate.txt): river 5 of 10 towns and 8 streets, all three fixed seeds among them; flat 0 of 10. At 22 of 70 river gates the two arms of the wall meet at under 60 degrees, the sharpest at 18 (seed 202). S4 counts it itself (offGate, backbone/stage.ts l.396). The hard row: docs/ARCHITECTURE.md l.10374. Known since plat/docs/build/checks/M0-c-03-notes.md l.383 (N-s3-1, "a later hardening"); no queue row names it. M1-wall-05's divert rung runs when the wall is laid, before the streets are, and would turn the main street into a lane. Pictures: pic/crop-303-gate-n.png, pic/crop-101-wall1.png. The walls of hill and river towns are laid anew one time in the one change (J854, in the brief of 23:53Z); that brief asks for gates "where they are" and no "new dent", and does not name this fault. After that change every later cure moves the walls a second time.

Correction:

1. Today, on M0's side: one line in the brief of M0-c-02 S9 and one queue row (owner M0-c-02 with M0-c-03): "Count offGate and the angle of the wall's two arms at every gate, before and after, on the river towns 101, 202, 303, 3 and 6 at CITY. The cure (the gate slides along its street to where the street meets the smoothed line, or the last stretch of the street is solved again inside the committed wall) lands in the one change. Bar: offGate 0 on these towns, or the reason is written down."
2. Only if M0 leaves it: M1-net-05 grows from 6 to 8 hours and gets part (5): "a stretch of a gate's street that meets the wall off its gate is solved again inside the committed wall; offGate is 0", with river seeds 101, 202, 303, 3 and 6 pinned. Its test "m0-path" and its bar "0 S4 digests moved where no rung fires" get the words "and offGate was 0". The two later roads that cross the second wall without a gate (seed 101 way:3, seed 303 way:75) become pinned seeds of M1-net-04.
3. Either way: M1-wall-05, exitBars[1] ("0 ways across a trace off a gate on 400 seeds of river and coast"): `when` becomes "after M1-net-10". M1-inv-01's row on crossings is judged on river towns from then on. M1-wall-02, builds, add: "Where the two arms of the wall meet under 60 degrees at a gate, the gatehouse stands square to the street, and the report names the gate."

**15. PIC-09+A2-20. A block's own ground reference finds nothing. The ring must come from the kerb record by the block's id; some blocks have none, and some come in two pieces.**

Items: M1-lay-00, M1-ren-01, M1-net-07, M1-lay-01.  
Files: docs/build-prep/M1/work/layout.json.

Evidence: Block.face resolves to 0 faces for 174 of 174 blocks (small flat town, reader and refuter apart); S8's block faces hold all 174 ids and 1 block without a kerb. 26 of 2 170 blocks have none in 12 small towns; 0, 11 and 9 in three CITY towns. M1-lay-00 asks that block counts "equal the model's own" and also that a record without geometry is left out. BlockFaces.seeds holds two seeds for a block a spine split (plat/packages/layout/src/infill/bentCutFabric.ts l.283).

Correction:

1. M1-lay-00, builds, add: "rings(ref, key) looks a block's reference up by its owner in S8's block faces and reads every seed of BlockFaces.seeds. A block of kind empty is reported as empty and is no fault."
2. M1-lay-00, tests[1].what: "way, block, district, gate and bridge counts equal the model's own" becomes "way, block, district, gate and bridge counts equal the model's own less those handed to onMissing"; one new test on a block in two pieces.
3. M1-net-07: the same rule for the seeds, with the same test.
4. M1-lay-01 keeps the batch that M0's S8 stage hands on; the slot that wraps M0's own stage object gives it by itself (M1-con-08, test "wrapped stages").

**16. PIC-10. Two tests stand in a package that cannot run them, and one bar speaks of a town that does not exist yet.**

Items: M1-lay-00, M1-con-04.  
Files: docs/build-prep/M1/M1-index.json (owns); docs/build-prep/M1/work/layout.json; work/base.json.

Evidence: M1-lay-00's test "view-order" needs renumberSlots, which only the test kit exports (plat/packages/testkit/src/determinism/index.ts l.8); layout's tests may not import the test kit. M1-con-04's test "absent everywhere" builds the M0 flat town inside the model package, which may not import layout. Its bar says "on an M1 town" and is timed "here", in wave 1. Both folders added to owns: 0 red.

Correction:

1. M1-lay-00, tests[2].file: "plat/packages/layout/test/pipeline/view/order.test.ts" becomes plat/packages/testkit/test/layout/view/order.test.ts; owns gains plat/packages/testkit/test/layout/view/.
2. M1-con-04, tests[0].file: "plat/packages/model/test/records/reserved/absent.test.ts" becomes plat/packages/testkit/test/model/reserved/absent.test.ts; owns gains plat/packages/testkit/test/model/reserved/.
3. M1-con-04, exitBars[0]: "0 rows of the 12 reserved kinds on an M1 town" (here) becomes two bars: "0 rows of the 12 reserved kinds on the M0 flat town" (here) and "0 rows of the 12 reserved kinds on an M1 town" (after M1-town-04).

**17. PIC-11. Five items on the road to the first picture need something that no edge and no timing gives them.**

Items: M1-ren-07, M1-ren-01, M1-lay-00, M1-ren-05, M1-ink-01, M1-con-03.  
Files: docs/build-prep/M1/M1-index.json (one edge); work/render.json; work/content.json; work/base.json; tools/plan/prose.py (order line of wave 2).

Evidence: An item starts when the items it depends on have landed (M1.md l.450). (a) M1-ren-01's tests order-free and render-keys need townViewOf (M1-lay-00, same wave). (b) M1-ren-05's bar "100 % of a CITY list" is timed pr and needs M1-ren-01. (c) M1-ren-07 uses Building and Heights of M1-con-02, and its checker compares houses in two pictures; no town has a house before M1-plot-10 (wave 5). (d) The checkers of M1-ink-01 and M1-ren-05 open the first picture, one wave later, and M1-ink-01's looks for a tower no M0 town has. (e) M1-con-03's projection test needs the document's canonical fields (M1-con-05, same wave), and its bar on goldens, logs and exports has nothing to measure in wave 1. Tried in the index: the edge in 1 moves nothing; M1-lay-00 as an edge of M1-ren-01 would move 19 items, the first picture among them.

Correction:

1. M1-ren-07, dependsOn gains M1-con-02.
2. prose.py, order line of wave 2, add: "M1-lay-00 first; M1-ren-01 may start beside it on viewFixture and lands after it."
3. M1-ren-05, exitBars[0] ("every entity mark addressable from the metadata, 100 % of a CITY list"): `when` becomes "after M1-ren-01". Its checker's second sentence and M1-ink-01's checker begin with "After M1-pic-01:".
4. M1-ink-01, checker: "paper, water, ground, casing, body, river, pier, wall, tower and gate" becomes "paper, water, ground, casing, body, river, pier, wall and gate".
5. M1-ren-07, checker: the comparison of the two pictures begins with "After M1-plot-10:".
6. M1-con-03, tests[2] (projection): "the canonical fields of the document hold no view key" gets "(after M1-con-05)"; exitBars[1] "0 golden digests, logs or exports move with the projection key set or absent" is struck.

**18. PIC-14. The default frame is too wide for a picture to look at: 8 km, the town a quarter of the width, a street under one pixel.**

Items: M1-pic-01.  
Files: docs/build-prep/M1/work/render.json.

Evidence: Share of pixels in the exact ink tone at 1 600 px over the whole bounds: 0.116 % (flat CITY) and 0.088 % (small flat town), on both sides of the item's own bar of 0.1 %. At the town's frame 0.38 % and 0.77 %, and the town can be read (pic/flat-101-city-bounds.png beside pic/flat-101-city-town.png).

Correction:

1. builds: "It frames the whole bounds by default, or with --frame town the circle of 1.08 times the outer wall's radius," becomes "It frames the town by default (--frame town): the box of the outer wall plus a margin, or of all blocks plus the same margin where there is no wall. With --frame bounds it frames the whole bounds,".
2. tests[3].what: "the PNG of the flat town" becomes "the PNG of the flat town at the town frame".

**19. PIC-15. Four more pins of M0's workspace test go red with the scaffold. The item names one and says nothing else went red.**

Items: M1-scaf-01.  
Files: docs/build-prep/M1/work/base.json.

Evidence: plat/tools/scaffold/workspace.test.mjs: l.208 a harness owner must read M0-x-nn; l.133 to 139 the test kit has exactly four dev dependencies (axe-core is a fifth); l.316 to 318 each shipped package depends on every package before it (false for the rows of M1.md section 2); l.320 to 324 the lists of the test kit and the bench. The scaffold trial had no libraries, no harness rows and not the exact dependency rows, so it could not see them.

Correction: M1-scaf-01, builds, part (13): "In that trial nothing else of the tree went red." becomes "That trial had no libraries, no harness rows and not the exact dependency rows, so four more pins of tools/scaffold/workspace.test.mjs go red and are restated here: the owner of a harness is an M0 or an M1 item id; the test kit's dev dependencies gain axe-core; the two dependency tests (each shipped package; test kit and bench) read 'the dependencies equal the package's row of M1.md section 2', taken from tools/scaffold/m1-workspace.json."

**20. A2-05+PIC-13. The first golden waits for two more things from outside, and the plan names neither: a run on machines we do not have here, and the verdict on the ink colours.**

Items: M1-det-02, M1-gold-03, M1-exit-02, M1-ink-01, M1-label-06, M1-ren-15, M1-port-06, M1-rig-06, M1-tab-02.  
Files: docs/build-prep/M1/M1-index.json (waitsFor); work/rig.json; work/exit.json; work/content.json (M1-ink-01, M1-tab-02); work/doc.json (M1-port-06); work/plots.json (M1-label-06); work/render.json (M1-ren-15); tools/plan/prose.py (BEFORE table, section 11); README-2026-12-22.md (table of waits).

Evidence: Machines: M1-gold-03's gate names "the five-engine run equal" and its bar "identical placement digests on five engines"; M1-det-02 says a leg that cannot run is blocked "and it is never a pass". docs/HANDOFF.md lists Node arm64 and the three browsers as Mac-only steps; M0-d-06 ends incomplete here with 8 of 10 legs blocked; only Chromium is installed. M1-exit-02's third bar waits for results.json from the research side. None has a waitsFor. Colours: M1-ink-01's fourth test wants a colour distance from `pnpm scan`, but the scan only asks whether a colour's digest is in a set (plat/packages/testkit/src/scanner/scan.ts l.208). The real audit is asked for in M1-exit-02 (wave 11), after the golden has frozen the pictures (wave 10).

Correction:

1. waitsFor, index and work file: M1-det-02 "crossing: a machine with Node arm64, Firefox and WebKit"; M1-gold-03 "crossing: the palette verdict (a hash, one word, a date)"; M1-exit-02 "crossing: results.json from the research side". A line for each in the BEFORE table of prose.py.
2. The bars of M1-label-06, M1-ren-15, M1-port-06, M1-rig-06 and M1-tab-02 take their other hosts from M1-det-02's run. M1-label-06, exitBars[0]: "placement digests identical on Node x86 and five engines, 0 differences" becomes two bars: Node x86 (pr) and five engines (nightly).
3. M1-ink-01, tests[3].what: "no three colours within dE2000 2 of a hashed reference palette (corepack pnpm scan)" becomes "0 unreviewed hits of the content scan on the file". Its builds, add: "The sheet's colour values go out for the audit on the day this item lands."
4. M1-gold-03, builds, at "Before the act the seat checks the gate:" add "the palette verdict is in". M1-exit-02 only confirms it. A colour that differs in the district sheet (M1-ink-02) goes the same way.
5. prose.py section 7, rule 13, add: "The nightly tier runs on this container; its legs on other machines run on the owner's Mac or a rented arm64 runner."
6. The question to the owner is joined with M0's Mac steps (owner.md).

**21. A2-06+OW-05+A4-15. Seven of the 13 waits are empty: M1 starts only when M0 has closed. One waits for a rebuild of S4 that nobody plans, and one for an item that has landed.**

Items: M1-net-04, M1-net-05, M1-net-10, M1-city-04, M1-city-05, M1-city-06, M1-time-08, M1-time-07.  
Files: docs/build-prep/M1/M1-index.json (waitsFor); work/*.json (waitsFor of the same items); tools/plan/prose.py (sections 5, 6, 7 rule 8, 11, 13); README-2026-12-22.md lines 11 and 13 to 21.

Evidence: docs/HANDOFF.md, THE PLAN FROM HERE: the owner's Mac steps, the final report (M0-x-01), the five runs against the reference data (M0-b-05a, M0-b-05b, M0-c-07a, M0-c-07b, M0-x-03), "then M1" (order as ruled in J852). For S4 only M0-c-03 S5 is owed. plat/docs/build/landed/M0-k-07.json exists (f4cc6580). By script: the 13 rows touch 30 items; the six with a real outside wait touch 24, and 25 with the three of A2-05, so 220 items never wait, not 215. "Nine M0 items have no landed record" is eight.

Correction:

1. waitsFor becomes empty for M1-net-04, M1-net-05, M1-net-10, M1-city-04, M1-city-05, M1-city-06 and M1-time-08; M1-time-07 keeps its two crossings and loses M0-t-01.
2. prose.py, section 11, and README: "M1 starts when M0 has closed: after the final report and the five runs against the reference data. The table holds only what comes from outside the project." The first golden then waits for three things: the four font files (which any seat may fetch now), the machine run and the palette verdict.
3. prose.py, section 11, a second table, headed "only if the managing seat lets items be built before M0 closes": M1-net-04 and M1-net-10 rest on M0-c-04 S7 and S8, M0-c-05 S8, the batches s5-speed-1 and s5-speed-2, M0-a-05 S22 and the one change of J848; M1-net-05 on M0-c-03 S5; M1-city-04, -05, -06 and M1-time-08 on the runs named today; every row with the one change on it says that every stored town root moves with it.
4. "Nine M0 items have no landed record today" becomes "Eight M0 items have no landed record today", and M0-k-07 leaves the list (also in section 13; README l.48 is replaced as a whole by A2-22).
5. prose.py, section 7, rule 8: "For the two M0 rebuilds that is the landed record of the rebuild round, dated after 2026-12-22, not the older record of the stage." is struck.
6. README l.11: "215 of the 245 items never wait for anything outside M1." becomes "220 of the 245 items never wait for anything from outside the project." (print the number again when the new items stand).
7. An early start stays possible, but "M0 first" is the owner's own word (J237, J567): if the managing seat wants it, it rules so and tells them first (J854). 63 of the 74 items of waves 0 to 2 (430 of 501 hours) touch no file an open M0 round still changes; M1-wl-00 is not one of them, and M1-scaf-01's edits of the kernel's API.md and its test are merged by hand after M0-a-06 S11.

**22. A2-07. The plan does not know the one change: districts will be written in groups, one batch for a group, and a district will read its neighbour's portals.**

Items: M1-lay-02, M1-kern-02, M1-pool-02, M1-lad-01, M1-net-07, M1-wall-01, M1-wall-05.  
Files: docs/build-prep/M1/work/layout.json; work/base.json; tools/plan/prose.py (section 11, second table).

Evidence: J848 (docs/PROGRESS.md l.906); amendment-draft.md (d) on origin/wip/child-s8-plan-first: "written in lineage order in one batch per group", "A district's plan therefore does read its neighbour". The draft adds a kernel door and a rung to F-CUT. A search for these words in every item: 0 hits. M1-lay-02 (3) puts back "the one batch of this stage whose commit record names the entity" and (4) commits "in lineage order"; M1-kern-02 and M1-pool-02 count 17 op kinds.

Correction:

1. M1-lay-02, builds, words only (the item is full): (3) after "looks for the one batch of this stage whose commit record names the entity as an owner or in its role keys" add "; that batch is put back whole, also when it owns several districts". (4) "Per-district stages commit in lineage order, ties by district id." becomes "Per-district stages commit in group order, then in lineage order inside a group, ties by district id; S8 names the portals of the neighbour among its inputs."
2. M1-kern-02, tests[1].what: "OP_KIND_RANK's 17 values pinned" becomes "OP_KIND_RANK's values pinned for every op kind M0 closes with"; tests[7].what and exitBars[3].bar, and M1-pool-02, tests[2].what: "the 17 op kinds" becomes "every op kind M0 closes with". The write scope is asked by the new door too.
3. M1-net-07: one bar, "0 commits of the second rung (BandResult.rung 2)" (Q224).
4. M1-lad-01 gets no new row; it keeps the row and the fixture the one change lands with (Q257), bar 0.
5. M1-wall-01 and M1-wall-05 are written against the exact strips and the walls' repair as the one change leaves them (M0-c-02 S9, J854).
6. prose.py, section 11, second table, names the one change (see A2-06).

**23. A2-08. Three items are said to be the only ones that own files M0 still changes. There are nine, and the check that should guard it does not exist.**

Items: M1-wall-01, M1-wall-04, M1-wall-05, M1-sit-07, M1-dist-01, M1-site-06, M1-C-0062.  
Files: docs/build-prep/M1/tools/plan/prose.py (section 11); tools/plan/choices.py (row of M1-C-0062); tools/validate.py.

Evidence: M1.md l.793: "M1-net-04, M1-net-10 and M1-net-05 are the only items that own files inside S5 and S4". By the index: M1-wall-01 owns enceinte/strips.ts, M1-wall-04 nine paths of enceinte/, M1-wall-05 enceinte/rungs.ts, M1-sit-07 siting/, M1-dist-01 districts/, M1-site-06 site/src/water/. Rounds that still change them: M0-c-02 S7 to S9, M0-c-01 S7, M0-c-04 S8, the speed batches, M0-e-04 S7, M0-e-03 S6 and S7. M1-C-0062 names a check, "validator: only these two own a path under growth/ or backbone/"; validate.py holds none.

Correction:

1. prose.py, section 11: "M1-net-04, M1-net-10 and M1-net-05 are the only items that own files inside S5 and S4, because clauses 8 and 113 force it; each takes its files after the M0 rebuild round." becomes "Nine items own files that M0's last rounds change: M1-net-04, M1-net-05 and M1-net-10 (growth/, backbone/), M1-wall-01, M1-wall-04 and M1-wall-05 (enceinte/), M1-sit-07 (siting/), M1-dist-01 (districts/) and M1-site-06 (site/src/water/). Each is re-read against M0's last landing on its folder before its seat starts."
2. choices.py, row of M1-C-0062: the same nine items, in place of "Two M1 items own files inside S5 and S4".
3. validate.py: a small table folder to items for growth/, backbone/, enceinte/, siting/, districts/ and site/src/water/, red when another item owns a path there; or the words "validator: only these two own a path under growth/ or backbone/" are struck.

**24. A2-09. M0-e-04 S7, in work now, gives small scraps of land beside a wall to the wall's strip. Four bars and tests of three items break.**

Items: M1-wall-01, M1-net-07, M1-dist-01, M1-wall-06.  
Files: docs/build-prep/M1/work/layout.json (after the landing of M0-e-04 S7).

Evidence: origin/wip/child-e04-districts, docs/validation/spec-e04-districts-2026-12-22/README.md, ruling 2 (bound by J833): "scraps beside a wall go to its strip"; 457 scraps on 31 towns; the district count may be one more than the table. Against it: M1-wall-01 "strip widths equal their table row within 1 cm" and its test adopt; M1-net-07's test strip-block; M1-dist-01's bar "0 coarse faces inside the perimeter without a district on 200 fixture seeds".

Correction: When M0-e-04 S7 has landed:

1. M1-wall-01, builds, add: "Only strip faces that touch the wall's line are checked and adopted; a scrap in the strip stays setback land." exitBars[2] "strip widths equal their table row within 1 cm" gets "(faces that touch the line; exact strips of the one change)".
2. M1-net-07, test strip-block: scraps are left out.
3. M1-dist-01, exitBars[1].bar: "0 coarse faces inside the perimeter without a district on 200 fixture seeds" becomes "0 coarse faces inside the perimeter without an owner (a district or a wall strip) on 200 fixture seeds"; its test count-law allows N_d plus or minus 1, the bar M0 closes with; it goes on passing S7's new options to placeSeeds and grow.
4. M1-wall-06 reads the same owner rule.

**25. A2-10. Nobody checks at save, or at each stage's end, that every stored reference still finds its geometry. The design wants it as a hard rule.**

Items: M1-reg-03, M1-doc-03, M1-lay-02, M1-inv-02 (new).  
Files: docs/build-prep/M1/work/base.json (M1-reg-03); work/doc.json (M1-doc-03); work/layout.json (M1-lay-02); work/rig.json (M1-inv-02).

Evidence: docs/M0-FIX-QUEUE.md Q242: checkStageEnd has one caller (plat/packages/site/src/water/stage.ts l.175), checkSave none; "the save half goes to M1's io item". No item names either. The brief of M0-x-04 S5 (docs/validation/spec-x04-s5-2026-12-22/brief.md l.12 and 13) forbids a second list of record fields: the references come from the walkers of the model digest (leafRefs, plat/packages/model/src/digest/leaf.ts l.117).

Correction:

1. M1-reg-03 (owns model/src/digest/), tests, new: "every M1 kind whose record holds a geometry reference answers it through the one walker of the digest". No list of references in the slots.
2. M1-lay-02 keeps the call of checkStageEnd that M0-x-04 S5 puts into the runner; it needs no new list.
3. M1-doc-03 (7 hours, one free), builds, savePlat: "It calls checkSave with the references of the same walker and refuses by the row's name."
4. The planted breach (one dead reference for each record kind, caught at the stage's end and at save) stands in M1-inv-02, because M1-inv-01 is full.

**26. A2-11. Two hard rows of the kernel would pass for ever without looking: M0 reports them as empty because the pool is M1's, and no M1 item owns the file.**

Items: M1-pool-02, M1-inv-01.  
Files: docs/build-prep/M1/M1-index.json (owns, hours); work/base.json (M1-pool-02); work/rig.json (M1-inv-01).

Evidence: plat/packages/kernel/src/invariants/whole.ts l.355 to 361: frozen-base and pool-scope are written as vacuous, "no pool freeze at M0 (the derivation pool is M1's)"; plat/packages/kernel/test/invariants/fixtures.test.ts pins both as empty. The predicates checkFreeze and poolScopeProblems exist. Ownership by script: no item. Adding the two files to M1-pool-02: 0 red.

Correction:

1. M1-pool-02 grows from 7 to 8 hours; owns gains plat/packages/kernel/src/invariants/whole.ts and plat/packages/kernel/test/invariants/fixtures.test.ts, on the text M0-a-06 S13 leaves.
2. Its builds, add: "(6) The rows frozen-base and pool-scope report what checkFreeze and poolScopeProblems found in this run: the first at the freeze, the second at the merge." Its test: a count of 0 is a failure.
3. M1-inv-01 lists both rows, and M0-a-06 S13's new row one-record-per-face.

**27. A2-12. The reason given for using a saved map of an older role registry is wrong. The use itself is safe, for another reason, and the tests must hold that one.**

Items: M1-doc-03, M1-kern-03, M1-gold-02.  
Files: docs/build-prep/M1/work/doc.json (M1-doc-03); work/base.json (M1-kern-03); work/rig.json (M1-gold-02); tools/plan/prose.py (rule 7).

Evidence: M1-doc-03 step 5: "read goes on, also for a cache written under an older registry, because registries only append and the root is checked below." The root of such a map holds although rows are missing (Q182 (b)). What makes it safe is step 3: a registry step that changes what standing stages write moves the output version, and another output version is answered otherVersion before the registries are looked at. The design, section 3.9, amendment ab: reading is "the byte format's reading, not a promise that an older cache's content is current".

Correction:

1. M1-doc-03, step 5: "because registries only append and the root is checked below" becomes "because step 3 has found the running output version".
2. M1-doc-03, tests[4].what: "A cache with an older role registry is used when its root holds and regenerated when it does not;" becomes "older registry, same output version, root holds: ready; older registry and older output version: otherVersion, never ready; a root that does not hold: regenerate;".
3. M1-kern-03 (3), add: "Read means that the bytes can be read, not that the content is current (section 3.9)."
4. prose.py, rule 7 (and M1-gold-02), add: "A registry version that adds rows to standing towns moves the output version."
5. Both items say that this settles Q182 (b) and Q215's R17 (b).

**28. A2-13. The shared work law for the two rungs of the road edge is built, and nobody calls it. The kernel cannot stop the first rung where the law says.**

Items: M1-net-07, M1-wl-00, M0-a-09 S23, M1-kern-04.  
Files: docs/build-prep/M1/M1-index.json (one edge); work/layout.json (M1-net-07); work/exit.json (M1-wl-00); work/base.json (M1-kern-04, only if M0 leaves it); M0: one line more in the round M0-a-09 S23, before it is bound.

Evidence: M1-wl-00: "S8 takes the function through its own round; no file of S8 is touched here." No round on S8 exists after M0 and no M1 item owns a file of S8 (M1-C-0015). M1-net-07 commits by the two rungs and uses the old sum, "as districtTxLimit sums them for S8". Both rungs run inside corridorUnion, which takes one work limit for the batch; nothing stops the first rung at firstStop, and no M1 item owns plat/packages/kernel/src/arr/. Edge tried: 0 moves, 0 red.

Correction:

1. M0, now: one more line of M0-a-09 S23 (it builds the ladder and is not bound yet; its owed lines stand in docs/validation/m0-remaining-2026-12-22/README.md section 2): a second optional number beside workLimit of the batch, the first rung's stop, read by corridorUnion and bandUnion.
2. M1-net-07, dependsOn gains M1-wl-00; builds: "the kernel counters' laws over the district's faces, as districtTxLimit sums them for S8" becomes "the kernel counters' laws over the district's faces, through sharedLimit of M1-wl-00"; tests, new: "a first rung that spends its whole law leaves the second its own".
3. M1-wl-00, builds: "S8 takes the function through its own round; no file of S8 is touched here." is struck.
4. If S23 does not take the line, M1-kern-04 (6 hours) adds the number and takes the file of kernel/src/arr/ that holds the ladder into its owns. Without it the bar "0 of 1 000 batches lost to a first rung (H-092)" does not hold.

**29. A2-14. The work-limit rows are pinned to version 2 of a table M0 may still raise.**

Items: M1-wl-00, M1-wl-01, M1-wl-02.  
Files: docs/build-prep/M1/work/exit.json.

Evidence: M1-wl-00, test "rows": "M0 rows byte-equal to version 2". The table is at version 2 today. The second fit has landed (M0-f-03b S2, 8c4d5e66); S3, the table itself, is on the list of M0's last work.

Correction: M1-wl-00, tests[1].what: "M0 rows byte-equal to version 2" becomes "M0 rows byte-equal to the version M0 closes with, read from the file and not typed". M1-wl-01 and M1-wl-02 read the fit's method again now, since S2 is in.

**30. A2-15. M0's running contracts round names a refused batch in one place and M1 names it in another; no item knows the kernel's coming dry run.**

Items: M1-kern-02, M1-pool-02, M1-scaf-04, M1-fail-01, M1-wall-04, M1-inv-02 (new).  
Files: docs/build-prep/M1/work/base.json; work/exit.json; work/layout.json; work/rig.json; M1-index.json (owns of M1-kern-02).

Evidence: docs/validation/spec-a06-s12-2026-12-22/spec-M0-a-06-S11.json on origin/wip/child-a06s12: TxResult with `refused` in tx/types.ts, `dryRun` on the facade, the pinned member list gains it. M1-kern-02 puts `row` into num/result.ts. M0-c-04 S8 turns the planning batch of the wall trace into a dry run. A search for dryRun or TxResult in every item: 0 hits. S11 is running, not landed.

Correction:

1. M1-kern-02: `row` stands beside `refused` on TxResult in tx/types.ts, and one refusal carries one of the two; interfaces[1] "num/result.ts: the refusal of KernelResult { code; detail; …; readonly row?: string }, set by tx/tx.ts for a failed expect entry" moves there, and num/result.ts leaves its owns.
2. M1-pool-02 and M1-scaf-04: the member list with dryRun is the base.
3. M1-fail-01: the injector passes dryRun through, and its inserts do not count.
4. M1-wall-04: planTrace opens no dry run inside withinTraceBatch and keeps bandSlackCm.
5. One row in M1-inv-02 (M1-inv-01 is full): "one (role, entity) stands on one level", judged on every town, in place of six items that each check their writers.

**31. A2-16. M1-net-04 turns any street step that is too steep. Since today's design a street's first step is never turned, and a later one by at most 30 degrees.**

Items: M1-net-04, M1-net-09.  
Files: docs/build-prep/M1/work/layout.json.

Evidence: docs/ARCHITECTURE.md l.6860 to 6863: "by at most 30° in one step"; "A street's first step is laid as proposed ... with neither bias nor deflection, and is rejected where that is illegal". M1-net-04 (1): "A step whose grade exceeds slopeLimitOf its class is deflected along the contour, else rejected (why: slope)." M1-net-09's gridHeading snaps a heading to the nearest of four axes, up to 45 degrees.

Correction:

1. M1-net-04, builds: "A step whose grade exceeds slopeLimitOf its class is deflected along the contour, else rejected (why: slope)." becomes "A first step over the grade is rejected (why: slope). A later step over the grade is turned along the contour by at most 30 degrees, else rejected (why: slope)."
2. M1-net-09, builds, add: "ringHeading and gridHeading set the heading when a proposal is made, never as a turn of a laid step."
3. One test for each of the three rules.

**32. A2-17. One test is false by construction: after one district is drawn anew, seams further on may lawfully change.**

Items: M1-seam-01.  
Files: docs/build-prep/M1/work/layout.json.

Evidence: M1-seam-01, test "rerun": "S8 again with that district's reroll raised; every contract resolves, 0 problems; seams the district is not party to are deep-equal". plat/packages/layout/src/infill/stage.ts, runS8, hands each district's new portals to the districts cut after it; after the one change the same holds for groups.

Correction: M1-seam-01, tests[1].what: "seams the district is not party to are deep-equal" becomes "seams whose two districts are both cut before the re-rolled one are deep-equal; every other contract resolves and is complete, 0 problems". The test names the order it uses: lineage order, or after the one change the group order.

**33. A2-18+A4-11+A4-16. The plan counts sittings and no machine time, its test times rest on the one change without saying so, and whole towns meet the checks between stages only in wave 6.**

Items: M1-inv-02 (new), M1-tier-01, M1-city-02, M1-thr-01, M1-fit-01, M1-fit-03, M1-harb-01, M1-doc-06, M1-gold-03.  
Files: docs/build-prep/M1/M1-index.json; work/rig.json (new item); work/exit.json; work/plots.json (M1-fit-01, M1-fit-03); work/doc.json (M1-doc-06); tools/plan/prose.py (section 7 rule 4, section 11 second table, section 12).

Evidence: docs/validation/runs-seed-router-2026-12-22/README.md l.25 and l.56: S4, S5 and S8 alone take a median of 98.7 to 126.5 s for a CITY. S8 alone: 75.0 and 84.6 s today, 2.21 and 2.80 s planned first. M1-tier-01's lite set is 600 towns; 15 minutes on 8 cores leave 12 s of a core a town. From M1-city-02 to the golden about 13 000 towns: at a CITY's median about 400 core hours, 130 hours on one container with three workers. No summary under plat/docs/build/summaries/ holds a METROPOLIS town. strictView, frozenRun and crossStageFacts stand only in M1-inv-01 (wave 3) and in the two assemblies of wave 6, while M0's real faults were found when stages first ran together (Q5, Q7, Q8, Q14, Q20). Tried: the new item moves nothing, 0 red.

Correction:

1. New item M1-inv-02 (rig, @plat/bench, wave 5, 6 hours, dependsOn M1-town-01 and M1-inv-01, moves nothing), owns plat/bench/src/towncheck/ and plat/bench/test/towncheck/, its row in bench/manifest.json from M1-scaf-01: `corepack pnpm bench -- towncheck --set` makes the towns of the three fixed seeds with the frozen run, the strict view, the facts between stages and the invariant rows of the stages present, and prints the counts; it prints time and memory of one town for each size, METROPOLIS for the first time; it also builds the rows that do not fit into M1-inv-01 (A2-10, A2-15, A5-F13).
2. prose.py, rule 4, add: "An item that fills a slot of the town table files the output of `towncheck --set` beside its pictures. A count above that of the tree before it is a failing line."
3. M1-tier-01 reads the size of the lite set from its table and not 600; M1-time-08 step (5) (25 seeds a setting) stays as the later adjustment.
4. prose.py, section 11, second table: "M0's one change of J848: M1-city-02, M1-tier-01, the refits, M1-gold-03, M1-time-06, M1-time-08; every tier time rests on it".
5. prose.py, section 12: one line of machine hours for these runs, with a town's time today and after the one change.
6. One run of towns for many readers: M1-city-02, M1-fit-01, M1-fit-03 and M1-thr-01 read the same towns (M1-thr-01's ends of the bands stay a run of their own); M1-doc-06 joins when M1-city-01 also hands on the document; M1-par-01 keeps its own towns; M1-harb-01 stops at S4 and reads the route from S3's record.

**34. OW-02+OW-03+OW-15. The owner sees no whole town beside the references before the towns are frozen, they pick the letter size after it is frozen, and nobody has said whether a yard's sides get a fence.**

Items: M1-look-01 (new), M1-gold-03, M1-thr-01, M1-dfive-01, M1-plot-04, M1-C-0006.  
Files: docs/build-prep/M1/M1-index.json; work/exit.json (new item, M1-gold-03, M1-thr-01, M1-dfive-01); work/plots.json (M1-plot-04); tools/plan/prose.py (rule 4); tools/plan/choices.py (row of M1-C-0006, one new row).

Evidence: "First look" stands in README l.29 and M1-C-0004 only; no item makes one. Whole towns exist in wave 6 (M1-town-02, -03), the finished town in wave 7 (M1-town-04), the freeze is wave 10 (M1-gold-03), the references stand beside ours only in wave 11 (M1-dfive-01). J156 (docs/PROGRESS.md l.215): no new owner rules until a first town is on screen beside the two references. M1-thr-01 draws the letters at 6, 7 and 8 px in wave 8 "for M1-dfive-01" (wave 11), while M1-gold-03 freezes the label places at 27 zoom stops. Fences: the owner (docs/BACKLOG.md l.9) wants no plot lines "unless there's a fence"; neither docs/ARCHITECTURE.md l.8109 nor V11's row for row houses says what the sides of a yard get, and M1-plot-04 copies front and rear only. Tried in the index: 0 red, 0 items move, the golden's chain stays 82 hours.

Correction:

1. New item M1-look-01, "The first look: one page for the owner" (group exit, wave 8, 4 hours, dependsOn M1-town-04, M1-dist-02, M1-app-13; moves nothing; owns plat/docs/build/summaries/M1-look-01.json; its pictures folder needs no row). One page: nine towns (three sizes; no water, river, coast), the references beside them (that half is put together on the research side, outside plat/ and outside this seat), the letter strip in the final faces, one town with the even field and with the varied one, the closer view with and without side fences, the pair of the street switch (OW-01), the owner's start file, and one line that says what can still change.
2. M1-gold-03, dependsOn gains M1-look-01. The golden waits for the page being sent and for seven days counted from the day the pictures of M1-town-02 and M1-town-03 are sent, not for an answer.
3. prose.py, rule 4, add: "The pictures of M1-pic-01, M1-town-02 and M1-town-03 go to the owner the day they land."
4. The strip: M1-look-01 draws it, M1-thr-01 (after M1-look-01) and M1-dfive-01 read the same three files. A pick before the freeze is a fix round on M1-ink-02's cell; without a pick 7 px stands. M1-C-0006: "The 6, 7 and 8 px cap-height strip is shown at that sitting; 7 px stands without a pick." becomes "The 6, 7 and 8 px cap-height strip is shown at the first look, before the first golden; 7 px stands without a pick." Without M1-refit-01 the order turns: M1-look-01 goes to wave 9 after M1-thr-01.
5. M1-plot-04 (c), builds: "row: none at the frontage, wall or fence at the rear;" becomes "row: treatment none at the frontage and on the yard's sides, wall or fence at the rear;" (a side edge keeps its record). New test: "a row of six plots has six drawn rear bounds and no drawn side bound". One new choices row marked OWNER (visible).

**35. OW-06. Near the end the owner's Mac is needed again, alone and for hours. No question says so, and no item says how long.**

Items: M1-time-07, M1-city-06, M1-time-02, M1-C-0005.  
Files: docs/build-prep/M1/work/rig.json; tools/plan/choices.py (row of M1-C-0005); README-2026-12-22.md (question 7).

Evidence: M1-time-07 waits for "the reference machine free for the timing phase"; M1-city-06 runs alone on it; docs/ARCHITECTURE.md section 12.1 names their MacBook. Question 7 asks for a slow laptop only. M1-time-02 compares one worker with several over 2 400 towns. M0's own phase is planned at about 4.5 to 7 idle hours, at most 8 to 12 (plat/docs/build/M0.md l.308 to 311).

Correction:

1. M1-time-07, M1-city-06 and M1-time-02: write an expected machine time, and run all three in one sitting of the machine. First figure: M0's own, 4.5 to 7 idle hours, at most 8 to 12.
2. M1-C-0005 gains one line for the Mac. README question 7 names both machines and the hours; the evening of A2-05 goes into the same request (owner.md).

**36. OW-07+OW-13+A5-F18. Thirteen questions are too many: three are the owner's. Four limits they will see have no row and no question.**

Items: README questions 1 to 13, M1-C-0058, M1-C-0071, M1-C-0004.  
Files: docs/build-prep/M1/README-2026-12-22.md (block "For the owner"); tools/plan/choices.py (four new rows); tools/plan/prose.py (sections 6 and 10).

Evidence: By the design and the ledger: 1 is hidden and settled; 2 and 12 are one; 3, 4 and 13 are the design's own steps; 6 they asked for themself; 8 is decided (section 13.6, J122) and needs a date; 9 falls away with OW-01; 10 and 11 are delegated (J122, J618). Even field (5): the design asks for it, but their own words want rich and poor quarters, so they are shown it. No choices row speaks of hidden hills, greyed-out controls, one market or missing doors; M1-C-0004 names roofs only and not that every building is one rectangle. The index holds 100 of 245 items that move output.

Correction:

1. README, block "For the owner": the thirteen lines are replaced by three asks (a look of about fifteen minutes at the first whole towns; an hour for the blind comparison, with a date; the Mac, with a slow laptop if they can borrow one) and one plain list, "what the first towns do not show yet". The text is in /home/user/maps-scratch/m1review/owner.md.
2. All other rows stay the seat's decisions, open to their veto.
3. choices.py, four new rows: hills are not drawn although streets follow them; the controls for wealth and greenery are greyed out; one market; no doors. M1-C-0004, add: "and every building is one rectangle."
4. The page of M1-look-01 also shows the letter faces (M1-C-0058) and the shapes of coasts, islands and lakes (M1-C-0071).

**37. OW-08+A5-F11+A5-F35. Trades are given to quarters by a score that does not know the trade, the typing of quarters loses every distance, and one item says upstream where the design says downstream.**

Items: M1-dist-05 (new), M1-dist-01, M1-dist-03, M1-plot-05, M1-cnt-05.  
Files: docs/build-prep/M1/M1-index.json; work/layout.json (M1-dist-01, M1-dist-03); work/plots.json (M1-plot-05); work/content.json (new item, M1-cnt-05); work/base.json (file list of M1-con-06).

Evidence: M1-dist-03 step (3): "the score of a district is the sum of its kind's relation rows that hold, minus the load share, plus a random term"; nothing in it depends on the trade. docs/volumes/V11-content.md l.2403 to 2406: S7b (1) reads the kinds' affinity cells too; M1-cnt-05 types them and no item reads them. docs/ARCHITECTURE.md l.7287: "no rule gathers a dispersed class into one". In the owner reader's model 88 % of 58 shops fall in three of ten quarters and all four apothecaries in one (an estimate). M1-dist-01 reads a relation as yes or no and refuses a name it does not know, while V11 l.2379 to 2387 gives distances and the values downstream, downwind, highGround and band. M1-plot-05: "(upstream, downwind, extramural, frontage class)"; docs/ARCHITECTURE.md l.7691 says downstream, and its adjacency is gone; the field upstream runs from 0 upstream to 1 downstream. It does not show on the M1 map, but in lists and names, and it is frozen. Tried: 0 moved, 0 red.

Correction:

1. New item M1-dist-05, "Relation, affinity and spread scores" (content package, wave 2, 5 hours, dependsOn M1-con-02, M1-con-06, M1-scaf-03; moves nothing by itself). One reader turns a relation row into a value from 0 to 1: 1 within withinM, linear to 0 at beyondM; for downstream and downwind the land mean of the upstream and upwind values against min; a hard row at 0 shuts the kind out. The affinity term of a kind for a class. The spread term: minus a weight times the share of that trade already in the quarter. Both weights stand in allocation.json with a choices row.
2. M1-dist-01, M1-dist-03 and M1-plot-05 depend on it; M1-dist-01 and M1-plot-05 also on M1-cnt-05.
3. M1-dist-03 step (3): "the score of a district is the sum of its kind's relation rows that hold, minus the load share," becomes "the score of a district is the sum of its kind's relation values, plus the affinity of its kind for the class, minus the spread term, minus the load share,". Tests: a spread trade of four or more stands in at least three quarters in the median town; tanneries stand in a craft or river quarter where one exists.
4. M1-dist-01: districtRelations returns these values; M0's rows through the new reader give the old digest; one test: on a river fixture with wind the craft quarter lies downstream and downwind.
5. M1-plot-05, builds: "(upstream, downwind, extramural, frontage class)" becomes "(downstream, read from the scalar upstream where 1 is downstream; downwind; extramural; frontage class; adjacency)". Test: on a river fixture the noxious classes that need water lie on the lower half of the course.
6. M1-cnt-05 (6 hours) types the siting rows of tannery, shambles, dyer, fuller and potter in a roster file of their own, which M1-con-06's file list names.

**38. OW-09+A4-02. The check rules point to a protocol of 3 October that M0 has not worked by since 4 October, and they give all 245 items M0's full treatment.**

Items: M1.md section 7, all items without a compounding id.  
Files: docs/build-prep/M1/tools/plan/prose.py (first paragraph of section 7).

Evidence: "`plat/docs/build/M0.md` section 3 carries over whole" (M1.md l.562). The rules in force stand only in workflows/23-build-m0-waves.js l.83 (J193), l.101 (J183), l.121 (J162, J169), l.157 and 158 (the owner's cut of 4 October), tools/session/compose_entry.py l.20 to 53 (J812, J844), J264 and J290. The words self-check and blocker stand neither in M1.md nor in M0.md section 3. J567 (l.624) and docs/COMPOUNDING-MAP-2026-10-27.md l.302: full hardening is for compounding pieces, "never an open-ended round count"; J238 (l.297): what comes after M0 "can carry more risk, but not the bedrock". By count 80 items carry a compounding id and 165 do not.

Correction: prose.py, section 7: "`plat/docs/build/M0.md` section 3 carries over whole: read the brief and the code," becomes "These rules are in force; where `plat/docs/build/M0.md` section 3 says otherwise, they hold. (1) The builder checks their own work before they hand it in and files the list. (2) The first check is the full one. The second closes the item: a new finding fails it only if it is a blocker (a gate that exits non-zero, a missing interface or test id, an undeclared stub, a wrong result, a refusal of lawful input, a town that differs between two runs, a clean-room breach, a path outside plat/). (3) When a fix only adds tests, the re-check plants the named faults again and searches for nothing new. (4) At most two more fix rounds; then the managing seat rules. (5) Test runs: the item's own tests at full size, the related tests at 1 000 seeds, the whole suite only at the end of the milestone. (6) Tests that read source files from disk are run by name. (7) The content scan runs before the hand-in and at the landing. (8) Landings go in groups; each group gets one gate on the merged tree: install, lint, build, content scan, the related tests at 1 000 seeds and the tests that read sources from disk, read against the one list of declared reds. An item without a compounding id takes one full check, one closing check and at most one more fix round; what is left and fails safely is a row in M1-known-issues.md; a blocker still blocks; in doubt, treat the item as compounding. As in M0: read the brief and the code,"

**39. A4-09. Rule 2 asks for hardening rounds on 80 items until one finds nothing. In M0 such rounds did not end by themselves.**

Items: M1.md section 7 rule 2, M1-C-0063, M1-hard-01, M1-hard-02, M1-hard-03, M1-hard-04, M1-gold-03.  
Files: docs/build-prep/M1/tools/plan/prose.py (rule 2, section 12); tools/plan/choices.py (row of M1-C-0063); work/exit.json (the four closing passes).

Evidence: prose.py, rule 2: "Rounds repeat until one finds nothing". workflows/23-build-m0-waves.js l.121 and l.157: a ruling and then the owner had to end them. M0's later rounds took a median of 5.2 hours for build and check. One round on each of 80 items is 416 hours; the plan prices all fix and hardening rounds of the milestone at 323. The 80 items carry only 27 different entries. The last item with CM-27 is M1-gold-03 and with CM-21 M1-exit-01, so a round "when the last item has landed" would come after the act it guards.

Correction:

1. prose.py, rule 2: "Findings go back as a fix round. Rounds repeat until one finds nothing: that is the closing PASS," becomes "One hardening round for each compounding entry, when the last item that builds a part of it before M1-gold-03 has landed (for CM-21 that is M1-gold-01; CM-27 gets no round, M1-hard-04 judges it): 26 rounds. A second round only when the first found a blocker. What is open after that is a queue row; the golden waits for the rows that are blockers. A closing check that passes on the evidence is the closing PASS,".
2. M1-hard-01 to -04, builds: "until one finds nothing" goes; exitBars[0] of each, "closed with PASS after a round that finds nothing", becomes "closed with PASS on the evidence". They read the round records and do not repeat the rounds.
3. M1-C-0063: "takes hardening rounds from an independent seat" becomes "takes one hardening round for each entry from an independent seat".
4. prose.py, section 12: price them, 135 hours for one round each, 270 for two.

**40. OW-12+A5-F3. Parks have three answers, and features that M1 resolves but does not build (sewers, greens, shanty) are never reported as left out.**

Items: M1-dist-04, M1-ren-07, M1-lay-03, M1-city-02, M1-C-0082.  
Files: docs/build-prep/M1/work/layout.json (M1-dist-04, M1-lay-03); work/render.json (M1-ren-07); work/exit.json (M1-city-02); M1-index.json (hours of M1-lay-03); tools/plan/choices.py (row of M1-C-0082).

Evidence: M1-dist-04 claims "the district's share of the park and green quota" and tests it; M1-ren-07 paints a park of 0.3 ha or more; M1-cnt-06 types greenery.json as "the thirteen rule rows M2b reads"; M1-C-0002 and M1-C-0082 say no greens. docs/ARCHITECTURE.md l.23032 to 23034: until the network is built, the requested row "reads omitted with cause staged ..., so a CITY never claims a network it does not carry". M1-blu-01 sets sewers for every CITY and draws greens at 0.50 and shanty at 0.10; M1-lay-03's list is river, coast, lake, harbour, castle, moat, gate count, walls, plaza, and no item writes the rows.

Correction:

1. M1-dist-04, builds, add: "The park and green quota is 0 at M1; the claim runs on a fixture only." The same half-sentence in M1-ren-07 and M1-C-0082. "No parks" stands in the owner's list.
2. M1-lay-03 (5 hours, becomes 6), builds, add: "It writes the rows of features M1 resolves and does not build itself, from the resolved features and one small table feature to milestone: sewers, greens, shanty, and farms, forests and canals when asked for; each omitted, tier 6, cause staged." The type of RequestedRow.cause gains staged. Test: one CITY carries the sewers row.
3. M1-city-02 leaves these rows out of its count of failures.

**41. OW-14. The owner never gets the program. The milestone is a viewable town, but no item lets a person who does not program open it.**

Items: M1-app-13 (new), M1-look-01 (new), M1-app-10.  
Files: docs/build-prep/M1/M1-index.json; docs/build-prep/M1/work/render.json.

Evidence: M1-app-10 (wave 6, full) puts the page together; M1-scaf-01 gives two developer commands; a search of all items for a preview, a host, a server or a start file finds the timing harness's own page only (M1-time-03). M1-exit-01's record for the owner holds one picture for each size. How the map feels and the outline under the pointer cannot be judged from a picture. Tried: 0 red.

Correction: New item M1-app-13, "The owner's start file" (@plat/app, wave 7, 3 hours, dependsOn M1-app-10, moves nothing), owns plat/packages/app/start/ and plat/packages/app/test/startfile/: one file for their Mac that opens the built page in their browser with a double click; a start page that names the browser it was tested in; one test that the four scripted tasks pass through it. M1-look-01 depends on it and sends it with the pictures. It is no public preview, so the silent net need not stand first.

**42. A4-01. The plan does not say what becomes of the notes that a passing check leaves. In M0 they became rounds of their own: about half of its cost.**

Items: M1.md section 7, M1.md section 12, M1-docs-02.  
Files: docs/build-prep/M1/tools/plan/prose.py (section 7: first paragraph and a new rule 14; section 12: one line).

Evidence: plat/docs/build/checks/hardening-inventory.md section 0: 53 files, 1 922 notes and rows, 512 of them "fix now", about eight an item. workflows/23-build-m0-waves.js l.121 sent every finding that is no blocker into a notes file; J238 brought them back into M0. docs/lane-events.log, 14 October to 13 November: 104 hardening rounds with 1 079 lane hours and 28 re-checks with 221, of about 2 600 in all. J840: 44 later notes asked for work nobody carried. Section 7 (13 rules) has no word on notes; rule 5 and M1-docs-02 cover only a shortfall that already fails safely.

Correction:

1. prose.py, first paragraph of section 7: "M1 adds thirteen rules." becomes "M1 adds fifteen rules." (rule 15 is A4-13).
2. New rule 14: "**The notes of a passed check.** Before an item lands, each note of its check ends in one of four ways, written in the check file. (a) Fixed now by the author: own files, text or tests only, at most an hour for all of them. (b) One line in the batch list of its package: the edit, the test that will hold it, the planted break. (c) Handed by id to the later item that takes the file over. (d) Closed, with the reason. A change of output or a new design is a queue row. No item gets a round of its own for notes. From wave 3 on, a package's list runs as one batch, one build and one check, each time the last item of a wave has landed. The record of the wave counts the open notes."
3. Section 12: one line for these batches.

**43. A4-03. The estimate says that M0's times are not recorded. They are, and they give a very different upper end: about 240 to 290 person-weeks if M0's later rounds are repeated, not 109.**

Items: M1.md section 5, M1.md section 12, README, risk "The estimate".  
Files: docs/build-prep/M1/tools/plan/prose.py (sections 5, 12 and 13); README-2026-12-22.md l.41.

Evidence: docs/lane-events.log holds dated lines for about 780 lanes. 62 M0 items with an estimate of 377 hours: the first loop (build, check, fix, re-check) took 1.11 to 1.33 times the estimate; with the joint checks per group 1.8 to 2.1; with all later rounds 5.8 to 6.9. The refuter's own count of all lanes: 2 197 to 2 621 lane hours. A first check cost 0.70 to 0.74 of its first build, a fix 0.31 to 0.35 (the plan assumes 0.25 and 0.2). Of 385 checks 118 followed a failed one; the rest judged new work. The 21 rounds of twenty are no floor: started one by one, today's items need 110 hours of sittings with twenty seats, not 139 (the writer ran the reader's simulation again, 1 200 runs; it also gives the calendar below).

Correction:

1. prose.py, section 12: strike "How long a check or a fix round took is not recorded.", strike "what M0 took is not recorded in the tree, so this plan draws no ratio from it.", and strike the table line "the high end: M0's count of rounds, four checks an item at a quarter of a sitting each".
2. In their place three lines in lane hours, measured on M0, waits for test runs included, computed on the final sum (256 items, 1 679 hours; print them again from the index): first loops 1 860 to 2 230 (47 to 56 person-weeks); with one joint check for each group 3 040 to 3 530 (76 to 88); if every later round of M0 is repeated about 9 700 to 11 600 (240 to 290). "Rules 2 and 14 decide between the second and the third. The ratios hold only if these hours are estimated on the scale of M0's."
3. Calendar: "With twenty seats the first loops take about 196 hours (one run in ten under 162, one in ten over 245); M0 ran 5.7 lanes at once on average, and at that width they take 330 to 390."
4. Sections 5, 12 and 13: strike "That count is a floor.", "That floor has no fix round in it." and "is a floor.".
5. README l.41: "at that rate M1 is about 109, twice the design's figure. The prices of a check and a fix round are assumptions." becomes "measured on M0's log, the first loops are 47 to 56 person-weeks, 76 to 88 with joint checks, and 240 to 290 if M0's later rounds are repeated."

**44. A4-04+A4-05. The four refits land one after another by the text, but the index does not say so, and they stand in an order in which the second undoes the first.**

Items: M1-refit-01 (new), M1-wl-03 (new), M1-thr-01, M1-fit-01, M1-fit-03, M1-harb-01, M1-wl-01, M1-gold-03, M1-host-07.  
Files: docs/build-prep/M1/M1-index.json (items, edges, hours, the text of wave 8); work/exit.json (the two new items, M1-thr-01, M1-harb-01, M1-wl-01, M1-gold-03); work/plots.json (M1-fit-01, M1-fit-03); tools/plan/prose.py (section 5, order in wave 8).

Evidence: prose.py l.117 and the closing sentence of four items: "each reads its towns again on the tree the one before it left". dependsOn of M1-fit-01, M1-fit-03 and M1-harb-01 holds no such edge; with them the longest chain is 110 hours over 16 items in 16 waves, not 93 over 13 in 13. Order: docs/ARCHITECTURE.md l.6212: stage land is plot area divided by plotShare; l.21166: the frame side is rescaled so that the settlement fills 0.12 of the frame. The text fits the frame first and the plot share after it. M1-town-04 is no ancestor of M1-thr-01. M1-gold-03 counts the cell of M1-host-07 among the refits, prose.py l.117 does not. Tried: 0 red, 13 waves, longest chain 90 hours with this change alone.

Correction:

1. New item M1-refit-01, "The one refit sitting" (group exit, wave 8, 8 hours, moves output; owns plat/docs/build/summaries/M1-refit-01.json; dependsOn M1-town-04, M1-city-01, M1-fit-01, M1-fit-03, M1-harb-01, M1-cnt-01, M1-cnt-04, M1-blu-01, M1-sit-06, M1-net-02; takesOver, all under plat/packages/tables/data/, roster/settings.json, roster/families.json, harbour.json and market.json from M1-con-06, ladder.json from M1-tab-03). It runs the harnesses once on the lite towns and the harbour seeds, writes one patch in this order: plot share and budgets, then the frame side from the measured area times the old plot share over the new one, the detour factor, the harbour switch and portRef; then one confirming run. The cell of M1-host-07 goes into the same patch when it has landed, else right after.
2. M1-fit-01 (8 hours, becomes 6), M1-fit-03 (5, becomes 3) and M1-harb-01 (5, becomes 3) lose M1-town-04, become harnesses with fixture tests in wave 6 and move no output; M1-harb-01 gets edges on M1-sit-06 and M1-net-02.
3. M1-thr-01 (wave 9) depends on M1-refit-01 and only reads. New item M1-wl-03 (4 hours, wave 6, after M1-city-01 and M1-wl-00) owns plat/bench/src/worklimits/ and plat/bench/test/worklimits/. M1-wl-01 keeps the fit and depends on M1-refit-01 and M1-wl-03 in place of the four. M1-gold-03 depends on M1-refit-01.
4. prose.py, section 5: "the refits land one after another: M1-thr-01 (the frame side), M1-fit-01, M1-fit-03, M1-harb-01." becomes "M1-refit-01 is the one refit sitting; M1-thr-01 reads after it." The closing sentence of the four items goes; the text of wave 8 in the index changes with it.

If this is not wanted: write the order M1-fit-01, M1-thr-01, M1-fit-03, M1-harb-01, add the edges (M1-thr-01 also on M1-town-04), and print 110 hours, 16 items and 16 waves.

**45. A4-06. Nineteen bars are judged on whole towns before the refits. If a refit moves a cell, all run again, and that second run has no hours and no owner.**

Items: M1-wl-01, M1-gold-03, M1-doc-06, M1-prop-02, M1-zoom-02, M1-zoom-03, M1-zoom-04, M1-zoom-05, M1-det-01, M1-det-02, M1-time-05, M1-city-02, M1-city-03, M1-city-04, M1-ctl-02, M1-edge-01, M1-edge-02, M1-fail-01, M1-par-01, M1-wl-02, M1-port-06.  
Files: docs/build-prep/M1/M1-index.json (dependsOn and hours of M1-wl-01); work/exit.json; work/doc.json; work/plots.json; work/rig.json (the nineteen items, each in its own file).

Evidence: M1-gold-03 (8 hours, the limit), builds: "the bars of wave 7 run again first". The nineteen items hold 123 of wave 7's 155 hours. M1-wl-01 is the last refit, not M1-refit-01. The writer's check: M1-par-01, M1-port-06 and M1-city-04 wait for things outside plat/ or for M0's reference runs; as edges of M1-wl-01, which the refuter proposed, they would put the golden behind those waits, and today it does not stand behind them. Tried with sixteen edges: 0 red, 13 waves, 93 hours, golden at hour 82 with 219 items before it.

Correction:

1. The nineteen items land on their harness, their planted breaks and a few towns. Their bars on whole towns are timed "after M1-wl-01" and run by its seat (section 7 rule 11).
2. M1-wl-01 depends on sixteen of them (all but M1-par-01, M1-port-06 and M1-city-04) and takes 7 hours: 3 for the fit, 4 for the readings, once M1-wl-03 is split off. The rows of the other three that can run without a crossing are read in the same run when their item is built, as M1-gold-03 says today; the rest when their input lands.
3. All readings share one run of towns through M1-city-01, that of M1-city-02's exit. M1-wl-01 draws the 36 pictures again if a cell moved.
4. M1-gold-03, builds: "When a refit moved a cell after M1-town-04, its 36 pictures are drawn again and the bars of wave 7 run again first." goes.

Without the split: name one seat and its hours for the second run.

**46. A4-07. Items that read a file of rows do not depend on the item that writes the rows, and eight row items test against a sibling's rows that need not be there yet.**

Items: M1-ros-01, M1-ros-03, M1-cul-01, M1-name-01, M1-name-02, M1-plot-04, M1-plot-06, M1-plot-07, M1-plot-09, M1-dist-01, M1-dist-03, M1-blu-01, M1-port-04, M1-cnt-03, M1-cnt-04, M1-cnt-08, M1-cnt-09, M1-cnt-10, M1-cnt-12, M1-cnt-13.  
Files: docs/build-prep/M1/M1-index.json (dependsOn, with the copies in work/<group>.json); work/content.json (times of the test lines).

Evidence: M1-con-06 leaves every data file with an empty list of rows. M1-ros-01 reads the rows of M1-cnt-03, -04 and -12 and depends on none of them; the same holds for the readers below. Tests: M1-cnt-09 "pack" needs M1-cnt-07, -08, -13; M1-cnt-12 "hard edges" needs M1-cnt-02; M1-cnt-03 "seats" and M1-cnt-04 "classes" need M1-cnt-01; M1-cnt-10 "culture" and M1-port-04 "class-known" need the four class files. Edges between the row items would move 75 items (14 waves, 101 hours); the edges below move one. Tried: 0 red, 13 waves, 93 hours.

Correction:

1. New edges, from the reader to the rows: M1-ros-01 on M1-cnt-01, -02, -03, -04, -12; M1-ros-03 on M1-cnt-04; M1-cul-01 on M1-cnt-10; M1-name-01 on M1-cnt-07, -08, -09, -13; M1-name-02 on M1-cnt-09, -10; M1-plot-04 and M1-plot-09 on M1-cnt-01, -10; M1-plot-06 on M1-cnt-01, -04; M1-plot-07 on M1-cnt-01, -02, -03, -12; M1-dist-01 and M1-dist-03 on M1-cnt-05; M1-blu-01 on M1-cnt-05, -06; M1-port-04 on M1-cnt-01, -02, -03, -12 (it moves to wave 3).
2. No edges between the row items. A test line that reads a sibling's rows is timed "after <that sibling>"; in a batch (A4-13) it runs once on the whole batch. M1-site-05's line on climate rows is timed "after M1-cnt-06".
3. One small script holds this for the whole plan: for each item, every data file its text or tests read has its writer among the item's ancestors. By word search the refuter found four more: M1-site-01, -02, -03 and -05 read cells of terrain.json that only M1-site-04 types (four edges: seven items move one wave, 0 red; or the tests bring their own row).

**47. A4-08+A5-F23. One of the five governments names an office whose building class M1 does not have, so two tests of the same item cannot both hold.**

Items: M1-cnt-03, M1-ros-01, M1-tab-01.  
Files: docs/build-prep/M1/work/content.json (M1-cnt-03, M1-ros-01, M1-tab-01).

Evidence: docs/volumes/V11-content.md l.3666: merchant_oligarchy has "harbour reeve, harbour_master 1 at a port"; its class row is l.1717, in a family no M1 item writes (M1-cnt-12 defers it to M3a). M1-cnt-03 asks for government rows equal to V11 cell for cell and for "every seat, office seat and temple class is a live class id". In the same item five row families (apothecary, herbalist, barber_surgeon, healer, scriptorium) are said to be built detached.

Correction:

1. M1-cnt-03, test "seats": "every seat, office seat and temple class is a live class id;" becomes "every seat, office seat and temple class is a live class id, or a class named in the head of the file as landing later; that list holds harbour_master alone;".
2. M1-cnt-03, builds: "At M1 every one of these classes is built detached with one main wing." becomes "At M1 every class of the institution and compound families is built detached with one main wing."
3. M1-ros-01: an office whose class has no row is left out and reported once; test on a port town under merchant_oligarchy. M1-tab-01's check for dangling ids reads the same list. The item that later writes the row strikes the entry.

**48. A4-10. Rule 5 stops the item of the seat that finds a fault, even when the fault is in somebody else's code. In waves 5 to 8 one fault would hold many items.**

Items: M1.md section 7 rule 5, M1-town-02, M1-town-03, M1-town-04, M1-city-02, M1-gold-03.  
Files: docs/build-prep/M1/tools/plan/prose.py (rule 5).

Evidence: prose.py, rule 5: fixed "before that item or the finder's item is passed". In M0 four closing checks failed a round for a fault that was the same on the tree before it: plat/docs/build/checks/M0-c-04-s1.md l.38, M0-a-09-s5.md l.27, M0-a-09-s12.md l.36, M0-a-09-s15.md l.186.

Correction: Rule 5: "is fixed when found, in the item that owns the code, before that item or the finder's item is passed." becomes "in the item's own code: no pass. If the checker shows that the same input fails on the tree without the item, it is a row in M1-known-issues.md with its repro, written the same day; the item that owns the code is fixed at once, and the finder's item can pass. M1-town-02, M1-town-03, M1-town-04 and M1-city-02, whose bars count faults in whole towns, still wait for the repair, and M1-gold-03 does not start while such a row is open. A refusal of lawful input is a fault like a throw (J264)." The last sentence of the rule, "A checker never passes an item with a known throw.", becomes "A checker never passes an item with a known throw of its own code."

**49. A5-F37. The city wall would be drawn at about half the width the milestone's own bar asks, on every town.**

Items: M1-wall-01, M1-ren-03, M1-ren-05, M1-ren-06, M1-zoom-03, M1-C-0070.  
Files: docs/build-prep/M1/work/layout.json (M1-wall-01); work/render.json (M1-ren-03, M1-ren-05, M1-ren-06); M1-index.json (restates of M1-wall-01); tools/plan/choices.py (row of M1-C-0070).

Evidence: plat/packages/tables/data/walls.json, era default: thicknessM 2; M1-wall-01 keeps it. The drawn wall is three times the model's thickness (docs/ARCHITECTURE.md l.14133): at 0.816 pixels a metre 2 m gives 4.9 pixels, towers 9.8; the reference rows ask 6.34 (allowed 5.39 to 7.29) and 12.68. The clip: M1-ren-03, -05 and -06 cut the symbol at the band's inner edge, the design at the setback line. M1-ren-03's own test asks "wall 6.1" and "0 wall area over the town side"; both cannot hold.

Correction:

1. M1-wall-01 writes thicknessM 2.5, innerSetbackM 6.75 and outerSetbackGlacisM 13.75. The lines stay at 8 m and 15 m, so no street and no block moves. "(2 / 2 + 7 = 8 m today)" becomes "(2.5 / 2 + 6.75 = 8 m)". restates gains plat/packages/layout/test/enceinte/trace.test.ts (l.278 expects 200 cm). The three numbers go into M1-C-0070.
2. M1-ren-06 hands the inner setback line in its column ("the inner band edge used to clip the symbol on its inner side" becomes "the inner setback line, at which the symbol is clipped"); M1-ren-03 ("the wall stroke, clipped by its inner band edge" becomes "the wall stroke, clipped at the inner setback line") and M1-ren-05's clip path use it.
3. M1-ren-03's test: visible wall 6.1 pixels at 0.816 pixels a metre; at the coarsest stop 0 wall pixels past the setback line.

**50. A5-F10. The extra bridge, a deck where no bridge site stands, is lost for every growth stage after the first.**

Items: M1-net-10, M1-net-05, M1-net-04.  
Files: docs/build-prep/M1/work/layout.json (M1-net-10); M1-index.json (hours, dependsOn, takesOver of M1-net-10).

Evidence: docs/ARCHITECTURE.md l.6113: the rung runs in S4 and, at stages after the first, in S5b (l.5872). M1-net-05 adds it in backbone/ only. S5b calls the ladder itself (plat/packages/layout/src/growth/mainRoads.ts, two calls) without the option, and no item takes that file for it. Tried: 0 moved, 0 red.

Correction: M1-net-10 (6 hours, becomes 8) takes plat/packages/layout/src/growth/mainRoads.ts over from M1-net-04, gets an edge on M1-net-05, passes extraBridge at both calls and commits its ground batch before S5b's street batch. Test: a river town at stage 2 with every bridge site given up gets a deck marked over: 'added'.

**51. A5-F9. Row houses on a steep slope: three items give three answers, and one of them counts the missing step as built.**

Items: M1-plot-08, M1-plot-09, M1-lad-01.  
Files: docs/build-prep/M1/work/plots.json (M1-plot-08); work/rig.json (M1-lad-01); tools/plan/choices.py (one new row).

Evidence: docs/ARCHITECTURE.md l.1774: beyond skirtMaxCm the footprint "is split along the contour into stepped wings". M1-plot-09 puts that to M2b; M1-lad-01 lists "F-SITEPLAN's stepped" among the rungs built at M1 with a bar of 0 not built; M1-plot-08's "stepped" means tiers standing on each other, another thing. No choices row says that houses on slopes stay whole. M1-plot-07 and M1-plot-08 are full.

Correction:

1. One choices row marked OWNER: "Houses on steep slopes stay in one piece until M2b."
2. M1-lad-01, builds: "F-SITEPLAN's stepped, lower coverage," becomes "F-SITEPLAN's lower coverage,"; the rung goes to DEFERRED_LADDERS with M2b.
3. M1-plot-08, defers: "stepped, oval and deck constructions -> M3a" becomes "stacked tiers, oval and deck constructions -> M3a".
4. A line in the owner's plain list (owner.md has it).

**52. A5-F22. Twelve building classes carry a condition that no column holds and no item reads, while four items promise to equal the volume cell for cell.**

Items: M1-cnt-01, M1-cnt-02, M1-cnt-03, M1-cnt-12.  
Files: docs/build-prep/M1/work/content.json (M1-cnt-01, M1-cnt-02, M1-cnt-03, M1-cnt-12); tools/plan/choices.py (one new row).

Evidence: docs/volumes/V11-content.md l.1520 tower_house, 1609 market_hall, 1610 cloth_hall, 1618 auction_house, 1619 assay_office, 1620 customs_house, 1621 toll_house, 1626 caravanserai, 1641 guildhall, 1645 archive, 1670 university, 1672 scriptorium. The class row (docs/ARCHITECTURE.md, BuildingClassRow) has perCapita, perOther, min, max, firstAtPopulation and requires, no more. M1-ros-01 is full, so it cannot take twelve new rules.

Correction: One choices row, no new code: tower_house by firstAtPopulation 10 000; market_hall and scriptorium by perOther; cloth_hall and guildhall by their rate alone; customs_house by requires harbour; auction_house, assay_office, archive, university, caravanserai and toll_house 0 until M2b. In the bars of the four items "equal to V11 cell for cell" becomes "equal to V11 cell for cell, except the rows that choice names", and each of the four holds its own rows against it in a test.

**53. A5-F24. A town of 5 000 people would have no prison, court, hospital, monastery or coaching inn, because the rate is rounded down and the size gate does nothing.**

Items: M1-ros-01, M1-tab-01.  
Files: docs/build-prep/M1/work/content.json (M1-ros-01); tools/plan/choices.py (one new row).

Evidence: M1-ros-01 step (2): "floored; at least min once v reaches firstAtPopulation". docs/volumes/V11-content.md: prison one per 25 000 from 5 000 on (l.1643), courthouse one per 20 000 (l.1642), hospital (l.1666), monastery (l.1664), coaching_inn (l.1625), cemetery one per 40 000 from 20 000 on (l.1668). By script 52 of the 59 rows with a rate and a gate behave so. The design's one worked case reads the gate as the first one (docs/ARCHITECTURE.md l.6190). Neither says how to round.

Correction: M1-ros-01, builds: "at least min once v reaches firstAtPopulation;" becomes "at least 1, and at least min, once v reaches firstAtPopulation;". One choices row with the reason; it adds that first means one building and not a new rate, that the commonness of M1-tab-01 uses the same rule or says why not, and that the principal market is left out, because second markets come with M2b. Test: prison 0 at 4 990, 1 at 5 000 and at 25 000, 2 at 50 000.

**54. A5-F15. One thin house stops its whole block from being drawn as one mass, so most blocks stay speckled when the map is zoomed out.**

Items: M1-ren-07.  
Files: docs/build-prep/M1/work/render.json (M1-ren-07).

Evidence: docs/ARCHITECTURE.md l.16102 gives the closing up "on a mass thinner than 2r"; M1-ren-07 does so when a footprint is thinner. r is three quarters of a pixel, so a house 5 m wide stops its block once a pixel is wider than 3.3 m; a shed is thinner still.

Correction: M1-ren-07, builds: "When the kernel refuses the closing, or a footprint is thinner than 2r, the footprints stay unmerged." becomes "When the kernel refuses the closing, or the closed mass is thinner than 2r, its footprints stay unmerged; a thin footprint never stops its block." Test: six row houses 5 m wide and 10 m deep at 4.2 m a pixel give 1 mass.

**55. A5-F25. The hash of the shipped name pack does not cover its word lists: a changed word leaves the hash as it was, and a saved town silently gets other names.**

Items: M1-pack-01, M1-cnt-09.  
Files: docs/build-prep/M1/work/doc.json (M1-pack-01).

Evidence: M1-cnt-09: the pack file "holds no copy of a list" and "the hash covers the pack file and the pinning content of every slice and corpus it names". M1-pack-01: "packHash is H128 of the pack's canonical JSON text". An edge from the pack to the rows would move 33 items and lengthen the chain to 97 hours, so none is added.

Correction: M1-pack-01, builds: "packHash is H128 of the pack's canonical JSON text," becomes "packHash is H128 of the pack's canonical JSON text with each named slice and corpus replaced by its pinning hash,". It stays in wave 2 and tests on a fixture pack; the line that pins the shipped pack is timed "after M1-cnt-09" and run by whichever lands later. Tests: one changed word moves the hash; a document made before opens read-only and names its pack.

**56. A5-F31. The registry's row lacks five columns that its own clause names.**

Items: M1-reg-01.  
Files: docs/build-prep/M1/work/base.json (M1-reg-01).

Evidence: docs/ARCHITECTURE.md l.3798 to 3813 lists undo, migration, lifecycle row, invariant scopes and pick behaviour for each kind; l.19190 and 19191: the path test fails when a type is missing from "generation, digest, render, export, persistence, edit, undo, migration". M1-reg-01's EntityRow has none of the five and no defers line. Its verticalEnds returns two heights; l.3572 gives each end a height and a point. The item is full.

Correction: M1-reg-01: five more columns; each holds a value or the name of the milestone that fills it, never blank. One mutant for each path. verticalEnds returns { elevationCm, at } at both ends. If that does not fit, registry/vertical.ts with its test goes to M1-reg-02 (5 hours) with a takesOver row.

**57. A5-F19. Eleven measures of the reference table hold target rows and no item computes them, while the parity record asks a verdict on every target row.**

Items: M1-rig-04, M1-rig-03, M1-rig-01, M1-par-01, M1-rig-06, M1-zoom-03.  
Files: docs/build-prep/M1/work/rig.json (M1-rig-01, M1-rig-03, M1-rig-04, M1-rig-06); work/exit.json (M1-par-01).

Evidence: plat/packages/testkit/baselines/baselines.json (491 rows, read by script): water.channelWidth, seven draw rows, castle.area, castle.compact and district.area. M1-par-01: "every target row has a verdict and none fails; a reference cell without its row reads fail".

Correction:

1. M1-rig-04 (5 hours) also measures water.channelWidth.
2. M1-rig-03 also gives draw.casingLaw, draw.roundJoins, draw.wallsAfterBuildings and draw.widthPx, fed by M1-zoom-03.
3. M1-rig-01 names castle.area, castle.compact and district.area by id in its group of anchors.
4. M1-par-01 and M1-rig-06 list as "unread, later": plot.moran and plot.cvDistrict (they say nothing on an even field), pop.perBuilding, draw.capSquare, draw.hatchPerWing, draw.shadowQuadsPerWing, tree.* and wealth.*. Any other target row without a measure fails.

**58. A5-F8. The chance of a harbour was widened from coast towns to river towns, and nobody says so. Most inland river towns would get a harbour by one click.**

Items: M1-blu-01, M1-C-0068.  
Files: docs/build-prep/M1/work/content.json (M1-blu-01); tools/plan/choices.py (row of M1-C-0068).

Evidence: docs/ARCHITECTURE.md l.5992: "P(harbour | coast)". M1-blu-01: "The harbour row is read only with a coast or a river."; M1-C-0068, marked OWNER: "harbour (with water) 0.70, 0.85, 0.95" with no word on the changed condition.

Correction: M1-blu-01, builds: "The harbour row is read only with a coast or a river." becomes "The harbour row is read only with a coast; a harbour asked for on a river or lake is still answered." M1-C-0068: "harbour (with water) 0.70, 0.85, 0.95" becomes "harbour (with a coast) 0.70, 0.85, 0.95"; the row also says that the axis of eras is left out at M1. The question to the owner stays as it is.

**59. A5-F14. The routine that hands old addresses to re-made houses loses one of its two measurements and its own fallback.**

Items: M1-city-03, M1-id-02.  
Files: docs/build-prep/M1/work/exit.json (M1-city-03); work/base.json (M1-id-02).

Evidence: docs/ARCHITECTURE.md l.11244 to 11249: measured on B-EDIT-lite and on a fixture derived again from S1; fallback "matching runs per static-index partition". M1-city-03 runs B-EDIT-lite only, and both items name the 1 m radii, which the design gives for the bar on kept addresses and not for time. The reader's salt on S1 is refused by the design; the refuter's fixture needs none.

Correction: M1-city-03 (6 hours) adds a fixture: one town made twice from one seed, the second time with one S1 parameter changed in the blueprint, then matched whole, time per entity by kind against the budget. Both items name the match for each partition of the index as the fallback for a missed time row, a declared shift.

**60. A5-F4. The rule that keeps a coast from crossing itself is replaced by its fallback, and the case of two facing arms is missing.**

Items: M1-site-01.  
Files: docs/build-prep/M1/work/content.json (M1-site-01); tools/plan/choices.py (one new row).

Evidence: docs/ARCHITECTURE.md l.6034 to 6036: at most 0.8 of the local feature size, read by the spine reader, the sampled axis only as its downgrade, and "for an open arm, the distance to the facing arm or the frame". M1-site-01 step (3) takes the sampled axis as the rule. The item is full.

Correction: One choices row says why the sampled axis is the rule at M1. M1-site-01, step (3): "sampled medial axis on that side." becomes "sampled medial axis on that side, and for an open arm to 0.8 of the distance to the facing arm or the frame." Test: two arms that face each other never cross, for any noise draw.

**61. A5-F42. The frozen reference set has no home for its size, and every later version copies it again.**

Items: M1-gold-01, M1-gold-03, M1-scaf-01.  
Files: docs/build-prep/M1/work/rig.json (M1-gold-01); work/exit.json (M1-gold-03); work/base.json (M1-scaf-01).

Evidence: docs/ARCHITECTURE.md l.20712: PNGs "content-addressed in plat/goldens/png/ (large-file storage)"; no item and no file of the plan names such storage. By M1-doc-06's budgets (0.6, 3 and 8 MB a document) one final state of 144 towns is about 557 MB, before the frozen outputs of each stage and the pictures. M1-gold-01 keeps chunks under store/o<k>/chunks and copies the entries at each re-signing.

Correction:

1. M1-gold-01: "stored as chunks named by their hash under store/o<k>/chunks;" becomes "stored as chunks named by their hash in one folder for all versions, store/chunks/<hash>;". It measures the bytes of one real entry and prints the sum for 144. One sentence: the golden check leaves pictures to M1-zoom-01's comparison (SSIM 0.995), never to the hash.
2. M1-scaf-01 puts chunks and PNGs under large-file storage, or a choices row says where the bytes live.
3. M1-gold-03 checks the figure against a limit before the act.

**62. A5-F32. A derivation row may name several chance concerns; the plan's type allows one, so six rows would be refused or cut short.**

Items: M1-port-04, M1-reg-02.  
Files: docs/build-prep/M1/work/doc.json (M1-port-04); work/base.json (M1-reg-02).

Evidence: docs/ARCHITECTURE.md section 7.7: DR1, DR5, DR10, DR14, DR15 and DR17 name two or more. M1-port-04: "chance (one concern name or none)". M1-reg-02 refuses "a path covered by two rows", which DR5, DR12 and DR13 lawfully do.

Correction: M1-port-04: "chance (one concern name or none)" becomes "chance (a list of concern names, each checked, or none)"; the same in M1-reg-02's DerivationRow. DR1's names are written out one by one (terrain.noise, terrain.controls, water.coast, water.river, water.islands, water.delta). In M1-reg-02's derivationProblems "a path covered by two rows;" goes; it becomes a note in the report.

**63. A5-F20. Church families have no rule for storeys, towers have no formula, and the keep has two heights.**

Items: M1-cnt-01, M1-plot-09, M1-wall-03.  
Files: docs/build-prep/M1/work/content.json (M1-cnt-01); work/plots.json (M1-plot-09); work/layout.json (M1-wall-03).

Evidence: docs/volumes/V11-content.md l.2125 to 2145: five families have an empty upper storey; church and cathedral have a tower storey height and a spire factor, which M1-cnt-01's list of columns leaves out. M1-plot-09's eaveCm is undefined for them, and towerCm has no formula. M1-wall-03: "keep 2.5 times the curtain's height", beside the castle row of the heights table.

Correction:

1. M1-cnt-01 names all eight columns: "roof pitch, tower storeys, attic and parapet," becomes "roof pitch, tower storeys, tower storey height, spire factor, attic and parapet,".
2. M1-plot-09: a family without an upper storey has 1 floor. "towerCm is set only for a class whose row has tower storeys." becomes "towerCm is absent at M1, because no M1 building has a tower wing."
3. M1-wall-03: "Heights: keep 2.5 times the curtain's height." becomes "Heights: the keep takes the castle row of the heights table."

One test each.

**64. A5-F16. Two columns that set houses back from the street are invented without a value and without a row; one of them is read by nobody.**

Items: M1-cnt-01, M1-con-06, M1-plot-07, M1-cnt-10.  
Files: docs/build-prep/M1/work/content.json (M1-cnt-01, M1-cnt-10); work/base.json (M1-con-06); work/plots.json (M1-plot-07); tools/plan/choices.py (one new row).

Evidence: M1-cnt-01: "families.json also gives setbackM.front and setbackM.side per band, which M1-plot-07 reads." beside "Every number is V11's". The design speaks of "the template's setback" (docs/ARCHITECTURE.md l.8130) but keeps it in the culture's layout row (s10.setbackCm). M1-plot-07 takes side yards from the coverage.

Correction:

1. M1-cnt-01: "families.json also gives setbackM.front and setbackM.side per band, which M1-plot-07 reads." becomes "families.json also gives setbackM.front per band, which M1-plot-07 reads." One choices row, marked OWNER: each value with its reason. M1-con-06's row type carries the column.
2. M1-cnt-10 types s10.setbackCm and says that no stage reads it at M1.

**65. A5-F12. The table of street ways contradicts its own test, so a right file fails.**

Items: M1-cnt-10.  
Files: docs/build-prep/M1/work/content.json (M1-cnt-10).

Evidence: M1-cnt-10, builds: "Ways: a row per way class with depth 0 to 4"; test: "each of the five tables has exactly 1 row, germanic"; docs/volumes/V11-content.md l.4850 keys the row by culture and class.

Correction: Test: "each of the five tables has exactly 1 row, germanic;" becomes "culture.ways has one row for each way class, the other four tables one row, germanic;". The interface line says the same.

**66. A5-F28. The ringed and the american street pattern cannot be built as written: their rows for turning, the ring branch and one switch are in no item.**

Items: M1-tab-04, M1-net-09, M1-net-04.  
Files: docs/build-prep/M1/work/content.json (M1-tab-04); work/layout.json (M1-net-09, M1-net-04); M1-index.json (hours of M1-net-09, takesOver); tools/plan/choices.py (one new row).

Evidence: docs/ARCHITECTURE.md l.6852 to 6859. M1-net-09 reads "the row's turn per step" and "the preset's grid table" from rows that M1-tab-04 does not write and hands to M1-net-04, which stands a wave later. M1-tab-04 writes the crossing rows into ways.json, while M0 reads them from regimes.json. The rows know stop, cross and deflect; M1-net-09 answers yes or no. Tried: 0 moved, 0 red.

Correction:

1. M1-tab-04 (6 hours) takes regimes.json over from M1-tab-03 and writes heading.ringed, heading.american, crossing.ringed, crossing.american and the junction rows there; no crossing row in ways.json. M1-net-04 takes the file after it.
2. M1-net-09 (5 hours, becomes 7) answers stop, cross or deflect and gives the ring branch and the switch for the bias to the destination; M1-net-04 calls them.
3. One choices row for the numbers, one test for each pattern.

**67. A5-F30. A test of the world port asks for more than the design and cannot hold.**

Items: M1-port-05.  
Files: docs/build-prep/M1/work/doc.json (M1-port-05).

Evidence: docs/ARCHITECTURE.md l.19726 (T20-11): every door and host field "beyond the dossier's content is optional". M1-port-05 leaves out the digest's fields too and asks for the same bytes; without them a rule lawfully takes its default and the town differs.

Correction: M1-port-05, builds: "The schema and the types accept it and the creation bytes are the same." becomes "The schema and the types accept it. For the host context and the call options the creation bytes are the same; a digest field left out takes its fallback." The test asks for identical bytes only there.

### Improvements (26)

**68. PIC-19+OW-10. The README promises the owner a comparison of the even field that nobody files, and the question says less than the switch does: blocks, courts and back lanes even out too.**

Items: M1-dist-02, M1-C-0014, M1-look-01 (new), M1-par-01.  
Files: docs/build-prep/M1/M1-index.json; work/layout.json (M1-dist-02); work/exit.json (M1-par-01); tools/plan/choices.py (row of M1-C-0014); README-2026-12-22.md (question 5).

Evidence: plat/packages/layout/src/pipeline/base.ts l.902 (districtValue) hands S8 each district's prosperity and density, and the block cut reads both (infill/bentCutFabric.ts, DistrictContext). So M1-dist-02 (wave 3) changes the blocks of every town, but its `visible` is empty and rule 4 asks it for no picture. README row 5: "compare at the first look"; the first look is M0's town with M0's uneven field. M1-C-0014 names plots and houses only. By script 74 of the 100 items that move output have an empty `visible`.

Correction:

1. M1-dist-02, `visible` becomes "block sizes even out: every district in the middle band"; exitBars, new: "pictures of the 3 fixed seeds before and after, side by side" (after M1-pic-01).
2. M1-C-0014, add to the choice: "Blocks, courts and back lanes even out too, because S8 reads the same two fields."
3. README, question 5: "*Follow the design; compare at the first look.*" becomes "*Follow the design; compare on the pair M1-dist-02 files (wave 3) and on the page of M1-look-01.*"
4. M1-look-01 (see OW-02) shows this pair and one whole town with the switch on and off.
5. M1-par-01 prints the spread between towns with the switch on; nobody has checked whether its bar holds then.

**69. PIC-20. The tests of three items name full-size towns; one town takes 3 to 4 minutes, so each run costs most of an hour.**

Items: M1-lay-00, M1-ren-01, M1-pic-01.  
Files: docs/build-prep/M1/work/layout.json; work/render.json.

Evidence: Measured beside a running gate: 170, 256 and 263 s for a CITY; 12 to 50 s for a town of M0's own test size (areaHa 900, walledHa 30). M1-lay-00 and M1-ren-01 build 12 towns each, M1-pic-01 four. At the small size a built bridge stands at river seeds 2 and 5 (pic/census.txt), not at seed 1, which M1-lay-00's checker names.

Correction:

1. M1-lay-00, tests[1], M1-ren-01, tests[3] and [4], and M1-pic-01, tests[0] to [3], add: "at the small size (areaHa 900, walledHa 30); CITY in the nightly tier through tierSize". M1-pic-01's filed pictures stay at CITY.
2. M1-lay-00, checker: "Run it on RIVER_BLUEPRINT seed 1" becomes "Run it on RIVER_BLUEPRINT seed 2 at the small size".

**70. PIC-21. The picture tool has no rule for a town whose stage refused, and no way to tell a stub from a real fault.**

Items: M1-pic-01, M1-scaf-01, M1-lay-01, M1-town-01.  
Files: docs/build-prep/M1/work/render.json (M1-pic-01); work/base.json (M1-scaf-01); work/layout.json (M1-lay-01); work/doc.json (M1-town-01).

Evidence: Queue row Q133: 8 of 1 000 CITY towns ended without S6 on an earlier tree. refuseStub throws a plain Error with a text, so a thrown stub looks like any other throw; the item asks that "a throw that is not a refusal is passed on". M1-lay-01 knows a second lawful refusal: a request whose stage is absent.

Correction:

1. M1-pic-01, builds, add: "When model.refusals is not empty it draws what stands and names the stage and the code in the caption."
2. M1-scaf-01, part (5): "model/src/adapters/stub.ts exports refuseStub(item, what), which throws `notBuilt('M1:<item>'): <what>`." gets the addition "The error is of a class of its own, NotBuiltError, with the item's id."
3. M1-pic-01 falls back to m0-base on that class and on the table's own refusal of an absent stage, which M1-lay-01 and M1-town-01 raise under a name of their own; every other throw is passed on.

**71. PIC-22. There is no order line for wave 1, where the road to the picture is widest open.**

Items: M1.md section 5.  
Files: docs/build-prep/M1/tools/plan/prose.py (order lines, after the line of wave 0).

Evidence: M1.md l.452 to 457 has lines for waves 0, 2, 3, 4, 5 and 8 only. The road to the first picture needs just M1-con-03 and M1-con-06 of wave 1.

Correction: Add: "Wave 1: M1-con-03, M1-con-06 and M1-pic-00 first, then the rest. Of M1-con-06 and M1-tab-03 the second to land works on the landed data-folder test."

**72. PIC-24. Two oddities the owner will see in the first river pictures are carried by nobody: roads that leave in one bundle, and a wall that runs up the river as a tongue.**

Items: M1-net-04, M1-net-10, one new layout item (only if M0 leaves them).  
Files: docs/M0-FIX-QUEUE.md (two new rows, now); if M0 leaves them: docs/build-prep/M1/work/layout.json.

Evidence: (a) River seed 101: ten of 15 roads leave to the west between bearings 259 and 278 (pic/roads-river-101.txt). The last growth ring is only 48 to 70 m wide, and a later road may start only inside islands of the lattice (growth/mainRoads.ts, innerReach). Flat 101 shows no bundle. (b) River seed 303: the outer wall runs up the river for about 600 m, one wall on each bank; 1 240 of its 7 530 m have another part of the same wall within 80 m (pic/walls-river-303.txt, pic/crop-303-wall-nw.png). No queue row and no item names either.

Correction:

1. Two queue rows for S5a and S5b now, while the stages are open: (a) a later main road may also branch from a standing road beyond the thin ring, or is reported as "short" instead of bunching; (b) a cap on how far a stage's region may follow a river on both banks, or the wall crosses the water by water gates.
2. If M0 does not take them: one new item of the layout group (wave 5, after M1-net-04 and M1-net-10), each part with its seed pinned (river 101, river 303). The refuter named M1-net-04 and M1-net-10; with A5-F10, A5-F28 and A2-16 both are full, and M1-wall-04 is full today.

**73. PIC-18. Optional, and only if M1-pic-00 (PIC-17) is not taken: seven of the 15 items before the first picture are not needed for what it shows.**

Items: M1-pic-01, M1-ren-01, M1-zoom-01.  
Files: docs/build-prep/M1/M1-index.json; work/render.json; tools/plan/prose.py (section 6).

Evidence: M1-con-11 is on the road only for the stub generateTown; M1-con-01, -04, -05 and M1-pool-01 stand there because M1-con-11 needs their types; M1-ren-07 "has nothing to close until plots exist" (M1.md section 6); M1-kern-05 serves keyed looks, and the base emitter draws nothing at random. The gain in time is one hour (28 instead of 29); the gain in risk is seven items that can no longer hold the picture up. As first written the change gave 5 red lines; with the strikes below 0.

Correction: Drop M1-con-11 and M1-ren-07 from M1-pic-01's dependsOn and M1-kern-05 from M1-ren-01's. Strike @plat/api:generateTown, @plat/api:GeneratedTown and @plat/render:massesOf from M1-pic-01's extends and @plat/kernel:RH32 from M1-ren-01's. Add the edge M1-zoom-01 on M1-con-11. M1-pic-01 looks both names up on the package at run time. Section 6 then reads 8 items before it, 28 hours.

**74. A2-19. Lists of seeds that are refused today will shrink: M0's open wall rounds make some of those towns succeed.**

Items: M1-wall-05, M1-fail-01, M1-tier-01.  
Files: docs/build-prep/M1/work/layout.json; work/exit.json.

Evidence: docs/HANDOFF.md, THE PLAN FROM HERE: M0-c-02 S7 and S8, M0-c-01 S7, the switch PLAT_SITE_SEEDS. M1-fail-01's test compares "the pinned seeds give their recorded outcome"; the switch occurs in no item.

Correction: M1-wall-05 chooses the seeds for its later rungs after M0-c-02 S8 and S9. M1-fail-01: "the pinned seeds give their recorded outcome" gets "(read from the file M0 closes with, not from numbers in this text)". M1-tier-01 keeps the switch PLAT_SITE_SEEDS and the list of jobs M0 closes with.

**75. A2-21. A test that needs a face where the middle line fails must plant the failure: after M0-a-11 S9 the stored faces will pass.**

Items: M1-label-01, M1-city-03.  
Files: docs/build-prep/M1/work/plots.json (M1-label-01); work/exit.json (M1-city-03).

Evidence: M1-label-01, tests[2] (T-ER-14) asks for "a forced skeleton failure" and does not say how. M0-a-11 S9 is bound and running; in its draft the four stored faces that failed pass, and lost rivers fall from 173 of 2 274 to at most 1.

Correction: M1-label-01, tests[2].what: "a forced skeleton failure" becomes "a skeleton refusal injected by the test". M1-city-03: the share of downgrades is compared with M0's closing figure, not with today's.

**76. A2-22+PIC-23+A5-F1. The line numbers of the plan point into a design version no file of the plan names, and the list of work left for M0's close is one line.**

Items: all items, M1-lay-00.  
Files: docs/build-prep/M1/work/*.json; M1-index.json; README-2026-12-22.md (last block); tools/show_item.py; tools/plan/prose.py (section 1).

Evidence: The items' line numbers are those of docs/ARCHITECTURE.md at commit 6789ae51 (2026-10-31): of 1 501 citations 16 still point at their line at 7153ccf8, 1 483 are off by 29 to 116 lines. README l.48 names only the open M0 items and the export list. M1-lay-00 restates plat/packages/layout/test/pipeline/base/view.test.ts, which tests the view of the tables (Q99, C-0464), not the town view.

Correction:

1. After M0's last design edit one script maps every "l.<n>" in items, clauses, shares and bars from 6789ae51 to the commit M1 is bound on (/home/user/maps-scratch/m1review/newline.py maps a line). That commit is written into prose.py section 1, the README and the head of show_item.py's output.
2. README, last block: "re-read the nine open M0 items as they land and the export list (`tools/exports.mts`), then run the validator again" is replaced by the table of re-reads in review.md.
3. M1-lay-00, restates (index and work file): "plat/packages/layout/test/pipeline/base/view.test.ts" is struck.

**77. OW-11. Every castle in towns of one size has the same main tower. The owner asked for variety, and all three shapes are built anyway.**

Items: M1-sit-04, M1-con-08, M1-wall-03, M1-C-0070.  
Files: docs/build-prep/M1/work/layout.json (M1-sit-04, M1-wall-03); work/base.json (M1-con-08); tools/plan/choices.py (row of M1-C-0070).

Evidence: M1-wall-03: "(square at TOWN, rect at CITY, octagon at METROPOLIS)" and "No stream is read"; docs/ARCHITECTURE.md l.8618: "by era and rank rows"; J669 (docs/PROGRESS.md l.726): "make sure there's enough variation". M1-wall-03 is full; M1-sit-04 (6 hours) already draws each castle candidate from reserve.castle.

Correction:

1. M1-sit-04: one more uniform for each candidate, drawn last, so that no other draw moves; handed on in one new field of CastleSiteData (M1-con-08).
2. M1-wall-03, builds: "(square at TOWN, rect at CITY, octagon at METROPOLIS)" becomes "(square, rect or octagon by the weights of the rung's row and the uniform S3 hands on)". It still reads no stream. castleTemplates.json holds the weights.
3. Test: each shape with a weight above 0 appears among 300 castles.
4. M1-C-0070 says "weights for each size; the shares by era stay M2b". Before the golden only. If it is not taken: one line in the owner's list.

**78. A4-12. The most frequent reason for a failed check in M0 was a promise whose test cannot fail. No shared tool plants a break and shows the test turning red.**

Items: M1-scaf-05 (new), M1-scaf-01, M1.md section 7 rule 1.  
Files: docs/build-prep/M1/M1-index.json; work/base.json; tools/plan/prose.py (rule 1).

Evidence: 119 failed checks of M0 with 256 failing lines: 89 of the 119 had a missing or dead test among them, 56 had nothing else. 54 of 62 first checks failed. 368 check files speak of a mirror the seat built for itself; plat/tools and tools/ hold no tool for it. About 160 of 245 checker texts ask for a planted break, about 80 of 1 444 tests name one. Tried: 0 red.

Correction:

1. New item M1-scaf-05, "Planted breaks" (base, wave 0, 4 hours, no dependency, moves nothing; owns plat/tools/breaks/; the folder and its line in plat/package.json go into M1-scaf-01's list). `corepack pnpm breaks -- <item>` reads plat/docs/build/breaks/<item>.json: rows of promise, test file, test name, source file, old text, new text. In a copy of the tree it makes each replacement (the old text must occur exactly once), asks that the named test turns red, puts the text back, asks for green, and prints the table.
2. Rule 1 of section 7 gains: "The builder files one row for each test that holds a promise before they hand in. The checker first writes down their own breaks, then runs the file, then adds theirs."

It can be built now as a small edit and serve M0's last rounds.

**79. A4-13. 52 small items form 17 groups that share no file. One independent check for each group instead of two to five saves 35 first checks and about 30 closing checks, without losing one line of any check.**

Items: 52 items in 17 groups, M1.md section 7.  
Files: docs/build-prep/M1/M1-index.json (a new field "batch"); tools/plan/build_md.py (print it); tools/plan/prose.py (rule 15).

Evidence: Today's two batches, seven and ten edits, each went from brief to landing in under two hours (3606a8e8, 6f628d35). Checked by script over M1-work.json, also with the edges of A4-07: no file in two items of a group, no path that leaves a group and comes back, no item with a compounding id, no stage algorithm.

Correction:

1. Rule 15: "One independent seat checks a batch in one sitting. It goes through every member's own check lines and writes one section and one verdict for each. A member that fails goes back alone; the others land. The related test run, and the test lines that read a sibling's rows, run once for the batch."
2. ONE AUTHOR AND ONE CHECK (the chain does not grow): names (M1-cnt-07, -08, -09, -13); settings rows (M1-cnt-05, -06, -10, -11); dossier rows (M1-port-04, -10, both in wave 3); drawing measures (M1-rig-03, M1-ink-03); street measures (M1-rig-02, -04); shell cards (M1-app-02 to -05); outline and switches (M1-app-11, -12); file exports (M1-exp-01, -02); timing harness (M1-time-03, -04) and (M1-time-02, -05, -06).
3. AUTHORS SIDE BY SIDE, ONE CHECK: roster rows (M1-cnt-01, -02, -03, -04, -12); zoom bars (M1-zoom-02 to -05); town readings (M1-city-02, -03, -04, M1-doc-06, M1-par-01); keys, help and open (M1-app-06, -07, -08); edge rows (M1-edge-01, -02, -03); verdicts on the reference machine (M1-time-07, -08, M1-city-06); exit records (M1-exit-02, M1-rig-12).
4. J841's rule for batches ("never for a change of output") needs one exception: rows that no landed stage reads yet.

**80. A4-14. An item may start only when what it depends on has landed, so the time from the first check to the landing is paid at every link of the chain.**

Items: M1.md section 5.  
Files: docs/build-prep/M1/tools/plan/prose.py (section 5).

Evidence: prose.py l.110. The writer ran the reader's simulation on the final set with M0's 62 measured ratios and twenty seats: a median of 196 hours; 169 if an item may start on a build whose first check has run. J820 (3): the programme already works with a seed branch.

Correction: prose.py, section 5: "An item starts when the items it depends on have landed." becomes "An item starts when the items it depends on have landed, or when their first check has run and asks for no change of an interface. It then starts on a seed branch that holds their last build. It lands after them, and its closing check runs on the landed tree. M1-refit-01, M1-wl-01 and M1-gold-03 read landed towns only."

**81. A5-F29. Towns with two centres: the upper end of the distance between them is lost, and no input can ask for the form.**

Items: M1-sit-01, M1-net-04, M1-con-01.  
Files: docs/build-prep/M1/work/layout.json (M1-sit-01, M1-net-04); tools/plan/choices.py (one new row).

Evidence: docs/ARCHITECTURE.md l.6296: the band "runs from that floor to 400 m beyond it", and the ground between is its own regime. M1-sit-01 knows only the lower end. Four items test towns of 2 and 3 centres, but neither the blueprint nor the input of S3 has a field for them.

Correction:

1. M1-sit-01: "each at least the separation floor from the earlier:" becomes "each between the separation floor and the floor plus 400 m (one cell) from the earlier:"; both ends are tested.
2. The input of runS3 gets a member form for tests only, absent on every product path until M3b, with a choices row like M1-C-0075.
3. M1-net-04 names the regime of the ground between.

**82. A5-F33. The town's core statistics lose the quarter and the delivery of each feature, and their form is frozen with the first golden.**

Items: M1-ctl-01.  
Files: docs/build-prep/M1/work/base.json (M1-ctl-01); tools/plan/choices.py (one new row).

Evidence: docs/ARCHITECTURE.md l.19164 to 19170: histograms "per district and band" and "every requested feature's delivery tier". M1-ctl-01: five histograms "per band" and "the delivery tier counts"; its list of names is closed. The item is full.

Correction: One choices row, before M1-gold-03: the record names its histograms by quantity, district, band and bin, and each requested feature by tier.<feature>, as patterns and not as a list; M1-ctl-01 fills them. If that does not fit, the row says "per town until M2b" and names the shift.

**83. A5-F34. The search finds names only: typing bakery finds nothing unless a name holds the word.**

Items: M1-host-04.  
Files: docs/build-prep/M1/work/doc.json (M1-host-04).

Evidence: docs/ARCHITECTURE.md l.17739: text matches names, "V11 section 2.3's labels and synonyms and the dossier's names". Four items write labels and synonyms; none reads them.

Correction: M1-host-04, builds: "text matches names without case, first by prefix, then inside;" becomes "text matches without case, first the name, then the label, then the synonyms of the entity's class row, each first by prefix, then inside;". Test: bakery lists the bakeries.

**84. A5-F13. The table of town checks claims every line of the design's list but leaves out six.**

Items: M1-inv-01, M1-inv-02 (new).  
Files: docs/build-prep/M1/work/rig.json (M1-inv-01).

Evidence: docs/ARCHITECTURE.md section 5.3: no way crosses a reservation (l.10373), households within the capacity, wing rings pass wing rule 4 (l.10379), the first stage's trace within its distance of the boundary, the saved document (l.10399) and the loaded one. M1-inv-01 is full.

Correction: M1-inv-01 names the six rows with their scope; M1-inv-02 (the new item of A2-18 and A4-16, 6 hours) builds them. "No way crosses a reservation" leaves out a castle's own paths and ways that end at the reservation. The capacity row calls householdCapacity of M1-ros-03; the trace row reads M1-sit-08's row, the two document rows M1-doc-03's checks.

**85. A5-F26. Two kinds of way that the first stages write have no street word, so the item's own test fails.**

Items: M1-cnt-09, M1-cnt-13.  
Files: docs/build-prep/M1/work/content.json (M1-cnt-09).

Evidence: plat/packages/layout/src/backbone/classify.ts writes track and path. M1-cnt-09 gives words for through and primary, secondary, lane, alley, quay and steps, and its test asks for six words for every class a stage can write. No stage writes cul_de_sac today.

Correction: M1-cnt-09, builds: "lane 18, alley 14, quay 6, steps 6" becomes "lane 18, alley 14, quay 6, steps 6, track 6, path 6"; one line: cul_de_sac reads lane. M1-cnt-08's spell check covers the lists of M1-cnt-09 and M1-cnt-13 too.

**86. A5-F27. The filter that keeps unwanted words out of generated names has no owner.**

Items: M1-cnt-07, M1-name-01.  
Files: docs/build-prep/M1/work/content.json (M1-cnt-07); work/plots.json (M1-name-01); M1-index.json (hours of M1-cnt-07).

Evidence: docs/volumes/V11-content.md l.3645: a filter of about 300 words, a draw that hits it is drawn again; l.5159 (T-V11-15): at most 0.1 % of draws hit it, at least 98 % of names are unique before a suffix. No item writes the list or carries the test.

Correction: M1-cnt-07 (7 hours, becomes 8) writes the filter row. M1-name-01 treats a hit like a repeat and carries T-V11-15.

**87. A5-F41. The picture export by layer means painted groups, where the design means model layers; no row says so.**

Items: M1-exp-02.  
Files: docs/build-prep/M1/work/render.json (M1-exp-02); tools/plan/choices.py (one new row).

Evidence: docs/ARCHITECTURE.md l.567 to 570 and l.17381: one picture for each model layer. M1-exp-02: "one transparent PNG for each painted slot group (ground, water, ways, buildings, walls, labels, furniture)". M1-ren-05's SVG follows the design.

Correction: One choices row names the seven groups and the reason (at M1 there is only one model layer) and says how exportSeparately acts later.

**88. A5-F43. A picture export with nothing to draw cannot say so.**

Items: M1-exp-02, M1-host-09.  
Files: docs/build-prep/M1/work/render.json (M1-exp-02); work/doc.json (M1-host-09).

Evidence: docs/ARCHITECTURE.md l.16104 (T-ER-07): the file is written, "the report saying so". M1-exp-01 has the hook report?(line); M1-exp-02's PngEnv and M1-host-09's ExportersEnv have none.

Correction: report? in PngEnv and in ExportersEnv, handed to both exporters. M1-exp-02's test asks for the line.

**89. A5-F38. The ten-second wait stops before the picture stands on the screen.**

Items: M1-time-04, M1-time-03.  
Files: docs/build-prep/M1/work/rig.json (M1-time-04).

Evidence: docs/ARCHITECTURE.md l.18299: from the click to "the map's final complete frame". M1-time-04: "a generate, from the request to a town whose first map can be drawn", on the worker.

Correction: M1-time-04: "a generate, from the request to a town whose first map can be drawn;" becomes "a generate, from the click to the settled picture, read from run (1) of M1-time-03 at the top of TOWN and of CITY, with the worker's own figure as a part of it;".

**90. A5-F44. The hand-over folder has no slot for one check that the exit record waits for, so nobody asks for it.**

Items: M1-exit-02, M1-rig-12.  
Files: docs/build-prep/M1/work/exit.json (M1-exit-02).

Evidence: M1-rig-12 waits for the hashes of T-V12-3, T-V12-6 and T-V12-32. M1-exit-02 has five slots and T-V12-32 is not among them. docs/volumes/V12-calibration.md l.3184 dates its clause on the five exports at M1.

Correction: M1-exit-02: a sixth slot, T-V12-32, with its command (plat measure with the shore split over the five exports) and the expected numbers. Bar: "5 of 5 checks with a command, an input and a result slot" becomes "6 of 6 checks with a command, an input and a result slot". The palette slot is filled before the first golden (PIC-13).

**91. A5-F17. The remedy for a slow first map also softens the lettering at M1, and nobody says so.**

Items: M1-time-07, M1-ren-13.  
Files: docs/build-prep/M1/work/rig.json (M1-time-07); work/render.json (M1-ren-13).

Evidence: docs/ARCHITECTURE.md l.18887 (R12-6): on a miss the tiles are drawn at ratio 1.5 instead of 2, the labels by a separate text layer. That layer comes with M4 (M1-ren-12, M1-ren-13).

Correction: One sentence in M1-time-07 and in M1-ren-13: "At M1 the step from ratio 2 to 1.5 softens the labels too, because the separate text layer comes with M4; the record files one picture at each ratio."

**92. A5-F5. The chances of river, lake and coast in a dry country stand only behind a section pointer.**

Items: M1-blu-01.  
Files: docs/build-prep/M1/work/content.json (M1-blu-01).

Evidence: docs/ARCHITECTURE.md l.5999 and 6000: on a dry climate row these three take that row's chances. M1-blu-01 gives only the oasis. The dry row holds no such cells yet, on purpose (V11 l.4247 to 4249).

Correction: M1-blu-01, one sentence: "On an arid climate row river, lake and coast read that row's cells water.river, water.lake and water.coast; an absent cell reads the feature table." One test beside the oasis test, on a fixture row that sets the three cells. M1-cnt-06 types no value for them.

**93. A5-F6. The shape of an oasis is our own number without a row.**

Items: M1-site-05, M1-C-0071.  
Files: docs/build-prep/M1/work/content.json (M1-site-05); tools/plan/choices.py (row of M1-C-0071).

Evidence: M1-site-05 sets a squeeze of up to 0.7, a bowl 60 cm deep, a ring of 200 m and a distance of 150 m to other water; its list of choices is empty, and M1-C-0071 stops at M1-site-04. Rule 12 of section 7 asks for a row.

Correction: choices.py: "'M1-site-01, M1-site-02, M1-site-03, M1-site-04'" becomes "'M1-site-01, M1-site-02, M1-site-03, M1-site-04, M1-site-05'". M1-C-0071 goes into M1-site-05's list of choices.

## 2. What fell

No finding fell whole. These parts of findings did, and no correction above holds them any more.

| finding | the part that fell | why |
|---|---|---|
| A2-12 | half of the finding: "a map saved under an older registry comes back empty of rows" | It cannot happen: the output version is asked first and answers "other version". Only the plan's reason was wrong. |
| PIC-01 | an edit of README line 9 | That line names no seed. |
| PIC-03 | a second digest for keyOf and revisionOf | The design gives one leaf rule; a second one would not match a saved town. |
| PIC-04 | three more hours for M1-lay-02, and an order line for M1-host-08 and M1-doc-03 | M1-lay-02 is full; as edges the order would move 34 items and make 14 waves. |
| PIC-05 | the cure through M1-scaf-01 | It leans on a contract file that does not exist in wave 0. |
| PIC-07 | "the opening is the width of the gate's way" for every gate | Water gates and posterns have no way. |
| PIC-11 (d) | M1-ink-01 as an item without timing | Three of its bars already say "after M1-ren-02"; only its checker is early. |
| PIC-12 | M1-kern-02 as owner of the unit frame | It is full, and so is M1-pool-01. |
| PIC-18 | the change as first written | It gives 5 red lines, and the gain is one hour. |
| PIC-22 | an order line for M1-pool-01 | It falls away with M1-kern-00. |
| PIC-24 (b) | M1-wall-04 as owner of the tongue | It is full, and the wall follows the region that S5 chooses. |
| A2-04 | reading the bench's bound from the test kit; the checker's 2 cm on one spine | The test kit may not import the bench; 2 cm on one spine stays inside a bound of 73.5 cm. |
| A2-07 | a new row in M1-lad-01 | The row is M0's own (Q257). |
| A2-08 | "widen the guard in validate.py" | There is no such guard. |
| A2-10 | a list refsOf in every slot | The brief of M0-x-04 S5 forbids a second list of record fields. |
| A2-15 | six items that each check their writers | One row in the table of town checks is enough. |
| A2-20 | "the list of seeds is a new part" | It is a list today. |
| OW-02 | seven days counted from the page of M1-look-01 | They would be longer than the work left before the freeze. |
| OW-05 | "the golden waits for the fonts alone" | It also waits for the machine run and for the palette verdict. |
| OW-07 | "walls and plot depth go to the owner first" | Overtaken: they answered on the walls and left the block size to the seat (J854). |
| OW-08 | M1-cnt-02 as the home of the siting rows | It is full; M1-cnt-05 has the room. |
| OW-09 | a rule 14 of its own | It would stand beside A4-02 and A4-09 and say another thing. |
| OW-11 | a new random stream in M1-wall-03 | The item is full and reads no stream; M1-sit-04 already draws. |
| OW-15 | "no side bound" | The design wants a record on every edge that is no party wall, so the side is kept and drawn as none. |
| A4-04 | the refit item's first list of files | It gave 11 red lines: wrong first owners. |
| A4-06 | M1-refit-01 as the seat of the second run | It is full and is not the last refit. |
| A4-07 | edges between the row items | 75 items would move: 14 waves, 101 hours. |
| A4-09 | a round for CM-27, and one for CM-21 after its last item | They would come after the act they guard. |
| A4-11 | all readers on one run of towns | M1-par-01 needs its own towns. |
| A5-F5 | "read that row's cells" alone | The dry row holds no such cells, on purpose. |
| A5-F9 | M1-plot-08's "stepped" as the same thing | There it means tiers that stand on each other. |
| A5-F13 | all six rows as missing from the plan | Two are checked elsewhere (M1-sit-08, M1-doc-03). |
| A5-F14 | a salt on S1 for the fixture | The design refuses it: only some concerns may carry one. |
| A5-F16 | a value for the side setback | Nobody reads that column, so it is struck. |
| A5-F17 | "this remedy comes last" | It is the only remedy the design gives for that row. |
| A5-F19 | four new plot measures in M1-rig-02 | Two have no such row in the reference table, two say nothing on an even field. |
| A5-F22 | twelve new rules in M1-ros-01 | It is full; one choices row does it. |
| A5-F25 | an edge from the pack to its rows | 33 items would move and the chain would grow to 97 hours. |
| A5-F26 | cul_de_sac as a class that needs its own words | No stage writes it today. |
| A5-F28 | M1-net-04 as the writer of the rows | It stands a wave after their reader. |
| A5-F32 | "five rows name more than one concern" | Six do. |

**Four points where the writer differs from the refuter or a reader.** (1) A4-06: they asked that M1-wl-01 depend on all nineteen items. Three of them (M1-par-01, M1-port-06, M1-city-04) wait for things outside, so the golden would wait too. The correction says sixteen. (2) PIC-24: they handed the two oddities to M1-net-04 and M1-net-10. With the other corrections both are full, so the correction asks for one new item, only if M0 leaves them. (3) A2-06: they wrote "after the final report"; J852 puts the five runs against the reference data after it, so M1 starts after both. (4) The owner page: the reader's draft said that green, roofs and rich quarters come "with the next big step". The build order is M1, M2a (editing by hand, 10 to 13.5 person-weeks), then M2b (45.75 to 61), where these stand (docs/ARCHITECTURE.md l.22160, l.22181 and 22182, l.24063; J567). So owner.md says "two steps later" and gives both sizes against M1's 40.25 to 52.25.

## 3. What to re-read when M0 closes

States at 4e0feb2e (2026-12-23, 00:27Z). Item ids are printed without "M1-". Rows 1 to 25 are the seams reader's table, brought up to date; rows 26 to 31 are new. The queue rows after Q242 were held against no item by any reader; the last column of rows 26 to 31 is the writer's reading of the row's text, not a check.

| # | what lands in M0 | state | M1 items to re-read | what to look at |
|---|---|---|---|---|
| 1 | M0-a-02 S4, M0-a-06 S10, amendment ab | in | kern-01, -02, -03, -07, doc-01, -02, -03, hard-01, pool-01, -02, host-08, inv-01 | the next free role number and version; tests that pin 57 rows and version 2; a copy's own generation; the record's list of faces (A2-01, A2-02, A2-12) |
| 2 | M0-a-06 S11, then M0-e-03 S6 and M0-c-04 S8 | S11 runs, the others wait for it | kern-02, pool-02, scaf-04, fail-01, wall-04, site-06, net-04, -07, -08, plot-01, -03, -04, wall-03 | refused and dryRun; the pinned member list; which problem a refusal names; one level for each chain (A2-15) |
| 3 | the batch shape-rows-1 | in | kern-03, doc-03, inv-01, kern-07, plot-04, net-05 | the decoder's new refusal; the validator's new reading; the refusal of splitThrough |
| 4 | M0-a-05 S18, S21, S22, S24 | S18 runs | kern-01, -04, net-05, -06, sit-02, -05, wall-01, plot-03, fail-01, wl-01 | routes that now succeed; lists of refused seeds; work counts |
| 5 | M0-a-06 S13 with M0-a-13 S4 | drafted, after S21 | inv-01, doc-03, kern-02, wl-00, kern-04 | the new hard row one-record-per-face (A2-11); what a rekey charges; the warp's last check (Q263) |
| 6 | M0-a-08 S6 | runs | site-01, ren-07, label-01, plot-07, -08, sit-05, wall-03, -05 | an edge may be shorter than 25 cm; fewer refusals; new exported names |
| 7 | M0-a-09 S22, then S23 | S22 runs, S23 is part of row 16 | net-07, -08, kern-02, city-03, plot-01 | the key list of the open batch; the rung of a commit; the stop of the first rung (A2-13) |
| 8 | M0-a-11 S9 | runs | label-01, site-01, plot-03, -04, city-03 | the count of downgrades; the four stored faces (A2-21) |
| 9 | M0-a-03 S2 | in | pool-01 | grids and tombstones at the freeze; a faces-only query reads no coarser level now |
| 10 | M0-d-04 S4 | runs | kern-03, pool-01, -02, lay-02 | the digest doors while a batch is open |
| 11 | M0-c-02 S7, then M0-c-01 S7 with M0-c-02 S8 | S7 in its check, the rest drafted | sit-07, -03, -04, wall-04, -05, fail-01, tier-01 | a gate near a shore; the second try; lists of pinned seeds; PLAT_SITE_SEEDS (A2-19) |
| 12 | M0-c-03 S5 | runs | net-05 | the only change owed in S4 |
| 13 | M0-c-04 S7 | runs, after row 11's S7 | net-04, -10, wall-05 | the pins of the S5 seam |
| 14 | M0-c-05 S8 (Q243, Q247) | drafted, being refuted | net-04, -10 | the trim cuts at a junction within 50 cm; which end of a street is its origin |
| 15 | the batches s5-speed-1 and s1-speed-1, then s5-speed-2 | the first two run | sit-07, net-04, -10, wall-01, -04, -05, label-01 | the same files, faster; bandSlackCm |
| 16 | **THE ONE CHANGE**: M0-a-08 S7, S8 planned first, M0-a-09 S23, S5's strips and the walls (M0-c-02 S9) | parts run or are drafted; S8's rebuild is handed back and cut into rounds | lay-02, kern-02, pool-02, lad-01, net-07, seam-01, wall-01, -05, city-01, -03, -04, -05, tier-01, time-02, host-10, dist-04 | groups and batches (A2-07); the new op; the rung commit; the bound for blocks (A2-04); times; every stored root; the sharp gates (PIC-08) |
| 17 | M0-x-04 S4, S5 | S4 in, S5 drafted | lay-01, -02, con-08, doc-03, site-06 | the watched door that S8 now hands its item; where references are judged (A2-10) |
| 18 | M0-b-02 S3, M0-b-03 S9 | next in the same child | lay-00, net-07, seam-01, city-04, wl-01 | pastCm; the list of seeds of a block (PIC-09) |
| 19 | M0-e-02 S5 | in | site-02, -04, -06 | corridorOwner, flowTo |
| 20 | M0-e-04 S6, S7 | S6 in, S7 runs | dist-01, -04, wall-01, -06, net-07, name-02 | the owner of scraps beside a wall; the count of districts; the new options (A2-09) |
| 21 | M0-f-03b S2, S3 | S2 in, S3 in the last runs | wl-00, -01, -02 | the table's version (A2-14) |
| 22 | M0-a-16's held rows (Q145) | closed by ruling | kern-02, pool-02, kern-07 | the milestone list; refuseNotBuilt |
| 23 | the design edits of J844 | in | cnt-01, -02, -07, -12, -13, ros-01, -02, port-04, con-02, -04, net-04, -09 | the mill rule (A2-03); the first step of a street (A2-16) |
| 24 | M0's last runs: M0-t-01, M0-t-02, the final report, then M0-b-05a, M0-b-05b, M0-c-07a, M0-c-07b, M0-x-03 | after the rounds, in the order of J852 | city-04, -05, -06, time-07, -08, det-02, gold-03 | the numbers themselves; where the five engines run (A2-05) |
| 25 | the last design edit | open | all | line numbers by script (A2-22); tools/exports.mts; restates: every test M0 adds in these rounds |
| 26 | M0-e-03 S7: the river's outline (Q261, with Q248 and Q249) | drafted, lands beside row 16 | pic-00 (new), pic-01, town-03, lay-00, net-01, net-04, net-05, site-02, -04, -06, label-01 | rivers move in many hill towns: count the built bridges of river seed 303 again, and draw 101 and 202 again; other seeds if no bridge stands (PIC-01, PIC-08) |
| 27 | the plot depths (Q250), part of row 16 | the managing seat decides (J854); its list of 2026-12-23 says three quarters of the way, not yet filed at 4e0feb2e | tab-03, cnt-01, plot-01, -02, ros-02, city-05, every filed picture | the rows of granularity.json and regimes.json; plot areas against the new bands; every bar on block areas (at CITY 1 423 blocks become 831 with the design's own depths, fewer than 1 423 at any step) |
| 28 | the coverage row and the fixture of each new rung (Q257) | a line of row 16's landing | lad-01, net-07, fail-01 | the table keeps M0's row; the bar stays 0 |
| 29 | Q258: two hill towns fail the bridge check | traced on the seat's list: the maps are right, the check counts too strictly; the repair goes into M0-e-06 | net-01, net-04, net-05 | their own bars on bridges and spans count by the repaired rule |
| 30 | Q260: wrong labels on very thin faces | falls away with M0-a-08 S7, to be confirmed | site-01, ren-07, plot-07 | whether any caller stays on the old overlay |
| 31 | M0-t-00 S3: the timing night (Q255, Q262) | drafted, being refuted | scaf-01, tier-01, time-03, -07 | how a harness index is loaded in plain node; which jobs the short tier runs |

**After the table, in this order:** the script for line numbers; `tools/exports.mts`; `restates` of every item against the tests M0 added; `tools/validate.py --full`; `tools/merge_work.py`; `tools/plan/build_md.py`.

## 4. What nobody read, and what nobody looked for

**Items.** The sample reader read about 130 of the 245 items whole, every other reader about 60. So up to about 100 items were only searched by word. In a lot of 30 items 18 had something to correct. The cheapest cure is a rule and not a second review: before an item is bound, its seat holds the item's text against the clauses the item claims, and files the list.

**Kinds of fault that no reader looked for as a class**

1. Missing edges: what an item's tests read, against what the item depends on. validate.py does not see it. A4-07 and four edges of the site items were found by chance. One script should go over the whole plan (A4-07, point 3).
2. restates: four M0 tests that an M1 item turns red were found by chance (PIC-05, PIC-15, A2-01, A5-F37). Nobody searched M0's tests for every number, list and file that an item changes.
3. The contract items (M1-con-01 to M1-con-12) were not held against each other as code.
4. Each queue row that was opened after the reading (Q250, Q255, Q257, Q258, Q260 to Q263): rows 26 to 31 of the table above are a first reading only.
5. The texts of the eleven new items, and the plan with all edits in it. Only fields, edges and hours were tried in a copy of the index. The hours of the new items are estimates.
6. One claim of the plan that may need a wait line: V11 (docs/volumes/V11-content.md l.3649 and T-V11-11) wants the content scan to carry one more hashed list, the study reference's proper nouns. Whether it is in the scan could not be seen from here. If it is not, M1-cnt-08, M1-cnt-09 and M1-cnt-13 wait for it.

**Not run.** No test, no build, no lint, no install, no gate. The tests said to turn red (PIC-05, PIC-06, PIC-15, A2-01) were read, not seen red. No town of the largest size has ever been made. Times are from a machine that ran a gate beside the readers.

**Documents not read.** Volumes V01, V03 to V06, V10 and V12 to V14 beyond the cited lines, and J844's edits in V02, V03, V04 and V09 in part. In the plan: scope-2026-12-22.md as a whole, M1.md section 10 in part, check/ beyond the files cited. In the ledger: rows that no finding names. Of M0's 119 failed check files 94 only by their landing line. The parts of the one change that are not written yet (M0-a-08 S7, the exact strips, the re-cut of M0-a-09 S23). Nothing under research/, captures/, reference/ or docs/calibration/ was opened, as asked, and not the lists behind the content scan.

**Not proven.** That M1-wall-05's divert rung cannot cure the sharp gates (read from the order of the stages; the second way to cure them was not tried). Why the roads bunch: measured at seed 101 only. The trade model behind M1-dist-05 is a small model, not the product.

**Small remarks without a finding.** M1-det-02 compares 2 golden towns at a pull request and 12 at night, where the design (section 13.3) speaks of every golden town: a choices row is missing. M1-scaf-01 still defers a library that J844 took out of the design (d3-delaunay). M1-app-01 puts off the share sheet and the host slots in another order than V09. M1-pack-01 refuses an empty corpus where the design falls back and reports. The last clause of T116-4 (a whole-bounds picture at the largest size) stands in no test of M1-exp-02.

## 5. How to apply the corrections

**Where the texts live.** M1.md, choices-M1.md and M1-work.json are printed; an edit in them is lost at the next print.

| what changes | the file to edit (all under docs/build-prep/M1/) |
|---|---|
| wave, hours, edges, owns, restates, takesOver, waitsFor, movesOutput, declaredShift, visible, new items | M1-index.json |
| the text of an item (builds, tests, exitBars, interfaces, defers, checker, scopeNotes) | work/<group>.json; the group is the file named in each correction |
| the text of M1.md | tools/plan/prose.py, and `waves` in M1-index.json for the lines of the waves |
| a choices row | tools/plan/choices.py; new rows go to the end, after M1-C-0084 |
| README-2026-12-22.md | by hand |

owns, restates, takesOver, dependsOn and waitsFor stand in the index and again in the item's work file. Both must be equal, or the validator is red.

**The order.** (1) The eleven new items. (2) All other fields in the index. (3) The texts of the items. (4) prose.py, choices.py, README. (5) `tools/validate.py --full`, then `tools/merge_work.py`, then `tools/plan/build_md.py`. The corrections lean on each other, so the validator can be red in between; it has to be green at the end.

**What the validator will ask of the new items.** An id of the form M1-<piece>-<nn>; at most 8 hours; owns under plat/ only and shared with nobody; a wave after every item it depends on; section numbers in the text; a number (or identical, every, none, no) in each bar; a `when` that begins with here, pr, nightly, milestone, timing-phase or after. M1-plot-12 needs a line in scopeNotes, because validate.py takes its block field `interior` for the work of a later milestone. Two things were not tried: the new field `batch` (A4-13), and any of the new texts under `--full`.

**Items to read whole once more after the edits**, because many corrections meet in them. If the text has outgrown the hours, split it.

| item | corrections | hours |
|---|---|---|
| M1-gold-03 | 11 | 8, full |
| M1-net-04 | 9 | 7 |
| M1-scaf-01 | 9 | 8, full |
| M1-pic-01 | 8 | 5 |
| M1-inv-01 | 7 | 8, full |
| M1-lay-00 | 7 | 3, now 5 |
| M1-con-06 | 6 | 8, full |

**Rules to put in force first.** The new rules of section 7 (OW-09 with A4-02, A4-01, A4-09, A4-10, A4-12, A4-13, A4-14) change no item and no picture. They can be written today.

## 6. The plan with everything applied

Tried in a copy of the index with the refuter's script and the writer's (writer/final.py). Not tried as built code.

| wave | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | all |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| items today | 2 | 18 | 54 | 81 | 27 | 11 | 7 | 24 | 10 | 3 | 1 | 6 | 1 | 245 |
| items then | 4 | 19 | 54 | 82 | 29 | 12 | 11 | 25 | 8 | 4 | 1 | 6 | 1 | 256 |
| hours today | 13 | 124 | 364 | 549 | 178 | 75 | 49 | 155 | 53 | 19 | 8 | 24 | 5 | 1 616 |
| hours then | 23 | 129 | 365 | 561 | 192 | 83 | 65 | 158 | 43 | 23 | 8 | 24 | 5 | 1 679 |

* **New items (11, 57 hours):** M1-kern-00 (wave 0, 6 h), M1-scaf-05 (0, 4), M1-pic-00 (1, 5), M1-dist-05 (2, 5), M1-lay-04 (4, 6), M1-plot-12 (4, 6), M1-inv-02 (5, 6), M1-wl-03 (6, 4), M1-app-13 (7, 3), M1-refit-01 (8, 8), M1-look-01 (8, 4).
* **Hours that change:** M1-pool-02, M1-cnt-07 and M1-doc-03 from 7 to 8; M1-lay-00 from 3 to 5; M1-lay-03 from 5 to 6; M1-net-09 from 5 to 7; M1-net-10 from 6 to 8; M1-net-05 from 6 to 8, only if M0 leaves the sharp gates; M1-fit-01 from 8 to 6; M1-fit-03 and M1-harb-01 from 5 to 3.
* **Items that change wave:** M1-port-04 from 2 to 3; M1-fit-01, M1-fit-03 and M1-harb-01 from 8 to 6; M1-thr-01 from 8 to 9.
* **Items that move the output:** 99, before 100.
* **The longest chain,** 93 hours, 13 items: scaf-01, con-06, tab-01, ros-01, ros-02, plot-10, town-02, town-04, refit-01, wl-01, gold-03, time-07, exit-01.
* **What the owner sees, and after how much of the hours** if the road to it goes first: an early picture after 13 of 1 679 hours; the first picture of the real renderer after 128; the first whole towns after 758 (45 %); the page of M1-look-01 after 1 122 (67 %); the first golden after 1 469 (87 %).
* **Time, measured on M0's log** (A4-03): first loops 1 860 to 2 230 lane hours; with joint checks 3 040 to 3 530; with every later round of M0 repeated 9 700 to 11 600. At M0's pace (5.7 lanes on average, 462 working hours on 32 days) that is about 23 to 27, 37 to 43 and 119 to 141 working days. With twenty seats the first loops take about 196 hours, 162 to 245 in eight of ten runs of the simulation.
