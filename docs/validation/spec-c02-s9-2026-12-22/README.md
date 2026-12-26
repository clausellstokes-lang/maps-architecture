# M0-c-02 S9 and S10: the wall laid on the rounded edge (child FQ, 2026-12-23)

> **STATE 07:00Z. S9 (the function) is bound and being built; `amend-s9.json` changes 21 places of it. S10 (the switch) is `spec-M0-c-02-S10.json`. Section 0 is the state of today; sections 1 to 11 describe the form as it stood at 05:00Z, and where a figure differs section 0 holds.**

## 0. After the parent's second letter
80 CITY towns, 160 walls, on FR's 7765fce2, exact strips, the amended function. Every wall: `evidence/walls-amended.txt`.

| | first form | amended |
|---|---|---|
| road gates outward over 10 degrees, of 1 200 | 16 | 1 |
| water gates outward over 10 degrees, second walls only, of 38 | 3 | 2 |
| water gates outward, both walls, of 68 | not counted | 3 |
| streets through a wall off a gate | 1 | 0 |
| gates that keep their old place because their street misses the side | 4 | 0 |
| one centimetre on every edge point: farthest place, four main sets | 10.6 m | 0.31 m |
| the same, the coarse towns beside them | 28.4 m | 1.0 m |
| refused, fallen back | 0, 0 | 0, 0 |

**The causes, each from a run.**
- *Gates* (12 of 16): the gate stood on a straight side, but the next wall point, where the wall bends, lay 25 to 69 m away, inside the 70 m arm. Cured by points 77 m from a gate and by one point, not two, between a gate and a river.
- *Gates* (the 4 whose street missed): the street meets the wall at about 20 degrees and crosses it past the next point. Cured by centring the gate there and letting it move 120 m.
- *Steps* at rivers (relief-60 15, 156): the slide was refined first and judged afterwards. Every step is lawful now.
- *Steps* against the water (relief-60 1, 42): the best line touched the bank and rounding decided. 50 cm of clearance now.
- *Step* of 28.4 m (`coarse` 242): two corners of the edge equally far from a side; it is halved at the middle now.
- *Step* of 10.6 m (relief-3000 7): it hung on whether gate 1's street met its side; gone with the centring.
- *The point 0.28 m from a bank* (river 303): the slid bank point stood 28 cm from a corner of the shore, and the insertion merges only within 25 cm. The end takes the corner now; the next wall point stands 36 m off.

**What is left** is named in S10's LINE 3. **The way back** (S10 LINE 3) is in the prototype: trace and strips in one kernel batch. With the first form small frame 1 took it and built; with the amended one it was taken in none of 124 towns.

**The six refused towns of the parent's third letter all build**, both walls by the course, nothing fallen back:

| town | reasons left in the lists |
|---|---|
| relief-60 `coarse` 305 | none |
| relief-60 `coarse` 330 | wall 1: gate 3 keeps its place (its street crosses the wall too far off); a water gate 11.5 degrees outward |
| relief-3000 307, `default` and `coarse` | none |
| relief-60 `coarse` 307 | wall 2: a water gate 10.4 |
| relief-60 `coarse` 343 | wall 2: a water gate 13.0 |

**A correction.** Until 07:00Z I counted water gates on second walls only, because the probe read S4's list, which drops the first wall's. Both walls hold 68; river 20's first wall is the third that turns outward (25.3 degrees).

**The refuter of S10** (`review-s10.md`): 16 findings, all accepted and folded into S10; none was run again, for none changes the function. The way back stood every attack.

**The hard seeds on the amended function:** s5seeds 15 of 15, s3seeds 122 of 122, q173sites 8 of 8; the one red pin expects relief-60 42 to be refused, and it builds.

**Not checked in the amended form:** the reduced trace alone (it does not change), the times, S6 and S8.

**One function lays the whole wall, and all 80 CITY towns build with it.** 80 towns at CITY, 160 walls: no sharp outward corner on the four main sets, 16 road gates of 1 200 and 3 of 38 water gates still turn outward by more than 10 degrees (each named in section 4),
and moving every point of the edge by a centimetre moves 0.10 % of a wall by more than 35.6 cm (today 4 %). No town of the main list was refused and no wall fell back; one tiny town is refused by its strips until LINE 4's way back is built (section 2).
The pull, the re-offset and every retry of today's repair can go.

Measured on 0164e91a with M0-c-02 S7, M0-a-08 S6's engine and S8's prototypes, on child FR's edge at `wip/child-river-towns` 7765fce2 (150 m), exact strips, the slim fallback of LINE 5. S1 to S5; S6 and S8 were handed nothing. Rivers as they are before M0-e-03 S7 (Q261).

| file | what it is |
|---|---|
| `spec-M0-c-02-S9.json`, `round-c02-s9.json` | the function, built in the dark (LINES 1 and 2) |
| `spec-M0-c-02-S10.json`, `round-c02-s10.json` | the switch: old LINES 1, 2, 4, 5, 6, now 1 to 5 |
| `make-rounds.py` | writes both; this README speaks of the lines by their OLD numbers |
| `review.md` | the refuter's changes and what became of each |
| `pictures/` | flat 101 and river 303, today and new |
| `evidence/` | every wall's figures, the exceptions, the item's tests |
| `line5/` | `course.ts` (the prototype), `prototype.diff`, the probes, `fixtures/refused-repairs.jsonl` |
| `old-edge/` | the first entry, for today's edge: its README, evidence and pictures. **Superseded**; quoted here only where said |

## 1. What it does
The wall's points stand at most 70 m apart, straight between them. A point moves off the edge only where higher ground is worth the turn it causes. A gate is no corner: it stands where its street cuts the straight side between its two neighbours. A river is crossed by one straight chord whose ends slide up to 40 m along the banks. The entry's LINE 3 gives the costs.

## 2. The figures

| both walls | flat (23) | river (23) | relief-60 (15 and seed 42) | relief-3000 (15) |
|---|---|---|---|---|
| corners over 60° outward | 0 | 0 | 0 | 0 |
| total turning, median (worst) | 1.56 (1.84) | 1.67 (2.12) | 1.77 (2.79) | 1.06 (1.21) |
| road gates outward over 10° | 0 of 345 | 0 of 345 | 4 of 240 | 10 of 225 |
| water gates outward over 10° | none crosses | 0 of 12 | 2 of 18 | none crosses |
| streets through the wall off a gate | 0 | 0 | 0 | 1 |
| every edge point nudged by 1 cm: share beyond 35.6 cm | 0.00 % | 0.00 % | 0.20 % | 0.25 % |
| the worst wall; the farthest place | 0; 0.1 m | 0.2 %; 2.5 m | 3.6 %; 8.2 m | 7.6 %; 10.6 m |
| walls refused or fallen back | 0 of 46 | 0 of 46 | 0 of 32 | 0 of 30 |
| *today's trace on the same edge:* corners over 60° | 0 | 92 | 55 | 207 |
| turning | 1.86 | 3.25 | 3.25 | 2.91 |
| road gates outward over 10° | 320 | 230 | 144 | 224 |
| streets through the wall off a gate | 0 | 0 | 4 | 112 |

"Today's trace" was run on FR's earlier commit 3f3272df; its first-wall figures did not change since. Beside these four sets: relief-60 `coarse` 91, 239, 242 and `default` 42, the hard seeds (with the whole new form on the rounded edge every hard seed that must build does: s5seeds 15 of 15, s3seeds 122 of 122, q173sites 8 of 8 (run before the last three small changes to the course: long sides, gate order, reasons); the one pin that goes red says that relief-60 42 is refused, and it builds).
**Small towns**: walled land of 20 and 60 ha, 8 towns each: all laid, no corner, no fallback (on FR's b0e00ec3). **A frame the town fills** (240 ha, flat 1 to 16), FR's request: 32 walls, all laid, no corner, no gate outward (before the last three small changes).
**A gate's floor** (N-78, N-79), read on the committed chain at 5, 15 and 70 m of arc: 145 degrees at the least over 1 200 road gates; the bar is 100.
**The small river frame** (30 ha, 6 ha walled), seeds 1 to 20: seed 6, refused at S5 today, builds. **Seed 1 is refused by the strips** though it builds today: its road runs along the outside of the wall within the strip. The plain trace on the same edge builds it, so LINE 4 makes the strips' refusal lead there; **that way back is not in the prototype**. The other 18 build, and so do 8 flat and 8 relief-60 towns of that size.
**FR's three hard towns**: relief-60 `coarse` 197, `default` 156 and `default` 12 (900 ha, 30 ha walled) build; two of them are refused under today's trace.
**High ground.** What the turn's price costs: on relief-60 the walls stand 0.14 m above the edge at the median against 0.40 with today's pull; on relief-3000 29 m against 127, where the old pull simply climbed the cone. The share on a crest rises (relief-60 0.12 to 0.15).
**Time.** Level with today's trace on the same edge (S3 and S5, eight pairs, −21 to +16 %, taken before the last changes to the solver); one laying about half a second, 1.4 s at most, four processes at a time.

## 3. Steadiness, and what made it
Three causes, each found by a run:
1. **Heights read between four cells** have a kink at each cell's edge. Quadratic B-splines over nine cells cured it.
2. **The solver stopped early.** The test that accepts a step summed the points' own costs, which counts a turn three times and a height twice, so it was not the function whose slope the step followed; it refused good steps and stopped up to 10 m from the best line. Each term counted once: relief-3000 8 went from 7.6 m to under 2 cm. (7 and 15 did too as long as the gates' own points stood still; with those moved they jump again, see below.)
3. **Whole steps of a crossing's slide** (2 m) jumped; the slide ends in steps down to 3 cm.

What is left: relief-3000 15's first wall, 7.6 % of it and 2.5 m, 3.3 % of the town, and relief-3000 7's first, 1.1 % and 10.6 m (15: a stretch whose length stands at a multiple of 70 m gets one point more or fewer; 7: not traced); relief-60 15's second, 3.6 % and 8.2 m, 2.0 % of the town (a centimetre decides which of two nearly equal chords lies wholly in the water); relief-60 `coarse` 242's first, 0.8 % and 28.4 m at one place (the solver's answer is the same in all draws, so a step after it, most likely the halving of a side); in the hard list relief-60 156's second, 10.4 % and 28.2 m, 6.8 % of the town (not traced). Four walls of the 160 have a place beyond 5 m or a share beyond 3 %. The earlier "seven of 128 walls" jumps were on today's edge and came from the last thinning and from loops cut in one draw and not in another; the course does neither. No choice here hangs on a running count.

## 4. The four leftovers, and the exceptions by name
1. **The two walls without a line.** Relief-60 1: a gate judged 11 cm off its road against a tolerance of 5 cm; 60 cm now. Relief-60 42: the slid end of a crossing stood round a corner of the bank, so the side beside it lay over water; that course is laid once more without the slide. Both build. It was a refusal in disguise.
2. **Water gates.** 32, 28 and 14 degrees came from a wall point squeezed in between the bank and a road gate or a second crossing. Without it 12.4, 9.4 and 10.3. Left: relief-60 13's second wall 12.4 degrees (the band ends), 9's 10.3 (a second crossing 62 m away, inside the 70 m arm), `coarse` 239's 10.6 (not traced).
3. **Steadiness**: section 3.
4. **The cone's streets.** Four gates of three towns' first walls keep their old place: relief-3000 10 (gates 0 and 5), 11 (5), 13 (4); on seed 10 one street also passes the wall once off its gate. There the road runs along the contour, so nearly along the wall, or doubles back at it: no straight side meets it cleanly. Not cured; the gate keeps its place and is reported.

**Road gates still outward over 10 degrees**: relief-3000 (10 of 225): seed 10's first wall 34.9, 16.4 and 10.8 degrees, 11's 23.9, 13's 10.7, 5's 11.0, 8's 10.4 twice, 15's second wall 10.5 and 10.2; relief-60 `default` (4 of 240): 1's second wall 16.4, 15's first 12.7, 42's second 11.9 and 10.3; relief-60 `coarse` (2 of 45): 239's first 24.4 and second 15.3. Four of these ten (10's first two, 11's and 13's) are streets that meet no straight side; the others were not traced one by one.
**Slanting crossings**: a chord is as short as 40 m of slide allow, not always square: river 303's upper crossing is 87 m long. A longer slide would square it and would carry the wall further from the edge than its band.

## 5. What goes (LINE 5)
- The trace LINE 5 leaves, alone and with the course off: 80 of 80 CITY towns, the hard seeds `coarse` 1, 44 and 67, and 20 of 20 small river frames are laid; refused are only relief-60 `default` 156 and `coarse` 197 ('crosses the core' at S5), and the course lays both. It stays as the reported fallback and for direct callers.
- So go: the pull, `untangle`, the re-offset, all retries, the old LINE 3 of this entry (the division by parts) and S8's LINE 3 (a third base).
- **S8 beside this round**: its LINES 1 and 2 (the chord and the bank walk) stay needed, `layCourse` calls that code. Its LINES 3 and 6 held no town in these runs. Its LINE 8 (the guard on setback lines) is not touched.
- **The item's tests** under the slim fallback: 24 tests of seven files go red; they state the pull, the re-offset or a line only the pull makes. **On today's unrounded edge four hard seeds are then refused** (relief-60 `default` 1, `coarse` 1, 44, 67), so LINE 5 lands with the rounded edge and the course, never before. `evidence/tests.txt` names them.

## 6. The strips on the exact engine (LINE 2)
In all runs of section 2. Before that, 106 whole towns at the test size on today's edge, none refused.

## 7. Refusals in their own words (LINE 6)
12 repairs in 11 of 132 stored walls say 'empty' today. All 12 are the overlay's "insert: no route … keeps clearance". The exact engine's union holds on every one. They are the fixtures. 'collapsed' never occurred.

## 8. Sentences for docs/ARCHITECTURE.md (drafted)
- **§4.2 S3 (9) and §4.4 S5a *Trace* (2):** "The wall is laid on the stage's rounded edge by one course: points at most 70 m apart along the edge (no side but a crossing over 77 m), straight between them, each up to 38 m off the edge where the ground's gain outweighs the turn it causes. A gate is no point of the shape: it stands where its street cuts the straight side between its neighbours, and slides along its street to do so. Water is crossed by one straight chord between two bank points, each slid at most 40 m along its bank to the shortest chord. Over 70 m arms neither a gate nor a crossing turns outward by more than 10°, except where the river bends without a straight chord, the band ends or the street runs along the wall: reported."
- **§4.4 S5a *Trace* (3):** "The smoothing and the simplification serve only a stage whose course does not hold; that stage is traced on its edge and reported. A course may hold sides under 20 m beside gates and banks."
- **§5.2 F-WALL, *Trace*:** "re-offset with a larger radius → topology-preserving union-simplify" becomes "topology-preserving union-simplify (`booleans`, exact, §3.7)".

## 9. Corrections to what I reported before
- The three outward water gates turned 14, 28 and 32 degrees, not "28 to 32".
- Relief-60 `coarse` 91's second wall also kept sharp corners, not only the two fallback walls. On FR's final edge and with this course it has none.
- FR's 53 cm check, the gate's floor and "a gate is a vertex of the outline" speak of the slice before the slide.

## 9a. The refuter's 20 findings
All accepted. In code and measured again: 4 (long sides cut), 6 (gates in the side's order), 7 (every outward gate reported), 1 (every point nudged), 5 (the reduced trace alone). In the entry's text: 2, 3, 8 to 20. Findings 12 and 13 are one paragraph, the same in FR's two entries (4b067dc1). Left open: 18, the insertion puts a point 0.28 m from a bank (river 303) and 10.5 m (relief-60 15); 19, 24 sides under 20 m, the design's sentence in section 8 no longer promises that length.

## 10. Questions, with what I recommend
0. **`costField` leaves the frozen API** (growth/boundary.ts, no caller found): yes, as a stated exception (J263).
1. **May LINES 1 and 3 land first, dark?** Yes: FR's two legs call `layCourse`.
2. **Where do the five numbers live?** walls.json `trace` (M0-s-02), laid by the session before the merged round.
3. **Who hands S4 the moved gates?** S3's commit returns the slice, pipeline/base.ts passes it on: a one-line seam (M0-x-04).
4. **The walls move far**, most where today's edge ran out along a road or a river (river 303: a tongue some 600 m long is gone), and FR's change of the draws moves the gates as well. The owner saw the rounded line on two towns, not on hills.

## 11. Not checked
The strips' way back (LINE 4): it is not in the prototype. Castles, cliffs and islands (M0 has none); S6 and S8 on the new walls; the 4 000-town census (LINE 4 asks it of the builder); towers; the item's tests on `laid` itself, which has none yet.
