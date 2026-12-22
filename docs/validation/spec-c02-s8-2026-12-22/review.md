# Review of the draft round M0-c-01 S7 and M0-c-02 S8 (the refuter, 2026-12-22)

Read: brief.md, README.md, both round-*.json as they stood at about 21:05Z (with line 6), the prototypes, the draft pins. All my experiments ran in copies of my own, `/home/user/maps-scratch/ref` (of `fix`) and `/home/user/maps-scratch/ref2` (of `fix2`); their probes are `ref/plat/bench/{rot,fz,fz2,fz3,mn,cmpr}.ts`, `ref/mut.py`, `ref/mut1.py`, `ref/mut1b.py` and the `zz*.test.ts` files, their output `ref/out` and `ref2/out`.
"c-01" is M0-c-01 S7's one line; "L1" to "L6" are the lines of M0-c-02 S8.

## Changes

**1. MUST — c-01, the fall-back does not work.** "Where NO point of the edge holds, the gate is treated as one standing in the water, by the re-solve the deck rule has." That re-solve is `resolveOffDecks` (siting/routes.ts:238). It blocks only edges that straddle the boundary AND meet the water (`meetsWater`). An edge that runs dry beside a shore is not blocked, so the same route comes back.
Evidence: a pond 20 cm beside the whole gate edge of the small site (`ref/plat/packages/layout/test/enceinte/zzr.test.ts`, 'hug'): for gates 0 and 2 `resolveOffDecks` returns one route whose nodes equal the old ones (`"sameEdge":true … "again":1,"sameRoute":true`). The loop would do that three times and then make the route `unserved`: the town silently loses a gate, although a neighbouring edge may serve. The prototype has no fall-back at all: the gate stays at 20.02 cm and `commitS3Slice` refuses with F-WALL's message (`ref/out/s.txt`).
Change: say that the re-solve also blocks the edge (or every boundary edge) on which no point holds the clearance, and that this blocked set is carried over the attempts. P2 must assert a gate on ANOTHER edge and that the count of gates is kept, not only "no such gate handed on". Add the mutant "the hugging edge not blocked".

**2. MUST — c-01, the place contradicts the fall-back.** The line puts the move "in `finish`". `finish` runs after the loop that holds the coincidence rung, the deck rule and the reroute (siting/slice.ts, `for (;;)` … `return finish(…)`), and it has no way back. A re-solved route must go through that loop again (it may coincide with another gate or re-enter the stage).
Change: the question "does a point of this edge hold?" is asked in the loop, beside `inWater`; only the move itself is made in `finish`.

**3. MUST — L2, no pin holds the case the line is about.** Seed 239's route is a plain C-0324 route (its chord leaves the water). The P2 hand case is not: on the base its bank is settled onto (4000, 5000), which is line 1's fault, and in the prototype its crossing takes line 1's forced route.
Evidence: I limited the cut to forced routes (`if (pts.length < 2 || !w.forced) continue;` in the cut-back loop): the six water pins stay green (`Tests 6 passed (6)`), and seed 239's stored stage-2 input keeps its two repeated vertices (`cmpr.mjs … 239-t2: "dup":2,"dupB":2,"touchB":11`; the prototype gives `"dupB":0`). The only pin that would see it is seed 239 in s5seeds, which runs only under line 5's switch.
Change: a P2 case, as drawn and turned over, whose chord leaves the water and whose route needs no settling, so that it is red for line 2's reason alone; keep the present case as a second one. Add the mutant "only a route made by line 1 is cut".

**4. MUST — L6, two of the named mutants are killed by no named pin.** "The second try on any refusal" and "the second try's refusal returned" need (a) a trace refused for another reason, with the batches counted, and (b) a town whose second try is refused too, with a different text. The pins name neither. `baseEnceinte` is a frozen constant, so a test cannot count its calls; it can count or plant batches through a wrapped kernel, as span.test.ts ('the trace makes one callback batch …') does.
Change: name both cases for both callers. (a) Another refusal opens no further batch. (b) With a kernel that refuses the second trace batch with a planted text, the FIRST detail is returned.

**5. MUST — L6, "a strategy that opens two batches in one try is still refused" has no pin today and no stated way to build one.** No test of test/growth/s5ab plants such a strategy (grep of `batches`, `C-0452 (14)`: only a comment in span.test.ts:380 – 382).
Change: say how, by `vi.mock` of src/enceinte/trace.js, as proof.test.ts:15 mocks strips.js; and allow that test in the loan, which now reads "one test" for `traceStage` (the commit case, cases (a) and (b) of point 4 and this one are at least four).

**6. SHOULD — L3, the pass is not reached only "where every line before it has failed".** It is written into `mergedNear`, so it REPLACES the merged base of S7. A town that commits today on the merged base would get another base, and could move or be refused. This also contradicts "lines 1 – 3 change a ring only where today's is unlawful". The merged base does decide lawful towns: in the stored runs (made with the prototype) a retry on it is the line taken for relief-60 default 42, 203 and 242 and coarse 239, 242 and 290 (`retry1.0:held` in their .json).
I found no town that moves: over the stored inputs only seed 42 takes the pass. The fault is in the statement, not yet in a map.
Change: a THIRD base after the merged one, made only when the second pass changes something. Then the sentence is true and the no-shift needs no census.

**7. SHOULD — L3, a stepped point that is a shore pin loses its pin.** The pass guards `fixed` (gates and the crossings' banks and courses), not `crossed.keep`: a graze's shore point is free to be stepped. In the bases, `pinPoints` is `r2.filter(pins.has)`, so the stepped point leaves the pins, while `mask` still holds it by index: the smoothing keeps it, the rungs and the simplify do not. Seed 42's point was not in the keep set (`mn.mjs`: `"steppedWasKept":[false]`), so the measurement does not cover this.
Change: say which it is (a stepped kept point stays pinned at its new place, or is never stepped), and pin it.

**8. MUST — L5, "s5seeds: the 900 ha cells" names two cells, not one.** COMMITS holds two groups at 900 ha: `RIVER 900 ha / 30 ha walled` (8, 12, 14; `reduced: true`) and `RIVER from the north 900 ha` (1, 6; `reduced: false`). Today only the first runs reduced.
Change: "the cell marked `reduced: true`: RIVER 900 ha / 30 ha walled, seeds 8, 12, 14".

**9. SHOULD — L5, the scan is blind to a bracket read.** With strings stripped, `process.env['PLAT_FUZZ_RUNS']` (the form bench/src/tiers/exec.ts itself uses for PLAT_BENCH_OUT) shows no name.
Change: strip the comments only, or have the scan refuse every `process.env` in the folder outside support.ts; plant both forms.

**10. SHOULD — L3 with L5, seams of the removed describe.** gate2.sh gives s5seeds two jobs, `-t 'the S5 sources that commit'` and `-t 'later rungs'`. Once the describe goes, the second still matches the three COMMITS groups whose names hold "later rungs, until C-0475 (2)", and runs those seven seeds a second time. sweep-sum.py:28 expects a red named 'later rungs' in the same file. q173sites is in no list of the full-only step, so with its own switch no gate runs it whole.
Change: add these three to seam (b): the job `s5-later-rungs` goes, the row of sweep-sum.py goes, a job for q173sites comes.

**11. MUST — L1, the call with no band is not decided.** `waterGates` (water.ts, the end) calls `crossWater` with no band. The line says that the settled ring over water is "never handed on" and that "where no pair holds" the crossing is not clear, but the prototype does its check only `if (band !== undefined)`.
Evidence: P1's ring with no band gives the same answer before and after: entry (0, 0), exit (6500, 6490) on the entry's own bank, `clear: true`, a side over the water (`rot.mjs`, 'NO BAND'). `waterGates` then returns that as a gate; `waterGateOf` carries no `clear`.
Change: decide it and pin it. Without a band the crossing is marked not clear, and the line says what `waterGates` does with one; or the line says that `waterGates` reads a trace already committed and stays as it is. chord.test.ts:198 – 209 pins its settling and must stay green.

**12. SHOULD — L1, three rules of the trimming have no pin and no mutant.** Dropping the gate-pin guard (`trim no pin guard`) and dropping the band test (`trim no band`) each leave the six water pins green (`ref/mut.py`). "A route that crosses the ring's own start is trimmed too" has none either.
Change: a case each for a gate pin among the walked points (it stays) and for a straight side beyond the band (the walk stays); P1 again with the ring's points rotated so that the crossing holds the start.

**13. SHOULD — c-01, two of the mutants depend on asserts P1 does not name.** 'The first direction only': with either direction alone all three gates still clear 26 cm, stand on the outline and commit (`ref/mut1b.py`; g0 lands at (20784, 17617) instead of (21613, 17578)). 'The destination left behind': P1 lists the gate, the outline and the commit, and nothing in `commitS3Slice` reads `slice.destinations`.
Change: P1 asserts the NEAREST holding point, found by the test's own walk in both directions, and `gates[i].at`, `gateSites[i].at` and the gate destination's `at` all equal.
Also: at "26 cm" in place of 27 all three gates pass and commit (26.25 cm). The clearance itself is held only by the mutant at 25 cm, so assert more than 27 cm if 27 is the rule.

**14. SHOULD — c-01, `keepsSides` has no way out.** The line asks that the moved outline keep every node on its side and stay simple, but does not say what happens when it does not. `keepsSides` and its guards (`guards(best.edges)`) are private to levelset.ts, and `finish` has only the finished outline.
Change: say that the next point of the edge is tried, and then the fall-back of point 1; and that the check is made in levelset.ts, or that its guards are handed out.

**15. SHOULD — L6, small contradictions.** (a) "NO-SHIFT" and "nothing else in that file is touched": the refusal's text gains a tag, which is a change of a refusal's detail (trace.test.ts:118 matches a prefix and stays green), and growth/boundary.ts needs an import line. Say both. (b) A town saved by the second try leaves no mark in `traced.report`, so no census can count them. Add the slack used to the report, or state in the choices row that it is not recorded.

**16. SHOULD — the opening text, "C-0474's 'later rungs' class is EMPTY over the site family".** S7's census of S5 refusals is 415 derivations (seeds 1 – 100 of each group and a few more; M0-c-02-notes.md, note 73), not the family's 800, and the runs of seeds 201 – 300 add 400. Say "over the derivations measured", with the number, unless the round's own census covers seeds 101 – 200 through S5.

**17. SHOULD — the composed entry is behind the source.** At the time of this review spec-M0-c-02-S8.json holds no line 6. Compose it again after these changes. README's question 4 still names M0-x-05 as the owner of CLEARED_ENV; the owner of bench/src/tiers/ is M0-f-02a, as line 5 now says.

## What I tried to refute and could not

- **L1 and L2 move only unlawful rings.** 3 198 random rings across random rivers, before and after: 69 differ, and in every one of the 69 the base's ring held a side over the water. After the repair no ring with all its crossings clear has a side over the water, a repeated vertex or a lost keep point. No ring of that sample repeats a vertex on the base, so it says nothing for line 2. Of the 525 stored traces in c5, one differs: seed 242's.
- **The ring's wrap and the river's start.** P1 and P2, as drawn and turned over, over every rotation of the ring and of the river: one and the same answer (36, 36, 132 and 132 pairs).
- **Islands.** `crossWater` cuts on the outer rings only and `barred` holds the outer rings only, so no land side can stand on an island on either tree; nothing changes.
- **The other mutants of L1 and L2.** Only the exit's side read, only the entry's, the contact condition out, the spur kept, the failed route as clear, only the entry's walk cut, only the exit's, the nearest repeated point, the keep set left: each red under the draft pins. The gate guard of L2 needs the extra case the line already asks for.
- **L3 ends and never makes a ring worse.** 200 000 random corners: no hang (6 ms at most), never more touches than before.
- **The 27 cm.** 20 ponds beside one gate, 3 to 22 cm off, at slopes from 0 to 0.4, on both sides: all commit, the gate at its point. The run was cut at its time limit before the last 12 cases (22 cm steep, and 26 cm).
- **Who else reads the gate's point.** S4 (`backbone/stage.ts`) and the strips (`enceinte/commit.ts`) read `routeIndex` and the nodes, and insert the gate's point between the two; S5's spawn reads `set.contour` of its own boundary. The one test that asserts the midpoint (siting/gates.test.ts) is on dry sites. The planned water faces are the arena's own rings (pipeline/base.ts:323 – 341), so the clearance is measured against the line the insertion meets.
- **Light files under the first prototype.** fwall 12, pull 15, trace 22, gatefloor 7, sides 17, chord 12, bend 14, water 18, all of test/siting 124, testkit rungs-river 9: green.
- **L5 on exec.ts.** `unitEnv` clears CLEARED_ENV, then applies the unit's own env, as the line says; the list is pinned at exec.test.ts:69.
- **L6 through both callers, now run.** `traceWithStrips` on the round town with a way 20 cm beyond the wall's side: commits, three batches (the refused one, the trace, the strips), no committed side beyond 39.14 m (`ref2/out/e.txt`). `traceStage` on a round stage 2 of 450 m with the same fault: the plan, the refused batch with the tag, then two that commit (`ref2/out/s.txt`). The kernel's bound is 8 · attractCm² (insert/stretch.ts:361), so 74 cm covers it.

Not checked: s3seeds, s5seeds and q173sites (told not to run them); seed 26 of relief-3000; the mutants of line 4, which I only read in mut3.py and mut3.log.

# Line 7 (one corridor a road; row Q244)

My copy is `/home/user/maps-scratch/ref3` (of `tb`). Probes: `ref3/plat/bench/own2.ts` (own.ts with the strip face counts, stages up to S6, and four modes: 0 today, 1 the prototype, 2 the stop's path left as the window's, 3 another gate's window taken) and `packages/layout/test/enceinte/{zzh,zzi}.test.ts` (hand roads on a 400 m square, turned by several angles). Output: `ref3/own2.txt`, `ref3/out/h.txt`, `h2.txt`, `h3.txt`, `h4.txt`.

## Changes

**7.1 MUST — the measured extent is wrong: CITY towns move too.** The line says the chord is used in 31 towns, "all relief-3000 at the test size", and that "only those 31 and relief-3000 seed 12 move". The draft's own evidence/own.txt has relief-3000 seed 13 at CITY using eight chords today (14, 8, 12, 22, 27, 64, 25, 15 m). With the prototype it moves: chords none, strip faces 10 inner and 15 outer today, 11 and 19 after, longest side 64 m and 57 m (`ref3/own2.txt`, digest 34631:176330398 against 26042:738768767).
Change: say how many of the 172 towns were CITY and what they showed, or drop the extent. State that CITY goldens can move and that the builder's census runs at both sizes.

**7.2 MUST — the mutant "the stop's path left as the window's" lives under P1 and under P2 as written.** In seed 13 it gives the prototype's own digest (10074:1838019844). On my 20 hand cases of roads that run on in the band it gives the same lines as the whole route in every one. It is not equivalent: on a road that weaves over the band's outer line and comes back near the wall ('curling outside': nodes (−21250, 0), (−21300, 2500), (−20600, 5000), (−21400, 7500), (−20500, 10000), (−23000, 11000), the wall at x = −20000) the lines differ at all five angles, while the prototype equals the whole route.
Change: name that road as a second P2 case, or strike the mutant.

**7.3 MUST — P2's road cannot be drawn as described.** The band is 8 m wide inside and 15 m outside, and the corridor is 14 m wide. A road that goes "straight on through the gate" leaves the band at once and never "runs on inside" it; that is P3's road.
Change: give the points. A road that crosses the wall at (−20000, 0), then turns at (−21250, 0) and runs along x = −21250 to y = 15000 is red today, and equals the whole route with the prototype, at each of five angles, with the window ending before the turn or on the run.

**7.4 SHOULD — the defect also REFUSES towns, and the line does not say so.** Today 9 of my 20 hand cases are refused E_INVARIANT, "layStrips: a side's lines closed no strip face", and all 20 commit with the prototype. "No town is refused that was not" is about the repair; the refusals of today are a J264 defect.
Change: add it to the title or the evidence, and make one P2 case a town refused today (for example the turn before the window's end, turned by 0.37 rad).

**7.5 SHOULD — two gates that share a stretch of road keep a double.** The extras are tested one after another against `regions`. Once gate 0's whole route stands there, gate 1's whole route may lie inside it and is dropped (`intrudes` false), so gate 1's window stays beside gate 0's route on the shared stretch: the same edges twice, which is the cause the line names. In h3.txt only one of the two routes is taken. I found no fault from it: 10 angles of a shared trunk along the wall all give 2 inner and 2 outer faces and no chord with the prototype (one refused and most with chords today), and two trunks that cross the inner line, in both orders, are clean on both trees.
Change: do not write "each road once". Say that the repair is per gate, add the shared trunk as a pin, and have the census count the chords left.

**7.6 SHOULD — "one of `stops`" also holds the stops read from the arena.** `stops` in `layStrips` is the given ones and those of `stopsFromArena`. An arena stop's path is the way as laid; a caller's corridor for the same gate is the route as planned. Replacing the first by the second would uncover the laid way. No caller does it today (`traceWithStrips` gives a stop for every gate).
Change: write "one of the GIVEN stops". Also say what a second corridor of the same gate does: in the prototype it is added beside the first, because the replaced stop is no longer in `stops`.

**7.7 SHOULD — P1 has no fixture where it must live.** No file of test/enceinte derives relief-3000 at the test size: s3seeds.test.ts builds CITY blueprints, and `sized` is the bench's (bench/src/site/fixtures.ts:33: 900 ha, 30 ha walled).
Change: name the file and the two values. Say that P1 stands in the default run (one derivation, under 20 s here), outside line 5's switch.

**7.8 SHOULD — the texts that state the old rule.** The module comment of strips.ts and `LayStripsOptions.corridors` say that a given corridor is a stop "beside the stops", beyond their corridors.
Change: name both among the texts to rewrite.

## What I tried to refute and could not

- **P2 and P3.** The prototype's lines equal those of the whole route alone in all 20 cases of P2's kind, and today's differ in all 20. P3 (straight out) equals the window alone on both trees at five angles; it is a guard, never red.
- **The other two mutants under P1.** The window kept beside the route is today's tree: 248 m. Another gate's window taken: 248 m, two chords.
- **A town that loses a strip face or is refused.** relief-3000 seeds 13 and 33 at the test size commit S1 to S6 before and after. Inner and outer faces: 13 goes from 3 and 7 to 4 and 12, 33 from 3 and 11 to 4 and 11. CITY 13 gains as well. No hand case is newly refused. In two hand cases (both at angle 0) the outer side has one face fewer than today; there the count equals that of the whole route laid alone.
- **Two stops of one gate.** By reading: `traceWithStrips` and `stageStops` each give one per gate.
- **What reads the stop afterwards.** `at` and `gate` are kept, so `whyNot`'s gate-vertex clause and its messages stay. `path` is read by `nearest`, by `outwardOf` for the border caps and by the centreline clause; `caps` is made after the replacement. The indices do not shift, so `frameAt` and the water regions hold.
- **Stage 2.** `traceStage` gives no `corridors`, and the arena's extras carry a way's id: no replacement was made there (`way:3+` in own2.txt).
- **P1's 100 m.** 48 m after, 248 m before. The longest side I saw with one corridor is 67 m (seed 33), 57 m at CITY.

Not checked: a census (I ran three towns), S7 and later on a repaired town, and the coarse configuration.
