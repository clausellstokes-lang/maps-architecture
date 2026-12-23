# Review of M0-c-02 S9 (the refuter, 2026-12-23)

RUN means I ran it; READ means I read it. My probes are in /tmp/refute (`m.py`, `gap.py`: the bars from /tmp/Z.jsonl; `made.ts`: made cases; `fuzz.ts`: 250 random towns; `real.ts`: real town edges, nudged, with mutants). They call the prototype in wt7 with turnWeight, departureWeight and heightCap all 1.

LINE 4 was changed on disk while I worked (the strips' transaction, the gate's floor angle, the small river frame). I reviewed the text committed at e8747f10; of the new sentences I only read the ones named in findings 5 and 12.

## Findings, gravest first

**1. The steadiness figures leave the gates' points still, and the entry does not say so. With them moved, two of the 24 walls I tried jump.** RUN.
LINE 3 says "the edge's points moved by -1, 0 or 1 cm"; P6 says "every edge point". The probe (`town.ts`, the `__CHOOK` line, `gk.has(...) ? p : ...`) returns every edge point that is a gate unmoved. Share of the wall beyond 35.6 cm and the farthest place, three draws:

| first wall of | gates left still | gates moved like every other point |
|---|---|---|
| relief-3000 15 | 0.00 %, 0.01 m | 7.58 %, 2.53 m |
| relief-3000 7 | 0.00 %, 0.02 m | 1.08 %, 10.64 m |

README section 3 names these two towns among the three cured by the last solver change ("under 1 cm"). The other 22 walls (both walls of relief-3000 1, 2, 3, 4, 5, 8, of relief-60 5 and 42, of river 9 and 16, and the second walls of 7 and 15) moved no more than with the gates still, or by less than 35.6 cm.
*Change:* measure the whole list again with every point moved; correct LINE 3's evidence, LINE 4's bar and README sections 2 and 3; find what decides on seeds 7 and 15.

**2. P6 is red on right code, or lets its mutants live, depending on four edges the entry does not name.** RUN.
It passes at "at most 1 % of the wall". Share of the wall beyond 35.6 cm (gates left still):

| edge | as is | no Newton step | turns counted three times | heights between four cells |
|---|---|---|---|---|
| relief-3000 7, wall 1 | 0.00 | 1.09 | 1.09 | 0.00 |
| relief-3000 7, wall 2 | 0.00 | 0.00 | 0.00 | 0.00 |
| relief-60 5, wall 1 | 0.00 | 0.00 | 0.17 | 0.00 |
| relief-60 5, wall 2 | 0.00 | 1.54 | 0.00 | 0.00 |
| river 9, wall 1 | 0.00 | 1.18 | 0.00 | 0.00 |
| river 9, wall 2 | 0.00 | 0.00 | 0.24 | 0.00 |

"Turns counted three times" dies on one of six, by 0.09 of a point. On that same edge the unmutated code gives 1.08 % once every point is moved as P6 asks. "Heights between four cells" lives on all six.
*Change:* name the four edges and store them; bound the farthest distance as well as the share; pin the heights by the hand case only, not "P6 or".

**3. P1 is false on right code.** RUN.
"A ring with a steady slope and no height to win: the wall is the edge's polygon." A steady slope does have height to win: uphill. On a ring of 600 m radius the points move up to 14.3 m at a slope of 2 %, 16.0 m at 10 % and 16.5 m at 30 %. The cost in LINE 3 says so too: near zero the gain grows in proportion to the offset, the departure's price with its square.
*Change:* pin level ground (there the free points moved 5 cm with no gate and up to 1.4 m with gates: state a tolerance), and pin separately how far a slope moves the wall.

**4. "Points at most 70 m apart" does not hold on the wall.** RUN.
The spacing is made on the edge, before the points move; nothing checks it afterwards. In the lines `layCourse` returned, 213 sides other than crossings are longer than 71 m, on 60 of 160 walls; 81 are over 80 m, 38 over 100 m. The longest: 171.5 m (relief-60 `coarse` 242, first wall), 135.8 m (relief-3000 7), 112.7 m (river 303). Even my plain slope gives 71.7 m, so P1's second half is red as well. The text for docs/ARCHITECTURE.md (README section 8) makes the same promise.
*Change:* either add a law and a step that keeps it, or say "at most 70 m apart along the edge" everywhere and report the longest side. Look at the 171.5 m side first.

**5. The reduced trace of LINE 5 was never measured in the role it is given.** RUN (the author's records) and READ.
LINE 4 sends every stage whose course fails to the trace "as LINE 5 leaves" it. The evidence quoted (159 of 160 walls) is of today's trace with the pull off and every rung and retry still there: records `out/fb.jsonl`, tag `NOPULL=1`. The one refused wall there is relief-60 `coarse` 242, "the trace crosses the core", and neither the entry nor the README names it. In the final runs none of the 160 walls fell back, so the reduced trace never ran on their rounded edges; the new text of LINE 4 names one small town where a fallback was needed and built. A town whose course fails is therefore refused if the reduced trace fails too, and nobody has counted that. That is J264's case.
*Change:* before binding, run LINE 5's trace alone (course switched off) over the 80 towns and the hard seeds, and name each refusal.

**6. `layCourse` can fail a whole wall for one pair of gates, and the entry does not say when.** RUN.
Of 250 random towns 33 gave a `why`: 16 "a street in a crossing", 14 "touches itself", 2 "few points", 1 "wet side". In all 14 "touches itself" cases at least two streets cross each other near the wall, and leaving out one street lays the wall. READ: gates on one straight side are put in the order they had on the edge, so if the streets have changed places between edge and side the line runs back on itself. My streets are cruder than real ones and the 80 towns show none; but the item would then fall to finding 5.
LINE 3 (b) also promises that gates nearer than 70 m "stand on one straight side". For a long chain this fails: with thirty gates 60 m apart all thirty kept their old place.
*Change:* order the gates on a side by where they stand on it; say what happens to a street in a crossing; add both as pins.

**7. Most gates and crossings that still turn outward are returned with no reason.** RUN.
LINE 3 promises a reason for each gate or crossing "it had to leave as it was"; README section 8's sentence for the design ends "reported". Of the 16 outward road gates the prototype gives a reason for four (relief-3000 10's 16.4 and 34.9 degrees, 11's 23.9, 13's 10.7); of the 3 outward water gates only for relief-60 13's. All others return an empty list. In the random towns 49 gates and 17 crossings turned outward by more than 10 degrees without a word.
*Change:* the function measures every gate and crossing over 70 m arms at the end and lists each one over 10 degrees. Pin it.

**8. P2's second half cannot be built, and its mutants are not separated by its words.** RUN.
"The same ridge where it would cost a turn of 40 degrees": 20 m aside over 70 m sides is a turn of 32 degrees at most. On a short ridge (60 m long, 20 m outside) the right code does not stay away: it goes 13 to 14 m of the 20. On a 20 m long ridge 50 m high it goes 7.8 m. On a long ridge it stops at 9.5 to 15 m of the 20, so "the wall goes to it" needs a number too. Without the turn's price the short ridge gives 16 m against 13 and the long one the same 14.6 m; without the cap 19.8 against 14.6. A loosely written P2 passes on both mutants.
*Change:* give the ridge's shape and height and the expected distances with a tolerance that parts 13 from 16 and 15 from 20.

**9. P9 is red on the prototype.** RUN.
"Two passes, at most one more laying without slide": relief-60 42's second wall takes four layings, because the laying without slide is tried again in the second pass.
*Change:* say "at most one more in each pass", or remember the first answer.

**10. LINE 3 leaves out steps that change the line, and states some the prototype does not do.** READ (`course.ts`).
- "The whole cost" that accepts a Newton step contains neither the 1 000 nor the 200: those are looked at after the step. A builder who follows "THE WHOLE COST" builds another solver.
- "Points nearer than the touch distance merged first" (f) is not in the prototype: `selfTouches(out)` reads the line unmerged. So it was never measured.
- "So that no whole step can jump" is not so where the refined slide is unlawful: the code then goes back to the 2 m grid's pair.
- The one-point descent does not count a crossing's outward turn; its steps (2.5 m, 1 m, 25 cm, 5 cm, six rounds each) are not given.
- Not said: which of the two passes is kept (the one with no more reasons than the other; the first if the second fails); that a step is limited to 6 m; how a point at the end of its room is treated; that a point may not come within 2 m of the core; that a gate must stand between 2 and 98 % of its side and within 80 m of its old place; that sides under 1.5 m along the edge are not halved; that (e)'s push stops after 60 steps.
- The laying without slide follows ANY wet side, not only one beside a slid crossing.
*Change:* a table of these numbers and rules in LINE 3.

**11. Who hands `layCourse` its numbers and its heights is not said.** READ.
LINE 3's list of inputs has the band but not the five new cells (spacing, slide, the two weights, the cap). LINE 3 may land first, before walls.json has them. The height function is an input, yet LINE 3 asks for B-splines "over the nine nearest cells" and lists the four-cell reading as its own mutant. The prototype exports `heightAt` from course.ts and both commit.ts and growth/mainRoads.ts call it. Neither entry says that M0-c-04 takes it from here; it could build its own.
*Change:* the five numbers are inputs; `heightAt` is an export of course.ts, named here and in M0-c-04 S9 LINE 5.

**12. The seam with M0-c-04 S9 LINE 5 does not fit.** READ, RUN for the last point.
- Two owners of the gates' places. `layCourse` returns "one new point a street"; M0-c-04 "takes the crossings again on the line it returns".
- `laid` needs the line, the edge and "the crossings", which here are the crossings of WATER. M0-c-04 hands on "the line, those crossings and the edge", and there "those crossings" are the crossings of ROADS. Nobody hands on the water ones.
- The laid line must hold the exact point where `placeGateVertices` puts each gate, or the trace refuses it. The prototype swaps the point in twice (mainRoads.ts, boundary.ts). No entry says who does.
- M0-c-04 takes the line only when "every street crosses it exactly once". This entry has no such rule for the first wall, and relief-3000 10 is laid with a street through it off its gate. Under M0-c-04's rule relief-3000 3's second wall (one crossing too many in the prototype's log) would fall back: "0 of 160 fell back" was measured without the rule.
- LINE 4's new text says that undoing the trace when its strips are refused is, for later walls, "M0-c-04 S9's to write". That entry's LINE 5 does not have it.
- "Traced as today" there against "as LINE 5 leaves the trace" here.
*Change:* one paragraph, the same in both entries.

**13. The seam with M0-c-01 S9 LINE 3 lacks one number.** READ.
That line refuses a point farther from its route than "the stated distance"; this LINE 4 says "a gate lies too far from its route". Neither states it. README says 60 cm, and in the prototype that holds for later walls only: the first wall has no limit.
*Change:* write the number in both.

**14. Taking the rung 'reoffset' away touches two files no seam names.** READ.
`packages/layout/src/pipeline/base.ts` (`ladder: ... 'reoffset'`, M0-x-04's) and `packages/layout/src/growth/mainRoads.ts` (S5's `ladder`, M0-c-04's) declare it. The entry names only packages/testkit/src/ladders/. M0-c-04 S9 does not mention it.
`packages/layout/src/growth/boundary.ts` (M0-c-04's) also carries the option `costField`, in two option types and two calls: LINE 5's "where nothing outside the item hands one in" is thus not met, and the entry should say what that file does.

**15. LINE 6: there is a third place, and one of its sentences would break the strips.** READ.
`simplifyInBand` (trace.ts, `if (!s.ok) return null;`) reads any refusal of the kernel's `simplify` as "no result". One caller then goes on with the unsimplified union, the other records `skipped`. LINE 5 keeps this function. The wrapped kernel of the PINS will not show it unless `simplify` is wrapped as well.
"Only strips' two empty sides are 'collapsed'": today it is EITHER side empty (`inner.length === 0 || outer.length === 0`). Built as "both", a small ring with no inner line goes on without one.
*Change:* name the third place and rule on it; write "either side empty".

**16. LINES 4 and 5 speak of an unwalled stage that is traced; the code has none.** READ.
`traceStep`: "unwalled — no trace". For the first stage `traceWithStrips` always traces and never asks whether the stage is walled; docs/ARCHITECTURE.md §4.2 S3 (9) (a) gives an unwalled stage no wall at all. So "an unwalled stage is traced as today" is a branch for a case that does not exist, on an UNROUNDED edge (M0-c-01 S9: no reach for an unwalled first stage), which is just where LINE 5 says four seeds are refused.
*Change:* drop the unwalled case, or say who reaches it. The reduced trace then serves the fallback and direct callers (testkit's ladder fixtures, the tests).

**17. A bar of the brief is dropped without a word.** READ, RUN.
The brief's LINE 3 (b): "no place beyond 5 m". LINE 4's bars keep the 1 % and the 3 % only. The figures break it (8.2 m; 10.6 m in finding 1).
*Change:* keep the bar and list the exceptions, or say that it is given up and why.

**18. The owner's rule that no other point stands within 12 m of a bank point (J858) has no step that keeps it.** RUN.
P4 pins it for one case. On finished walls it is broken twice: river 303's second wall (a point 0.28 m from the bank) and relief-60 15's second wall (10.5 m). In the laid line both are 17 m or more away, so the insertion adds them. In `layCourse` itself a gate 5 m from a crossing ends 11.6 m from the bank; the random towns gave two gates at 9.0 and 11.2 m.
*Change:* say whether it binds gates, and measure it on the finished wall in LINE 4's bars.

**19. The design's shortest side, 20 m (§4.4 S5a *Trace* (3)), is lost silently.** RUN.
23 sides of the laid lines are shorter than 20 m, the shortest 2.8 m. The course checks neither the 20 m nor the 100 degrees; one random town had an inside angle of 99. README section 8 (3) says only that the simplification no longer runs.
*Change:* say in the design's new sentence what holds in its place.

**20. Smaller.**
- LINE 5's condition ("nothing of this line may land before the rounded edge and LINE 4") is plain enough. It is a sentence, though, not a test: list the four seeds (relief-60 `default` 1, `coarse` 1, 44, 67) as pins that commit after the merged round. READ.
- LINE 3 lands in the dark, but `layCourse` becomes an index export only in LINE 5. Say that M0-c-01 and M0-c-04 import the file itself, or move the export to LINE 3. READ.
- P4's "within 2 % of the shortest that the 40 m slides allow" needs the test to find that shortest itself; say how. READ.

## Tried and not refuted
- The bars by my own code over all 80 towns agree with the entry to 0.01: no outward corner over 60 degrees; median turning 1.55, 1.66, 1.77, 1.07; 16 outward road gates of 1 200 and 3 water gates of 38, the same ones by name and degree; nudge figures 0.00, 0.00, 0.19 and 0.05 % as the probe defines them. RUN. The one street off a gate I took from the probe's own count.
- P3: gates on tips of 25, 40 and 60 degrees end at 0.9, 2.9 and 8.1 degrees outward, on their street. Streets meeting the wall at 60 to 8 degrees: laid, on their street. RUN.
- P4: rivers crossed at a slant come out 30.2 m wide where 34.6 and 45.4 m are laid without the slide; that mutant dies. P5: a gate 28 m from a crossing has no point between. P7: without the second laying, seed 42's second wall gives "wet side"; that mutant dies. P8: the input was unchanged in every made case. RUN.
- No gates, one gate, two gates 10 m and 1 m apart, eight gates 50 m apart: laid, within the band. Rings of 60 to 200 m radius: laid, but at 60 and 90 m their gates turn outward by 30 and 13 degrees, unreported (finding 7). Rings of 20 and 40 m with two gates answer `why`. RUN.
- In 250 random towns nothing threw or looped, every gate was on the line and every crossing was one side. RUN.
- `Math.atan2` can be replaced: the kernel's dmath has `atan2`. rungs.ts makes six calls, five of them in `reoffset`. READ.
- The entry names nothing from research/, captures/ or reference/, and its only unfilled mark is @HARDRUN@. READ.

## Not checked
- The hard seeds (@HARDRUN@), the whole-town figures of today's trace, the times, S6 and S8.
- LINES 1 and 2: the 3 cm, the 30-degree corner and the overlay count were not built or run.
- LINE 6's twelve fixtures were counted, not run.
- That 24 tests go red, and that four seeds are refused on the unrounded edge: taken from the README.
- Whether my mutants "without the cap" and "without the turn's price" behave on real edges as on the made ones.
- Finding 1 on more than the 24 walls named there; relief-60 15, the worst wall of the entry's own list, ran out of my two minutes.
