# Q258: why two hill towns fail the bridge receipt

Tree: `/home/user/wt-now`, commit 0d41b3b6. No tracked file was changed. Tracer seat of workflow wf_eb2c4703-4e6, night of 2026-12-22 to 23.
Lengths are centimetres (cm) unless a metre is named. "The receipt" is `bridgeReceipt` in `plat/bench/src/site/receipts.ts`.

## 1. Answer

Both towns still fail on this tree. In both the stored map is right and the count is too strict. Both faults sit in the
receipt, so the owner of both is **M0-e-06** (`plat/bench/src/site/`). Neither M0-c-03 (bridges) nor M0-c-04 (main roads
and later walls) has anything to repair.

- **Seed 290, lines 743 to 747.** A crossing site without a bridge counts as clear only when no way at all touches its two
  bank points. One back street ends on the river bank 2.8 cm from such a point, and the kernel draws its end onto it. The
  street crosses nothing.
- **Seed 297, line 737.** A bridge counts as whole only when its deck is one single edge. The settlement perimeter crosses
  the river exactly over a bridge, so the deck is stored as two edges in one straight line. The receipt then finds no deck
  and reads both halves as a street in the water.

**Repair:** one change inside this function, `proof/receipts.patch` (41 lines in, 7 out). It moves no map. With it both towns
pass the bar `spans`, and every planted fault still fails it (section 5).

## 2. What the receipt reads after each stage

Read with the harness's own function. The order is sites / built / with span / named / clear / street over water off a span.

| town, CITY size | after S4 | after S5 | after S6 | due | after S6 with the change |
|---|---|---|---|---|---|
| relief-60 `coarse` 290 | 44/1/1/1/43/0 | 44/1/1/1/**42**/0 | 44/1/1/1/**42**/0 | 43 clear | 44/1/1/1/43/0, pass |
| relief-60 `coarse` 297 | 43/2/2/2/41/0 | 43/2/2/2/41/0 | 43/2/**1**/2/41/**2** | 2 with span, 0 off | 43/2/2/2/41/0, pass |

S4 leaves both towns clean. The street growth of S5 makes the first reading fail, the district stage S6 the second.
Every derivation of a town gave the same root: 290 = [1912813841, 1585508147, 3901608485, 3643414285],
297 = [1632257231, 2881667292, 2753627315, 1526711719].

## 3. Seed 290: a street that ends on the bank

- **The site.** `bridge:26`, state `site`, way null, over the river. Its bank points are end 0 (-20536, -34012), vertex 668,
  and end 1 (-23138, -36042). The deck would be 33.0 m long.
- **The street.** `way:39`, class `secondary`, laid by S5c in growth stage 1. It leaves the arterial `way:9` at (3854, -22181)
  and runs 279 m in 9 steps. Its last step goes from (-19978, -33367) to the river.
- **Where it ends.** The step rule returns (-20534, -34014), kind `shore`. That is **2.8 cm** from end 0. The kernel's
  attraction distance is 26 cm, so the end lands on vertex 668 (warning `W_ATTRACTED`). The vertex now carries two rows:
  `deck_end` of `bridge:26` and `junction:104`, kind `end`. Neither moved the bank point.
- **The other bank.** The nearest way to end 1 is 33.0 m away. No way crosses there.

**The statement at fault:** `receipts.ts:745`, `incidentRows(p, v).some((r) => r.role === 'way')`. It counts any way, also the
dead end of a grown street.

**Why the map is right.**
- The rule asks for less than the receipt does. C-0076 and the item's own test line say "a site no route uses stays a site
  with no span". The words "a site meets no way at its deck ends" are the harness's own reading, C-0271 (6).
- A street that meets a bank ends there (`docs/ARCHITECTURE.md:6876`; code: `growth/legality.ts:621`).
- The design expects a street end and a bank point to share one vertex (`docs/ARCHITECTURE.md:6115`).
- The design also says that a street which meets the bank this close to a site crosses there and builds the bridge
  (`docs/ARCHITECTURE.md:6873`). M0 leaves that out on purpose: `M0-work.json`, M0-c-05, `defers`: "water crossings of
  proposals (sites, bridges) → M1". M1-net-03 and M1-net-04 carry it. In M1 this street would build `bridge:26`.

**What set it off:** `growth/proposals.ts:608`, the insertion of the step (M0-c-05). Nothing there needs repair in M0.

## 4. Seed 297: the perimeter crosses a deck

- **The bridge.** `bridge:27`, built, carries `way:5`. End 0 is (90722, -47739), end 1 is (87046, -47361). After S4 and after
  S5 the deck is one edge of 3695.4 cm.
- **The crossing.** S6's only batch lays the settlement perimeter, a ring 50 m outside the last stage's boundary. It crosses
  the deck at 73 degrees and puts vertex 8621 at **(89087, -47571)**. That is 1643.6 cm from end 0, 2051.8 cm from end 1,
  **0.125 cm** off the straight deck line, and 49.99 m from the boundary. The deck itself reaches from 30.8 m to 66.0 m
  outside that boundary, so the ring had to cross it.
- **What meets there.** Two halves of `way:5`, and two perimeter edges to (89013, -47749) and (89118, -47495). Those two carry
  `district_bound` of `hinterland:fmfc8b22mckbw` and nothing else. The vertex carries no row.
- **The "2 pieces of a street over water beside a span"** are these two halves of the bridge's own deck.
- The town's other bridge, `bridge:25` with `way:9`, (115515, -941) to (112751, 1444), 3650.7 cm, stays whole. The ring meets
  ways at 25 vertices in this town. Only this one lies on a deck.

**The statement at fault:** `receipts.ts:737`, the search for one edge that joins the two deck ends. Lines 751 to 753 then
counts the two halves as off a span.

**Why the map is right.** The street runs straight over its deck, both ends stand where S4 left them, and nothing but a district
line crosses. The design has both wordings: "the way's own L1 edge" (`docs/ARCHITECTURE.md:954`, `:19231`, `:24352`) and, in
the invariant that checks it, "the edges between its two deck vertices" (`:10372`). The harness's note 7
(`plat/docs/build/checks/M0-e-06-notes.md:15`) left this open and named the repair: "the receipt should walk the way's path
between the deck ends".

**What set it off:** `districts/stage.ts:281`, the perimeter's insertion (M0-e-04). Nothing there needs repair in M0.

## 5. The repair, and its proof

`proof/receipts.patch`, only in `bridgeReceipt` plus one helper:

1. **The deck** is the way's edges from one deck end to the other, straight along the deck. A vertex between the ends is
   allowed only where a district line crosses: it carries no row, and every other edge there is `district_bound`, at least
   one. A bare vertex, a wall, a gate, a wall strip or another way still breaks the deck. So the precedent Q8 stays red.
2. **A clear site** is one that no way of S4 meets. In M0 only S4's ways can use a site: S5b's later main roads take no deck
   (`growth/mainRoads.ts:762`) and S5c's streets end at the bank. A street that does cross the water is still caught by the count
   of streets over water, which stays as it is.

| proof | result |
|---|---|
| the two towns derived again with the text of the patch | both pass `spans`; the harness's own fold turns that verdict from fail to pass and leaves the other twelve as they were |
| 20 hand-built rivers (`proof/small.mts`) | 7 lawful cases pass, 13 faults fail, 0 wrong |
| 1 000 random decks, 8 to 90 m (`proof/random.mts`) | whole: 1 000 pass; one to three district lines across: 1 000 pass; a wall across: 1 000 fail. A crossing vertex lies at most 1.1 cm off the deck line |
| type check and lint of the new text | clean (a planted type error and a forbidden import are reported) |
| changes to the four finished city towns, in memory | a bridge that names another way, a built bridge recorded as a site, a wall across a deck: all still fail |

- **It moves nothing.** Only the harness's figures of towns that fail today change. Where today's reading finds the one edge, the
  new one finds the same edge (so it did for the 5 whole bridges of the four city towns and for 1 000 random ones). So I expect the
  committed summary to keep its numbers. I did not derive its 800 towns again to prove that.
- **A trap for the round.** Compare places along the deck as whole numbers (the dot product), never as lengths. My first draft
  divided by the length and lost the whole deck of `bridge:27` by its last bit (3695.383606609739 against 3695.3836066097383).
- **Tests to touch:** `bench/test/site/spike.test.ts:137` and `:144` repeat both strict readings by hand. Change them with the
  receipt, or the back streets that J848 lays anew can turn them red without a fault. New tests: the 20 cases, about 2 s. The
  two towns take 6 to 13 minutes each on this loaded machine, so they fit the harness run better than a unit test.
- **Record:** one choices row that refines C-0271 (6). Proposed text: "A built bridge's span is its way's edges between its two
  resolved deck ends, straight along the deck, with nothing at a vertex between them but district bounds. A site is clear when none
  of S4's ways meets its deck ends; a street S5c ends on that bank is no use of the site."

**Repairs I reject.** (a) S5c keeps street ends 26 cm away from a site: it moves a map and goes against the design's M1 rule.
(b) S6 leads the perimeter round the bridgehead: it satisfies the wording "one edge" but moves the districts of every such
town. (c) Reading the receipt before S6: then nothing would watch what S6 does to a deck.

## 6. The child's branch for M0-c-03

`origin/wip/child-c03s5` (read at 0de215a4, pushed 2026-12-22 23:50 UTC) does not touch either cause. It changes
`backbone/{commit,graph,stage}.ts` so that a route which crosses itself is cut. Its only lines on spans keep a route's deck at its
place when a loop is cut out. It has nothing on S5, S6 or the receipt, and S4's result is clean in both towns.

The other waiting round near this place, `origin/wip/child-e04s7` (M0-e-04, read at e3edb2b1), grows the districts in another way
but leaves the perimeter and its insertion as they are, so seed 297 keeps failing after it. No branch changes the receipt:
`bridgeReceipt` is the same text on all 272 remote branches that hold the file.

## 7. The same faults in towns that pass

**No miss was found. The receipt errs only to the strict side.**

- An exact test of every way edge against the river's outline (not only its midpoint, which is all the receipt reads) found no
  way in the water off a deck:

| town | way edges | on a deck | in the water off a deck | nearest way to an unused site |
|---|---|---|---|---|
| `coarse` 290 city | 3 916 | 1 | 0 | 0 (the case) |
| `coarse` 297 city | 4 171 | 3 | 0 | 97.1 m |
| `default` 290 city (passes) | 3 981 | 2 | 0 | 25.6 m |
| `default` 297 city (passes) | 3 838 | 1 | 0 | 25.7 m |
| `default` 290 test size (passes) | 533 | 0 | 0 | 22.0 m |
| `default` 297 test size (passes) | 697 | 0 | 0 | 265.1 m |

- The midpoint reading has no blind spot by construction: edges of the arena never cross, so a way edge lies on one side of a
  bank as a whole.
- **How often.** The 800 committed derivations and the 400 filed on 2026-12-22 (`origin/wip/run-site-201`, `-251`; seeds 201 to 300) hold
  236 built bridges and 27 434 unused sites. One bridge is crossed by the perimeter (297), one site is met by a street end (290).
- **Why it matters for the final run.** These are accidents of place. When the back streets are laid anew, other towns will be hit.
  At today's rate (2 in 1 200) the 800 final derivations hold about 1.3 such false alarms. That estimate rests on two events only.
  The repair should land before run R2.

## 8. Left for the managing session

1. **Wording of the design.** Say once what a deck is: one edge as S4 lays it; where a district line crosses it, its pieces. That
   settles `docs/ARCHITECTURE.md:954` against `:10372`. If you rule for "one edge" instead, seed 297 goes to M0-e-04, and
   districts move.
2. **For M1-net-04.** The receipt reads S4's bridges only. Once streets build bridges, each such deck will count as a street over
   water. The receipt must then read the final list of bridges.
3. **For growth over time, after M0.** S5a's own guards also read a deck as one edge (`growth/boundary.ts:680`, `:728`, `:739`). In
   M0 S5a runs before S6, so it never meets a crossed deck. A later wall over such a bridge would be refused (E_INVARIANT),
   not laid wrongly.
4. **Not this case:** the bars `countLaw`, `gateWards` and `corpus` fail on these towns as on every hill town (Q217, Q221).

## 9. Files and commands

All in `/home/user/maps-scratch/q258/`. From `/home/user/wt-now/plat`, with `L` the tsx loader:

- `node --conditions=plat-source --import "$PWD/$L" /home/user/maps-scratch/q258/derive2.mts relief-60 coarse 290 city <out.json> watch`
  (the same with 297): one derivation, both readings after each stage, every batch that touches a bank point with its caller.
- `.../proof/small.mts`, `.../proof/random.mts 1000`, `.../proof/fold.mts`: the proofs of section 5, seconds.
- `scan.py <dump.json>`, `shoreends.py <dump.json>`: the exact water test and the street ends on a bank.
- `proof/patch.py` writes `proof/receipts.patch` and `proof/receipts-patched.ts`, the text every proof runs.
- Dumps and logs: `c290-city`, `c297-city` (first derivations), `g290-city`, `e297-city` (with the patch), `f290-city`,
  `f297-city`, `d290-test`, `d297-test`.
