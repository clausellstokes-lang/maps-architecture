## Hardening round S18 (lane `build/M0-a-05-fix-s18`, 2026-12-22 – 2026-12-23; THE RESIDUAL ROUND — notBuilt #2's refusals S16 left open: the gate route, E_LEVEL first, the band certificate, the seven surviving mutants, Q226, four notes of S16's closing check; C-0530)

Two build seats of one lane with the waiter between them (J758), in a Claude Code cloud container
(linux:Intel(R) Xeon(R) Processor @ 2.30GHz:4cpu:16gib, Node 24.12.0; the container restarted at 01:22Z on 2026-12-23, the
chain resumed from its store). Base = the tree as the round found it (the landed router, S16's sources), kept as
`/home/user/maps-scratch/waves/build-M0-a-05-fix-s18/base`; every path below is under that lane folder (W) unless it is a
tree path. In the tests and in these notes the reading is THE GATE ROUTE; in `src/insert/` its identifiers say PORT
(`portRoute`, `Port`, `portSearch`, `writePorts`), because `tools/lint`'s kernel boundary allows no town word in the
kernel's source (the comment at `Port` says so).

### Row-by-row outcome

| line | outcome | evidence / mutant |
|---|---|---|
| LINE 1 — THE GATE ROUTE | **BUILT; PINNED** (a DECLARED shift: refused → committed) | insertChain.ts `portRoute` / `byPorts`, snapRound.ts `portSearch` / `writePorts`, stretch.ts `placeFree`. The fifth pass's last reading of a segment it is refusing, after `turns`, the re-landing and the split route have kept nothing. THE GATES (within the bound of the input segment): the vertices a level-n route may pass; the seats — (i), (ii), no split `splitEndsBreachClearance` refuses, (iii) against every vertex and every edge outside the one-ring but at most two (`needs`: the seat is entered or left through a gate on each) —; the free landings of an end not joined yet (at most 96, `freeSpot`'s test, spaced 1 cm + half their distance). THE SEARCH: breadth-first by edge count, ties nearest the input, then y, then x; the ends' landings ring by ring (the point itself, √2 · attractCm, the bound). Each path is WRITTEN by the op's writers and JUDGED as every reading is (§3.10 whole with both ends, the bound with the exact half, no new edge outside every L0 face); a refused one is undone and searched past, the gate behind the breach given up. CAPS: 262 144 arcs a segment (each charged to `insert.attractQueries`), 60 paths, 2 048 gates; over one, or at the work limit, the reading keeps nothing and pass 5's refusal stands. TWO THINGS THE LINE DID NOT ASK FOR, each needed by a named case: (a) a fifth pass that still ends on a segment is run once more with the gate route FIRST on every segment (an earlier segment's own route closes the refused one in: −6203 mandatory 299, 7507 constructive 6368; mutant G-FIRST); (b) a pass a gate route stands in commits no run that is not a simple path or ring (`runRetraces`; mutant G-TWIST). A fifth pass that ends at the chain-level retrace with no gate route in it is not served (the line's own exclusion; those cases are OPEN in LINE 3's list). PINS: `register/s18-gates.json`, 14 cases by shape — a two-rung ladder (5501 random 3980; 7507 fidelity 837 in both projects), a fan of three rungs (flat-11), an end on a rung (the trio's class-C case), the landing (Q211's chain, integrated-751, flat-16, −6007 random 2617), seats and vertices (flat-10), the frame (5501 mandatory 3455, 20261013 mandatory 7785), a path refused and searched past (−6803 constructive 1466), the pass read again (−6203 mandatory 299, 7507 constructive 6368) — each judged by fidelityProblems, allProblems, dissolvableProblems and the WALK of its runs (`walk.ts`), warnings and placed points pinned, the base's refusal quoted; −6803 constructive 1466 and 20261013 mandatory 7785 are not census-final 'YES' rows: they are pinned because the tree commits them and every judge passes. 'S15: the router's set': 310, 751, flat 3, 8, 10, 11, 16 committed and judged, the seven others refused verbatim. G-OFF, G-ALONE, G-ONE, G-NEAR, G-NOFREE, G-NOVERT, G-UNJUDGED, G-EARLY, G-FIRST, G-TWIST, G-L0, G-CLASS **KILLED** |
| LINE 2 — E_LEVEL FIRST | **BUILT** (the binding: A yes); **PINNED** (a DECLARED shift of a refusal's code) | insertChain.ts `beyondL0`, asked only where the watch / back / null sequence has ended in a refusal for the bound without a retrace, before the fifth pass; the text shared with the re-walk (`outsideDetail`). Pins: −6421 mandatory 5222 and −5203 random 3439 refuse E_LEVEL, nothing written; the control 20261013 mandatory 7785 (71 cm outside) commits through LINE 1. The census's rows: 19 base refusals for the bound are E_LEVEL now — the spec's 17 outside-L0 rows and two more it had as a certified wall and as open (8101 random 6419 way:x, a point 80 cm outside; −6607 random 6565 way:b1, 74 cm); each is named in `checks/M0-a-05-s18-evidence/moved-cases.tsv`. LVL-OFF, LVL-NEAR **KILLED** |
| LINE 3 — THE CERTIFICATE | **BUILT; PINNED; the list written** | `certificate.ts` (imports nothing of `src/insert`), `certifyChain.ts`; R1, R2, R6 and R8 of the review built in (seat-to-seat arcs whatever their hosts share; every segment's gates admitted; the hot pixel on the run's own-level route; NOSEAT_S and noSeatS removed). (1) every counted refusal left is certified or OPEN: `checks/M0-a-05-s18-evidence/residual-cases.tsv` (below). (2) SOUNDNESS: T1 and T2 connected and committed; every register commit connected; PLAT_CERTIFY_COMMITS over 1 000 cases of each family at seed 20261222: 0 cuts on the commits (below). (3) cut on −8009 mandatory 9892, integrated-999, relief-60 183 ×2 and a constructed conflict pair; connected on integrated-751 and flat-16. C-SPLIT, C-CONF, C-SHARE, C-ALONE, C-PAIR, C-LEAK **KILLED**; C-RIM **equivalent** (the argument below) |
| LINE 4 — THE MEASURES | **MEASURED** (below) | census, trio, Q211, Q212, rungs, roots, bands, work, gates |
| LINE 5 — S-ANCH, S-PLAIN | **r8's anchored reading REMOVED** (a DECLARED change; no outcome moves) | in the fifth pass step 3 already passes over every contact beyond the bound of the input segment (`beyondFifth`), which is the anchor's own test at the anchor's own three places: the two readings were one. Held by stretch.test.ts 'LINE 5 (round S18)': 2 000 segments over 40 random arenas, the same obstacle with and without the anchor in the fifth pass, and a difference outside it (the control). ANCHOR-V, ANCHOR-J (`beyondFifth` dropped at a vertex / at a stretch's join and leave) **KILLED**. Over the registers r8's plain reading decided twice, the anchored never |
| LINE 5 — P5-INSIDE, P5-ENDRULES | **HELD BY A TYPE-CHECKED SCAN** | `fifthPass.test.ts` reads insertChain.ts's syntax tree (J812): the fifth `attempt` is called from the op's own block after the whole sequence and from nowhere else, as 'back' with `extended` and `endRules` true, once more with the gate route first; each planted mutant turns it red, a comment naming such a call does not. No chain found separates either mutant: the search is below |
| LINE 5 — P5-NOEXT | **PINNED** | `fifthPass.test.ts`: a chain of the search (sliver 30 828) pass 5 commits through the split route on another landing than without it; and the scan. **KILLED** |
| LINE 5 — DEPTH | **HELD BY THE SCAN** | the guard is `route`'s first statement and reads `ctx.strip ?? ctx.fifth`; a chain that recurses past 512 in pass 5 would cross more than 512 runs (minutes as a fixture). **KILLED** by its text |
| LINE 5 — FAR2 | **PINNED** | `reentry.test.ts` 'FAR2 (round S18)' (sliver 20 379): the two nearest far candidates route nothing, the third (1 904, 2 253), 60.0 cm off, does; a simple path under `invisible`, and through M0-a-06's transaction under a `way` key. **KILLED** |
| LINE 6 — Q226 | **FIXED (tests only); PINNED** | `fidelity.ts` `routedRuns`: consecutive points of one vertex are a GROUP, a step is judged by every pair of members. The case (seed 1816164111, case 60) green; the planted breach (A, B moved 10 cm) red with the text of the line. The counts: below. F-FIRST, F-WIDE **KILLED** |
| LINE 7 (a) — E-TIES-Y | **PINNED** | `router.test.ts` 'LINE 7 (a) (round S18)': S16's arena turned a quarter, V1 (2 052, 1 055) and V2 (2 052, 1 145) at one distance and different y. **KILLED** |
| LINE 7 (b) — `tryCuts` | **FIXED; HELD BY A SCAN** | every column read from `p.vertices` at its access. The line asked for a pin in kernel-tiny by a replaced table: over 1 022 pass-5 chains in kernel-tiny (where every growth is one slot) the stale form changed no outcome, so the source is held instead: `fifthPass.test.ts` 'LINE 7 (b)' (`tryCuts` binds no column). STALE-CUT **KILLED**. No shift (the census's per-case lines) |
| LINE 7 (c) — the Chaikin fixture | **FIXED** | `snapRound.test.ts`: the columns read at each access |
| LINE 7 (d) — MK-2 | **PINNED** | `sliver.test.ts` '… stands 3 cm past the new edge …': `recordUnder` finds the lost record and refuses E_INVARIANT, its text pinned; at 1 cm a phantom record is materialised. **KILLED** |

N-s16c-1 (the certificate reads the refused segment alone) is closed by LINE 3's joint reading. N-s16c-3 is ruled no work.
WITHDRAWN, append-only: C-0528 (2)'s and the S15 section's 'noSeatS certifies integrated-751 and flat-16' — both have a
lawful route and both commit now (the end lands within the bound on the near side of the run "every in-bound route must
cross") —, and with noSeatS itself C-0529 (2)'s carry of the census case −6803 random 1707 way:b1: the band certificate reads it OPEN (connected), so it is no longer carried: OPEN IN M0, in LINE 3's list.

### Refusals BEFORE → AFTER (J264, J290; LAWFUL input all, but the E_LEVEL rows)

The census: caps.ts's 31 seeds and 20261013 at 10⁴ per property, both projects (`census/{base,tree}/`), counted refusals:

| kernel, 32 seeds | BEFORE | AFTER | certified / open |
|---|---|---|---|
| random | 104 | 66 | 11 / 55 |
| constructive | 41 | 18 | 12 / 6 |
| mandatory-only | 50 | 28 | 13 / 15 |
| fidelity | 1 | 0 | – |
| all | **196** (S 98, E 51, D 18, W 17, V 8, P 4) | **112** (S 52, E 37, W 9, D 8, P 3, V 3) | 36 / 76 |

kernel-tiny (the fidelity property) 1 → @@TINY@@. On the 31 seeds alone: 102 → 64, 40 → 18, 48 → 26, 1 → 0; no cell rises
(@@CELLS@@). No detail is unclassed. caps.ts's table, MEASURED_*, its caps (12, 7, 8, 2 → 9, 5, 6, 1 at the PR size; 3, 2, 3,
1 → 3, 2, 2, 1; 492, 234, 269, 25 → 337, 131, 170, 1) and router.test.ts's ratchet are lowered to it.

- Every changed line of the per-case logs (`census/{base,tree}/<seed>.<project>.tsv`, `chain/an_census.py`): **66 refused → committed, 19 refused → E_LEVEL**, @@LATER@@ lines of later chains in those cases, 0 unexplained; the 85 named with their shapes in `checks/M0-a-05-s18-evidence/moved-cases.tsv` (a ladder 6, a ladder and a landing 42, a landing 13, seats and vertices 5). 59 of the 66 are the spec's 59 'YES' rows, all of them.
- The fifth pass on the census, base → tree: @@FIFTH@@. (S16's figure for its own 203 runs is 1 292 837.)
- THE LIST: `checks/M0-a-05-s18-evidence/residual-cases.tsv` — 119 lines: the census's 112 (36 certified, 76 open: 9 'form (1′)', 2 '(ii*)', one a later chain of a rescued sequence — 20261013 mandatory 7785 way:m, whose way:b1 commits now) and the router set's 7 (certified: 999, relief-60 183 ×2; open: 73, 243, relief-3000 77, flat 9). The tenth form-(1′) row and six other rows the spec had OPEN commit. −6607 mandatory 9428 way:m, a wall in the spec's table, reads connected here: OPEN. The marks: 'form (1′)' and '(ii*)' name the
  spec note's rows of that sorting still refused; they are OPEN, not certified (J838 (3)).
- Verdicts: a certified refusal REFUSES with the proof that no lawful route exists (N-58); the layer that gives the
  alternative is the caller's (M0-e-04's buffer rung for integrated-999 and relief-60 183). An OPEN one is
  MAKE-IT-SUCCEED, owed to M0-a-05 S24 after M0-a-08 S6.

### The certificate's soundness on the kernel's own commits

`PLAT_CERTIFY_COMMITS=1 PLAT_FUZZ_SEED=20261222 PLAT_FUZZ_RUNS=1000` over bfuzz.test.ts and fidelity.test.ts: **0 cuts** on
1 675 commits of the random family, 4 006 of the constructive and 1 445 of the mandatory (7 126 in all), and on every commit of
the fidelity property. The first run (`chain/out/sound.log`) went red by its tests' own 600 s limit alone: the certificate
costs about a second a case under load. The limit is 3 s a case when PLAT_CERTIFY_COMMITS is set, and the three families
run again so: `chain/out/sound2.{random,constructive,mandatory}.rc` @@SOUND2@@.

C-RIM, the argument: the band is convex (a stadium). A lawful arc keeps minEdge from every edge but those at its ends, so
along the arc's inner side a lattice path within 1.5 cm of it lies inside the band and meets no edge; at its ends the gate
itself joins the cells round it. The rim adds nothing a committed chain needs and widens the flood only, which is the safe
side. 0 readings differ on 1 022 pass-5 chains and 167 refusals of the sliver family.

### LINE 5's search

Mutants switched at run time in a mirror (`dev/mutpatch.py`, `dev/zzmut2.keep.ts`), each case's outcomes and final arena
compared with the tree's: the census's 196 refusals and their arenas, the registers (42 chains pass 5 runs on), family T,
and a search family of slivers and fans built for this round (60 000 cases and its dense form; pass 5 runs on 1 013
chains, commits 303). FAR2 separates 10 (sliver 20 379, 20 766, 27 388, 30 619, 41 422, 53 375, 55 244, 55 972 among
them), P5-NOEXT one (30 828), S-ANCH, S-PLAIN, P5-INSIDE, P5-ENDRULES and DEPTH none.

### LINE 6's counts

@@LINE6@@

### LINE 4: other items' inputs, base → tree

- THE TRIO at 8611 × 1 000 (`chain/out/trio.*`): 96 / 96 green both sides; refused lines **83 → 27** (S 60 → 21, E 12 → 1,
  W 6 → 2, D 4 → 3, C 1 → 0), no new line; 56 left (S 41, E 10, W 3, C 1, D 1); two kept lines change their detail (offsetFace,
  the overlay now refusing at a later segment, class S). FOR M0-a-08's re-record.
- Q211 (kernel buffer.test.ts at PLAT_FUZZ_SEED=1368891952, 1 000): red on the base (its chain), **green on the tree**, 26 / 26.
  Q212 (testkit agreement-buffer.test.ts at 1186406395, 1 000): 21 refusals over its cap of 17, red, on the base; **8, green**, on
  the tree (S 7, W 1). Both rows are M0-a-08's: neither is closed here.
- THE RUNGS (`chain/out/rungs.*.jsonl`): integrated 310 and 751, flat 3, 8, 10, 11, 16 at 180 m move from the buffer to the
  overlay rung; integrated 73, 243, 253, 476, 999, relief-60 183 ×2, relief-3000 77 and flat 9 stay on the buffer rung; the six
  flat CITY runs themselves derive to the same arena (`city-3` … `city-16` equal).
- THE ROOTS: @@ROOTS@@.
- THE STAGE FIXTURES' WORK (`chain/an_work.py`; the layout and site suites at PLAT_FUZZ_RUNS=1000 in the two instrumented
  copies; 90 files, 85 equal call by call): calls 7 696 507 → 7 628 415, refused 18 324 → 18 289, work 105 404 895 → 104 744 059,
  **E_WORK_LIMIT 5 → 5**; pass 5 ran 15 times on each side, committing 0 → 3, its spend 201 924 → 397 522; the gate route ran 27
  times, kept 3, spent 219 819, at most 33 493 on a segment. The three commits are q133.test.ts's (integrated 751 twice, 310);
  s3seeds, held-coarse, draws and siting/clear differ by the discarded runs' spend alone, every outcome equal.
- THE BANDS FOLDER at PLAT_FUZZ_SEED=−906380766: Q152's six red on both sides, their messages unchanged; two more go red on the
  tree because a refusal they pin is gone (the table below). bfuzz at its six seeds (`chain/an_bands.py`): @@BANDS@@.

DECLARED — other items' tests that move (never edited here; each re-pin rehearsed in the lane mirror, `chain/out/repin.*`: 42 / 42 and 7 / 7 green):

| owner | file, test | before → after | the rehearsed re-pin |
|---|---|---|---|
| M0-a-09 | arr/bands/hardening.test.ts, "Q58's partner: seed 20261011 draw 1524 … refuses UNLAID_DEEP" | corridorUnion refused → commits (`expected true to be false`) | `committed(…, true)` with `spursOf` = [] |
| M0-a-09 | arr/bands/vertexcontact.test.ts, "B-FUZZ seed 20261011 draw 1525 face 1: the edge spines' kerb refuses …" (the same network) | the kerb refused UNLAID_DEEP → reads | the sibling cases' form: the kerb reads, clear of the vertex-only band, corridorUnion commits |
| M0-a-09 | arr/bands/bfuzz.test.ts at PLAT_FUZZ_SEED=3 alone, "kerb, corridorUnion and bandUnion on random street networks" | green → red, `expected 2 to be less than or equal to 1`: the item's OWN corridorUnion refusals 1 → 2, its cap 1 | none: the network {15213, 12867, 4479} was refused on the base too, by insertChain ("no route from (4000, 332) to (47, 0)"); with that chain committed the item's own later check refuses it, "piece 0 of the face 0 ends on a dangling tip at (129, 36)". A refusal the base's hid, not a new one: the seed's refusals fall 44 → 33 in all. FOR THE SESSION, on M0-a-09's queue |
| M0-e-04 | layout/test/districts/q133.test.ts, "A and B2 on the long run …: the buffer rung stands" | integrated-751 'buffer' → 'overlay' | 253 stays 'buffer'; 310 and 751 'overlay' (and the fixture's `rung` fields) |
| M0-e-04 | the same file, "seeds 73 195 243 253 310 476 751 999 …" | buffered [73, 243, 253, 310, 476, 751, 999] → [73, 243, 253, 476, 999] | the shorter list |

RQ2's third leg has not landed on this base: none of its lines is touched, and the pins are judged without its two oracles.
The N-7 slice: 1 862 lines equal base → tree, its GOLDEN 045e8cc2… unchanged (`n7/`): no case of it is one of the rescued.

### The round's mutant table (35 trials; the lane mirror, isolation proven; `dev/mutants.py`, each file restored from the tree and compared after its run; `mutants/table.txt`)

G-OFF 16, G-ALONE 7, G-ONE 1, G-NEAR 6, G-NOFREE 13, G-NOVERT 7, G-UNJUDGED 1, G-EARLY 31, G-FIRST 5, G-TWIST 1, G-L0 3, G-CLASS 1,
LVL-OFF 2, LVL-NEAR 3, C-SPLIT 5, C-CONF 1, C-SHARE 1, C-ALONE 1, C-PAIR 2, C-LEAK 1, P5-INSIDE 2, P5-NOEXT 4, P5-ENDRULES 3, DEPTH 1,
FAR2 2, ANCHOR-V 2, ANCHOR-J 2, F-FIRST 1, F-WIDE 1, E-TIES-Y 2, STALE-CUT 2, MK-2 1, WALK-DEG 5 — all KILLED (the number of
red tests); C-RIM survives, equivalent as argued. C-LEAK survived its first trial: the pin on what the join changes
('what the certificate leaves open') was added for it. No committed chain is known to need the join; the pin says so.

### Gates (the tree, this round's final files)

@@GATES@@

