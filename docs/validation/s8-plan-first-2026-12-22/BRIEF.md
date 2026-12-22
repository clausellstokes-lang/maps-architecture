# BRIEF — how fast can the three main layout steps be made? (child EY, 2026-12-22)

**Why now.** The owner asked on 2026-12-22, about the speed figures of the day's status: "Can it not be optimized?" The
ledger's answer so far (J607, J618, Q128) rests on an ESTIMATE of 2026-10-28, not on a trial: "S8 planned on polygons outside
the arena and committed once per district … near 2 s on the cloud box". J618 (d) keeps that redesign on the table until round
2's figures. This brief replaces the estimate by a measured prototype. It is a SPEC child's work (launch-spec.md), with
these changes: the prototype is the main part, and the README opens with a one-page answer in plain words the owner can read.

**The three steps and their figures** (production bundle, idle 4-core cloud box, a CITY, unless said otherwise):

| step | goal of §12.4 / §16 M0 (c) | measured | where |
|---|---|---|---|
| S8, the block cutting | 20 ms | 143 s in October → **54.6 ms a cut, ≈ 66 s** at ≈ 1 207 cuts (J765) | profile-s8-after-q18.md; Q125 – Q128 |
| S5, the walls and the street growth | 40 ms | 5.15 s in October (R7 §1.3), not re-measured since | Q129; profile-city-stages.md |
| S4, the main routes | 10 ms | 0.43 s in October, not re-measured since | Q130 |
| the sum | 100 ms | ≈ 72 s | |

In flight: round 2B-A builds the exact kerb read (child EW, M0-a-09 S22; its prototype 34.5 ms a cut against 98 in source
mode, J789); child ET drafts the index round (M0-a-03 S2: the index is 51 – 54 % of S8's self time, `gridCandidates` 28 – 30 %,
the cut's own insertion ≈ 1.5 ms). Their exit figure is S8 ≤ 10 s on the cloud box. Do not repeat their work; build on it.

**Read**: docs/AMENDMENTS-2026-10-28z.md whole (items 985 – 991; 989 (c) states the redesign); plat/docs/build/checks/
profile-s8-after-q18.md and profile-city-stages.md; docs/validation/2b-spec-2026-11-12/README.md and rulings-after-measurement.md;
rows J607, J618, J765, J787, J789 of the ledger and Q125 – Q130 of the queue, each by its own grep; docs/ARCHITECTURE.md §3.3,
§3.4, §3.7, §4.4, §4.6, §5.2, §12.4, §16 M0; the sources S8 runs (packages/layout/src/fabric/, the kernel's arr/kerb.ts,
insert/, index/, faces/split.ts). The work tree is wip/seed-router @ 00a132cf (the router round's files, the tree the others measure on).

## What to find out

**A. S8 planned first, written once.** Build a prototype in scratch (never in plat/):
1. Take the REAL input: the district faces at S8's entry of fusion 3 and integrated 4 at CITY and of the four test-size seeds.
2. Plan a whole district on plain outlines: the same candidate rule, the same ladder and the same judge as today's code, the road
   edge computed from the outline and the lane widths instead of by a trial insertion. Integer coordinates; typed arrays where
   they pay. No arrangement is touched while planning.
3. Write the district's lanes in ONE batch, two ways, both timed: (i) with today's `insertChain`; (ii) with a loader that already
   knows the faces the plan made (it splices the planned sub-division into the district's face; only edges that touch the outside
   go through the general insertion).
4. Compare the town with today's: blocks identical, blocks within N-43's bound, blocks different, and the gate's block
   statistics on both. Same seed gives the same map, whatever the number of workers.
5. A lane refused at the write is a defect until it is handled (J264, N-58): say how often it happens on these towns and on a
   stress population, and show the handling (for example: re-plan that one district with the refusal known), with its cost.

**B. Districts side by side.** The plan of one district needs nothing from another: time it on 1, 2 and 4 worker threads, transfer
costs included, the write serial. Say what is lost to the largest district.

**C. S5 and S4.** First re-measure both on the work tree. Then split each into pure geometry, writes to the arrangement, trial
insertions and rollbacks, and overlay unions, and say what the same principle (plan on plain geometry, write once) would leave.
A prototype of S5a's wall traces only if A is finished; otherwise the split and a reasoned floor, marked as an estimate.

**D. The floor.** The planning time alone, best form, one thread: is a tenth of a second for the three steps reachable on this box, on a
Mac at the ≤ 3× factor the ledger uses, on neither? Name what stands in the way, by its measured share.

## Rules for the figures
- Every timing: production bundle, one process at a time, nothing else running (the one-minute load before the run is quoted), three
  plain runs, the median and the spread; a profile is a separate run. Source-mode figures are never mixed with bundle figures.
- MEASURED and ESTIMATED are told apart in every table. The Mac's column is an estimate until the owner's Mac steps.
- Check the prototype before its speed is believed: every planned block is a simple outline, the blocks and lanes of a district
  tile its face exactly, and the total area agrees to the unit.
- You may run the parts through the Workflow tool (at most eight agents at a time); timings are taken after the agents have ended.

## Hand back (launch-spec.md F), in FOLDER = docs/validation/s8-plan-first-2026-12-22/
- README.md: first the owner's page (what is possible, what it costs, what changes in the map, in plain words, no ids), then a
  table "today / after the rounds in flight / plan first / plan first with the loader / with 4 workers" for the three steps.
- the prototype as a patch or a folder, with the command that reproduces each figure;
- a draft amendment (the statement of §4.6, §3.7 and §12.4 that changes; the failure class at the write; determinism);
- the rounds: which item owns what, their order against EW, round 2B-B, ET and rounds 3 – 4 of J618, which lines of those become
  moot, and each round's bars;
- review.md: a fresh refuter (model fable, high) that gets the claim "this form gives these figures and the same quality of town" and
  tries to break it: a district the planner accepts and the writer refuses, a hole or an island, a reservation, a slit, a quay, a pinned lane,
  a work-limit exit, a seed whose map depends on the order of the districts.

Send one short message at each finished part (A, B, C) with its figures; do not wait for the end.
