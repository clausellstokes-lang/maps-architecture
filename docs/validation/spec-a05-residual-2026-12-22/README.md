# M0-a-05 — the router's residual: what is routable, what is provably not (spec child EV, 2026-12-22)

Tree: `origin/wip/seed-router` @ 00a132cf (the design branch + M0-a-05 S14 – S16), read and run in a worktree of my
own (`/home/user/maps-scratch/spec-wt`, Node 24.12.0, frozen install, machine `linux:Intel(R) Xeon(R) Processor @
2.30GHz:4cpu:16gib`). Nothing under `plat/` of the clone was edited. The draft is `spec-M0-a-05-s18.json`; the refuter's
review is `review.md`.

## 1 The question, and how it was answered

Per refused chain: is there a lawful route — on the lattice, within N-43's bound of every input segment, keeping §3.10
from everything committed — or provably none? Two instruments, both in `probes/` (they import nothing from
`src/insert` but, for the build, the raw writers):

**(A) THE CERTIFICATE (`zzengine.ts` `certify`) — exhaustive, for "none".** For one input segment pa–pb at level n:

- *The band is finite.* B = the lattice points within the bound (dist² ≤ 8 · attractCm² = 5 408) of the segment; every
  vertex of a route for that segment lies in B (§3.6: the route within the bound of the segment), so B is the whole
  search space: at most (|pa pb| + 148) · 148 points. The flood stands on B⁺ = B grown by 3 cm.
- *The model.* A unit lattice step is open unless its closed segment meets an existing edge. A point is closed if it
  lies on an edge, strictly inside a face record of level n + 1 (kept content), or — n ≥ 1 — in no L0 record (§2.2
  rule 2). The open points fall into CELLS (4-connected). GATES join cells: a usable vertex of B (level ≤ n, or on a
  route of level ≤ n); a SEAT — a lattice point of B within the hot pixel of an edge of level ≤ n, strictly inside it,
  ≥ minEdge from its ends, ≥ minEdge from every other vertex and edge except where §3.10's one-ring can exempt it
  through a route neighbour. Seats of one edge are joined (a shared stretch), a seat to its host's gate ends, two
  gate ends of one edge.
- *Every row is read at its widest* (a wider reading can only join more): a new arc may pass nearer than minEdge to a
  vertex that is, or is joined to, a usable vertex (a LEAK vertex: both sides of each of its edges are joined); a seat
  nearer than minEdge to another edge f is admitted where f has a usable end in B or a seat that a new edge ≥ minEdge
  long, meeting no other edge, can join to it (the step across a sliver), with at most two such edges per seat; two
  edges at one vertex are joined directly where such an arc exists (no lattice point need stand between them).
- *Three rows cut.* (1) UNSPLITTABLE: a split of s–t ends the exemption between its ends, so s must clear every edge
  t–w whose far end is no neighbour of s (the kernel reads the same row: placement.ts `splitEndsBreachClearance`);
  where the breaching end cannot itself be a route vertex (not usable, or outside B) no point of s–t is a seat.
  (2) CONFLICT PAIR: two hosts every seat of each of which stands within minEdge of the other, that no admissible arc
  joins and none of whose ends is a gate — two such seats are lawful only as route neighbours (if q on A lies within
  minEdge of C and g on C within minEdge of A, the part of C near q must lie in a sub-edge at a neighbour of q and the
  part of A near g in one at a neighbour of g; with the shared apex the two conditions ask each seat to stand farther
  from the apex than the other; without one, only adjacency exempts) — so no lawful route splits both: the search is
  replayed with one host of each pair closed, for every choice. (3) the closed points.
- *Completeness (why no path ⇒ no route).* A lawful route for the segment is a connected curve inside B, from within
  the bound of pa to within it of pb (the segment-to-route half), whose new edges meet existing edges only at their
  own ends — existing vertices that are candidates, or splits, i.e. gates — and which never enters a closed point's
  region. Between two gates it is a chain of new edges in the open plane; the 4-connected lattice path beside a new
  edge (within 1.5 cm of it, inside B⁺) is cut only by an edge with an end within ~2 cm of the arc, and §3.10 lets an
  arc pass that near a vertex only if the vertex is at, or joined to, one of its ends — a gate or a leak vertex, whose
  edges are joined across. Two edges that share no vertex stand ≥ minEdge apart (§3.10 on the arena, checked by
  `allProblems` at every replay), so the only sub-lattice gaps are wedges at a shared vertex, handled by the direct
  join. Hence every lawful route maps to a path of the flood's graph from a start cell/gate to an end cell/gate, under
  some choice of closed conflict hosts; the flood visits every lattice point of B⁺ and every gate, so its "cut" is a
  proof. The converse does not hold (the widest readings), which is why "connected" is not "routable".
- *Run on every segment of the chain* (step 1's points, run by run): one cut segment and the chain has no lawful commit.

**(B) THE BUILD (`zzverify.test.ts` `buildChain`, `zzengine.ts` `route` / `pathProblem`) — constructive, for
"routable".** Per segment a breadth-first search over the band's gates (and, in the first runs, a sample of free relay
points) under §3.10 as written, each path judged locally before it is written; then the whole chain is WRITTEN with the
kernel's raw writers (a split at a lattice point by `applyLanding`, `linkEdge`, `share`, `rewalk`) and JUDGED:
`fidelityProblems` against the ORIGINAL input = [], `allProblems` = [], `dissolvableProblems` = [], the kernel's own
`clearanceProblem` = null. A build that passes is a lawful arrangement holding the chain within the bound — whatever
found it. A failed build proves nothing.

The two never disagree: no chain the certificate cuts was ever built (checked after every change of the certificate:
65 cut ∩ 105 built = ∅).

## 2 Is each row still real? (step C)

- **(a) the 197 rows** — `zzdump.test.ts` replays every kernel row of `residual-cases.tsv` by its seed, property and
  case (fast-check `path`), and asserts the refusal's way and detail verbatim: 196 / 196 reproduce on the seed head
  (`ZZ_LIST=…/residual-cases.tsv ZZ_OUT=… ZZ_SHARD=k/3 corepack pnpm exec vitest run --project kernel --maxWorkers=1
  packages/kernel/test/insert/step3-5/zzdump.test.ts`, three shards, exit 0 each). The kernel-tiny row is the kernel's
  fidelity row 7507 / 837 (same input, same detail).
- **(b) the trio's class-C case** — a-08's five trio files at 8611 × 1 000 with the capture hook: the case replays from
  its captured log (1 047 chains) to the recorded detail verbatim (`measured/trio-classC-capture.jsonl`). The trio on
  this tree prints 86 refused lines (S 60, E 12, W 6, D 4, C 1, 3 other), not S16's 83 — outside SUBJECT, noted.
- **(c) the router set** — all 14 replay from `register/s15-routerset.json` to their recorded refusal.
- **(d) Q211** — `buffer([chain], 1994, 'round', 'round')` refuses: its overlay's 146th insertChain call, the chain
  (10372, −242) → (10386, −69), class E (`measured/q211-capture.jsonl`).
- **(e)** the seven mutants: not re-applied here (S14's and S15's tables stand; the draft's LINE 5 asks each killed or
  argued).

## 3 The answers (`measured/census-table.tsv`, `measured/set-table.tsv`)

The certificate ran on all 11 716 segments of the 196 chains: 568 508 846 band lattice points, 240 s
(`measured/certificate-totals.json`).

| group | mandatory | optional | what it is |
|---|---|---|---|
| **NO, U1** — outside L0 | 16 | 1 | n ≥ 1 and a chain point stands more than the bound outside every L0 face (the families draw coordinates to −80 / 4 080): no open point within the bound; the true refusal is E_LEVEL (§2.2 rule 2) |
| **NO, U2** — a wall with no gate | 38 + 8 | 2 | an edge of level ≤ n spanning the band that cannot be split (38 + 2: the arm of a wedge narrower than minEdge whose far end stands within minEdge of the other arm — the acute slivers W_ACUTE_CORNER commits), or a conflict pair (8: three runs within minEdge of one another) |
| **YES** — built and judged | 46 | 59 | below |
| **OPEN** — certificate connected, no build | 22 | 4 | bundles of three or more runs near one another with gates in the band; neither instrument decides them |

By class (all 196): E 43 yes / 2 no / 6 open; S 40 / 44 / 14; D 10 / 6 / 2; W 2 / 11 / 4; V 8 / 0 / 0; P 2 / 2 / 0.
The one case S16 carried with noSeatS (−6803 random 1707) is OPEN here.

**The shapes of the 105 built routes** (on the refused segment; 104 rebuild with NO free relay point — gates and the
two ends' landings alone; the one that does not is optional):

| shape | mand. | opt. | |
|---|---|---|---|
| THE LADDER | 35 | 40 | two or more runs nearer than minEdge to one another are crossed by seats placed TOGETHER, each ≥ minEdge from the next and each the other's route neighbour (§3.10's one-ring) — a chain's own acute sliver, a wedge at an existing vertex, a fan (3 – 5 rungs), an end standing on a rung |
| THE LANDING | 6 | 10 | an end lands on a free spot, a seat or a vertex within the bound that pass 5's list does not reach or that routes only with the other gates free — a point up to the bound outside L0 lands on the frame |
| SEATS / VERTICES | 4 | 2 | a crossing placed elsewhere on its run within the bound; a route through a vertex |
| other segments | 1 | 7 | the refused pair is a half of the split route; the chain builds with its other segments re-landed |

**The other inputs** (`measured/set-table.tsv`): router set — YES 7 (integrated 310, 751; flat 3, 8, 10, 11, 16), NO 3
(integrated 999; relief-60 183 default and coarse: one unsplittable arm each), OPEN 4 (integrated 73, 243; relief-3000
77; flat 9). Q211's chain: YES (both ends on free spots). The trio's class-C case: YES (its end on a two-rung ladder).

**noSeatS is unsound.** S15 / S16 read integrated-751 and flat-16 as certified ("every in-bound route must cross each
such run"); both are built here: the end lands within the bound on the NEAR side of the run it barely crosses. The
certificate above replaces it.

## 4 The smallest addition: the gate route (the draft's LINE 1)

Every routable case but one optional one is reached by a search over the band's GATES — the vertices within the bound,
the seats on runs of level ≤ n within it (a seat near another run admitted only as that run's seat's neighbour), and
the two ends' in-bound landings — with no relay point in the open plane. That is the certificate's own gate set and no
wider. The prototype is `route` (with `ZZ_NORELAY=1`) and `pathProblem`.

Cost: the reading runs only where pass 5 has refused for the bound. On the stage fixtures (S16's LINE 12 (f): the
layout and site suites, 6 459 464 insertChain calls) pass 5 ran 14 times; on the census 203 times in 320 000 cases per
family set. The prototype's whole analysis of one CITY input (replay of the overlay, the certificate, the search, the
build, the judges; unoptimised, test-side) took 0.1 – 0.9 s for ten of the fourteen, 10 s for relief-3000 77
(`set-table.tsv`'s runs; trio C 23 s on a 1 047-chain overlay). The round measures the kernel reading's own work on
the same fixtures and sets its caps there.

## 5 What was left out, and why

- No line for the 26 + 4 OPEN cases: neither proven nor built; they stay the round's stated residual (question D).
- No source change for the certified walls: the refusal is the design's (N-58: with the proof); the caller's row is
  reported (question B).
- The trio's other 85 lines: outside SUBJECT (only its class-C case was asked); the round re-measures the trio.
- The optional class's own precision rules (27 of the 59 optional builds have a pass-5 end E_BELOW_MIN_EDGE 'wedge
  routing would move it more than attractCm' or E_BELOW_MIN_ANGLE): the build keeps corners ≥ minFaceAngle but does not
  read §3.6's wedge rule, so "built" overstates what an optional chain may commit — the round's census decides.
- The seven survivors are specified (kill or argue), not attempted here.

## 6 Where this round and RQ2's third leg touch (`docs/validation/rq2-spec-2026-11-11/spec-a05-s15.json`)

Same files, different places: RQ2 writes `insertChain`'s `run` tail (the `shape` rows after the knot rows), the knot
check, `support.ts`'s `dissolvableProblems`, gen.ts and bfuzz's kinds; this round writes `readings` / the fifth pass,
stretch.ts / crossings.ts / snapRound.ts readings, a test-side certificate, registers and caps.ts. They meet in three
places: (1) a path the gate route writes makes landed points on other chains' runs — RQ2's write W then runs on them
as on any commit, and RQ2's two oracles run on the gate route's commits (the judges of every new pin must include
them once leg 3 has landed); (2) both re-record the N-7 golden and move census per-case hashes (RQ2: `shape` rows;
this: refused → committed) — whichever lands second re-records on the other's value; (3) caps.ts and the registers.

## 7 Open questions for the parent (each with my recommendation)

- **A — E_LEVEL first.** A chain a point of which stands more than the bound outside every L0 face is refused today
  for the bound (counted) or E_LEVEL, as the passes happen to end. Recommend: refuse it E_LEVEL at once (rewalk's
  pinned text), as LINE 2 drafts — the design's own code for it; 17 census rows leave the count. It changes which
  refusal an unlawful input gets, so it needs the ruling.
- **B — the certified walls.** Recommend: the refusal stays E_INVARIANT with its typed detail; caps.ts counts
  'certified' apart from 'open' (test-side, the certificate); the caller rows: B-FUZZ's random family (no product
  caller), and M0-a-08's overlay for integrated 999 and relief-60 183 (an offset outline with two segments at one
  vertex nearer than minEdge to each other — e-04's buffer rung carries them today): REPORTED as a seam.
- **C — optional chains.** Recommend: the gate route serves both classes (it reads the class's hard rows through
  `checkEdge`); whether an optional chain every in-bound reading of which ends at a class precision rule should return
  THAT refusal (uncounted) is left for after the round's census.
- **D — the OPEN 26 + 4.** Recommend: listed as the round's stated residual (the register names each), not failing
  lines; the next step is a certificate for three or more mutually near runs with gates in the band.
- **E — other items move.** Seven CITY inputs' overlays commit: e-04's perimeter ladder leaves the buffer rung there
  (q133.test.ts, s3seeds), a-08's trio and a-09's bands cells move — DECLARED, each re-pin its owner's; the order of
  landing with RQ2's leg 3 is the parent's.
- **F — the number.** RQ2's leg 3 is drafted as 'M0-a-05 S15', a tag the router round used; this draft is s18
  (provisional).

## 8 After the refuter (`review.md`; every numbered change stands and is folded)

`measured/census-after-review.tsv` restates each census case; `measured/refuter/` and `probes/refuter/` hold the
refuter's runs and probes. Sections 3 – 5 above are the measure BEFORE the review; where they differ, this section is
the claim.

- **R1 (certificate, a thin gap between two edges that share no vertex) — stands.** §3.10's one-ring lets two edges
  with a common neighbour stand nearer than minEdge; `certify` joined a seat-to-seat arc only for hosts sharing a vertex.
  Constructed arena T1 is cut by the prototype and commits today. All 48 wall cuts survive the fix (the refuter's
  re-run). The prototype in `probes/` is left as measured; LINE 3 builds the certificate with the arc joined.
- **R2 (certificate, one segment read alone) — stands.** Another segment of the same chain can restore an exemption
  (T2 commits today). With every segment's gates admitted, 31 of the 48 wall rows stay cut and 17 do not
  (`measured/refuter/ref-keys17.txt`, all eight conflict rows among them): those 17 are OPEN, not shown routable. The
  three CITY cuts are one-segment chains and stand. §1 (A)'s sentence "one cut segment and the chain has no lawful
  commit" is withdrawn in that form: the chain must be certified jointly.
- **R3 (the routable count) — stands.** The build's judges had no row for a retrace of the chain's own path: 48 of
  the 104 gate-only builds walk an edge of it twice, and in 43 cases the fifth pass ends at the chain-level retrace,
  where a per-segment reading has nothing to run on. Claimed now: 53 (30 mandatory, 23 optional) built, judged, no
  retrace, the fifth pass ending on a segment; 3 more (mandatory) without a retrace but ending at the chain-level one.
- **R4 (LINE 2's place) — stands.** Before the first pass the test would override other refusals (73 + 163 on seed
  5309); it is drafted now only where the sequence has ended in a refusal for the bound.
- **R5 – R8 — stand** and are in the lines (the optional wording; the hot pixel on the run's route; the soundness
  property as a chain step; router.test.ts's NOSEAT_S).

**The census after the review:** provably not 48 (17 outside L0 + 31 walls); routable as this round reaches them 53
(+ 3); OPEN 92 (49 built only with a retrace, 17 unproven walls, 26 neither). The router set, Q211 and the trio's
class-C case are as in §3 (the seven set builds and the two others were not re-judged for a retrace by the refuter:
LINE 1's pins require it). What held under attack: 0 cuts on 14 967 segments of the kernel's own commits; LINE 2's
condition met by no commit in 20 000 cases; the closed points, the start and end sets, the counts and the cites.

Question D grows accordingly: the OPEN list is 92 + 4, and the chains whose only build retraces their own path
(49) are the next thing to decide — whether a cut back of the chain's path belongs in the gate route.

## 9 The parent's two follow-ups, and the second review (`review-2.md`; S1 – S6 stand and are folded)

`measured/census-final.tsv` is the table to read; `measured/retrace-sorting.tsv` and `measured/set-retrace.tsv` the
sorting as first made; `measured/refuter/ref2-*.jsonl` the second reader's walk of every claimed build.

1. **The nine other builds** (integrated 310, 751; flat 3, 8, 10, 11, 16; Q211's chain; the trio's class-C case):
   rebuilt with the chain's own edges closed to sharing; the second reader's walk judge finds each run a simple path or
   ring. All nine stay routable and stay LINE 1's pins.
2. **The 52 retrace rows** (49 whose first build retraced, 3 that ended at the chain-level retrace), rebuilt the same
   way and the kernel's fifth pass read by a hook in `cutBack`:
   - **(i) form (1′) by the kernel's measure — 10 rows** (the fifth pass ends in a cut back that finds no vertex of
     the run's path, pprev apart, within the corner bound; pprev itself beyond it). NOT counted certified: C-0456 (3)
     records a conflict between step 3's attraction, item 130 (d) and the bound plus a census cost, not that no route
     exists — eight of the ten have a build that keeps the corner as a simple path, and in seven the segment the op
     refuses does not touch that corner (S1, S2). They are OPEN, marked. Whether "kept with C-0456 (3)" is to count as
     certified is the parent's ruling; my recommendation is no, and LINE 3's certificate gains no 'own path' row.
   - **(ii) routable without re-entering, the fifth pass ending on a segment — 7 rows** (8 before S3: 5309 random
     6041's build meets a vertex of its own path twice). They join LINE 1's reach. Two of the seven end in the
     re-walk's E_LEVEL (S4: chain-level; untested whether it hides a retrace).
   - **(ii\*) routable so, but the fifth pass ends at the chain-level retrace — 2 rows** (−7817 mandatory 4091;
     −6803 random 2621, whose end was already landed: S5). The smallest change of WHERE the reading runs: where the
     fifth pass's cut back routes no candidate, try the gate route on that segment with the chain's own path closed
     to sharing — one more search per such chain, in pass 5 only. Two rows do not carry it: not drafted.
   - **(iii) neither — 32 rows**: OPEN (17 a cut back with candidates within the bound none of which routes; the rest
     pprev within the corner bound or no other path vertex).
3. **S3 beyond the sorting:** the parity judge missed a vertex met twice in a run; one earlier YES row
   (−7817 constructive 223) falls to OPEN. LINE 1's pins are now judged by a walk of each run.

**The census, final:** certified 48 (17 outside L0, 31 walls); routable as LINE 1 reaches them 59 (32 mandatory, 27
optional) and 2 more behind the chain-level retrace; OPEN 87 (10 form (1′), 34 more built only by re-entering their
own path, 17 walls cut only when one segment is read alone, 26 neither).

## 10 The parent's added line: the fidelity judge and merged groups (LINE 6, tests only; Q226)

Checked on S16's tree, no refuter pass (the parent's instruction). `measured/q226-judge.json` holds the numbers,
`probes/fidelity-groups.diff` the prototype (the old judge kept beside the new one, both run on every call).

- The case (bfuzz, mandatory family, seed 1816164111 × 1000, path 60) replays red exactly as reported. The parent's
  reading holds: A is attracted onto B's vertex, `routedSegments` (fidelity.ts :61) keeps the group's first point, and
  the judged segments are A – C and C – A; B – C, 65.4 cm from the route vertex, is never judged.
- With groups the case is green. Reduced to the first member it is red again; with the bound widened by attractCm a
  planted breach (A and B moved 10 cm in −x against the same committed arena) turns green, and is red otherwise.
- Nothing else moves: 130 070 commits judged by the seven reader files at their defaults (1 883 with a merged group),
  0 red before and after; at the seed 7 088 judged (193 with a group), one verdict changed — this case.
- The same shortcut stands nowhere else: `fidelityProblems` is `routedSegments`' only reader; `chainMove`
  (router.test.ts) and the kernel's `inFidelity` take the segment they are handed; the testkit's insertChain oracle
  has no fidelity measure.
- One thing the line leaves as it is: the groups make (A) and (B) a little weaker on merged chains (any pair for
  (A), every pair for (B)). The judge cannot know which member the op routed from, so this is the tightest reading
  that never calls a lawful commit a breach; the planted-breach pin and F-WIDE hold the other side.

## 11 Rulings before the binding (J838 (3))

- LINE 6 accepted as drafted; Q226 stays open until the round lands.
- The ten form-(1′) rows stay OPEN, marked, not certified; LINE 3 gains no 'own path' row (C-0456 (3) is a conflict of
  three design sentences, and eight of the ten have a route that keeps the corner). Read again on M1's first towns.
- The two (ii*) rows stay undrafted and are listed with the open cases.
- M0-a-08 S6 (the overlay starting again with the refused segment laid first) is known to the round and not its work:
  the open cases are counted again after both rounds; no line is added for a case only the overlay hands over.
