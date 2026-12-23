# Q258: the refuter's page

Tree: `/home/user/wt-now`, commit 0d41b3b6, no tracked file changed. Night of 2026-12-22 to 23. I read `trace.md`, then derived both
towns again with a deriver of my own and changed one statement at a time in my own copies of the function. Lengths are centimetres (cm)
unless a metre is named. Figures of the receipt: sites / built / with span / named / clear / street over water off a span.

## 1. Verdict

**The diagnosis stands.** Both maps are right, both faults sit in `bridgeReceipt` (`plat/bench/src/site/receipts.ts`), the owner is
M0-e-06. I tried to break each claim and could not.

**The repair needs two corrections before it is bound**, and the page leaves out one consequence:

1. As written it raises the same false alarm again once M0-a-05 S21 has landed.
2. Its tolerance of 26 cm lets a bent deck pass that today's receipt catches.
3. Any edit of this folder turns one test of the item red until the 800-town summary is run again.

The corrected text is `refute/final.patch` (40 lines in, 7 out), the test's text `refute/spike-test.patch` (10 in, 4 out).

## 2. The claims, one by one

| claim | my probe | result |
|---|---|---|
| Seed 290 fails by line 745 | only that statement changed in a copy | 44/1/1/1/**42**/0 red turns 44/1/1/1/43/0 green, after S5 and after S6. Changing only line 737 leaves it red. After S4 all is green |
| Seed 297 fails by line 737 | only the search for the span changed, with a walk of my own along the way | 43/2/**1**/2/41/**2** red turns 43/2/2/2/41/0 green after S6. Changing only line 745 leaves it red. After S4 and S5 all is green |
| Same towns | derived again, unwatched | the same two roots |
| The bar | the harness's own fold on my records | `spans` fail to pass in both, no other of the 13 bars moves; `countLaw`, `gateWards`, `corpus` still fail |
| The maps are right | every way edge tested at 15 places against the river, not only its middle | 290: 3 916 edges, 1 on a deck, 0 in the water off a deck. 297: 4 171, 3, 0 |
| 297's crossing | rows and distances read from my own arena | two halves of `way:5`, two perimeter edges, no row; 0.125 cm off the deck line; 49.99 m from the boundary, the deck ends 30.77 m and 65.95 m |
| 290's street | its record and the arena | 279.4 m, 9 steps, end 2.83 cm from the bank point, junction kind `end`; `bridge:26` is a `site`, way null |
| The owner | `M0-work.json`; S4's arena | the folder is M0-e-06's; S4 leaves both towns clean, so nothing for M0-c-03 or M0-c-04 |
| Two failures in 1 200 runs | the branches' archives and the committed summary, counted anew | exactly these two; 236 built bridges, 27 434 unused sites |
| The waiting branches | `child-c03s5` at 4a1b8b97, `child-e04s7` at 3bf2a820 | neither touches a cause (in `perimeter.ts` only a comment). One text of the function on all 274 remote branches that hold the file |

**Other lawful towns.** The repair refuses none and moves none. It is a reading only, so no map can move. It also cannot turn a green
town red on this tree: where one edge joins the deck ends it finds that edge, and a site that is clear today stays clear. Tried on 16
towns at test size (4 `relief-60`, 3 `relief-3000`, 9 with the river from the north; both configurations; 3 with a built bridge): today's
text, the tracer's and the final one give the same figures, all green.

## 3. Corrections to the repair

**3.1 The kernel's own `shape` row (must be changed).** The tracer's text breaks the deck at a crossing vertex that carries any row.
The bound round M0-a-05 S21 will write a `shape` row on such a vertex whenever one of the perimeter's own points lands on the way it
crosses (its pin: "an own point where the other chain only CROSSES", `docs/validation/spec-a06-s12-2026-12-22/`). S21 is planned before
M0-e-06's last round. I ran a private copy of the kernel with that round's prototype write:

| case, kernel with the planned write | tracer's text | final text |
|---|---|---|
| 297's own arena and perimeter, one of the ring's points placed on the deck | red, 43/2/1/2/41/2 | green |
| 300 random decks crossed by an arc like the perimeter's | 77 red | 0 red |

In the 18 towns I derived, 20 of the perimeter's 132 crossings with a way would get such a row. So about one crossed deck in seven would
be a false alarm again. The row is the kernel's bookkeeping and no fault: ignore it, refuse every other row.

**3.2 The tolerance (should be changed).** `LATTICE.attractCm` (26 cm) is too wide. A deck bent by 5 cm or by 20 cm at the place where the
perimeter crosses reads green with the tracer's text and red today. Take the harness's own 2 cm (`WET_DEPTH_CM`, C-0271 (6)). Lawful
crossings stay inside it: the farthest of 1 500 random crossed decks, with up to six lines over one deck, lies 1.15 cm off the line.
The import of `LATTICE` then falls away.

**3.3 Count rows, not edges (small).** Where the perimeter runs a few metres along a deck with a point of its own in between, the tracer's
text is red. Reading every foreign row at the vertex, also one that shares the way's own edge, cures that and is shorter.

**3.4 The summary's digest test (missing on the page).** `summary.test.ts`, "the harness (bench/src/site) is byte for byte the code the
summary was derived and folded with", goes red with any edit here (C-0453 (3) (a)). I ran it with the new text: red. So land the repair in
M0-e-06's last round, directly before run R2, and declare this one test red until R2's summary is in.

**3.5 Fixtures (the queue row asks for both towns).** The page calls them too slow for a unit test. The two places alone are enough: 297's
deck ends with 12 points of its real perimeter give the same crossing vertex (89087, -47571), and 290's real last step beside a bank point
gives the same attraction. Today's receipt fails on both, the final one passes, in milliseconds (`refute/exact.mts`).

## 4. The second place

Confirmed on data: the hand readings of `bench/test/site/spike.test.ts:137` and `:144` are red on 297 (`bridge:27` span) and 290 (`bridge:26`
end). With `spike-test.patch` they are green on both towns and on three towns with a whole bridge. In a mirror of the folder the item's
two bridge tests and its 60 hand and fold tests pass with both patches.

No third place. The water gates' receipt also wants one edge (`joins`, line 564), but the perimeter lies 50 m outside every wall:
in the 1 200 runs all 448 water gates stand on one edge. The other readers of a deck use only its two end vertices.

## 5. Smaller remarks on the page

- **Section 8 (3), "would be refused, not laid wrongly", is not wholly true.** `growth/boundary.ts` first takes a way's vertex within 52 cm of
  the crossing. After M0, a later wall that crosses a deck that close to the perimeter's vertex would get its gate in mid-river, and
  `brokenSpan` does not see a deck that is already in two pieces. Not reachable in M0. It belongs in the note for growth over time.
- **Section 8 (1): a third sentence needs the ruling.** `docs/ARCHITECTURE.md:6931` to `6933` lays the perimeter "closed against the arterials,
  shores and frame it meets". Read by the letter, it would stop at the shores and never cross a deck. The tree lays a closed ring over the
  river (C-0245 (1), (2)), and needs it: `districts/faces.ts:298` tells inside from outside by that ring alone. The repair is right
  under either reading. Settle the sentence together with `:954` and `:10372`.
- Line 6115 speaks of a bridge added where no site stands. It is weak support; C-0076 and `:6873` to `:6877` carry the claim.
- The rate rests on two events. From the grown streets' own ends on the banks I get about 0.1 % a town for the case of 290: the same order.

## 6. The final fix

1. `refute/final.patch` in `receipts.ts`: the tracer's repair, in whose `spanEdges` these lines now read:

```ts
const near = (q: LatticePoint): boolean => Math.abs((q.x - a.x) * (z.y - a.y) - (q.y - a.y) * (z.x - a.x)) <= WET_DEPTH_CM * Math.hypot(z.x - a.x, z.y - a.y);
…
const lines = outgoing(p, v).map((h) => rowsOn(p, 'edge', h).map((r) => rowKey(p, r) as { role: string; entity: string }));
const others = lines.flatMap((rs) => rs.filter((r) => !own(r)));
if (rowsOn(p, 'vertex', v).some((r) => rowKey(p, r).role !== 'shape')) return null;
if (lines.some((rs) => rs.length === 0) || others.length === 0 || others.some((r) => r.role !== 'district_bound')) return null;
```

2. `refute/spike-test.patch`, and new tests: the two exact places (3.5), the tracer's 20 cases, a bent deck, a crossing at the perimeter's own point.
3. One choices row that refines C-0271 (6), the tracer's text with "straight along the deck, within 2 cm" and "the kernel's own `shape` row aside".
4. Landing: M0-e-06's last round, before R2, the digest test declared red until R2's summary is in.

**Proof of the final text**, on today's kernel and on the one with the planned write: 12 lawful hand-built cases green, 15 planted faults red;
1 500 random crossed decks green; the tracer's 20 cases right; both towns green; a bridge that names another way, a bridge recorded as a
site and a wall over a deck stay red in the towns' own arenas. Type check clean, with a planted error as control. Both patches apply to
0d41b3b6 and to the design branch at 4e0feb2e.

**Not done:** the 800 committed towns were not derived again; that the summary keeps its numbers follows from the reasoning in section 2.

## 7. Files

In `/home/user/maps-scratch/q258/refute/`; run a script with `./run.sh <absolute path> <arguments>`.

- `derive.mts` (one derivation, arenas saved after each stage), `c290.json`, `c297.json`.
- `read.mts` (every copy of the receipt on every stage), `variants.py` (the one-statement copies `v-745.ts`, `v-737.ts`), `fold.mts`, `wet.mts`, `nums.py`.
- `hand.mts`, `faults.mts`, `rand.mts`, `mut.mts`, `perim.mts` (with `KERNEL=shape BEND=1 WIDE=1` for the kernel copy in `kshape/`), `exact.mts`, `hands.mts`.
- `filed.py`, `filed2.py`, `rate.py`; `harness.mts` (the digest); `mirror/` (the folder with both patches, for the test runs).
- `towns1.sh`, `towns2.sh` and `t_*.log`: the test-size towns (root and receipt; the large dumps are deleted, each is a minute to derive again).
