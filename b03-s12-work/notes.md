
## Hardening round S12 — the builder's notes (lane `build/M0-b-03-fix-s12`, 2026-12-25)

The plan-first form of S8 (J824, J848): the write and the commit rung, in the dark. New files with their tests and no caller outside
them; no standing source outside `plan/` is touched. No root, record or export moves. Choices row C-0639.

| file | what it holds |
|---|---|
| `src/infill/plan/prove.ts` (new) | `recordOfPlan`: the kernel's record of a plan with the lanes' vertex rows; `provePlan`: every face answered for, then the kernel's `proveSubdivision`; `laneOf`: the lane a refusal belongs to, off its text and the record |
| `src/infill/plan/write.ts` (new) | `loaderOf`: several plans in one batch by `loadSubdivision`; `resultOf`: `partition`'s result made of the plan; `handOn`: the widths, the live list, the sink's warnings; `townStage`: the stage of a grouped run, with today's form as its member |
| `src/infill/plan/groups.ts` | the commit rung; a group is one batch; `Planned` gains `commit` and `today`, and its plan is null where today's form cut the district |
| `src/infill/plan/ladder.ts` | `DistrictPlan.ended`: each face as it ended; the bar list, one more argument of `planDistrict` |
| `src/infill/plan/parts.ts` | `PlanParts` gains `proveSubdivision` and `loadSubdivision` |

| line | outcome | evidence | pins (red without it) |
|---|---|---|---|
| **1 — the records are pinned by no digest** | **FIXED, PINNED** | S8's output (lanes, blocks, infill with seeds, stop records, seams, report and live list) deep-equal, `Object.is` at the leaves, to the arena ladder's on the exact edge, the plan proved and loaded at each district's turn, no `entry` handed in: fusion and integrated 1 to 12, each without and with a river, and 500 stress faces a kind (six kinds) under the shipped limits and with each of the three set low: **0 differences**, the list `land` empty throughout. The loader's root is the root of the oracle's writer on the 48 towns, as the arena cuts and in groups with every switch on | `bench/test/plan-first/ladder-*.test.ts` (8), `written-*.test.ts` (4, new); by hand `write.test.ts` (two districts with a seam, the wedge; the sink's warnings; the batch `partition` asks for) |
| **1 — the allowance for stops** | **0** | `towns.ts` asks for no district stopped, and prints the kind and the district of one that is. Met: 513 of 513 districts replayed whole, `stopped []` in all four files | `bench/test/plan-first/town-*.test.ts` (4) |
| **2 — a lane refused at the write has no rung** | **FIXED, PINNED** | the rung as the entry has it. Uses on the towns and the stress faces of this round's pins: **0** (`firstPlans` asks for it on every grouped run); the bar itself is read at the switch (S13) | `commit.test.ts` (new; every case alone and in a group of three), `write.test.ts` 'the layout's own two tests …', `groups.test.ts` 'a district planned again … keeps them too', `ladder.test.ts` 'every face is written down as it ended' |
| **3 — the seed of an edge read again** | **PINNED**, no change of the source | by hand both forms of a record: a field of twelve sides stops, the neighbour's back lane reaches into its corner, the pole moves. On the 48 towns every piece whose edge was read again and changed: 15 of 7 964 pieces, 3 of them with another seed (one of them on integrated 4), each the pole of the finished part; every other recorded seed is the pole of the edge recorded beside it | `ladder.test.ts` 'the seed of a piece whose edge is read again' (2 cases); `written-integrated.test.ts` seed 4 |

**What the towns gave** (`written-*.test.ts`, 12 towns a row at the test size; five derivations a town: at each district's turn by the loader and
by the oracle's writer, the districts asked for, in groups by the loader, in groups by the oracle's writer without the reading at the end).

| towns | districts; in a later group | lanes | groups at most | pieces of land | edges read again and changed; of these with another seed | changed once more since |
|---|---|---|---|---|---|---|
| fusion | 94; 69 | 1 449 | 6 | 1 540 | 1; 0 | 0 |
| fusion, river | 227; 137 | 1 623 | 6 | 1 821 | 3; 1 | 0 |
| integrated | 96; 70 | 2 153 | 5 | 2 300 | 4; 1 | 0 |
| integrated, river | 96; 65 | 2 105 | 5 | 2 303 | 7; 1 | 0 |

Two of the CITY towns the entry names, looked for again by the same test in the mirror (a run, no pin): fusion 87 has 7 edges changed and 3 seeds moved, as the entry counts them;
integrated 10 has 2 edges changed and no seed moved, so its one case is not met in this build. The two forms of the write gave one map there too.
The live list compared on line 1's runs: 28 825 entries on the towns, 248 884 on the faces.

**Readings of this seat** (none changes a contract).

* *The rung comes after the group's other writes*, district by district in lineage order: the proved plans go in one batch, a refused batch
  is written plan by plan, and only then is a refused district planned again. The plans of a group read nothing of each other, so the map is the same as if each took its turn.
* *A bar holds for a chain laid either way round*: the same cut from the other end is the same lane, and would be refused again.
* *The bars add up*: each new plan is made without every lane barred before it.
* *Which lane, where several end on a point named*: the points in the order of the text, and of several lanes at a point the last
  laid, for the others stood when it came. A lane that only passes a point does not end there.
* *Any refusal of a write takes the rung*: the proof's, the door's (`outline`, `far`, `row`, `bend`, E_KEPT, E_WORK_LIMIT) and the commit's. One that
  names no point a lane ends on leads to today's form at once.
* *A face taken up again by a further part's cut ends twice*, and the older entry names it as it was. So the test asks for one entry a face
  only where no further part was cut, as the entry says.
* *The batch* is `partition`'s own: the block-floor row, the sum of the kernel counters' laws over the land, the runner's door where the
  context has one. Of several districts its scope is the stage's, for a `BatchScope` names one district.
* *The report names the district* by `Planned.job`, with the refusal in `Planned.today`. `S8Report` and `RungUse` are standing records
  and have no field for either; S13 adds it.
* *§4.6 step 8, "no rung restarts anything above F"*: the commit rung plans a district again. It is the round's ruling and not a
  restart of the pipeline: it stays in the district's batch, draws nothing new (the streams hang on the faces) and ends after eight.

**Self-check (J183).** One mirror, `selfcheck-build-M0-b-03-fix-s12` (`cp -a`; no link into the tree; `@plat/kernel` resolves inside it;
removed at the end). Each fault alone, one worker, `--bail=1`, the source restored and compared after each. ● the faults the entry names.
L1-11, L2-2b, L2-9 and L2-16 survived their first run; each got a test (`groups.test.ts` 'S8's result of a district …', `commit.test.ts`
'a record the door refuses' and a fault that reaches today's form, `write.test.ts` 'of several lanes …') and was run again.

| id | the fault | killed by |
|---|---|---|
| L1-1 ● | a seed dropped from the records | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds  …' |
| L1-2 ● | a stop record's threshold swapped with the minor extent | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds  …' |
| L1-3 ● | the live list left empty | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds  …' |
| L1-4 | the widths not handed on | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds  …' |
| L1-5 | the warnings not handed on | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds  …' |
| L1-6 | a portal's row left out of the record | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds  …' |
| L1-7 | a junction's row at every end, fresh or not | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds  …' |
| L1-8 | a junction's row left out of the record | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds  …' |
| L1-9 | a portal's bearing read from its other neighbour | `ladder-integrated.test.ts` 'seed 1' |
| L1-10 | a group's limit that of its first district | `write.test.ts` 'the batch is the one `partition` asks for, through the runner's door w …' |
| L1-11 | a district's result with its faces as they were written, not as the stage left them | `groups.test.ts` 'S8's result of a district has its faces as the stage's end left them,  …' |
| L2-1 ● | the bar list not handed on | `commit.test.ts` 'two new points of a lane drawn within the attraction: the proof names  …' |
| L2-2 ● | the roll-back of one lane only: the old plan without it, not the district planned again | `commit.test.ts` 'two new points of a lane drawn within the attraction: the proof names  …' |
| L2-2b ● | the batch keeps what it wrote before the refused record | `commit.test.ts` 'after the others of its batch: the batch is rolled back whole, no lane …' |
| L2-3 | the last lane barred alone | `commit.test.ts` 'a proof that refuses every record by an edge of its first lane: eight  …' |
| L2-4 | seven plans made again | `commit.test.ts` 'a proof that refuses every record by an edge of its first lane: eight  …' |
| L2-5 | what is read as the stage begins read again | `groups.test.ts` 'a district planned again after a refusal keeps them too (round S12, li …' |
| L2-6 | every try for the first lane barred, whatever its chain | `groups.test.ts` 'a district planned again after a refusal keeps them too (round S12, li …' |
| L2-7 | a refusal at the commit names no lane | `commit.test.ts` 'a lane's end 24 cm from a way outside the district: refused at the com …' |
| L2-8 | a refused batch charged to every plan of the group | `commit.test.ts` 'a lane's end 24 cm from a way outside the district: refused at the com …' |
| L2-9 | today's form handed a test's faults | `commit.test.ts` 'a proof that refuses every record by an edge of its first lane: eight  …' |
| L2-10 | the widths and the live list entered a second time for today's form | `commit.test.ts` 'a proof that refuses every record by an edge of its first lane: eight  …' |
| L2-11 | a barred try not charged | `commit.test.ts` 'a try on a barred chain, laid either way round, is charged as a candid …' |
| L2-12 | the half a spine cut off not answered for | `groups.test.ts` 'the same from a later group's lane: read again on the finished map at  …' |
| L2-13 | the faces not asked in the proof | `write.test.ts` 'every face is answered for: one left out, one named twice, a block the …' |
| L2-14 | the proof left out | `groups.test.ts` 'a district planned again after a refusal keeps them too (round S12, li …' |
| L2-15 | a batch a district in a group | `commit.test.ts` 'a lane's end 24 cm from a way outside the district: refused at the com …' |
| L2-16 | the first laid of the lanes that end on a point | `write.test.ts` 'of several lanes that end on one point the last laid, of several point …' |
| L2-17 | the edge's row set not read | `write.test.ts` 'the lane a refusal belongs to: by the row set of the edge named; for a …' |
| L2-18 | a bar holds one direction alone | `commit.test.ts` 'a try on a barred chain, laid either way round, is charged as a candid …' |
| L3-1 ● | `record` leaves the seed as it stopped | `ladder.test.ts` 'a block's own: a cut of the neighbour moves the edge after the piece s …' |
| L3-2 | the same for a further part alone | `ladder.test.ts` 'one of its further parts of land: a cut of the neighbour moves the edg …' |
| L3-3 | the same for a block's own alone | `ladder.test.ts` 'a block's own: a cut of the neighbour moves the edge after the piece s …' |
| L3-1t ● | as L3-1, on the towns | `written-integrated.test.ts` 'seed 4' |
| L1-1t ● | as L1-1, on the towns | `ladder-fusion.test.ts` 'seed 1' |
| L1-3t ● | as L1-3, on the towns | `ladder-fusion.test.ts` 'seed 1' |

**Refusals (J264, N-58).** Before = after for S8 as it runs: no file it reads was changed. The plan: 0 districts refused, 0 plans refused by
the proof, by the door or at the commit, so 0 uses of the commit rung and none of today's form, on the 48 towns in groups with every switch on, on
the same towns at each district's turn, on `switched.test.ts`'s twelve, on 12 000 stress districts and on the two CITY towns. Its refusals of a cut are the arena ladder's (the tables of S11,
whose counts this round's runs give again); `barred` is met in the hand tests alone. A refusal that reaches the rung is of OUR OWN
INTERMEDIATE, a plan of ours, and its verdict is MAKE-IT-SUCCEED: the rung is that.

**Gates** (linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0). @GATES@

**For the session.**

* **N-s12-1 — for S13.** `townStage` (`plan/write.ts`) is what the switch calls: S8's shared maps in, `planInGroups` over it, `result` out, the shape of
  `groupedFabric` in `bench/test/plan-first/fabric.ts`. Still to do there: the rung's name in `RungUse` and in the coverage table, and its bar (0 uses on every
  registered family), read from `Planned.commit` and `Planned.today`.
* **N-s12-2 — for S13.** A grouped run enters the live list as its districts are written: group by group, a district of the rung after the others of its
  group. I know of no reader of that order; the list is part of S8's output.
* **N-s12-3 — the towns move few seeds.** At the test size 15 of 7 964 pieces are read again and changed, and 3 get another seed. The pin
  of line 3 is the hand case; the towns are a census.
