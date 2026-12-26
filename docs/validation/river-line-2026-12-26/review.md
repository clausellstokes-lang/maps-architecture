# Review of spec-M0-e-02-S7.json (the refuter)

Work was done in copies: /home/user/maps-scratch/refute-plat (prototype) and refute-base (base). Scripts and outputs are in
/home/user/maps-scratch/waves/hx-refute. The mutants were switched by a global in the copy. "The 984 runs" are ten hand
fixtures at TOWN, CITY and METROPOLIS, both cells, four bearings, mouth none and estuary, two tributaries, seeds 1 and 2,
plus relief-60 at TOWN and CITY, seeds 1 to 6 (diff.test.ts, cmpd.py). "The 14 towns" are t.txt there.

## Changes asked for

**1. MUST — LINE 2: the limit as built lets a width FALL where the river crosses the map's edge.**
`limitGrowth` (prototype, hydro/strategy.ts) skips each vertex off the map (`if (!sees(v)) continue`), so a vertex on the map
is raised and the next one, off it, is not. Hand profile, 13 vertices 10 m apart, eased to
`2500,2750,3000,3250,3500,3750,4000,…`; only vertex 0 on the map gives `3077,2750,3000,…`: the river narrows downstream by
3.3 m. With vertices 0 and 1 on the map: `3077,3077,3000,…`. This breaks the line's own "the order downstream holds" and
O1 (b). None of the 984 runs hit it, so only a named pin will.
Text: replace "if the width 60 m downstream of a vertex on the map is over 1.5 times the vertex's own, the profile is raised
upstream until it is at most 1.3 times" by "if at any vertex on the map the width 60 m downstream is over 1.5 times the
vertex's own, the whole profile, off the map too, is raised from its end up until no width 60 m downstream is over 1.3 times
a vertex's own. The map decides only whether the limit acts, never which vertices are raised." Add the pin: "the profile above
with only its first vertex on the map: no width falls", and the mutant: "vertices off the map skipped in the raise".
The trial's figures for this line were made with the old form; re-measure or say so.

**2. MUST — LINE 2: the mutant "the limit after the estuary" is killed by no named pin.**
With that mutant widths.test.ts has the same single red as the prototype without it (the test the line re-makes, which has no
mouth), its two estuary tests stay green, and the 14 towns are byte-equal (no town of the trial has a mouth). The hand pins call the
function alone and cannot see the order.
Text: add the pin "widthProfile with a mouth: widths growing 30 m to 45 m over the first 60 m of the last 400 m come out as the
limited profile times the estuary's factor". By hand: limited `3000 … 4500`, with the factor `3000 … 5513`, 1.84 times, which the
mutant would raise. Say also: "at a mouth the estuary's own widening comes on top and may pass 1.6; that is lawful".

**3. MUST — LINE 3: the mutant "the level raised for the whole line" lives under the named pin.**
Share of the bank within 3 degrees of the eight directions (own reading of the ring, m-none, m-whole, m-bed, m-base):

| town | prototype | whole line | bed's place left out | base |
|---|---|---|---|---|
| relief-60 13 | 0.14 | 0.15 | 0.72 | 0.73 |
| relief-3000 8 | 0.26 | 0.61 | 0.61 | 0.63 |
| relief-3000 25 | 0.27 | 0.58 | 0.22 | 0.58 |

Text: add to the pins "relief-3000 seed 8: under 0.4 of its bank within 3 degrees of the eight directions". Keep
relief-60 seed 13; it kills the mutant of the bed's place.

**4. MUST — LINE 3: the pin "a line whose every ordinary knot fails returns today's course" does not reach the fallback.**
The back-off itself ends on the cells' centres, so such a line gives today's course from inside the redrawing. In the 984 runs
274 last tries on lines with 400 m or more on the map were read: in none did the redrawing fail while today's course fitted. On the 14 towns the mutant "the
fallback refused" changes no byte. The mutant does die, but elsewhere: in river.test.ts 're-trace at its limit
(rung 2) …' goes red, a test the line does not name (my mutant also refuses the lines under 400 m).
Text: replace that pin by two: "a line with under 400 m on the map returns today's course byte for byte (this kills 'the
fallback refused')" and "with the limit of redrawings handed in as 1 to a file-level function, a line that needs more returns
today's course byte for byte, and draws once". The second also makes "no redrawing past the limit" testable; as written no
test can count redrawings.

**5. MUST — LINE 1: the mutant "the fits test always true" is not killed inside runRivers.**
With both checks of the closure in `easedCourse` off, all 91 moved towns are byte-equal (w-fits against w-none), and no
place is left uneased in any of them. A hand course given to the easing with a test's own `fits` proves the easing, not the
closure that runRivers passes. If the closure is wrong, `settled` cuts the river back silently.
Text: pin (c) becomes "through the file-level function runRivers itself calls, with a terrain on which the eased course passes
the cap (and one on which it touches itself): the course comes back as the same array; in the easing alone the place is counted
as left". Name the two mutants: the cap's check out, the touch's check out.

**6. MUST — LINE 1, pin (d) must name its town.** Turn over arms of 12 m at the ends of the stretches, largest within 15 m:
seed 13 (the only town the line names for (a)): before 8, prototype 8, fade out 15, that is plus 7, so the mutant LIVES under "plus 10".
relief-60 seed 3: before 11, prototype 21, fade out 36. river 17: 9, 13, 24. river 1: 4, 7, 15.
Text: "(d) on the river towns of seeds 1 and 17 …". Do not use relief-60 seed 3 at 10 degrees: the prototype itself stands at the limit there.

**7. MUST — LINE 1, pin (e) cannot be built as written.** runRivers takes no course and the API is frozen, so there is no "run
handed the eased course".
Text: "(e) the final flowDir, flatRank and flowAccum of runRivers equal those the test makes itself: hydrology on the raster
before, recomputeCorridors on the delivered course's corridor, accumulate". The filledCm mutant is confirmed: relief-60 seed 3 throws
"accumulate: 2 cells lie on a drainage cycle", and four other towns move without a throw. Leaving out flowDir moves five towns. Leaving out
flatRank or flowAccum changes nothing on the 14 towns: keep the copies, but do not list them as mutants.

**8. MUST — the towns named in the pins are not what the item's test support gives.** packages/site/test/hydro/support.ts:54 keys the
town by `entityKey(seedKey(seed), [0, 0], …)`; the runner keys it by `mintTownRoot(seedKey).entityKey` (layout/src/pipeline/base.ts:523).
siteContext(13) gives another river: it enters at (-4000, 206) m, the town's at (-4000, 0) m. A site test may not import @plat/layout
(stage.test.ts:246). With the minted key, `baseTerrain` and size `{rung: 'CITY', aspect: 1}`, the courses of river 13, relief-60 13 and
relief-60 3 equal the towns' vertex for vertex (zprobe2.test.ts); water/hardening-s4.test.ts:118 already does this.
Text, once in the session clause: "a town 'of seed n' in a pin is built in packages/site/test with the town root's minted key
(mintTownRoot(seedKey(n)).entityKey, as water/hardening-s4.test.ts:118), baseTerrain and RIVER_BLUEPRINT's request restated, not
with support.ts's siteContext(n), which gives another river."

**9. MUST — LINE 3 moves tributaries that did not fail; the line does not say so.** The river and its tributaries draw from one stream
(strategy.ts, `streamOf`). Knots at scale ¼ can ask for more ordinals than the re-traces did. 16 of the 984 runs draw more numbers
(ridge/TOWN/false/0/none/1: 150 to 160; r60/CITY/none/1: 1268 to 1470). On the base with ONLY the extra draws added and thrown away,
48 tributaries move, no main river does, and some then end elsewhere (basin/CITY/false/18000/none/2). It happens also when the
redrawing is not used.
Text: either "the ordinals past those the re-traces drew are read from a copy, so that the stream stands where it stood", or add to the
declared shift: "a tributary after a river whose last try ran may move, because the last try can draw more numbers from their shared
stream; no town of the trial has a tributary".

**10. MUST — LINE 1 does not name what stays.** The trial still has 2 places in 2 of 172 towns (p6.json): relief-60c seed 12 near
(-204, -461) m, 90 degrees, and relief-60 seed 43 near (1833, 1720) m, 91 degrees. The row asks for none "or named with its cause".
The README gives the cause: the course's own reading there is just under 90 degrees. The line itself is silent.
Text: add these two places, with their causes, to MEASURED, and "a checker finds no others on the 300 towns".

**11. SHOULD — the entry says less than the README on what is lost.** README.md came while I worked, so the cite now stands. It says that
river 51 loses its only bridge and that eight rivers without a counted fault move. LINE 1's "Census" names neither.
Text: add "river 51's one bridge goes, because the road no longer meets the river; eight rivers without a counted fault move (README)".

**12. MUST — the declared reds are not whole.** Section D asks that the list be copied into the clause. Q296, Q295, Q332, Q346 and Q329 do not
occur in the entry (grep -c gives 0 for each). Copy them, with the clause on ladder.test.ts, ladderfuzz.test.ts and derived.test.ts at
seed 279049297, and the Q211 test.

**13. SHOULD — LINE 1: say what is out of it.** Only the main river is eased. With two tributaries on relief-60 (CITY, seeds 1 to 8) the
prototype leaves a point on a tributary's bank at seeds 4 and 8, and on 18 tributaries of the small fixtures. No town has a tributary today.
Text: "a tributary's course is not eased in this round, nor a degraded river's; the notes say so."

**14. SHOULD — LINE 1: say what the control knots are after the easing.** They stay the trace's and no longer lie on the course.
Readers in src: strategy.ts:630 and water/polygons.ts:99 (the mouth's split, nearest point on the course, which still works). If a builder
puts the eased course in the plan but not in the trace, `course === p.trace.course` fails and `knotsUpTo` treats the river as cut short.
Text: "the trace carries the eased course too, so the body's controls are the trace's knots, unchanged".

**15. SHOULD — LINE 1: the 60-degree mutant.** "A town without a fault" must be one the mutant moves. seed 2 is not moved; relief-3000c
seed 2 is, and has no fault of 13v. Name it.

**16. SHOULD — LINE 3: the count.** On the 60 m relief I read 1 to 4 redrawings after the first (five towns), on the 3 000 m relief 33 to 63.
"One to ten" is true but loose; give the 33 to 63, since the limit is 160.

## Tried and not broken

- The counts of the trial: 105 places in 65 of 172 towns, 19 of 240, 9 of 142, 91 moved; all 105 on the inner bank at 0.98 to 1.11
  half-widths; none at an end. After the prototype 2, 0 and 0. No town lost its core or its fit. River 13's point is at (-161, -492) m, 128 degrees.
- The 984 runs: no throw, no refusal, no drainage cycle, no change of fit, core, outfall, join or attempt, no cut past the cap, no
  width that falls. One bed rises (gully, METROPOLIS, a tributary), on the base too.
- The base has 22 places that widen by more than 1.6 times in 60 m in these runs, the prototype none, estuaries included.
- Tests of the item, PLAT_FUZZ_RUNS=10: strategy and pipeline green; so is surface; red are exactly the four the lines name
  (widths 1, river 1, relief-bar 2). The type check of packages/site on the prototype gives no error.
- The mutants killed as claimed: filledCm left out, the bed's place left out, 60 degrees, the single constant 1.5 and the raise from the
  uneased profile (both move three of the 14 towns).
- No file outside packages/site/src/hydro and test/hydro is needed for the change. No new second site beyond the tributaries (13).
- Not run: the tests of packages/layout and bench on the moved rivers.
