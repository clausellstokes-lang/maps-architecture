# What the kernel does that others do not: the research behind the answer to the owner (2026-12-22)

The owner asked: "What is the significance, in complete holistic comprehensive exhaustive detail of my kernel that it's trying to solve that others have not?" `answer.md` is the text they were sent (23:38Z). Four readers searched the public record (about 45 projects and papers), one gathered this project's own evidence, one judged. This folder holds the conclusions and the links, no code and no long quotes. IT IS NOT FOR IMPLEMENTER SEATS: they read none of it, and nobody copies from the projects named (one of them is under the AGPL).

**Standing rule for any public claim:** "we found nobody" is weaker than "nobody exists"; the search is repeated before anything is said in public, and a sentence carries its date (22 December 2026).

## May be said

Every single promise of this kernel has already been kept, at least in part, by someone: in land registers, engineering drawing programs, circuit-board editors or other town generators. What it sets out to do, and what we found nobody else doing in a wide search up to 22 December 2026, is to keep them all at once for one town map in an ordinary web page: shared lines that never crowd each other, changes that go through whole or not at all, names that stay with their street or house, and a town that can be redrawn in one spot or grow while the rest stays untouched.

## Must stand beside it

This is the aim and not yet the result: the shared map and the all-or-nothing changes hold up in large tests (240 whole towns without a crash or a refused block), but none of the nine promises is fully shown yet, no block has ever been redrawn on its own, no town has grown, no browser has run the kernel and no page shows a town, known faults are still open (one lawful removal still leaves a damaged map), and the streets and blocks of one city take about 80 to 130 seconds where a tenth of a second is the goal.

## False or unproven: never to be said

- 'Nobody has done any of this before.' FALSE. Each of the nine promises is kept somewhere, at least in part.
- 'Nobody else has all nine; we searched everything.' UNPROVEN. The search was wide, not complete: the last searches still found projects none of us had seen, and one project with similar aims is no longer public.
- 'It is the first kernel in a web page that makes a change whole or refuses it with a reason.' FALSE. Commonplace, vectorstream and Blaeu do this in the browser.
- 'It is the first to store blocks, plots and houses as nested areas with shared lines.' FALSE. A 1995 university report describes it, and Oracle's map database nests land parcels up to states.
- 'Nobody else keeps least sizes.' FALSE. KiCad, S2Builder, a proof of 2010 and the small generator garden-city each keep some of them. Our own least corner angle is only a warning for walls, shores, kerbs and plot lines.
- 'It is the first to name things by role so that names survive a new generation.' FALSE. A 2019 paper did it for buildings in CityEngine, and CadKit kept every reference in 214 of 216 edits.
- 'Names survive every redrawing.' UNPROVEN. When a city's street plan was redrawn on purpose, about 1 in 100 names stayed, 18 in 100 passed to a successor and 81 in 100 were retired. No user edit has ever been tested.
- 'Nobody checks a partial rebuild against a full one.' FALSE. A proof of 2010, polyclip and CadKit (2 827 checks) do.
- 'Only ours gives the same map in every browser.' FALSE for others: city-generator-v2 and town-gen are built for it. UNPROVEN for ours: no browser has run it.
- 'It is the first medieval town generator in the browser with growth, decline and editing at every level.' FALSE. Magna Urbis V2 offers this today as an alpha.
- 'It never crashes, never damages a map and never refuses a lawful request.' FALSE today. In random tests lawful removals still throw errors or are refused, one known case leaves a damaged map that does not load again, 196 lines of about 4.8 million are still refused, and 4 of 400 land sites got no result.
- 'It is proven correct.' UNPROVEN. There are tests, no mathematical proof, and the planned million random cases have been run for 2 of 24 operations.
- 'All nine promises already hold together.' FALSE. None of the nine is fully shown.
- 'You can redraw one block and nothing else moves.' UNPROVEN. It has never been run, the design allows an exception along the edge of the redrawn area, and 1 cm in a hill town's outline can move its wall by up to 16.8 metres.
- 'Locks, notes and households stay with their house for good.' UNPROVEN. This is designed, not built.
- 'The town grows without touching what survives.' UNPROVEN. This is designed; there has not been one run.
- 'It is fast enough for live use.' FALSE today. Streets and blocks of one city take about 80 to 130 seconds; the goal is 0.1 second.
- 'Plots, houses and roofs of whole towns already stand on it.' FALSE. Plots and houses exist only in tests on made-up inputs; roofs are later work.
- 'Exact means that a line lies exactly where it was asked for.' FALSE. The decisions are exact; a line may lie up to 73.5 cm from the place asked for.
- 'Every line has one source, so street edge and block can never disagree.' FALSE today. 17 of 281 781 blocks lie beyond the allowed 73.5 cm: four by 82 to 139 cm, thirteen by 0.9 to 35 metres.
- 'No refusals in 240 towns means the kernel never had to say no.' FALSE. The generator keeps second choices ready and used them about 3.8 million times in a run of 2 000 towns. Zero refusals means that nothing was lost.
- 'One shared map makes better-looking towns.' UNPROVEN. The kernel promises clean lines, not beauty. Magna Urbis dropped its own one-map engine because the towns did not reach the look of the older one, and our first picture of a town comes only in the next stage.
- 'It is a free, general map kernel that others can use.' FALSE today. Our package is marked UNLICENSED, and town words are fixed inside it.

## The nearest projects

- **Magna Urbis V2 (medieval town generator in the browser, alpha, AGPL licence, Rust): nearest in purpose.** It already offers editing at five levels from city to building, growth, decline and recovery, and a failed redraw keeps the old map. It stops at the map underneath. Streets, blocks and plots are separate records without least sizes: its own check found 13 168 pairs of junctions only 0.5 to 4 metres apart and 2 811 of 62 491 street corners under 30 degrees. Its own design paper says that a plot's identity is a hash of its block's outline (so, as I read it, the identity changes when the outline does) and that plots are cut for the whole town at once. Its design for one shared map with lasting identities was dropped on 21 November 2026 because 'the growth towns did not reach the look of the classic engine'. The same risk lies ahead of us. (https://github.com/dunkean/burgmap/blob/57635a70ac24ce8002a835364aa6831ac86a37cf/docs/design/TOWN_ENGINE_2_DESIGN_2026-11-21.md)
- **vectorstream (browser library for drawing areas on web maps, free part MIT): nearest in the shared flat map.** A border between two areas is stored once, on a fixed grid, with exact decisions, and an edit goes through whole or not at all. It stops at one level: its manual says that shapes on different layers do not share borders, so blocks, plots and houses cannot hang on one set of lines. I found no least length, distance or angle in the pages I read. It only edits what a person draws or imports: no streets, kerbs or roofs of its own, no redrawing of a block, no growth. A reader reports that it gives fresh numbers at every import. (https://vectorstream.dev/docs/concepts-topology/)
- **Commonplace kernel (TypeScript, browser, Apache-2.0, for building models): nearest in the contract for changes.** About forty rules are checked after every edit, an edit goes through whole or is refused with a fixed code, and it reports what was kept, split, merged or removed. It stops at one 3D building model made by hand. Positions are floating-point numbers and very small features are kept. Results 'can still differ between platforms', and two sessions give the same model different ids, so its ids cannot carry a name through a fresh generation. It has no nested town levels, no declared work area and no growth. On names by role and on checking a partial rebuild against a full one, the open CAD kernel CadKit is further along, but it too loses track of a face that a later edit splits. (https://raw.githubusercontent.com/commonplace-technologies/kernel/main/docs/decisions/304-determinism.md)

## The ten claims, one by one

### K1 One shared map, nested: every line stored once, five levels, a finer line never moves a coarser one

**solved elsewhere in part.** Who: A university report of 1995 (HPS) keeps a whole nested hierarchy 'in a single data structure, without duplications' and names city blocks, parcels and buildings. Oracle's map database nests land parcels, block groups, tracts, counties and states on shared edges. vectorstream stores a shared border once, in the browser. The paper '4D Cities' (2009) keeps a street net with quarters, blocks and lots. The town generator Magna Urbis designed exactly this ('A town is one planar graph') and dropped it on 21 November 2026.

What was missing there: No town generator was found that really runs with walls, streets, blocks, plots and houses on one set of lines. Nor was a hard rule found that a finer line may never move a coarser one: Esri's land-map software only says that higher-ranked points 'move less', vectorstream says that shapes on different layers do not share borders, and the 1995 report has no coordinates. OUR OWN STATE: streets and blocks of whole towns run on it; plots and houses only in tests on made-up inputs. The street edge is still worked out twice (17 of 281 781 blocks lie beyond the allowed 73.5 cm). One lawful removal can still leave a damaged map.

Sources: https://cs.uwaterloo.ca/research/tr/1995/53/CS-95-53.pdf; https://docs.oracle.com/en/database/oracle/oracle-database/26/topol/topology-geometry-layer-hierarchy.html; https://vectorstream.dev/features/#layer-borders; https://www.peterwonka.net/Publications/pdfs/2009.EG.Weber.UrbanSimulation.FinalVersion.pdf; https://github.com/dunkean/burgmap/blob/57635a70ac24ce8002a835364aa6831ac86a37cf/docs/design/TOWN_ENGINE_2_DESIGN_2026-11-21.md; https://pro.arcgis.com/en/pro-app/3.4/help/data/topologies/topology-in-arcgis.htm; /home/user/maps-architecture/docs/M0-FIX-QUEUE.md (Q230); /home/user/maps-architecture/docs/validation/runs-seed-router-2026-12-22/README.md

### K2 Exact and usable geometry: whole-centimetre grid, exact decisions, and after every change a least length, a least distance and a least corner angle

**solved elsewhere in part.** Who: Whole-number maps with 'error-free integer arithmetic' go back to 1993 (Realms) and ship today in polyclip and vectorstream. Least distances: Google's S2Builder guarantees them between points and lines, Milenkovic and Sacks (2019) for 3D shapes, and the circuit-board editor KiCad refuses a track that would break its distance rules. Least angles after every change: proved in 2010 for sets of points (Acar and others). garden-city, a small free city generator in the browser, keeps street nodes apart and refuses street corners that are too sharp while it draws, and tests the node spacing on about 100 cities.

What was missing there: Least length, distance and angle together, after every single change, on one shared map whose given lines must stay. KiCad guards separate shapes. S2Builder has no angle rule and builds in one go. The 2010 proof adds extra points of its own and knows no given lines. garden-city does it only while first drawing. OUR OWN STATE: the angle is a hard promise only for optional lines; walls, shores, kerbs and plot lines are accepted with a warning (14 716 warnings in one test run). A line may lie up to 73.5 cm from where it was asked for.

Sources: https://www.fernuni-hagen.de/pi4pp/papers/Realms.pdf; https://raw.githubusercontent.com/google/s2geometry/master/src/s2/s2builder.h; https://docs.kicad.org/9.0/en/pcbnew/pcbnew.html; https://home.ttic.edu/~cotter/projects/dynamic_wsp/papers/dynamic_tech_report.pdf; https://ar5iv.labs.arxiv.org/html/1805.03252; https://raw.githubusercontent.com/andysolomon/garden-city/main/src/graph.js; https://raw.githubusercontent.com/andysolomon/garden-city/main/test/invariants.mjs; https://github.com/KarpelesLab/polyclip; /home/user/maps-architecture/plat/docs/build/summaries/M0-k-04.json

### K3 All-or-nothing changes: commit whole and valid, or refuse whole with a reason; never crash, never damage, never hang

**standard.** Who: Commonplace: 'whole or not at all', a fixed code for each refusal, about forty rules checked after every edit, solvers that stop after a fixed number of steps. vectorstream: 'All or nothing'. Blaeu: if the second half of a plot split is refused, the whole group is rolled back. flatmate refuses a wall that crosses another. KiCad refuses a track that breaks its rules. polyclip: 'Never panics'. S2Builder is 'designed to be 100% robust for arbitrary input geometry'.

What was missing there: As a method, nothing. We only set the bar higher: every change to the whole map has a work limit counted in operations and not in time, and refusing a lawful request counts as our own fault and is measured. No single project was found that states both. This is discipline, not invention. OUR OWN STATE: the strict promise is not kept yet. In random tests a lawful removal still throws an error (136 of 3 000 sequences), is wrongly refused (103 of 4 000) or, in one known four-step case, leaves a damaged map. 196 refused lines remain among about 4.8 million, and 4 of 400 land sites got no result.

Sources: https://raw.githubusercontent.com/commonplace-technologies/kernel/main/docs/decisions/300-verbs-and-the-validator-gate.md; https://raw.githubusercontent.com/commonplace-technologies/kernel/main/docs/decisions/304-determinism.md; https://vectorstream.dev/docs/concepts-topology/; https://github.com/celikgo/blaeu-lib; https://github.com/paull78/flatmate; https://docs.kicad.org/9.0/en/pcbnew/pcbnew.html; https://github.com/KarpelesLab/polyclip; /home/user/maps-architecture/docs/M0-FIX-QUEUE.md (Q194, Q230, Q237)

### K4 Lasting identity: names by role that survive splits, merges, removals, regeneration, edits, saving and upgrades

**solved elsewhere in part.** Who: Lipp and others (2019): edits are tied to a role ('the first window of the top floor on the facade facing south') and survive a new generation, as an add-on to CityEngine. CadKit, an open CAD kernel: names by role; 214 of 216 edits left every reference in place and none pointed to a wrong part. Vanegas and others (2012): plots are matched before and after an edit. Commonplace reports what was kept, split, merged or removed. Worldtable, a fantasy town generator, keeps names on main roads and districts when the streets are redrawn. town-gen, a free medieval generator in the browser, keeps a user's edits when it generates again, and pinned entries through a new version.

What was missing there: One naming of streets, plots and houses in a shared map that survives all of these events and says openly when it cannot. The 2019 paper admits that a mismatch can lose edits or put them in the wrong place. CadKit: 'Split faces have no successor tracking'. town-gen numbers its houses in order, and its change log says that saves 'regenerate differently' after a layout update. Commonplace gives new ids in every session. OUR OWN STATE: no name has ever been carried through a user's edit, because editing does not exist yet. When the street plan of a city was redrawn on purpose (40 pairs, 187 679 names), about 1 in 100 names stayed, 18 in 100 passed to a successor and 81 in 100 were retired; none was silently attached to something else.

Sources: https://www.peterwonka.net/Publications/pdfs/2019.EG.Lipp.LocalEditingProceduralModels.pdf; https://raw.githubusercontent.com/mageaustralia/cadkit-kernel/main/book/src/kernel/naming.md; https://www.cs.purdue.edu/cgvlab/papers/aliaga/eg2012.pdf; https://raw.githubusercontent.com/commonplace-technologies/kernel/main/docs/decisions/304-determinism.md; https://worldtable.gg/fantasy-town-generator; https://raw.githubusercontent.com/cobmuddybug/town-gen/main/docs/DESIGN.md; https://raw.githubusercontent.com/cobmuddybug/town-gen/main/CHANGELOG.md; /home/user/maps-architecture/plat/docs/build/checks/M0-d-09.md

### K5 Redraw one block or street, nothing outside a declared area moves, and the result is tested equal to a full rebuild

**solved elsewhere in part.** Who: Equal to a full rebuild: Guibas and Marimont (1998) for a line map on a grid (I saw only a search excerpt of this paper); Acar and others (2010) with a proof, for points; polyclip's copper fill, 'identical (==) to recomputing from scratch' after any edits; CadKit, 2 827 checks that a partial rebuild equals a cold one byte for byte. Declared reach: LayerProcGen states how far each layer may look. Nothing else moves: a Magna Urbis test shows that redrawing one quarter leaves the blocks of the other quarters byte-identical.

What was missing there: All three together (a declared area, nothing outside it moves, equal to a full rebuild) for one street or block of a town map with plots and houses on it. Each example has one or two of the three, or works on points, copper or machine parts. OUR OWN STATE: not one run. The design itself allows a declared exception along the edge of the redrawn area. A change to the land is not local at all: 1 cm in a hill town's outline can move its wall by up to 16.8 metres (this comes from the generator, not the kernel).

Sources: https://docs.rs/polyclip/latest/polyclip/struct.ZoneFill.html; https://home.ttic.edu/~cotter/projects/dynamic_wsp/papers/dynamic_tech_report.pdf; https://raw.githubusercontent.com/mageaustralia/cadkit-kernel/main/book/src/quality/testing.md; https://www.uni-trier.de/fileadmin/fb4/prof/INF/DEA/Seminar0708/Guibas.pdf; https://runevision.github.io/LayerProcGen/md_EffectDistance.html; https://github.com/dunkean/burgmap/blob/57635a70ac24ce8002a835364aa6831ac86a37cf/rust/crates/core/src/urban/edits/tests.rs; https://arxiv.org/abs/1503.07792; /home/user/maps-architecture/docs/ARCHITECTURE.md (section 7.3, seam exception); /home/user/maps-architecture/docs/M0-FIX-QUEUE.md (Q246)

### K6 The same map everywhere: byte-identical in every browser, on every processor, with any number of threads

**standard.** Who: Rapier, a physics engine, promises exactly the same results 'even with different browsers, operating systems, and processors'. city-generator-v2 makes whole cities with its own sine and cosine and compares three engines. town-gen does the same for medieval towns with its own sine and cosine. polyclip is bit-identical across platforms and on any number of threads.

What was missing there: Nothing in kind. Only the widest wording (every browser and any number of worker threads, for a town map) was not found stated by one project. OUR OWN STATE: no browser has run it. Of ten planned comparisons two have run (one processor type, with and without a worker, 100 cities, no difference).

Sources: https://rapier.rs/docs/user_guides/javascript/determinism; https://github.com/VerySarcasticKiwi/city-generator-v2/blob/6389edfd9042ab5bede5ea2efb95ac2bbb7842dc/src/gen/dmath.ts; https://github.com/VerySarcasticKiwi/city-generator-v2/blob/6389edfd9042ab5bede5ea2efb95ac2bbb7842dc/README.md; https://raw.githubusercontent.com/cobmuddybug/town-gen/main/src/core/dmath.ts; https://github.com/KarpelesLab/polyclip; /home/user/maps-architecture/plat/docs/build/summaries/M0-d-09.json

### K7 Derived shapes under the same guarantee: street widths, kerbs, offsets, unions, roof ridges, middle lines

**solved elsewhere in part.** Who: polyclip: unions, offsets, least width, and a validity check that gives reasons. CGAL: offsets and the lines from which roofs are made (found by a reader, not re-read by me). Commonplace: a second engine steps in when the exact one refuses, and the answer says which one was used.

What was missing there: Street widths, kerbs, unions, roof ridges and middle lines from one engine, on one grid, each with a check and a declared fallback: not found together. OUR OWN STATE: 302 of 3 996 rivers lose their middle line, 141 widening or offset requests were refused over 12 test towns, 1 685 thin faces got a wrong label over 80 towns, and roofs are not drawn yet.

Sources: https://github.com/KarpelesLab/polyclip; https://doc.cgal.org/latest/Straight_skeleton_2/index.html; https://raw.githubusercontent.com/commonplace-technologies/kernel/main/docs/kernel/VERBS.md; /home/user/maps-architecture/docs/M0-FIX-QUEUE.md (Q221, Q222, Q260)

### K8 Growth over time: grow, decline and rebuild without re-rolling what survives

**solved elsewhere in part.** Who: '4D Cities' (2009): a city grows year by year with exact plots, a street once laid is not moved, and it can start from an existing city. Magna Urbis V2: growth, decline, ruin and recovery, in the browser today.

What was missing there: A tested promise, down to the single house, that what survives is not touched. In the 2009 paper houses are replaced by age and value, and I found nothing there on decline. Magna Urbis keeps the old town's land but cuts all plots and houses again in one pass. One more project had this aim on paper (later growth must leave earlier lanes, blocks, plots and their ids untouched), but it is no longer public: I saw only a search excerpt. OUR OWN STATE: design only, not one run.

Sources: https://www.peterwonka.net/Publications/pdfs/2009.EG.Weber.UrbanSimulation.FinalVersion.pdf; https://github.com/dunkean/burgmap/blob/57635a70ac24ce8002a835364aa6831ac86a37cf/rust/crates/core/src/urban/transition.rs; https://github.com/dunkean/burgmap/blob/57635a70ac24ce8002a835364aa6831ac86a37cf/docs/design/TOWN_ENGINE_2_DESIGN_2026-11-21.md; https://github.com/dweigend/city-design-system/issues/72 (404 when fetched; search excerpt only)

### K9 All of it in an ordinary web page, as one TypeScript library with permissive licences

**standard.** Who: Commonplace (Apache-2.0, pure TypeScript, 'no native code, no WebAssembly and no server'). vectorstream (free part MIT). Blaeu (MIT, TypeScript, with presets for land registry and town planning, not yet on npm). town-gen (MIT) and city-generator-v2 are town and city generators in TypeScript in the browser.

What was missing there: Nothing in kind. OUR OWN STATE: no web page and no browser run yet. The streets and blocks of one city take about 80 to 130 seconds on a shared cloud machine against a goal of 0.1 second; the measurement that counts, on the owner's own computer, is still owed. The parts we use have free licences, but our own package is marked UNLICENSED, so nobody else may use it today.

Sources: https://github.com/commonplace-technologies/kernel; https://www.npmjs.com/package/@vectorstream/core; https://github.com/celikgo/blaeu-lib; https://github.com/cobmuddybug/town-gen; https://github.com/VerySarcasticKiwi/city-generator-v2; /home/user/maps-architecture/docs/validation/runs-seed-router-2026-12-22/README.md; /home/user/maps-architecture/plat/packages/kernel/package.json

### THE CONJUNCTION: all nine at once, for one town map, in a web page

**no example found.** Who: Closest are: Magna Urbis V2 (something of eight of the nine, but no least sizes and no exact decisions); Commonplace and CadKit (whole changes, names by role, partial rebuild checked against a full one, but for single 3D objects); vectorstream (shared lines on a grid, but only one level and no generator).

What was missing there: Two things nobody was found to join on a town map: (1) one shared map whose least sizes hold after every change, and (2) names by role that survive a redrawing which is itself checked against a full rebuild. HOW HARD IT WAS LOOKED FOR: four readers, then about 35 differently worded searches of mine and some 45 projects and papers opened. LIMITS: a search cannot prove absence. My last searches still brought up projects none of us had seen (town-gen, garden-city, Blaeu), so the search is wide but not exhausted. Several close projects are only weeks old and change daily, and one with similar aims is no longer public. The statement therefore needs its date, and a fresh check before anyone publishes it. Our own kernel does not hold the conjunction either: it is the aim.

Sources: https://github.com/dunkean/burgmap/blob/57635a70ac24ce8002a835364aa6831ac86a37cf/README.md; https://github.com/commonplace-technologies/kernel; https://raw.githubusercontent.com/mageaustralia/cadkit-kernel/main/book/src/quality/testing.md; https://vectorstream.dev/llms-full.txt; https://github.com/cobmuddybug/town-gen; https://github.com/andysolomon/garden-city; https://github.com/celikgo/blaeu-lib
