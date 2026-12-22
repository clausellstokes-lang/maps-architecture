# review-3 — one refuter pass on `open-cases/` (2026-12-22)

Object: `docs/validation/spec-a05-residual-2026-12-22/open-cases/` (README.md whole, table.tsv, measured/, probes/, the draft
entry). Run in the worktree `/home/user/maps-scratch/spec-wt` (`plat/`), one test process at a time, each under `timeout 900`.
Everything I wrote is under `/home/user/maps-scratch/a05r/ref3/` (results, scripts) and
`plat/packages/kernel/test/insert/step3-5/zzref3*.ts` (probes); no existing file was edited.

My probes and scripts (all in `ref3/` unless a path says otherwise):

| file | what it does |
|---|---|
| `zzref3a.test.ts` | the 48 ROUTE rows planned again with their recorded settings (`settings.json`); every path, the arena before and after, `buildChain`'s `retrace`, both fidelity judges → `a0.jsonl`, `a1.jsonl`; with `R3_LIGHT=1` a plan only (`nofan.jsonl`, `nodisc.jsonl`) |
| `chk_routes.py` | reads `a0/a1.jsonl` with no probe code: the walk, minEdge, the bound, the built edges, a brute-force clearance and crossing check of the whole arena → `routes-check.json` |
| `zzref3cert.ts` | a copy of `zzcert2.ts` with four knobs (every lattice seat enumerated; the hot pixel exact per edge; a margin on the shadow test; a margin on the tight test) |
| `zzref3b.test.ts` | the 12 CUT rows: arena and segments dumped, the certificate as measured and under the knobs → `b.jsonl`, `b2.jsonl` |
| `chk_cuts.py`, `chk_slack.py`, `chk_shadow.py` | the 12 cuts read from the dumped arena alone (numpy, none of the certificate's code) → `cuts-check-0.71.json`, `cuts-check-1.42.json`, `cuts-slack.json` |
| `zzref3c.test.ts` | the kernel's OWN ok inserts in 45 census cases: `buildChain`'s retrace judge and the branch count on each → `c.jsonl` |
| `zzref3d.test.ts` | the two new rules read on the segments of chains the kernel inserts ok (the soundness side) → `d.jsonl` |

Commands (from `plat/`, `R=/home/user/maps-scratch/a05r`), each `timeout 900 corepack pnpm exec vitest run --project kernel
packages/kernel/test/insert/step3-5/<file>`:

    R3_IN=$R/dump/census.jsonl R3_OUT=$R/ref3/a0.jsonl R3_SET=$R/ref3/settings.json R3_SHARD=0/2   zzref3a.test.ts   (and 1/2 → a1)
    R3_IN=… R3_OUT=$R/ref3/b.jsonl  R3_KEYS=$R/ref3/cutkeys.txt                                     zzref3b.test.ts
    R3_XONLY=1 R3_IN=… R3_OUT=$R/ref3/b2.jsonl R3_KEYS=$R/ref3/cutkeys.txt                          zzref3b.test.ts
    R3_C=1 R3_MAX=45 R3_IN=… R3_OUT=$R/ref3/c.jsonl                                                 zzref3c.test.ts
    R3_LIGHT=1 R3_MS=100000 R3_IN=… R3_OUT=$R/ref3/nofan.jsonl  R3_SET=$R/ref3/settings-nofan.json  zzref3a.test.ts
    R3_LIGHT=1 R3_MS=120000 R3_IN=… R3_OUT=$R/ref3/nodisc.jsonl R3_SET=$R/ref3/settings-nodisc.json zzref3a.test.ts
    ZJ_IN=… ZJ_OUT=$R/ref3/e-disc.jsonl ZJ_KEYS=$R/ref3/ekeys.txt ZJ_DISC=1 ZJ_BUDGET=600 ZJ_ALTS=5 ZJ_WINDOW=8 ZJ_MS=230000  zzjoint.test.ts
    R3_D=1 R3_MAX=60 R3_MS=720000 R3_IN=… R3_OUT=$R/ref3/d.jsonl                                   zzref3d.test.ts
    python3 chk_routes.py a0.jsonl a1.jsonl ; python3 chk_cuts.py b.jsonl 0.71 ; python3 chk_cuts.py b.jsonl 1.42 ; python3 chk_slack.py ; python3 chk_shadow.py

## What falls, what stands — in one table

| | claim | verdict |
|---|---|---|
| T1 | the tight-triangle LEMMA ("three hosts tight in pairs would be joined in a ring") | **FALLS** as an argument; 8 of its 10 cuts STAND by another argument I checked, 2 are WEAKENED |
| T2 | "every guard is on the weak side" (the `H` hot pixel, `seatsWide`) | **FALLS** for the code as written: with the seats its own constant admits, 6 of the 10 triangle rows read connected; with the hot pixel read exactly all 12 stay cut |
| T3 | the SHADOW rule and its 2 cuts | **STANDS** (one wording to correct) |
| T4 | a lawful route for a CUT row | none found: 3 rows searched again with the wide re-landing, no plan; 0 cuts on 246 segments of the kernel's own commits (a thin sample) |
| T5 | §1: step 4's rule binds the RUN | **STANDS** as the kernel's reading; the design sentence says "the chain's path" — under that reading 33 of the 48 fall |
| T6 | "built with the raw writers and judged clean" | **STANDS** for all 48 on my own checks; WEAKENED in what "judged" leaves out (the retrace judge is computed and dropped; no commit, so no role row) |
| T7 | §6: "none of the ten routes re-enters…; the conflict dissolves for these ten" | **WEAKENED**: 2 of the ten walk a spur out and back over the same five edges |
| T8 | the counts | 48/12/31 and 26/8/5/9 STAND; "26 by the forward pass alone" **FALLS** (21); "12 only with the wide re-landing" **FALLS** (9); "16 ladders" is 17; two ranges off |
| T9 | §4 N1, N2 | N1's proof sketch has a gap (WEAKENED, no counter-case); N2 STANDS by reading |
| T10 | the draft entry | four sentences the evidence does not carry |
| T11 | "the three sources byte for byte"; which fidelity judge | WEAKENED wording; no verdict moves |

---

## T1 — THE TIGHT TRIANGLE: the ring argument does not hold; a two-host argument carries 8 of the 10 rows

**Claim attacked** (README §3): "X and Y are TIGHT where no two seats of THIS segment's band are [lawful together unjoined]: a
route that splits both joins their seats directly. Three hosts tight in pairs would be joined in a ring, which a path is not:
one of the three stays closed."

**By reading.** What `tight(e, f)` establishes for a pair of band seats x, y that the route does not join is: x stands nearer
than minEdge to the stretch of Y from y to a far end (or y to such a stretch of X). When Y carries a second seat y′ on that
stretch, the piece nearest x hangs on y′, and x is lawful if the route joins x to **y′**. So the lemma that follows from
tightness is weaker than the one written: *for every unjoined pair (x, y), x is joined to another seat of Y or y to another
seat of X*. That is a statement about hosts, and three hosts joined pairwise are **not** a ring of seats: the path
x₁ – y – z – x₂ (X split twice) joins X–Y, Y–Z and Z–X and is a simple path. With seats X {x₁, x₂}, Y {y₁, y₂}, Z {z} the path
y₁ – x₁ – y₂ – z – x₂ satisfies the weak lemma for every one of its six unjoined pairs. "A path is not a ring" therefore proves
nothing once "however often the host is split" is allowed — and the shadow rule's text does allow it. The guard list has no
entry for it: `otherRuns` leaves out hosts another RUN may pass through, but a second seat of the SAME route (or of the next
segment of the same run, whose landing lies in both bands) is not guarded.

**What I did.** I did not find a lawful mesh with three pairwise-tight hosts all split (my attempts with three hosts from one
apex and with a thin triangle of three edges either lose tightness or put a host between the other two). Instead I asked of
each of the 10 rows what actually closes it. `chk_slack.py` on the arena dumped by `zzref3b.test.ts` (b.jsonl), for each pair
of a triangle's hosts: (a) the best clearance any two band seats reach, over EVERY lattice point within 0.71 cm of the host
(tight ⇔ best < 25), a far end exempted when it is shared or lies with the seat in one band (usable or not); (b) whether any
straight edge ≥ 25 cm, one end on a point of one host inside THIS band, the other anywhere on the other host inside a band
that holds both, meets no other edge of the arena.

**Result** (`cuts-slack.json`; the pair NOT joinable is in every row the two outer hosts — the third lies between them):

| row (cut segment) | the pair no edge can join | its best clearance | slack to 25 |
|---|---|---|---|
| 5101 random 6594 way:x (seg 1) | hosts 0, 1 | 18.47 | 6.53 |
| 5309 random 564 way:b1 | 0, 1 | 12.05 | 12.95 |
| −6803 random 2874 way:b1 (seg 0) | 0, 1 | 22.55 | 2.45 |
| −7207 mandatory 9589 way:b1 | 1, 2 | 14.94 | 10.06 |
| −6007 mandatory 4201 way:b1 | 0, 1 | 22.59 | 2.41 |
| −6803 random 6832 way:x | 0, 1 | 15.84 | 9.16 |
| 5903 mandatory 8359 way:m | 0, 1 | 17.22 | 7.78 |
| 7703 mandatory 9354 way:m | 0, 1 | 15.82 | 9.18 |
| **5501 random 9299 way:b1** | 1, 2 | **24.77** | **0.23** |
| **−7411 random 7481 way:x** | 0, 1 | **23.60** | **1.40** |

(The other two pairs of every triangle ARE joinable, so they are exactly the pairs the weak lemma lets a second seat
rescue; they carry nothing.)

So in all ten rows one pair of hosts is tight AND can never be joined from the band. For such a pair the argument is sound and
needs no ring: a band seat x of X near a piece of Z is lawful only through a neighbour on Z; x's neighbours on Z would be
joined to it by a straight edge; there is none, whoever places the seats and however often either host is split. X and Z are
a **conflict pair** (the certificate already has that notion, review.md R1): one of the two stays closed, and the code's
"one of three closed" is weaker than that, so its cut verdict follows.

**The two thin rows.** The stated test is exact only for a host split once. A second seat within its hot pixel moves the
piece between two seats by up to 0.71 cm at either end (1.42 cm between the extremes), which the lemma ("however often")
does not account for. Eight rows have ≥ 2.4 cm to spare. 5501 random 9299 (a README worked case) is tight by 0.23 cm and
−7411 random 7481 by 1.40 cm. Same finding from the certificate itself with a 2 cm margin on the test (`b2.jsonl`, `x_m2`):
those two rows read **connected**, the other ten cut. I did not build a lawful route for either; for 5501 a finer argument
probably saves it (the outermost band seats of the two hosts have exact far pieces, the next seats lie > 1 000 cm away), but
it is not in the README and I did not check it for −7411, whose pair shares no end.

**Verdict.** The lemma as written FALLS. The cuts: 8 STAND (by the conflict-pair argument, with margin); 2 WEAKENED
(5501 random 9299 way:b1, −7411 random 7481 way:x).

**Smallest correction.** Replace the rule by: *two hosts whose band seats are tight, with a margin of 1.5 cm on the clearance
test, and that no straight edge with an end in the band can join, are a conflict pair.* Drop the ring sentence. The two thin
rows go back to OPEN (10 CUT, 33 OPEN) unless the finer argument is written and checked for each.

## T2 — the `H` hot pixel: the seat lists are narrower than the rule's own constant

**Claim attacked** (README §3): "Guards (each leaves a host or an exemption OUT, the weak side)"; the task's question whether
`seatsWide` (floor/ceil of sample points) can miss a seat.

**By reading.** Under the chain-wide rules (`opt.wide` set, rules `UVPNHC`) `HOT` is 20164 — a 1.42 cm pixel, there since
review.md R6 because the dump's edges are SUB-edges and the placement rule's 0.71 cm is measured on the run. But pass 1
(zzcert2.ts :441) and `seatsWide` (:622) enumerate only the floor/ceil of a point every 1 cm along the major axis: a lattice
point more than 1 cm off the line in the minor axis is never listed, whatever `HOT` says. In `tight` the seats stand under a
*for all*: a missing seat is on the STRONG side (a pair is called tight because its lawful seats were not listed). In pass 1 a
missing seat is a missing gate — again the strong side. The fan rule's `seatsOf` (:714) does enumerate ±2; the two new rules do
not. (At the exact 0.71 cm the floor/ceil list is complete unless the host is within 0.23° of a diagonal — cos θ ≤ 0.71; the
nearest of the 30 triangle hosts is (1470, 1396)–(2371, 2279) at 44.42°, so that case does not arise here.)

**What I did.** `zzref3cert.ts` with `full` (seatsWide over ±2) and `fullBase` (pass 1 over ±2), `HOT` as the code sets it;
then with `hotExact`: 0.71 cm on an edge whose two ends are not finer than it (a whole run, items.ts `routeRun`), 1.42 cm on
a sub-edge. `zzref3b.test.ts` → b.jsonl, b2.jsonl. Independently `chk_cuts.py` at 0.71 and 1.42.

**Result.** The copy with no knob reproduces all 12 cuts and their counts (`v2same`).

| reading | rows still CUT | rows that read connected |
|---|---|---|
| as measured (`HOT` 1.42, floor/ceil lists) | 12 | – |
| `HOT` 1.42 with every seat it admits listed | 6 | 5101 random 6594, 5501 random 9299, −6803 random 2874, −7207 mandatory 9589, −7411 random 7481, −6803 random 6832 |
| the same and a 1 cm margin | 5 | and −6007 mandatory 4201 |
| hot pixel exact per edge, every seat listed | 12 | – |
| the same and a 2 cm margin | 10 | 5501 random 9299, −7411 random 7481 (T1) |

All 30 hosts of the ten triangles are whole runs (both ends at the edge's level; b.jsonl), so 0.71 cm is the exact pixel for
them and the cuts hold — but by a reading the code does not make: it declares 1.42 and is saved by a list that stops at 1.
`chk_cuts.py` agrees: at 1.42 the unjoinable pair is not tight in −7411 (best pair clear) and tight by under 1 cm in −6007.

**Verdict.** "Every guard on the weak side" FALLS for the code as written; the 12 verdicts STAND under the exact reading.

**Smallest correction.** In `zzcert2.ts`: the hot pixel per edge (0.71 on a whole run, 1.42 only on a sub-edge of a longer
run) and both seat lists over every lattice point within it (my `hot3`, `rng3`); state it in README §3 as a guard.

## T3 — THE SHADOW: stands

**Claim attacked** (README §3): a seat b on u–w whose far piece b–w comes nearer than minEdge to z (joined to u, not to w, no
route vertex) cannot be placed, however often the host is split; 2 cuts.

**By reading.** §3.10's row is "every vertex lies at least `minEdge` from every edge outside its one-ring (the edges incident
to it or to its neighbours)". After a seat at b the pieces beyond b hang on b, further seats and w; z's neighbours are fixed
unless z becomes a route vertex or one of its own edges is split (which gives z a neighbour on z's edge, not on u–w). The
argument holds for any number of seats. `shOf` filters z ≠ w, z not joined to w, z not (usable and in a band): all three leave
a shadow out. A second seat can move the far piece by its hot pixel (≤ 1.42 cm): a margin question only.

**What I did.** (a) `chk_shadow.py` on the dumped arena: every 0.71-cm lattice seat of the wall host in the band against z.
(b) the certificate with the shadow test at 25 − 1, − 2, − 3 cm and every seat listed (b.jsonl `v4m1..3`, b2.jsonl).
(c) −7817 constructive 9463 has one segment; 8101 random 9365 was searched again (T4).

**Result.** 8101 random 9365 way:b1: host (2007, 1755)–(3416, 2201), z = (2983, 2057) joined to (3416, 2201), 6.62 cm from
the host, in no band of the chain; all 209 band seats shadowed, the farthest far piece 7.15 cm from z (17.85 cm to spare).
−7817 constructive 9463 way:5: host (1825, 2362)–(3011, 2105), z = (2350, 2260), 11.50 cm from it, in no band; all 237 seats
shadowed, at most 11.95 cm. Cut under every knob (margins to 3 cm, exact pixel, every seat). Neither row rests on the
`usable` guard (both z are usable and merely outside every band).

**Verdict.** STANDS, both rows.

**Smallest correction** (wording, README §3 and the draft's LINE 2): "This is the kernel's own rule (`splitEndsBreachClearance`)"
— it is not. That function (placement.ts :84) tests only the split sub-edge's two ENDS against the edges at the other end.
The shadow is about a THIRD vertex and follows from §3.10's row and placement test (iii) ("keep every vertex and edge around
the split at least `minEdge` from … every edge incident to it"). Cite those.

## T4 — a route for a CUT row, by search; and the two rules on the kernel's own commits

**What I did.** (a) The joint search again on three CUT rows with the wide re-landing and a larger window (they were only run
without it: j1 – j4): `ekeys.txt` = 5309 random 564 way:b1, 5101 random 6594 way:x, 8101 random 9365 way:b1; `ZJ_DISC=1
ZJ_BUDGET=600 ZJ_ALTS=5 ZJ_WINDOW=8`. (b) `zzref3d.test.ts`: on chains the kernel itself inserts ok, the certificate with both
rules on every segment, on the arena before the insert — a cut there is a refutation.

**Result.** (a) `e-disc.jsonl`: no plan for any of the three, each `exhausted (every alternative of every
segment)` at the very segment the certificate cuts — 5101 random 6594 at (2621, 2465)–(2477, 933) (10 route calls, 6 steps
back), 5309 random 564 at (1261, 586)–(1230, 3722) (280 calls, 156 steps back, 211 s), 8101 random 9365 at
(3678, 1334)–(2551, 3951) (250 calls, 6 steps back). No route found by search for any CUT row.
(b) `d.jsonl`: 60 census cases, 84 chains the kernel inserted ok (12 segments or fewer, an arena of 6 edges or more; 66 others
skipped), 246 segments: **0 cuts**. But the sample barely exercises the rules: a tight triangle arose on one chain (15 tight
pairs in all) and shadowed seats on one chain (203 seats). It refutes nothing and confirms little; the soundness pin the
draft's LINE 2 asks for has to be run where triangles and shadows actually occur.

**Verdict.** No CUT row refuted by a route. STANDS, on the strength of T1 – T3, not of this search.

**Limit of (a), stated.** Four of the 12 fail at the chain's FIRST segment (−6803 random 2874, 5903 mandatory 8359,
7703 mandatory 9354, −7817 constructive 9463): the joint search has nothing to vary there, and the route engine is the same
gate search the certificate bounds from above. A different searcher was not built in this pass.

## T5 — §1's reading: the run, not the chain

**The sentences.** §3.6 (docs/ARCHITECTURE.md :5092, :5133): "A chain is inserted run by run, and the part already inserted
counts as existing geometry for its later parts, so a chain that doubles back near itself attracts onto itself as onto any
other edge." Step 1: "A chain that touches or crosses itself is split into simple runs." Step 4: "A route never re-enters a
vertex already on **the chain's path**: where a landing or an attraction would lead the segment back through such a vertex,
the path is cut back to that vertex and routed on from it, so **every committed run** is a simple path or ring (§3.10's role
consistency; §3.11)." The ruling behind it (plat/docs/build/checks/rulings-hardening-1.md §1): "**A chain's committed rows
never retrace an edge**: a route that would re-enter a vertex already on the chain's path is cut back to that vertex (the
out-and-back spur dropped)".

So the rule's subject is the chain and its stated purpose is the run; the ruling's first sentence is about the chain's rows.
The text does not settle it. A literal chain reading cannot be meant whole (a chain that crosses itself is split into runs
that meet at the crossing vertex), but "no edge of the chain's rows walked twice" is a reading the ruling's sentence supports
and README §1 does not discuss.

**The kernel.** insertChain.ts `priorPath`: "the ends of every new and shared edge **the run** has written since its
start (`ChainCtx.runStart`)"; `priorPairs` the same; `runStart` is set at the head of every run's `walk`. The
kernel's "chain's path" is the run's.

**The kernel's commits** (`c.jsonl`, 45 census cases, 113 ok inserts): of 46 ok chains with more than one run, 30 fail
`buildChain`'s retrace judge (an edge of the chain carried by two runs) and 43 have a vertex of degree > 2 in the chain's
rows; the two long strokes among them (39 and 45 runs) have 52 and 50 such odd vertices.

**What a chain reading does to the 48** (`routes-check.json`): in 33 routes a later run walks an edge an earlier run of the
same chain laid — 28 of the 29 of class (1), 2 of the ten (1′), 3 of the 8 of class (3) — 18 to 58 edges in a long stroke.
15 routes hold no such edge; 8 hold no vertex of another run at all but the run junctions.

**Verdict.** STANDS as the reading the kernel implements and commits by. Not shown from the design text alone.

**Smallest correction.** README §1: quote step 4 as written ("the chain's path") and say that the reading rests on
`priorPath` / `runStart` and on the kernel's own commits; correct "a later run may cross at a seat or pass through at a
vertex" to "…or share its edges" (33 routes do); give the number under the other reading (15 of 48).

## T6 — the 48 routes, judged again

**Claim attacked** (README §2): each plan is written with the raw writers and judged — fidelity, all problems, dissolvable,
the walk — and ROUTE means all four empty.

**By reading.** With a plan `buildChain` (zzverify.test.ts :128 – :132) takes the path as given and skips `route` and the
`pathProblem` loop — which `routeOne` already ran on the model, fan paths included. It still runs `rewalk` and the kernel's
`clearanceProblem`; `jointCase` then runs the four judges. No judge of the four is bypassed. Two things are left out:
(i) `buildChain` computes `retrace` (its parity judge) and `jointCase` never reads it; (ii) nothing commits, so the commit's
role-consistency row (tx.ts `roleProblems`: a linear key's edges of degree ≤ 2) is never read; the role in every case is `way`.
The stored `routes` keep at most 60 non-trivial paths a row, so a long stroke cannot be re-checked from `measured/` alone.

**What I did.** All 48 planned again (not five), every path kept. `chk_routes.py`, none of the probes' code: per run no
vertex twice; consecutive route vertices ≥ 25 cm; every route vertex within √5408 cm of its own input segment; every path
edge present in the built arena, whole or as the chain of its later splits; over the WHOLE built arena every vertex ≥ 25 cm
from every edge outside its one-ring, no edge under 25 cm, no two edges crossing.

**Result.** 48 of 48 plan again with the measured route calls and steps back, to the unit. 0 vertices met twice, 0 hops under
25 cm, 0 vertices beyond the bound, 0 path edges missing, 0 clearance breaches, 0 short edges, 0 crossings; the four judges
empty on all. The five asked for: −6203 random 2105 way:x (j5, 274 segments, 416 steps back, 1 125 calls); 6521 mandatory
2178 way:m (F1); −5623 mandatory 6738 way:m (F1, a ladder of 8); −7207 mandatory 2126 way:b1 (a ladder of 8);
7901 random 3102 way:b1 (the wall read alone) — each clean on every check above.
`retrace` is non-empty on 33 of the 48 (T5, T7). By reading `roleProblems`, a route in which two runs meet off a junction
(40 of the 48) would be refused `branches` at commit under `way` — and so would 43 of the kernel's own 46 multi-run inserts
of T5, so this does not separate the 48 from what the census counts as committed; it was not run.

**Verdict.** STANDS: the 48 are lawful meshes by my own checks. WEAKENED in the word "judged": the chain-level judge exists
in `buildChain` and is dropped without a word.

**Smallest correction.** `jointCase`: report `built.retrace` in `judges` (not counted toward ROUTE, under §1's reading) and
say so in README §2; write all paths, not 60.

## T7 — §6: two of the ten form-(1′) routes are an out-and-back spur

**Claim attacked** (README §6, reading B): "C-0456 (3)'s conflict of three sentences dissolves for these ten, because none of
the ten routes re-enters a vertex of its run".

**What I did.** Printed the paths of the two (1′) rows whose `retrace` is non-empty (a0/a1.jsonl).

**Result.** 6521 mandatory 2178 way:m: the input holds (594.5, 3952.25) → (2814.5, −55) → (594.5, 3952.25); step 1 splits
there; run 2 lays (594, 3952) – (1429, 2446) – (1709, 1940) – (1736, 1892) – (2083, 1266) – (2815, 0) and run 3 walks the
same five edges back, vertex for vertex, then leaves (594, 3952) by another edge. 6301 mandatory 4014 way:b1: the same with
(3938, 2930) → (884, 1681) → (3938, 2930), five edges. In the chain's rows that is a dead end at the far point and a vertex
of degree 3 at the near one: the shape rulings-hardening-1 §1 calls "UNLAWFUL for chains" and the kernel's comment gives as
form (1′)'s outcome ("committed with a branch, refused 'branches' under a linear key", insertChain.ts :1969). Each run is
simple, so the sentence in §6 is true word for word; the conflict it says dissolves is the one these two routes keep.
The other eight (1′) routes hold no edge walked twice.

**Verdict.** WEAKENED: "all ten" → eight.

**Smallest correction.** §6 and the draft's LINE 1: "eight of the ten; 6521 mandatory 2178 and 6301 mandatory 4014 are an
input that goes out and back over one point — their route is the spur, a branch under a linear key — and wait for the ruling
whatever reading is chosen."

## T8 — the counts

Recomputed from `measured/*.jsonl`, `verdicts.json`, `open-keys.json` and my re-runs.

| README | recomputed | |
|---|---|---|
| 91 = 48 ROUTE / 12 CUT / 31 OPEN; by class 29·–·5, 1·10·6, 8·2·16, 10·–·–, –·–·4 | the same | STANDS; table.tsv and verdicts.json agree row for row |
| steps back 0 / 1–3 / 4–20 / > 20 = 26 / 8 / 5 / 9 | the same; my re-plans give the same calls and steps | STANDS |
| "0 steps: the forward pass alone, with the run's own path closed" — 26 | **21** | FALLS for 5: `nofan.jsonl` (the fan solver off, nothing else changed): 6301 constructive 9792 and −7411 random 14 exhaust with no plan; −7207 mandatory 2126 and 7103 random 7701 have none when my 100 s cap ends them (14 and 22 steps back by then); −6203 mandatory 3206 plans with 21 steps back. They are the "5 of class (3)" of the table's first row. `measured/j2.jsonl` already shows four of them failing the forward pass. The other 21 (10 of class (1), the ten (1′), 1 of class (2)) plan with the fan off, 0 steps back |
| "12 routes came only with the wide re-landing" | **9** | FALLS for 3: `nodisc.jsonl` (disc off, the same budget 1 500, 5 alternatives, window 8): 5309 random 4428 way:x plans (1 394 calls, 624 steps back), 20261013 random 5257 way:x (872, 318), 6907 random 6795 way:b2 (472, 94). The measured comparison ran the disc at budget 1 500 against the single landing at 800 and 400. Plans only — not built |
| "> 20: all long strokes (250 – 290 segments, 28 – 44 runs)" | 254 – 292 segments, 28 – 42 runs | two ends off |
| "16 of the 48 hold a ladder of three or more seats" | **17** | 6907 random 4637 way:b2 has three seats in a row beyond the 60 stored paths |
| §5: 9 long strokes (4 + 5), 221 – 294 segments; 18 short rows (6 + 11 + 1), 1 – 10 segments | the same | STANDS |
| §5: "for eight of them `fanTuples` finds no tuple" | 9 rows print "0 tuples"; one of them (−6421 random 1795) stopped on the 60 M cap | STANDS as eight exhaustive; say the ninth |

**Smallest correction.** The first row of §2's table: "21 by the forward pass alone; 5 (class (3)) by the forward pass and
the fan solver"; "9 routes came only with the wide re-landing; 3 more came sooner with it"; 17; the two ranges.

## T9 — §4's fan rule (not counted)

**N1** (two seats on different hosts ≥ minEdge apart unless a non-shared end can be a route vertex). The statement's first
half is right for a reason the sketch skips: nearer than 25 cm the two seats cannot be joined at all (the edge would be
shorter than minEdge), so each must be joined to the other host's next vertex on BOTH sides. The sketch then says p–q″ and
q–p″ "are the diagonals of a convex four-corner and cross". The four-corner p, p″, q″, q is convex only if q″ lies beyond
the line q–p″; where host f closes on host e faster than that line (f ending near e, its end lawful through a neighbour on
e's end), q″ lies inside the triangle q, p, p″ and the two edges do not cross. I tried to make a lawful mesh of that shape
(e = (−500, 0)–(500, 0), f ending at (100, 5) joined to e's end): the edge that makes f's end lawful blocks q–p″ instead, so
I have no counter-case. **WEAKENED**: the proof as sketched is incomplete; the statement is unrefuted.

**N2** (a third host between: a seat of e in no other band clears f beyond any seat of f). By reading it holds: a seat in no
other band has route neighbours only by this segment's edges; both ends of such an edge lie in the band, the band is convex,
and a host that the segment crosses with both ends outside the band spans it, so the edge would cross it. `sep` asks for
every band seat strictly on one side, the code skips seats in another band (`x[2]`) and far ends in any band. **STANDS.**

## T10 — the draft entry `spec-M0-a-05-s24-draft.json`

1. LINE 1 (a): "26 routes need nothing more: 0 steps back". 21 do; five need the fan solver, which LINE 1 does not name at
   all — its required change (the gate route with the run's path closed, then the step back) leaves those five refused, or
   builds them only if the fan solver is taken in unsaid (T8).
2. LINE 1 (b) and its mutant pin: "a landing one lattice point away dead-ends as the one it replaces: 12 routes came only
   so"; "the disc reduced to the one landing (the 12 must fall back to refused)". Three of the 12 plan with the one landing
   at the same budget; the pin as written would be red (T8). Say 9, name them, and give the mutant the same budget.
3. LINE 1: "the ten form-(1′) rows" as worked cases of "no run re-enters": two of them are the out-and-back spur (T7).
4. LINE 2: "the kernel's own `splitEndsBreachClearance`, read ahead of the route" (T3); "three hosts tight in pairs would be
   joined in a ring; one stays closed" (T1); "each with its guards as README §3 states them (every guard leaves a host or an
   exemption OUT)" (T2: the seat lists do not). The twelve "move from OPEN to CERTIFIED": ten on the evidence (T1).
   The planted counter-case "one host of a triangle given a lawful pair of seats" does not pin T2; add: a host seat 1.2 cm
   off a sub-edge of a longer run must be listed.
5. LINE 1: "9 — all strokes of 250 – 290 segments": 254 – 292.
6. `session`: "fidelityProblems against the original input []" is the worktree's Q226 groups draft of the judge (T11); true
   under the tree's judge as well.

## T11 — the tree and the judge

README: "the seed-router worktree; the three sources byte for byte". `git diff --stat` in the worktree (read only):
`insertChain.ts` +50 lines (probe hooks: `zzCapture`, `zzRefusal`, the `__zzCut` sink — logging, no branch of the op changed
that I can see by reading the diff) and `test/insert/step3-5/fidelity.ts` +69 lines (the Q226 groups draft of
`fidelityProblems`, the parent README §10's LINE 6, weaker on merged chains). So "judged by `fidelityProblems`" in §2 is the
draft judge. I set `ZZ_FID_LOG` on all 48: the tree's judge (`fidelityOld`) and the draft both return [] on every route, and
no route has a merged group. **No verdict moves.** Correction: one sentence in the README naming the two modified files.
`probes/` and the worktree's `zz*` files are byte-identical (cmp), the dump replays (48 of 48 to the unit, T6).
