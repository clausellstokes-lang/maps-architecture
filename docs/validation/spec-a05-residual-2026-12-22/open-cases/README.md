# The open cases of M0-a-05's residual, studied to an end or to a stated stop (2026-12-22)

The 87 OPEN rows of `../measured/census-final.tsv` and the 4 OPEN set inputs (integrated 73, 243; relief-3000 77;
flat 9), under J264: each ends with a ROUTE the router can be made to reach, or with a PROOF that the design's rules
leave none — or it stays OPEN with what was tried. Measured on the tree the residual was measured on (the seed-router
worktree; the three sources byte for byte), test-side, with the probes of `probes/`.

**`table.tsv` is the table to read** (case, class, verdict, evidence); `measured/verdicts.json` the same as data.

| class (as README §9 sorted them) | rows | ROUTE | CUT (proof) | OPEN |
|---|---|---|---|---|
| (1) "built only by re-entering their own path" | 34 | 29 | – | 5 |
| (2) walls cut only when one segment is read alone | 17 | 1 | 10 | 6 |
| (3) connected, no build | 26 | 8 | 2 | 16 |
| (4) form (1′) by the kernel's cut back | 10 | 10 | – | – |
| the four set inputs | 4 | – | – | 4 |
| | 91 | 48 | 12 | 31 |

No case is argued away: the 31 OPEN are listed with their stall, and §5 says what was tried on each kind.

## 1 A correction first: class (1) was my judge's own over-constraint

README §9 said 34 chains "build only by re-entering their own path". The judge behind that sentence closed the edges
of the WHOLE CHAIN to sharing and splitting. §3.6 says less: *"A chain is inserted run by run, and the part already
inserted counts as existing geometry for its later parts"*, and step 4's *"a route never re-enters a vertex already on
the chain's path … so every committed run is a simple path or ring"* is a rule of the RUN being routed. Read so — a
run's own vertices closed, its own edges closed to sharing and splitting, every earlier run plain existing geometry
that a later run may cross at a seat or pass through at a vertex — 29 of the 34 have a route, and so have all ten
form-(1′) rows. The walk judge is unchanged: every run of every ROUTE is a simple path or ring, no vertex met twice.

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
| 0 | 26 | the forward pass alone, with the run's own path closed (not the chain's) — what the (ii\*) idea, read on the run, takes in: 10 of class (1), all 10 form (1′), 5 of class (3), 1 of class (2) |
| 1 – 3 | 8 | the end of the segment before re-landed |
| 4 – 20 | 5 | |
| more than 20 | 9 | all long strokes (250 – 290 segments, 28 – 44 runs); the most 416 steps back and 1 125 route calls |

16 of the 48 hold a ladder of three or more seats in a row. 12 routes came only with the wide re-landing: a landing
moved by one lattice point dead-ends exactly as the one it replaces.

## 3 Two certificate rules, each §3.10 read on a split (`probes/zzcert2.ts`: `shadow`, `triples`)

Both are added to the corrected certificate (review.md R1, R2: the pair join and the chain-wide gates), and both only
CLOSE things: the verdict moves from connected to cut, never back.

**THE SHADOW (2 cuts).** A vertex z joined to a host's end u, not joined to its other end w, standing nearer than
minEdge to u–w, is lawful only because u–w hangs on its neighbour u (the one-ring). A seat b on u–w ends that: the
piece b–w hangs on b and w, neither a neighbour of z (z is no route vertex: it is not usable or lies in no band of
the chain). So a seat b whose far piece b–w comes nearer than minEdge to z cannot be placed — however often the host
is split besides, the stretch beyond b is made of pieces none of which hangs on u. This is the kernel's own rule
(`splitEndsBreachClearance`: a split ends the exemption between the sub-edge's two ends), read ahead of the route.
Worked case: −7817 constructive 9463 way:5 (a thin wedge: one arm cannot be split, the other is shadowed by the first
arm's far end).

**THE TIGHT TRIANGLE (10 cuts).** Seats x on host X and y on host Y that the route does not join are lawful together
only if x clears each piece of Y that hangs on no neighbour of x, and y each such piece of X. X and Y are TIGHT where
no two seats of THIS segment's band are so: a route that splits both joins their seats directly. Three hosts tight
in pairs would be joined in a ring, which a path is not: one of the three stays closed, and the certificate is read
once per choice of the closed one. Guards (each leaves a host or an exemption OUT, the weak side): a host with a seat
inside another RUN's band is not judged (a later run may pass through that seat and bring neighbours); a far end that
is usable and shares a band with the seat is taken as a possible neighbour; a closed run of three or fewer vertices is
not judged; more than 4 096 choices read as connected.
Worked cases: 5309 random 564 way:b1, 5501 random 9299 way:b1 (the fan search of §2 finds no tuple there either, with
6.6 M combinations walked).

`measured/wit7.jsonl` holds, for each of the 43 rows of classes (2) and (3), every segment where any reading cuts:
read alone, with the chain's gates, with the shadow, with both.

## 4 A third rule that is sound and binds nowhere here: THE FAN (`zzcert2.ts`: `fans`)

The stalls that remain are mostly three or four runs a few centimetres apart where the segment crosses them. The
search's `fanTuples` finds NO tuple of seats for eight of them — but it takes consecutive seats as joined and every
other pair as strangers, which a route that splits a host twice, or a second segment passing through a seat, need not
respect. Written as a certificate rule with only what holds of ANY lawful mesh:

- N1: two seats on different hosts lie at least minEdge apart, unless a non-shared end of either host can be a route
  vertex. (Nearer and not joined, each seat's far piece must hang on a neighbour of the other: seats p″, q″ beyond
  them, joined crosswise; p–q″ and q–p″ are the diagonals of a convex four-corner and cross.)
- N2: with a third host between e and f (both its ends outside the band, the band seats of e and f strictly on its
  two sides), a seat of e in no other segment's band clears the whole of f from any seat of f to f's far end, unless
  that end is shared or lies in a band.

A window of three or four crossed hosts with no tuple under N1 and N2 gets one host closed. **It closes nothing on the
18 short open rows and nothing on the four set inputs** (`measured/wit8.jsonl`, `measured/wset.jsonl`): in the census
rows the chain crosses the same fan with several segments, so nearly every seat lies in another segment's band and N2
is silent; in the set inputs the hosts' ends lie inside the band, so N1 is silent. The rule stays in the probe as
written; it is not counted.

## 5 The 31 that stay OPEN, and what was tried

- **9 long strokes** (4 of class (1), 5 of class (3); 221 – 294 segments): the search ends on its budget (1 500 route
  calls) at one local spot — a start that reaches nothing, or a path refused 40 times for one vertex within minEdge
  of an edge. Tried: budgets 400, 800, 1 500; 4 and 5 alternatives; windows 6 and 8; the wide re-landing (which took in
  12 others). Not tried: stepping back to the segment NEAREST the stall instead of the one before it — the stall of a
  doodle is often made by a run laid long before.
- **18 short rows** (6 of class (2), 11 of class (3), 1 of class (1); 1 – 10 segments): the certificate stays connected under every
  rule; the search exhausts or ends on time at a group of 2 – 4 runs 2 – 20 cm apart. For eight of them `fanTuples`
  finds no tuple (evidence, not proof: §4). Read by hand: −5203 constructive 7689 (three runs 5.6 and 12.6 cm apart,
  no common apex, 6.6 M tuples, none), 6301 constructive 9792 (three from one apex — ROUTE by a hair, which is why
  none of these is called a wall).
- **the 4 set inputs** (one segment each): no plan; integrated 73 crosses five runs 1.3 – 9.9 cm apart, relief-3000 77
  four runs 2.1 – 13.8 cm apart, flat 9 three runs through one point, integrated 243 a pair 13.9 cm apart. Certificate
  connected under every rule.

What the three kinds share: **three or more mutually near runs crossed more than once** (by one chain's several
segments, or with vertices standing in the band). The gate set is neither too narrow nor too wide there by any rule
I could prove: the pair rule is exact for two hosts, the triangle for three tight in pairs, and what lies between —
three hosts where each pair has lawful seats but no triple has — needs a reading of the whole group across all the
segments that cross it. That is the next instrument, not built here.

## 6 The ten form-(1′) rows: what the design would have to say

All ten have a route under §1's reading (0 steps back each). The design question stands apart from that, and is the
parent's (J838 (3)): C-0456 (3) keeps form (1′) — the fifth pass's cut back finds no vertex of the run's path within
the corner bound — as a lawful refusal.

- **Reading A — form (1′) is a refusal of the INPUT.** Then the design must say that a chain whose attraction (step
  3) folds it onto its own path within the bound is refused whatever routes exist, and say it as a rule of the input
  (a measure on the decimated chain: which corner, which distance), not of the search — so that two routers agree on
  the refused set. The ten routes found here are then lawful meshes the op declines, and item 130 (d) and J264 need
  the sentence that allows that ("a route exists" is not "must succeed" for this named shape). The census counts the
  ten as certified by rule, and LINE 3's list gains the row.
- **Reading B — form (1′) is only where the kernel's cut back stops.** Then the design says nothing new: step 4's
  rule is the run's (§1), the ten are routable, and the refusal is a router gap that J264 closes — the cut back gives
  way to the forward pass with the run's path closed. C-0456 (3)'s conflict of three sentences dissolves for these
  ten, because none of the ten routes re-enters a vertex of its run; what remains of form (1′) is the case where NO
  route exists, and that is a certificate's to show, case by case.

The evidence here supports B for these ten (each built, judged and walked); it cannot speak for towns (the ruling
reads them again on M1's first towns).

## 7 The two (ii\*) rows

−7817 mandatory 4091 and −6803 random 2621 (routable, the fifth pass ending at the chain-level retrace) are not among
the 87; they are listed here as ruled. §2's zero-step class is the same idea read on the run, and the draft's LINE 1
takes it in.

## 8 The draft entry for the later round (`spec-M0-a-05-s24-draft.json`; tag s24)

Three lines, each conditional on the count after S18 and M0-a-08 S6 (the ruling: the open cases are counted again
after both): LINE 1 the forward pass on the run's own path with the step back; LINE 2 the two certificate rules,
test-side; LINE 3 the census and the stated residual. The fan rule and the 31 OPEN are named as not the round's.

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

`review-3.md` (one pass, a fresh reader): what it attacked, what fell, what stands. Folded below it.
