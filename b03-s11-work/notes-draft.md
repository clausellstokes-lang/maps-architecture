
## Hardening round S11 — the builder's notes (lane `build/M0-b-03-fix-s11`, 2026-12-23)

The plan-first form of S8 (J824, J848): the ladder on the copy, in the dark. New files with their tests and no caller outside
them; the one standing source touched is `bentCutFabric.ts`, lent for a test-side switch (`FabricFaults.kerbRead`, read at the
kernel's three calls; absent, the expression is `kerb` as it was). No root, record or export moves. Choices row C-0574.

| file | what it holds |
|---|---|
| `src/infill/plan/ladder.ts` | `planDistrict`: §4.6's ladder on a district's copy, S9's rules among it; the switches (`PlanHow`), `AS_THE_ARENA` (all off) and `AT_THE_SWITCH` (all on); the keys of the cutting tree; the parts of a face; `settle`; `readEntry` |
| `src/infill/plan/judge.ts` | the judge, the largest circle, the pole, the short side, the needle's pre-test, on scalars; Q290's reading (`landingOnLeft`) |
| `src/infill/plan/edge.ts` | the record of a face for `exactRegionOfRecord`; the reader with and without `closeNecks`; the parts of an edge |
| `src/infill/plan/refused.ts` | the one function asked for the spines, the end and the landing: `todaysSpines`, `fallingSpines` (`alleys.md`, form H) |
| `src/infill/plan/groups.ts` | the groups, the stage's order over them, the reading at the stage's end |
| `src/infill/plan/{parts,town}.ts` | `PlanParts` gains `exactRegionOfRecord` and `closeNecks`; the points and runs of a line are frozen; `wholeLine` keeps a line's length per array |

| line | outcome | evidence | pins (red without it) |
|---|---|---|---|
| **1 — the ladder runs only in the arena** | **FIXED, PINNED** | With every switch off the plan is the arena ladder's on the exact edge, record for record: blocks, ways, junctions, seams, portals, `blockFaces`, the report whole (rungs with their draws' keys, stops, the three work counters, L_ref, limits, warnings), what was minted, and S8's root. Fusion and integrated 1 to 12, each without and with a river, and 500 stress faces a kind (six kinds) under the shipped limits and with each of the three set low: **0 differences** (the table below) | `bench/test/plan-first/ladder-*.test.ts` (8 files); `ladder.test.ts` 'the count of a face', 'what is read, and what is named'; `groups.test.ts` 'at each district's turn … the pair is the arena ladder's' (six slanted pairs; in some the first district moves the second's L_ref); `town.test.ts`'s three cases of S10's check and 'the points and the runs of a line are frozen' |
| **the count of a face** | **BUILT, dark** | `ownCount`: a face's `kernelCalls` is 0 or 1; the tries stay in the rungs and the counters, the largest number on one face is `counts.most`. The wedge: 3 off, 1 on, the same cut | `ladder.test.ts` 'the needle wedge's first face …' |
| **2 — two districts share a street** | **FIXED, PINNED** | `planInGroups`: the sentence of the amendment; the groups from the copies' vertices as the stage begins, L_ref and the limits read there too | `groups.test.ts`: the groups by hand; three districts round one crossing give three, two that share a corner alone are never in one; one town for the districts in lineage order, turned round and shuffled; the slanted pair. `switched.test.ts`: four towns in other orders, one root each |
| **3 — a block judged before the net round it is complete** | **FIXED, PINNED** | `settled`: read again when the district's net is complete, and at the stage's end where a later group's lane has reached a corner; a split block records the edge of every part of its halves. Cause and census below: **0 beyond** | `groups.test.ts` 'a street that ends at a stopped block's corner later …', 'the same from a later group's lane …'; `refused.test.ts` 'laid there, one half has no edge of that street …'; `switched.test.ts` (12 towns, every recorded edge against the arena's) |
| **4 — the judges** | **FIXED, PINNED** | to the bit on 10⁵ stress faces and on every call of twelve towns; cost below | `judge.test.ts` in both folders, `judge-towns.test.ts` |
| **4 — Q290** | **BUILT, dark, PINNED** | `cutOnLeft`. The hand ring as the line writes it, and each width the short side of the part `cutNet` makes. Stars 281 and 340: 19 and 87 calls on one face off, at most 1 on | `judge.test.ts` 'a landing on a lane the face walks twice'; `ladder.test.ts` 'Q290, line 4' |
| **5 — the keys of the cutting tree** | **BUILT, dark, PINNED** | `byTree`: every id is what its place says (`PLACE`); on twelve towns no lineage twice, no name the mint had to change (`counts.renamed` 0) | `ladder.test.ts` 'the keys of the cutting tree' (3 tests); `switched.test.ts` |
| **6 — Q220** | **BUILT, dark, PINNED** | `allLand`; the counts of the census below | `ladder.test.ts` 'a face whose road edge stands in several parts' (4 tests) |
| **7 — a refused spine** | **BUILT, dark, PINNED** | `fallingSpines`, rules 1 to 4 of form H; today's answer is the arena ladder's by line 1 | `refused.test.ts` (9 tests, the arm among them) |

**What line 1 compared** (the full-strength runs, seed 2026122311).

@@NEAR@@

**The cause of the split block's drift (line 3), found first.** Read with the prototype's form (necks closed, today's keys and
spines) on the four towns the entry names, the stop edge less the spine's band against the halves on the finished map. (a) Fusion
48, `block:42nbxhfy512nf`, 77 cm: the case of FN's rule 4 — the back lane lands 28 cm from the end of `way:63`, 6 m wide,
whose round end stood in the edge the block stopped on; the half that has no edge of that street is read without it. (b) Fusion
36, `block:4wmka3nd4ftkz`, 142 cm: no street ends near either landing. The spine ends on a corner of the district no
street runs along; the harness takes a round band off the stop edge there, the kernel a flat one. That is a reading of the
clause and not land that moves. (c) Integrated 10 and 17 show none in this build. So the record cannot be mended by the landing
alone, and each half records its own edge.

**The census of line 3** (`driftBeyond`; probe `b03-s11-work/probe/census.mts`, one record a derivation in `census/`; every
switch on, groups, written by `insertChain`; the flag of line 7 handed in below the cut 0.674). Each recorded edge — a block's,
a half's, a further part's — against the edge read from the ARENA at the end (`exactRegionOfFace`, `closeNecks`), by the
harness's own clause (`blockDrift`).

@@CENSUS@@

*What the census ran on.* It began before the last edit of `judge.ts` (its searches' work space, for speed; the other two files saved
later changed in comments alone). So 38 of its derivations were run again on the final sources (`census-final/`: every town the entry
names, the rivers and the test size, seeds 1 to 6; 38 330 blocks, 47 649 recorded edges): every record is the first one's in every
field but the times, S8's root among them. The other 220 rest on that and on line 4's pin, which holds the final `judge.ts` to the originals bit
for bit.

**The cost of the judges, before and after** (a CITY plan, every switch on but Q290's, three passes each in turn, on a box
running two other derivations; informative). The five judgements together, originals against `plan/judge.ts`: fusion 3
506 – 588 ms against 315 – 389; integrated 4 606 – 691 against 358 – 437. Of it the circle 298 – 371 against 187 – 218, the
cut's judgement 148 – 230 against 76 – 146; the short side is even. The whole plan reads 5.3 – 6.2 and 6.7 – 7.8 s in the same runs,
4.7 s for fusion 3 on a quieter box under the profiler: **the exact edge is some 60 % of it** (`arrange` alone 40 %), the cuts
on the net 14 %, the planner 4 %, the judges 7 %. Line 4's sentence that the judges cost as much as the planner was read
before M0-b-02 S4: its scalar `sides.ts` took most of what this line was to save. The next gain is the kernel's arrangement.

**Readings of this seat** (none changes a contract).

* *The plan's input* is S8's own `DistrictContext` without its faults: its `ways` carry the classes step 10 reads, its `widths`
  the widths. The band's flag of line 7 is one more optional member (`laneFallsToAlley`), false where none is handed in.
* *A stopped block is read again* where the number of streets at a corner that stood has changed, and where its face was cut
  again (a further part's cut, line 6). The part read is the one that holds the block's seed, not the largest.
* *`settled` keeps no list for line 1's comparison*: with it off a split block's list is empty, as today.
* *Further parts.* A face whose recorded land is left out and whose rest is under the bound has no block and no line in the
  report; its rest is counted. Where a further part is cut, the further parts in that face go with the children; those in the
  other half of a block its own spine split still take their turn, with their own rank.
* *Rule 1's line past a hole.* Today's two lines beside a hole follow the line through the circle's centre alone; the box's
  line has that one after it.
* *Rule 4 is taken by its letter*: the end of any wider street of the face, with or without a round end; a landing on no
  street counts as a street of no width.
* *A lane's name* is its lineage hash's address, looked up against the ids and lineages alive; where one is taken the model's
  mint is asked, over the whole list (`ladder.test.ts` holds the two equal).
* *The arena ladder's `portalIndex`* runs on after a refused candidate; the plan does the same under the count keys.

**Self-check (J183).** One mirror, `selfcheck-build-M0-b-03-fix-s11` (`cp -a`; no link into the tree; `@plat/kernel` resolves inside
it; removed at the end). Each fault alone, one worker, `--bail=1`, the source restored and compared after each. The faults the
entry names are marked ●. L1-8 and L2-1 survived their first run: the stars are held to the arena now, and the slanted pair
runs over seeds, in some of which the neighbour moves L_ref. The four of line 4 were run again on the final `judge.ts`, and L1-4, L1-8, L2-1, L6-3 and L6-4 on the final tests
(`mut-final/`): all killed.

| id | the fault | killed by |
|---|---|---|
| L1-1 ● | a try counted as a kernel call with the argument on | `ladder.test.ts` 'the needle wedge's first face: 3 calls as the arena counts them, 1 by …' |
| L1-2 ● | a draw keyed by attempt + 1 | `ladder-fusion.test.ts` 'seed 1' |
| L1-3 ● | the needle refusal charged | `ladder.test.ts` 'the needle wedge's first face: 3 calls as the arena counts them, 1 by …' |
| L1-4 ● | L_ref read once for all districts | `groups.test.ts` 'at each district's turn, in lineage order, the pair is the arena ladde …' |
| L1-5 | the count of portals taken back with a refused lane | `ladder-integrated.test.ts` 'seed 1' |
| L1-6 | the running count not taken back | `ladder.test.ts` 'the needle wedge's first face: 3 calls as the arena counts them, 1 by …' |
| L1-7 | a lengthened line left open to an edit | `town.test.ts` 'the points and the runs of a line are frozen, as read and as a lane le …' |
| L1-8 | S9's squared cuts of rungs (b) and (a) not tried | `ladder.test.ts` 'Q290, line 4: stars 281 and 340 under the MFCG preset cost at most one …' |
| L1-9 | an unread edge taken for no needle | `ladder.test.ts` 'a child whose edge cannot be read refuses its cut as `kerb-unread`, a …' |
| K4b ● | a wall that ends makes a junction | `town.test.ts` 'a wall of level 1 that merely ends at a street's tip makes no junction …' |
| K8i ● | another street's portal | `town.test.ts` 'a seam of two streets with a portal on one: the other carries none of …' |
| L2-1 ● | L_ref read at the group | `groups.test.ts` 'L_ref and the work limits are those of the district as the stage began …' |
| L2-2 ● | sharing tested by edge alone | `groups.test.ts` 'three districts round one vertex make three groups; two that share a c …' |
| L2-3 | the order handed in | `groups.test.ts` 'the town is one and the same for the districts handed over in lineage …' |
| L3-1 ● | the reading at the stage's end dropped | `groups.test.ts` 'the same from a later group's lane: read again on the finished map at …' |
| L3-2 ● | the reading at the district's end dropped | `groups.test.ts` 'a street that ends at a stopped block's corner later in the same distr …' |
| L3-3 | the halves' edges not recorded | `refused.test.ts` 'a wedge, its circle off its middle: the alley stands through the centr …' |
| L4-1 ● | one sum's order swapped | `judge.test.ts` 'the inscribed circle, its pole and the interior drawn; the short side; …' |
| L4-1b | an edge left out that can be nearest | `judge.test.ts` 'the inscribed circle, its pole and the interior drawn; the short side; …' |
| L4-2 ● | the walk with the cut on its right | `judge.test.ts` 'down at 25 m: 60 and 25 m wide' |
| L4-3 ● | the first visit of a doubled vertex | `judge.test.ts` 'down at 25 m: 60 and 25 m wide' |
| L5-1 ● | the place dropped from the key | `ladder.test.ts` 'a face's key is its parent's and its place; a block is its face; a lan …' |
| L5-2 ● | the count mixed in | `ladder.test.ts` 'a face's key is its parent's and its place; a block is its face; a lan …' |
| L5-3 ● | the portal left on the district's count | `ladder.test.ts` 'a face's key is its parent's and its place; a block is its face; a lan …' |
| L5-4 ● | a junction given index 1 | `ladder.test.ts` 'a face's key is its parent's and its place; a block is its face; a lan …' |
| L6-1 ● | the second part's seed dropped | `ladder.test.ts` 'the largest is cut: the other goes with the child face that holds it a …' |
| L6-2 ● | the block judged a second time in the child that holds it | `ladder.test.ts` 'the largest stops: it is the block, whole and recorded once; the other …' |
| L6-3 ● | the bound taken from the largest part | `ladder.test.ts` 'the largest is cut: the other goes with the child face that holds it a …' |
| L6-4 | a cut across recorded land let through | `ladder.test.ts` 'a cut that would cross land recorded already is refused `part`' |
| L7-1 ● | the order of an alley's two lines | `refused.test.ts` 'a hook, the centre of its box outside it: today's line alone' |
| L7-2 ● | the inside test dropped | `refused.test.ts` 'a hook, the centre of its box outside it: today's line alone' |
| L7-3 ● | the exchange for any cause | `refused.test.ts` 'only `width` leads to the exchange, only after the last try, and once' |
| L7-4 ● | the exchange tried twice | `refused.test.ts` 'only `width` leads to the exchange, only after the last try, and once' |
| L7-5 ● | the flag ignored | `refused.test.ts` 'a back lane refused because a half would be too narrow becomes an alle …' |
| L7-6 ● | the record left `back_lane` | `refused.test.ts` 'a back lane refused because a half would be too narrow becomes an alle …' |
| L7-7 ● | the width left a lane's | `refused.test.ts` 'a back lane refused because a half would be too narrow becomes an alle …' |
| L7-8 ● | rule 4 dropped | `refused.test.ts` 'laid there, one half has no edge of that street and grows past the bou …' |
| L7-9 ● | rule 4 on the landed street's width | `refused.test.ts` 'measured against both ends of every street wider than the one landed o …' |
| L7-10 ● | one seed a half | `refused.test.ts` 'an alley past the tip of a notch cuts an arm off one half: it stands, …' |
| L7-11 | a court at the end | `refused.test.ts` 'a back lane refused because a half would be too narrow becomes an alle …' |

**Refusals (J264, N-58).** Before = after for S8 as it runs: its one changed file reads the kernel's `kerb` where no test hands
a reader in. The plan: 0 districts refused, 0 plans refused by the arena at the write and 0 faces unresolved in every run above.
Its refusals of a cut are the arena ladder's, by line 1; `part` is the one new reason (line 6; 0 met on a town). A kerb that
cannot be read is LAWFUL input's refusal by the kernel, handed on as `kerb-unread` or `unresolved`: 0 met.

@@GATES@@

**For the session.**

* **N-s11-1 — line 6 finds little under the ruled bound.** Of the 120 parts Q220 counted 12 were over 100 m², and the
  bound is the square of twice the band's shallowest plot; the census has the counts. What stays under it is counted
  (`further.under`), not recorded.
* **N-s11-2 — for S12.** The writer of the pins (`bench/test/plan-first/fabric.ts`) is a test's: no commit rung, no refusal of a
  single lane. `resultOf` there makes S8's `PartitionResult` of a plan and may serve as the reference; `planInGroups` returns a
  plan the write refused with its code and goes on.
* **N-s11-3 — for S13.** `PlannedBlockFaces.land` is the list line 6 asks for: `half` in the order of the seeds, then `further`.
  Read by today's clause (the stop edge less the spine's band) a town can still show a half beyond the bound; read by the list
  it does not.
* **N-s11-4 — the harness's round end** (cause (b) above): `drift.ts` `bandPolygon` rounds the band where the spine ends on no
  street. It matters to whoever keeps the old clause beside the list.
* **N-s11-5 — S10-1, S10-2 and the third shape** of the closing check are in `town.test.ts`; K4b and K8i die there.
* **N-s11-6 — two landings crossed; red on the base** (M0-c-01's folder with M0-b-02's source): `siting/selection.test.ts` 'no source of the
  package writes …' and 'it finds each planted write …'. Its reading `kept-arrays.ts` lists every `x` or `y` assigned anywhere as a point
  moved, and `infill/planner.ts`'s constructor assigns its two work arrays `this.x = a()`, `this.y = a()`. No point is moved there; either the
  reading passes over a class's own arrays or the planner names them otherwise. `vitest related` shows it only to a round that reaches the
  file, so every later round will meet it until then.
* **N-s11-7 — `s5cd/trim.test.ts`'s two derived runs are red on the base**: the trims and prunes of stage 3 read [14, 11] for [13, 11] (site
  fixture, 2 000 ha, seed 5) and [8, 6] for [9, 9] (CITY, seed 8 under `{ S5: 1 }`). The checks before them hold (no refusal counted); those
  after them are not reached. The cause is upstream of S8 and was not looked for here.
