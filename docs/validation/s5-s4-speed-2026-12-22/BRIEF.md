# BRIEF — the walls, the street growth and the main routes: how fast can they be made? (child FA, 2026-12-22)

**Why now.** The owner asked on 2026-12-22, about the speed figures of the day's status: "Can it not be optimized?", and left
the choice of method to the seat (J824). S8, the block cutting, has its answer in work: child EY's prototype cuts a CITY in about 4 s where today's
code takes about 62 s, with the same map. That makes S5 and S4 the next wall: together 5.6 s in October, fifty-six times the
whole gate's 100 ms, and NO ROUND CARRIES THEM (queue rows Q129 and Q130). This is a SPEC child's work (launch-spec.md) with one change: the
measured prototype is the main part, as in EY's brief (docs/validation/s8-plan-first-2026-12-22/BRIEF.md), whose part C is hereby yours.

| step | goal of §12.4 / §16 M0 (c) | measured in October (production bundle, idle 4-core cloud box, fusion 3 at CITY) | what it does |
|---|---|---|---|
| S5 | 40 ms | 5 154 ms | S5a the wall traces and strips of stages k ≥ 2 (47 – 59 %), S5b the main roads (21 – 26 %), S5c the growth of the secondaries (4 – 10 %, 0.4 – 0.5 ms a proposal against ≤ 8 µs), S5d the capacity check (7 – 19 %) |
| S4 | 10 ms | 427 ms | the backbone: some 16 route chains through the insertion |
| (S3) | (not in the gate's sum) | 1.3 – 2.3 s, 75 % of it stage 1's wall trace and strips | the same code as S5a at k = 1: what you win there is won twice |

Two readings of October to test, not to trust: the kernel's scratch overlay (a fresh arrangement and one `insertChain` per input segment,
85 – 810 µs a segment) carries a third of S5; the wall's departure check runs over samples × ring.

**In flight on the same sources** — build on them, do not repeat them: EH (M0-c-02 S7, the wall trace at a pinned gate; M0-c-04 S7), EM (M0-c-05 S6),
EQ (M0-c-03 S5), ET (M0-a-03 S2, the index), EV and EG (M0-a-05, the insertion's router), ER (M0-a-08 S6, the buffer), EY (S8). Your work tree is
`wip/seed-router` @ 00a132cf, the tree the others measure on; the drafts are re-read on the landed tree when they are bound.

**Read**: rows J607, J618, J803, J824, J827 of the ledger and Q50, Q125 – Q130, Q135 of the queue, each by its own grep;
plat/docs/build/checks/profile-city-stages.md whole; docs/ARCHITECTURE.md §3.4, §3.6, §3.7, §4.2 – §4.4, §5.2, §12.4, §16 M0;
docs/AMENDMENTS-2026-10-28z.md items 985 – 991; the sources whole: packages/layout/src/{enceinte,growth,backbone}/, pipeline/base.ts, and what
they call in the kernel; EY's prototype on `origin/wip/child-s8-plan-first` (docs/validation/s8-plan-first-2026-12-22/proto/: its bundle builder, its
timing driver, its loader that writes a planned sub-division in one splice).

## What to find out

**A. Where the time goes today.** Re-measure S3's wall part, S4, S5a, S5b, S5c, S5d on fusion 3 and integrated 4, and on the site towns relief-60
seeds 1 and 2 (their walls are the longest), all at CITY. Split each step into: pure geometry; writes to the arrangement; trial insertions and their
rollbacks; scratch overlays; index reads; savepoints. Give counts beside the times (calls, segments, samples), so that a constant factor and a wrong growth law can be told apart.

**B. S5a, the wall.** Prototype in scratch (never in plat/): the ring, its offsets and strips computed on plain integer geometry; the departure
check through a grid or a sweep instead of samples × ring; ONE write of the finished ring and strips. Then the same for S3's stage 1.

**C. S5b, S5c, S5d and S4, by their measured share.** The principle of S8's plan: judge candidates on plain geometry against a small local index, write
what is accepted once, in as few batches as the design's stage boundaries allow. Where a step truly needs the arrangement between two of its own
decisions, say which decision and why.

**D. The kernel's own share.** If one engine (the scratch overlay, a buffer, a union, an index read) carries what is left, say what a faster form of
THAT engine gives to S3, S4, S5, S6 and S9 together, and whose item it is. Do not prototype what ET, ER or EY already have.

**E. The floor.** Best form, one thread: the sum S4 + S5 with EY's S8 figure beside it; what stands in the way of 100 ms, by measured share; the Mac's
column as an estimate at the ≤ 3× factor the ledger uses.

## The map must not lose anything

- The first aim is NO SHIFT: the identical ring, strips, streets and faces, shown by the model roots of the fusion seeds 1 – 8 and
  integrated 1 – 8 at the test size, of the CITY seeds above, and of twenty site towns.
- Where only a different map is fast, it is a DECLARED SHIFT, and J827's bar holds: over a pooled set of many test-size towns and a few CITY towns no row of
  detail falls by more than 2 % against today's (wall vertices and towers, gates, main streets, secondaries, their vertices, junctions), and sharp bends
  do not rise by more than chance. Every bar of §4.2 – §4.4 and §6.5 holds, and so do J264 (no refusal on lawful input) and the same map whatever the worker count.
- Check the prototype before its speed is believed: every ring closed and simple, the strips at their stated width to the centimetre the design allows,
  every gate on its trace, the faces tiling the map to the unit.

## Rules for the figures

- Every timing: production bundle, one process at a time, nothing else running (quote the one-minute load before the run), three plain runs, the median
  and the spread; a profile is a separate run. Source-mode figures are never mixed with bundle figures.
- MEASURED and ESTIMATED are told apart in every table.
- You may run parts through the Workflow tool (at most eight agents at a time); timings are taken after the agents have ended.

## Hand back (launch-spec.md F), in FOLDER = docs/validation/s5-s4-speed-2026-12-22/

- README.md: first a page in plain words the owner can read (what is possible, what it costs, what changes in the map; no ids), then the table "today /
  planned on plain geometry / with a faster kernel engine" for S3's wall, S4, S5a, S5b, S5c, S5d.
- the prototype as a folder, with the command that reproduces each figure;
- the rounds, drafted in the form of specs.json entries (compose them with tools/session/compose_entry.py, which holds the standing text): which item owns
  what, their order against the rounds in flight and EY's, each round's bars, pins and mutants, and a draft amendment for §4.2 – §4.4 and §12.4 where a sentence changes;
- review.md: a fresh refuter (model fable, high) that gets the claim "this form gives these figures and the same walls and streets" and tries to break it: a
  wall that touches water, a gate at a corner, a strip that meets itself, a growth proposal that crosses a street accepted a moment before, a
  work-limit exit, a town whose map depends on the order of the proposals.

Send one short message at each finished part (A, B, C) with its figures; do not wait for the end.
