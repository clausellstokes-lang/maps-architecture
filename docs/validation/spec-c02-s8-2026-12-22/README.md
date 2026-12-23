# M0-c-02 S8 — the first wall two lawful towns could not build: what was measured, what the draft holds (child FF, 2026-12-22)

> **Taken over by child FZ, 2026-12-23.** The two rounds now carry rows Q280 and Q244's figures (line 7), a new line 8 (a later wall's strips read the standing road) and a new line 9 (the guard). `make-round.py` calls `amend.py`, which holds every change.
> What was measured for them, the check against the work in flight, the loans and the open questions: `../spec-strips-2026-12-23/README.md`. The text below is child FF's and is unchanged.

**Both towns build once four statements are repaired, and none of the repairs is an M1 rung.** Three of the four are M0-c-02's own. The fourth places
a gate and is M0-c-01's, so there are two entries. The one F-WALL refusal S7 kept as "later rungs, M1" (seed 42) is ours as well and goes with them.

| town | refused at | the wrong statement | repaired in |
|---|---|---|---|
| relief-60 coarse 239 | S3, gate:2 not on the trace | siting/slice.ts asks whether a gate is in the water, not whether it stands 24.7 cm beside it | M0-c-01 S7, line 1 |
| the same town, once that is repaired | S5, F-WALL | water.ts: a route along the bank walks back over shore the wall already follows | M0-c-02 S8, line 2 |
| relief-60 coarse 242 | S3, F-WALL | water.ts `settleChord`: the far bank's point is moved onto a vertex of the near bank | M0-c-02 S8, line 1 |
| relief-60 default 42 (S7's pin) | S5, F-WALL | trace.ts `mergedNear` compares points only; an acute corner 32 cm long is a touch it cannot see | M0-c-02 S8, line 3 |

Measured on f58caf33 (`origin/wip/child-c02s7b`, 2026-12-22 19:01Z; S7's sources as its build landed them, its closing check still running). The brief's
e2df24b7 is no longer on that branch, which is force-pushed.

| file | what it is |
|---|---|
| `spec-M0-c-02-S8.json`, `spec-M0-c-01-S7.json` | the two entries; `make-round.py` writes their sources `round-*.json`, `tools/session/compose_entry.py` composes them |
| `review.md` | the refuter's changes; section 8 says what became of each |
| `probe/prototype.diff`, `prototype-band.diff` | the four repairs, and line 6 on top of them, as built for the measurements (not code to land) |
| `probe/pins-*.test.ts.txt` | the draft pins |
| `probe/*.ts.txt`, `*.py` | the probes: a derivation's inputs to each trace stored (`cap`), one trace replayed from them (`rep1`), `crossWater` before and after over many of them (`cmp`) |
| `evidence/` | the measured output quoted here |

## 1. Seed 239, stage 1: the gate no wall can hold

The gate (−82912, 15018) stands 24.7 cm from the shore edge (−81695, 14980) → (−83341, 14998). The insertion moves a chain vertex within 26 cm of an
edge onto that edge (§3.6 step 2), so the gate's vertex is laid at (−82912, 14993), 25 cm south of its point. The water gate's bank pin (−82895, 14993), 30 cm from the gate,
then merges into the same vertex, which carries both roles. The read-back is right to refuse. The point was crowded before the trace began: the pull, the smoothing
and the simplify leave the gate where it was handed in.

**No repair inside M0-c-02 exists.** A vertex 24.7 cm from an edge breaks the kernel's own clearance (`minEdge` 25 cm), the design's test asks for the gate at its point by lattice equality, and the API is frozen. The
boundary handed in is therefore unlawful at that point, and the statement is `!inWater(lattice, g.at)` in siting/slice.ts. The same folder already keeps this clearance from the plaza (C-0496). For
stages 2 and up the question does not arise: there a gate is a vertex of its way that stands already, and a chain vertex lands on it.

The road's edge runs beside the shore for its whole 26 m, at 13 to 72 cm. The prototype moves the gate along that edge to the nearest point more than 27 cm from the shore (82 cm). S3 and S4 commit.

## 2. Seed 242: the bank settled on the wrong side

The ring has three pairs of near points on the shores (7.3, 17.0 and 18.4 cm apart). Those are the touches the message names, and `mergedNear` does merge them. What refuses the town is
the third crossing. Its chord runs from (43307, 25449) to about (56930, 38300) and passes the shore vertex (50245, 32253), a spit of the bank it left. The settling moves the nearer END onto it: the exit goes back 90 m, to the near bank. From there the wall
runs to (56662, 38858) over up to 20 m of water.

| line tried | verdict |
|---|---|
| pulled and smoothed; re-offset; union-simplify | touches itself; loses a pin; touches itself |
| the pull untangled; the boundary unpulled; unsmoothed (each with both rungs) | touch, for the three near pairs |
| the same three on the ring with near points merged | `water`: the side from the misplaced bank |

With line 1 the crossing walks 3.6 m back along the near bank, crosses from (43022, 25227) to the far bank in one clear chord, and the town commits S1 to S6.

## 3. Seed 239, stage 2: the route that walks back

Behind section 1's refusal stood another. On the stage-2 boundary a graze lays the shore points … (−131455, −35848), (−130917, −37268), (−130720, −37535); the boundary then enters the water for a crossing whose chord leaves the water, and the route
along the bank walks back over the last two of them. The ring holds both twice. With line 2 the town commits S1 to S6.

## 4. Seed 42: not a later rung

The stage-2 boundary is simple and clear of the core. The free point (127095, 20774) stands 32 cm from the bank pin (127127, 20771), and the sides on both sides of that short one are 25.9 cm apart. Dropping the point cuts a shore corner 7 cm deep, so the
prototype steps it back a few centimetres. The town commits S1 to S6 at the untangled pull. C-0474's text for this class (the boundary meets the core) does not hold for this seed.

## 5. The test gaps, on S7's tree

The draft pins pass (`probe/pins-draft.test.ts.txt`). Each mutant is red under them: X131b on all three N-52 cases, X132c, X132d, XN1, XD1, XF1. **XF1 and the note N-67:** no light file of the folder kills it on S7's tree (fwall, pull, sides, gatefloor, trace,
simplify, chord, bend, water). Under load two cases of trace.test.ts were red once with it; run alone with the same mutant that file is 22 of 22, so those were time-outs. The long seed files were not run with it. The note stays open, and the pin closes it.

The water pins (`probe/pins-water-draft.test.ts.txt`) are red on S7's tree, 6 of 6. The gate pin (`probe/pins-gate-draft.test.ts.txt`) shows all three gates of a small site refused on S7's tree, two with seed 239's own message.

## 6. The class

Two sets, S1 to S3 on S7's sources: every relief-60 town of seeds 1 to 100, 118, 151, 188 and 201 to 300 in both configurations (406), and the relief-3000 towns that had ended at the hand-back (274 of 406; none refused, and none of them has a wall that crosses the water). For relief-60 seeds 201 to 300 the stage-2 input was
stored as well (198 of 200; the first two towns ran through that trace). To save time this census runs union-simplify before re-offset, so a line may differ from the served one where re-offset holds; the refusals and the inputs do not hang on it. `evidence/census.txt` is the fold.

| relief-60, first wall, 406 towns | number |
|---|---|
| refused or a gate lost | 2: coarse 239 and coarse 242 |
| a gate under 52 cm from a shore (twice the attraction distance) | 1: coarse 239 (24.7 cm). The next is coarse 91, at 2.25 m |
| a wall ring with a side over water | 1: coarse 242 |
| no defect; held by a rung on the first line; by an earlier retry | 17; 372; 9 |
| saved only by the merged base, the last three of the six retries | 7: coarse 67, 84, 91, 290, default 67, 203, 242 |

**No shift.** `crossWater` before and after lines 1 and 2 over the 604 stored relief-60 inputs (216 crossings, 11 of them routed): one ring differs, seed 242's. A ring that holds a vertex twice occurs in none of them; it was met only on seed 239's stage 2, whose input exists only once its gate is repaired.
The brief speaks of 800 derivations in S7's census; that census holds 415.

**The insertion past the band (line 6, asked for by the managing session, found by child FA).** A round town whose wall is pulled inward has a side 39.89 m from its boundary. A way standing 15 or 20 cm beyond that side takes the wall with it, and the trace is
refused; made again in a band 74 cm narrower, it commits (`evidence/band.txt`; the run was cut before its third case, 24 cm). The refuter ran the second try through both callers: refused once with the tag, then committed. I recommend the second try over a
first trace that keeps its distance: the second moves nothing that commits today, and the first would have to know before the insertion which lines attract. The draft puts the second try in the two callers, so one call of the strategy still opens one batch.
FA's relief-3000 seed 26 was not re-run here.

**One corridor a road (line 7, row Q244, child FA's finding).** Reproduced on S7's tree (`evidence/own.txt`, at CITY `own-city.txt`; `probe/own.ts.txt`): relief-3000 seeds 13 and 33 at the test size, 248 m and 279 m of chord today, none after. **The record's extent is too small.** FA's 172 towns
held no relief-3000 town at CITY. The five looked at here (seeds 1, 5, 13, 26, 33) all use chords today, up to 377 m (seed 5). After the repair none of the five does, and their first walls still commit. So the repair moves CITY maps on that relief. The two relief-60 towns run (seed 3 at the test size, 91 coarse at CITY) use none. The
refuter found that the doubled road also refuses some lawful hand roads today.

**The seams of line 5, in one place**

| file and line | what it needs | whose |
|---|---|---|
| plat/bench/src/tier-jobs/index.ts:284 `nightlyJobs` | a job over the three files, one unit per cell, `env: { PLAT_SITE_SEEDS: 'full' }`; the PR list without it; its test in bench/test/tier-jobs/units.test.ts | M0-f-02b |
| plat/bench/src/tiers/exec.ts:13 `CLEARED_ENV` | the name PLAT_SITE_SEEDS (a unit inherits every variable not listed; its own `env` is applied after the clearing) | M0-f-02a |
| plat/bench/test/tiers/exec.test.ts:69 | the same name in the pinned list | M0-f-02a |
| tools/session/gates/gate2.sh:28, :126 – 153 | the variable for NEAR and the full-only step; a job for q173sites.test.ts, which no list holds; the job `s5-later-rungs` goes with line 3 | session |
| tools/session/gates/gates-related.sh:15, :23 – 28 | the variable; q173sites.test.ts in the list | session |
| tools/session/gates/gates.sh:14, sweep.sh:44 | the variable where full strength is meant | session |
| tools/session/gates/sweep-sum.py:28 | the row 'later rungs' goes with line 3 | session |

## 7. Left out, and questions

- **The re-offset rung's cost.** Re-offset takes 16 of the 21 s of seed 239's first trace, and up to eight times that where every retry fails. It is a cost, not a defect; no line.
- **The refusal message** names the first line's fault, not the last's (seed 242 says "touches itself" where `water` refuses it). No line: the text is pinned verbatim, and no lawful town of the site family reaches it any more.
- **The long seed lists' cost today:** s3seeds 2 h 33 min, s5seeds 40 min (J778's exit files), q173sites 19 min (S7's lane line): about 3 h 30 min at one worker. S7's closing check has not reached its own runs of them.

The managing session answered these four on 2026-12-22, each as recommended, and the entries hold the answers:

1. **Two entries, not one.** I recommend M0-c-01 S7 first, then M0-c-02 S8, as two legs of one merged round on one tree (J443): seed 239 is refused at S5 with the first alone and at S3 with the second alone.
2. **Seed 42 in this round (line 3)?** It is S7's pin and outside the brief's two towns. I recommend yes: it is the same class, a refusal on lawful input, and the only one S7's census kept under F-WALL.
3. **The gate's clearance: 27 cm** (the attraction distance plus one) or 52 cm (twice it, which M0-c-04 uses along a way)? I recommend 27 cm: on seed 239 a clearance of 52 cm moves the gate more than 10 m, to within 3 m of the road's next node.
4. **The switch's name.** The draft says PLAT_SITE_SEEDS=full. The seams are in section 6.

## 8. What became of the refuter's changes

All 17 of the first pass and the 8 on line 7 are folded; none was refused. The ones that changed what is built: the gate's re-solve must block the edge that hugs the shore, or it returns the same route (1), and the question is asked inside the loop (2); line 3's pass makes a third base and leaves the
merged one alone, because towns commit on that one (6); a stepped shore pin stays pinned (7); `waterGates`, which passes no band, stays as it is, since it reads a committed trace (11). The others add pins, mutants and seams, or correct a sentence.
The refuter showed that the first draft pin of line 2 did not hold seed 239's own case (3). The new one is a plain route: red on S7's tree, green on the prototype, red with the cut limited to line 1's routes.
The prototype was not changed for 1, 2, 6 and 7: those are the builder's.
