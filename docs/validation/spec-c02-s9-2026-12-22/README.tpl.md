# M0-c-02 S9: the wall laid on the rounded edge (child FQ, 2026-12-23)

**One function lays the whole wall, and every town tried builds with it.** @N@ towns at CITY, @W@ walls: no sharp outward corner on the four main sets, @GOUTS@ road gates of @GATES@ and @WOUTS@ of @WGATES@ water gates still turn outward by more than 10 degrees (each named in section 4),
and moving the edge by a centimetre moves @NUDGE@ of a wall by more than 35.6 cm (today 4 %). No town of the main list was refused and no wall fell back; one tiny town is refused by its strips until LINE 4's way back is built (section 2).
The pull, the re-offset and every retry of today's repair can go.

Measured on 0164e91a with M0-c-02 S7, M0-a-08 S6's engine and S8's prototypes, on child FR's edge at `wip/child-river-towns` 7765fce2 (150 m), exact strips, the slim fallback of LINE 5. S1 to S5; S6 and S8 were handed nothing. Rivers as they are before M0-e-03 S7 (Q261).

| file | what it is |
|---|---|
| `spec-M0-c-02-S9.json`, `round-c02-s9.json`, `make-round.py` | the entry, its source, what writes it |
| `review.md` | the refuter's changes and what became of each |
| `pictures/` | flat 101 and river 303, today and new |
| `evidence/` | every wall's figures, the exceptions, the item's tests |
| `line5/` | `course.ts` (the prototype), `prototype.diff`, the probes, `fixtures/refused-repairs.jsonl` |
| `old-edge/` | the first entry, for today's edge: its README, evidence and pictures. **Superseded**; quoted here only where said |

## 1. What it does
The wall's points stand at most 70 m apart, straight between them. A point moves off the edge only where higher ground is worth the turn it causes. A gate is no corner: it stands where its street cuts the straight side between its two neighbours. A river is crossed by one straight chord whose ends slide up to 40 m along the banks. The entry's LINE 3 gives the costs.

## 2. The figures

| both walls | flat (23) | river (23) | relief-60 (15) | relief-3000 (15) |
|---|---|---|---|---|
@TABLE@
| *today's trace on the same edge:* corners over 60° | 0 | 92 | 55 | 207 |
| turning | 1.86 | 3.25 | 3.25 | 2.91 |
| road gates outward over 10° | 320 | 230 | 144 | 224 |
| streets through the wall off a gate | 0 | 0 | 4 | 112 |

"Today's trace" was run on FR's earlier commit 3f3272df; its first-wall figures did not change since. Beside these four sets: relief-60 `coarse` 91, 239, 242 and `default` 42, the hard seeds (@HARD@).
**Small towns**: walled land of 20 and 60 ha, 8 towns each: all laid, no corner, no fallback (on FR's b0e00ec3). **A frame the town fills** (240 ha, flat 1 to 16), FR's request: @F240@.
**A gate's floor** (N-78, N-79), read on the committed chain at 5, 15 and 70 m of arc: 145 degrees at the least over 1 200 road gates; the bar is 100.
**The small river frame** (30 ha, 6 ha walled), seeds 1 to 20: seed 6, refused at S5 today, builds. **Seed 1 is refused by the strips** though it builds today: its road runs along the outside of the wall within the strip. The plain trace on the same edge builds it, so LINE 4 makes the strips' refusal lead there; **that way back is not in the prototype**. The other 18 build, and so do 8 flat and 8 relief-60 towns of that size.
**FR's three hard towns**: relief-60 `coarse` 197, `default` 156 and `default` 12 (900 ha, 30 ha walled) build; two of them are refused under today's trace.
**High ground.** What the turn's price costs: on relief-60 the walls stand @UP60@ m above the edge at the median against 0.40 with today's pull; on relief-3000 @UP3000@ m against 127, where the old pull simply climbed the cone. The share on a crest rises (relief-60 @CREST@).
**Time.** Level with today's trace on the same edge (S3 and S5, eight pairs, −21 to +16 %, taken before the last changes to the solver); one laying about half a second, 1.4 s at most, four processes at a time.

## 3. Steadiness, and what made it
Three causes, each found by a run:
1. **Heights read between four cells** have a kink at each cell's edge. Quadratic B-splines over nine cells cured it.
2. **The solver stopped early.** The test that accepts a step summed the points' own costs, which counts a turn three times and a height twice, so it was not the function whose slope the step followed; it refused good steps and stopped up to 10 m from the best line. Each term counted once: relief-3000 7, 8 and 15 went from 10.6, 7.6 and 2.2 m to under 1 cm.
3. **Whole steps of a crossing's slide** (2 m) jumped; the slide ends in steps down to 3 cm.

What is left: @RESIDUE@ The earlier "seven of 128 walls" jumps were on today's edge and came from the last thinning and from loops cut in one draw and not in another; the course does neither. No choice here hangs on a running count.

## 4. The four leftovers, and the exceptions by name
1. **The two walls without a line.** Relief-60 1: a gate judged 11 cm off its road against a tolerance of 5 cm; 60 cm now. Relief-60 42: the slid end of a crossing stood round a corner of the bank, so the side beside it lay over water; that course is laid once more without the slide. Both build. It was a refusal in disguise.
2. **Water gates.** 32, 28 and 14 degrees came from a wall point squeezed in between the bank and a road gate or a second crossing. Without it 12.4, 9.4 and 10.3. Left: @WEXC@
3. **Steadiness**: section 3.
4. **The cone's streets.** @OFFEXC@ There the road runs along the contour, so nearly along the wall, or doubles back at it: no straight side meets it cleanly. Not cured; the gate keeps its place and is reported.

**Road gates still outward over 10 degrees**: @GEXC@
**Slanting crossings**: a chord is as short as 40 m of slide allow, not always square: river 303's upper crossing is 87 m long. A longer slide would square it and would carry the wall further from the edge than its band.

## 5. What goes (LINE 5)
- On the rounded edge with the pull off and nothing else changed, today's trace laid 159 of 160 walls and, in the 116 counted, used no rung and no retry. With the course no wall needs that trace at all; it stays for unwalled stages and as the reported fallback.
- So go: the pull, `untangle`, the re-offset, all retries, the old LINE 3 of this entry (the division by parts) and S8's LINE 3 (a third base).
- **S8 beside this round**: its LINES 1 and 2 (the chord and the bank walk) stay needed, `layCourse` calls that code. Its LINES 3 and 6 held no town in these runs. Its LINE 8 (the guard on setback lines) is not touched.
- **The item's tests** under the slim fallback: @TESTS@ `evidence/tests.txt` names them.

## 6. The strips on the exact engine (LINE 2)
In all runs of section 2. Before that, 106 whole towns at the test size on today's edge, none refused.

## 7. Refusals in their own words (LINE 6)
12 repairs in 11 of 132 stored walls say 'empty' today. All 12 are the overlay's "insert: no route … keeps clearance". The exact engine's union holds on every one. They are the fixtures. 'collapsed' never occurred.

## 8. Sentences for docs/ARCHITECTURE.md (drafted)
- **§4.2 S3 (9) and §4.4 S5a *Trace* (2):** "The wall is laid on the stage's rounded edge by one course: points at most 70 m apart, straight between them, each up to 38 m off the edge where the ground's gain outweighs the turn it causes. A gate is no point of the shape: it stands where its street cuts the straight side between its neighbours, and slides along its street to do so. Water is crossed by one straight chord between two bank points, each slid at most 40 m along its bank to the shortest chord. Over 70 m arms neither a gate nor a crossing turns outward by more than 10°, except where the river bends without a straight chord, the band ends or the street runs along the wall: reported."
- **§4.4 S5a *Trace* (3):** "The smoothing and the simplification serve only a stage whose course does not hold; that stage is traced on its edge and reported."
- **§5.2 F-WALL, *Trace*:** "re-offset with a larger radius → topology-preserving union-simplify" becomes "topology-preserving union-simplify (`booleans`, exact, §3.7)".

## 9. Corrections to what I reported before
- The three outward water gates turned 14, 28 and 32 degrees, not "28 to 32".
- Relief-60 `coarse` 91's second wall also kept sharp corners, not only the two fallback walls. @COARSE@
- FR's 53 cm check, the gate's floor and "a gate is a vertex of the outline" speak of the slice before the slide.

## 10. Questions, with what I recommend
1. **May LINES 1 and 3 land first, dark?** Yes: FR's two legs call `layCourse`.
2. **Where do the five numbers live?** walls.json `trace` (M0-s-02), laid by the session before the merged round.
3. **Who hands S4 the moved gates?** S3's commit returns the slice, pipeline/base.ts passes it on: a one-line seam (M0-x-04).
4. **The walls move far**, most where today's edge ran out along a road or a river (river 303: a tongue some 600 m long is gone), and FR's change of the draws moves the gates as well. The owner saw the rounded line on two towns, not on hills.

## 11. Not checked
Castles, cliffs and islands (M0 has none); S6 and S8 on the new walls; the 4 000-town census (LINE 4 asks it of the builder); towers; fuzzed inputs to `layCourse`; the item's tests on `laid` itself, which has none yet.
