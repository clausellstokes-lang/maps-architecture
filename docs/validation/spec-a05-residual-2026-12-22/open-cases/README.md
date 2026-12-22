# The open cases of M0-a-05's residual, studied to an end or to a stated stop (2026-12-22)

The 87 OPEN rows of `../measured/census-final.tsv` and the 4 OPEN set inputs (integrated 73, 243; relief-3000 77;
flat 9), under J264: each ends with a ROUTE the router can be made to reach, or with a PROOF that the design's rules
leave none — or it stays OPEN with what was tried. Measured on the tree the residual was measured on (the seed-router
worktree; its three sources as measured — `insertChain.ts` carries the logging hooks of `../probes/insertChain-hooks.diff`
and `fidelity.ts` is LINE 6's draft judge, the tree's own judge empty on all 48 as well: review-3 T11), test-side, with
the probes of `probes/`. **One refuter pass has been folded in (`review-3.md`, §10): the numbers below are the ones
that stand after it.**

**`table.tsv` is the table to read** (case, class, verdict, evidence); `measured/verdicts.json` the same as data.

| class (as README §9 sorted them) | rows | ROUTE | CUT (proof) | OPEN |
|---|---|---|---|---|
| (1) "built only by re-entering their own path" | 34 | 29 (1) | – | 5 |
| (2) walls cut only when one segment is read alone | 17 | 1 (1) | 8 | 8 |
| (3) connected, no build | 26 | 8 (5) | 2 | 16 |
| (4) form (1′) by the kernel's cut back | 10 | 10 (8) | – | – |
| the four set inputs | 4 | – | – | 4 |
| | 91 | 48 (15) | 10 | 33 |

In brackets: the routes that also stand if step 4 is read on the CHAIN (no edge of an earlier run walked again) — §1.
No case is argued away: the 33 OPEN are listed with their stall, and §5 says what was tried on each kind.

## 1 A correction first: class (1) was my judge's own over-constraint

README §9 said 34 chains "build only by re-entering their own path". The judge behind that sentence closed the edges
of the WHOLE CHAIN to sharing and splitting. The KERNEL closes less: its `priorPath` and `priorPairs` hold what THE
RUN has written since `ChainCtx.runStart`, and of 46 chains of more than one run that it commits in 45 census cases,
30 carry an edge walked by two runs (review-3 T5, `refuter/c.jsonl`). Read as the kernel reads — a run's own vertices
closed, its own edges closed to sharing and splitting, every earlier run plain existing geometry that a later run may
cross at a seat, pass through at a vertex or SHARE AN EDGE with — 29 of the 34 have a route, and so have all ten
form-(1′) rows. Every run of every ROUTE is a simple path or ring, no vertex met twice.

**The design text did not settle the reading; it is now RULED (J853, the managing seat): the run is the unit of step
4.** "On the chain's path" reads "on its run's path"; runs come from the input only (`simpleRuns`); an edge two runs
share carries the chain's row once; whether the key allows the branch that leaves is role consistency's to say at the
commit (under a linear key a chain whose runs meet is refused there, an unlawful input, not a router gap);
rulings-hardening-1 §1's "a chain's committed rows never retrace an edge" reads "a run's". (Under the other reading —
no edge of the chain walked twice — 15 of the 48 would stand, review-3 T5; `table.tsv` keeps the column.)

**Sorted by the runs of the input** (`table.tsv`'s column, as the ruling asks): of the 48 routes TWO are one-run inputs,
lawful under every key (−7817 constructive 223 way:2, 6301 constructive 9792 way:5), and 46 several-run inputs, which
matter for keys that allow a branch. Of the 10 cuts 2 are one-run inputs; of the 33 OPEN 8 (the four set inputs and
−5203 constructive 7689 way:6, −5801 constructive 5498 way:5, −6803 constructive 1466 way:5, 5101 constructive 528
way:6). `buildChain`'s chain-level retrace judge is non-empty on 33 routes; `jointCase` does not count it, and the
draft makes it a run-level judge.

## 2 The joint search (`probes/zzjoint.ts`, `probes/zzjoint.test.ts`)

One search per chain over all its segments in order:

- a segment is routed by the band's gates (`route` of `../probes/zzengine.ts`, the prototype of S18's LINE 1) in a
  model of the arena that holds what the earlier segments put there; the path is judged by `pathProblem` (≤ 40
  refusals, each closing a host or a node);
- where a segment has no route the search STEPS BACK to the segment before it and lands its end elsewhere — at first
  the next landing (runs 1 – 4), then (run 5, `disc`) every point within 4, 10, 20, 32, 45 cm of the refused landing
  closed, so that the next landing differs in earnest; five alternatives a segment, a window of eight segments;
- THE FAN: where the route fails on a group of runs crossed nearer than minEdge to one another, one seat on each is
  chosen by an exhaustive walk (`fanTuples`) and the rest routed either side.

A plan is then WRITTEN with the kernel's raw writers (`buildChain` of `probes/zzverify.test.ts`, with the plan) and
judged: `fidelityProblems` against the original input, `allProblems`, `dissolvableProblems`, the walk of each run.
ROUTE means all four are empty.

**The 48 routes, by what they needed:**

| steps back | routes | |
|---|---|---|
| 0 | 26 | 21 by the forward pass alone, with the run's own path closed — what the (ii\*) idea, read on the run, takes in: 10 of class (1), all 10 form (1′), 1 of class (2); the 5 of class (3) need THE FAN besides (with it off four have no plan and one needs 21 steps back: review-3 T8) |
| 1 – 3 | 8 | the end of the segment before re-landed |
| 4 – 20 | 5 | |
| more than 20 | 9 | all long strokes (254 – 292 segments, 28 – 42 runs); the most 416 steps back and 1 125 route calls |

17 of the 48 hold a ladder of three or more seats in a row. 12 routes were found in the run with the wide re-landing;
9 of them need it — three plan without it at the same budget (624, 318 and 94 steps back; planned, not built:
review-3 T8). A landing moved by one lattice point mostly dead-ends as the one it replaces.

The refuter planned all 48 again (the same route calls and steps back, to the unit) and checked them with a script
that uses none of the probes: no vertex twice in a run, every hop ≥ minEdge, every route vertex within the bound of
its own segment, every path edge in the built arena, and over the whole built arena no clearance breach, no short
edge, no crossing (`refuter/routes-check.json`). Not read: the commit's role row — nothing commits here; a route in
which two runs meet off a junction would be refused `branches` under a linear key, as 43 of the kernel's own 46
multi-run commits would by the same reading (T6: read, not run).

## 3 Two certificate rules, each §3.10 read on a split (`probes/zzcert2.ts`: `shadow`, `triples`)

Both are added to the corrected certificate (review.md R1, R2: the pair join and the chain-wide gates), and both only
CLOSE things: the verdict moves from connected to cut, never back. Both are stated here AS THE REFUTER LEFT THEM
(review-3 T1 – T4); the probe's code is as measured and has the two holes named below.

**THE SHADOW (2 cuts; STANDS).** A vertex z joined to a host's end u, not joined to its other end w, standing nearer
than minEdge to u–w, is lawful only because u–w hangs on its neighbour u (the one-ring). A seat b on u–w ends that: the
piece b–w hangs on b and w, neither a neighbour of z (z is no route vertex: it is not usable or lies in no band of
the chain). So a seat b whose far piece b–w comes nearer than minEdge to z cannot be placed — however often the host
is split besides, the stretch beyond b is made of pieces none of which hangs on u. This is §3.10's row with the
placement rule's test (iii), read ahead of the route (not `splitEndsBreachClearance`, which reads only the split's
two ends). In both rows every band seat is shadowed with 13 – 18 cm to spare and z lies in no band; the cut survives
a 3 cm margin. Worked case: −7817 constructive 9463 way:5.

**THE UNJOINABLE TIGHT PAIR (8 cuts; the rule I wrote — the tight triangle — FELL, T1).** I had argued: hosts X, Y are
TIGHT where no two band seats are lawful together unless joined; three hosts tight in pairs would be joined in a ring.
That fails once a host is split twice (x₁ – y – z – x₂ is a path). What carries the cut in every one of the ten rows
is narrower and sound: ONE pair of the three is tight AND no straight edge with an end in the band can join a seat of
one to a seat of the other, because the third host lies between. A band seat of X near a piece of Z is lawful only
through a neighbour on Z, and has none, whoever places the seats and however often either host is split: X and Z are
a conflict pair (review.md R1's notion), one of them stays closed. With a margin of 1.5 cm on the clearance test (a
second seat within its hot pixel moves a piece by up to 1.42 cm) EIGHT rows stand, with 2.4 – 13 cm to spare
(`refuter/cuts-slack.json`). **Two go back to OPEN**: 5501 random 9299 way:b1 (tight by 0.23 cm) and −7411 random 7481
way:x (1.40 cm). A finer argument may save 5501; it is not written.

Guards: a host with a seat inside another RUN's band is not judged; a far end that is usable and shares a band with
the seat is taken as a possible neighbour; a closed run of three or fewer vertices is not judged; more than 4 096
choices read as connected. **One guard was NOT on the weak side (T2):** the code declares the widened 1.42 cm hot
pixel but lists seats by floor and ceiling only — with every seat that constant admits, six triangle rows read
connected. With the pixel read exactly per edge (0.71 cm on a whole run — all 30 hosts are whole runs — 1.42 cm only
on a sub-edge) and every lattice seat listed, all the cuts stand. The round's certificate is to be built so.

Tried against the cuts: three rows searched again for a route with the wide re-landing (none; each exhausts at the
cut segment); the two rules read on 246 segments of 84 chains the kernel commits: 0 cuts (a thin sample — one
triangle, one shadowed host).

`measured/wit7.jsonl` holds, for each of the 43 rows of classes (2) and (3), every segment where any reading cuts:
read alone, with the chain's gates, with the shadow, with both; `refuter/b.jsonl`, `b2.jsonl` the same under the
refuter's knobs.

## 4 A third rule that is sound and binds nowhere here: THE FAN (`zzcert2.ts`: `fans`)

The stalls that remain are mostly three or four runs a few centimetres apart where the segment crosses them. The
search's `fanTuples` finds NO tuple of seats for eight of them — but it takes consecutive seats as joined and every
other pair as strangers, which a route that splits a host twice, or a second segment passing through a seat, need not
respect. Written as a certificate rule with only what holds of ANY lawful mesh:

- N1: two seats on different hosts lie at least minEdge apart, unless a non-shared end of either host can be a route
  vertex. (Nearer and not joined, each seat's far piece must hang on a neighbour of the other: seats p″, q″ beyond
  them, joined crosswise; p–q″ and q–p″ are the diagonals of a convex four-corner and cross. The refuter: the sketch
  skips the non-convex case — no counter-case found, not proven: T9.)
- N2: with a third host between e and f (both its ends outside the band, the band seats of e and f strictly on its
  two sides), a seat of e in no other segment's band clears the whole of f from any seat of f to f's far end, unless
  that end is shared or lies in a band.

A window of three or four crossed hosts with no tuple under N1 and N2 gets one host closed. **It closes nothing on the
18 short open rows and nothing on the four set inputs** (`measured/wit8.jsonl`, `measured/wset.jsonl`): in the census
rows the chain crosses the same fan with several segments, so nearly every seat lies in another segment's band and N2
is silent; in the set inputs the hosts' ends lie inside the band, so N1 is silent. The rule stays in the probe as
written; it is not counted.

## 5 The 33 that stay OPEN, and what was tried

- **9 long strokes** (4 of class (1), 5 of class (3); 221 – 294 segments): the search ends on its budget (1 500 route
  calls) at one local spot — a start that reaches nothing, or a path refused 40 times for one vertex within minEdge
  of an edge. Tried: budgets 400, 800, 1 500; 4 and 5 alternatives; windows 6 and 8; the wide re-landing (which took in
  12 others). Not tried: stepping back to the segment NEAREST the stall instead of the one before it — the stall of a
  doodle is often made by a run laid long before.
- **18 short rows** (6 of class (2), 11 of class (3), 1 of class (1); 1 – 10 segments): the certificate stays connected under every
  rule; the search exhausts or ends on time at a group of 2 – 4 runs 2 – 20 cm apart. For eight of them `fanTuples`
  finds no tuple (a ninth, −6421 random 1795, stopped on the cap of 60 M; evidence, not proof: §4). Read by hand: −5203 constructive 7689 (three runs 5.6 and 12.6 cm apart,
  no common apex, 6.6 M tuples, none), 6301 constructive 9792 (three from one apex — ROUTE by a hair, which is why
  none of these is called a wall).
- **2 rows the triangle rule had cut** (5501 random 9299 way:b1, −7411 random 7481 way:x): §3; no route found for
  either, the proof too thin to count.
- **the 4 set inputs** (one segment each): no plan; integrated 73 crosses five runs 1.3 – 9.9 cm apart, relief-3000 77
  four runs 2.1 – 13.8 cm apart, flat 9 three runs through one point, integrated 243 a pair 13.9 cm apart. Certificate
  connected under every rule.

What the short rows and the set inputs share: **three or more mutually near runs crossed more than once** (by one chain's several
segments, or with vertices standing in the band). The gate set is neither too narrow nor too wide there by any rule
I could prove: the pair rule is exact for two hosts, the triangle for three tight in pairs, and what lies between —
three hosts where each pair has lawful seats but no triple has — needs a reading of the whole group across all the
segments that cross it. That is the next instrument, not built here.

## 6 The ten form-(1′) rows: what the design would have to say

All ten have a route under §1's reading (0 steps back each). Eight of the ten walk no edge twice. Two — 6521
mandatory 2178 way:m and 6301 mandatory 4014 way:b1 — are an input that goes out and back over one point: their route
lays five edges and walks the same five back, a dead end and a branch in the chain's rows, the very shape
rulings-hardening-1 §1 calls unlawful for chains; they wait for the ruling whatever reading is chosen (T7). **Ruled (J853 (4)): reading B**; the two spurs are
lawful under a key that allows a branch and refused by role consistency under a linear key; C-0456 (3)'s mark falls
for all ten when S24 lands. What was put to the parent (J838 (3)): C-0456 (3) keeps form (1′) — the fifth pass's cut back finds no vertex of the run's path within
the corner bound — as a lawful refusal.

- **Reading A — form (1′) is a refusal of the INPUT.** Then the design must say that a chain whose attraction (step
  3) folds it onto its own path within the bound is refused whatever routes exist, and say it as a rule of the input
  (a measure on the decimated chain: which corner, which distance), not of the search — so that two routers agree on
  the refused set. The ten routes found here are then lawful meshes the op declines, and item 130 (d) and J264 need
  the sentence that allows that ("a route exists" is not "must succeed" for this named shape). The census counts the
  ten as certified by rule, and LINE 3's list gains the row.
- **Reading B — form (1′) is only where the kernel's cut back stops.** Then the design says nothing new: step 4's
  rule is the run's (§1), the ten are routable, and the refusal is a router gap that J264 closes — the cut back gives
  way to the forward pass with the run's path closed. C-0456 (3)'s conflict of three sentences dissolves for EIGHT of
  the ten, whose routes walk no edge twice; for the two spurs it does not — B needs a sentence on the out-and-back
  input (refused as an input, or committed as a branch under a key that allows one). What remains of form (1′) is the
  case where NO route exists, and that is a certificate's to show, case by case.

The evidence here supports B for eight (each built, judged and walked); it cannot speak for towns (the ruling reads
them again on M1's first towns). B also presupposes §1's question answered for the run.

## 7 The two (ii\*) rows

−7817 mandatory 4091 and −6803 random 2621 (routable, the fifth pass ending at the chain-level retrace) are not among
the 87; they are listed here as ruled. §2's zero-step class is the same idea read on the run, and the draft's LINE 1
takes it in.

## 8 The draft entry for the later round (`spec-M0-a-05-s24-draft.json`; tag s24)

Three lines, each conditional on the count after S18 and M0-a-08 S6 (the ruling: the open cases are counted again
after both) and on the parent's ruling of §1's question: LINE 1 the forward pass on the run's own path with the step
back; LINE 2 the two certificate rules as §3 leaves them, test-side; LINE 3 the census and the stated residual. The
fan rule and the 33 OPEN are named as not the round's.

## 9 Replaying

In a worktree of the measured tree, with the files of `probes/` and of `../probes/` copied into
`plat/packages/kernel/test/insert/step3-5/` and the census dump (`../README.md` §2) at `$R/dump/census.jsonl`:

    ZJ_IN=$R/dump/census.jsonl ZJ_OUT=out.jsonl ZJ_KEYS=keys.txt ZJ_DISC=1 ZJ_BUDGET=1500 ZJ_ALTS=5 ZJ_WINDOW=8 \
      corepack pnpm exec vitest run --project kernel packages/kernel/test/insert/step3-5/zzjoint.test.ts
    ZJ_IN=$R/dump/census.jsonl ZJ_OUT=wit.jsonl ZJ_KEYS=keys.txt \
      corepack pnpm exec vitest run --project kernel packages/kernel/test/insert/step3-5/zzwit.test.ts
    ZJ_SET=$R/dump/set.jsonl ZJ_OUT=set.jsonl ZJ_ONLY='integrated-73;flat-9' …   # either file, the set inputs

`keys.txt` one case a line (`seed/property/case/way`). `measured/` holds every run's rows (`j1-*` … `j5`, `jset`,
`wit7`, `wit8`, `wset`).

## 10 The refuter's pass

`review-3.md` (one pass, a fresh reader; its probes, scripts and data in `refuter/`). Folded above:

| | claim | outcome |
|---|---|---|
| T1 | the tight-triangle lemma | FELL; replaced by the unjoinable tight pair — 8 cuts stand, 2 back to OPEN (§3) |
| T2 | "every guard on the weak side" | FELL for the code (hot pixel 1.42 declared, seats listed to 1); the cuts stand with the pixel read exactly (§3) |
| T3 | the shadow rule | stands; wording corrected (§3) |
| T4 | a route for a CUT row | none found in three rows; 0 cuts on the kernel's own commits, thin sample (§3) |
| T5 | §1's reading | the kernel's, not the text's; 33 of 48 fall under a chain reading (§1, the table's column) |
| T6 | the 48 routes | stand on an independent check; the retrace judge and the role row are not counted (§2) |
| T7 | §6 "all ten" | eight; two are out-and-back spurs (§6) |
| T8 | the counts | 26 → 21 by the forward pass alone; 12 → 9 that need the wide re-landing; 17 ladders; ranges (§2) |
| T9 | the fan lemmas | N1's sketch has a gap; N2 stands (§4) |
| T10 | the draft | corrected in the same commit |
| T11 | "byte for byte" | wording corrected (head) |

Not done by the refuter, and not by me: an independent route searcher (four CUT rows fail at their first segment,
where the joint search has nothing to vary); the three no-disc plans built and judged; the role row run.
