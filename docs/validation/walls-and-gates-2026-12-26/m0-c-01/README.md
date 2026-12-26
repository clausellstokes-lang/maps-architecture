# M0-c-01 S21, the trial: the square, gates and roads by the river (2026-12-26)

**Measured on the build's base eb6b5101** unless a line says 260b53dd8 (the trial's first base). **Prototype** `prototype.patch`: `packages/layout/src/siting/` alone, two new files, applies on both; siting/lattice.ts is not touched (`attachNodesOf` neither). **Text of the round** `../round-c01-s21.json`.
**Read:** 499 towns S1 to S4 (`jobs-all.txt`): CITY 114 river, 71 relief-60, 60 `coarse`, 40 flat, 40 relief-3000; 102 of the small frame (30 ha, 6 ha walled); 72 made sites (S3 alone). It is the ordered sample and 22 bounded cities more. Per town: `base.tsv`, `final.tsv`. Scripts: `s21.mts` runs, `count.py` counts, `draw.py` draws.
**The two bases:** unpatched, flat and the made sites are the same to the byte; 97 of 102 small, 11 of 114 river, 6 of 131 relief-60 and 6 of 40 relief-3000 towns are too. The faults are the same but for one gate's number (relief-60 38) and one pair of near streets (`coarse` 42).

## The count, before and after

| row | before | after |
|---|---|---|
| 1a. Square partly in the water (Q380) | 5 of 325 cities (river 38, 47; relief-60 23, 38; `coarse` 23), 6 of 102 small | 0 and 0 |
| 1b. Main gates with no street to the square | 16 in 8 towns (those five; `coarse` 47, river 11, small 64) | 2: small 64, and relief-3000 34, which is new |
| 2a. Bounded cities with no road over the river (Q377) | 8 of 67 (river 127, 151, 208; relief-60 13, 16, 83; `coarse` 16, 20) | 0 of 67 |
| 2b. Small frame; made sites (Q371) | 11 of 18; 24 of 72 | 9 of 20; 0 of 72 |
| 3. Main streets under 30 m apart for over 25 m (Q382) | off the mountains 4 of 387; relief-3000 25 of 40 | 4 of 387; 28 of 40 |
| the same under 20 m | 3 of 387; 7 of 40 | 3 of 387; 12 of 40 |
| 4. Fewer gates than asked (Q370) | 7 of 285 cities; relief-3000 20 of 40; small 2 of 102 | 2; 0; 1 |
| 5. A road comes back into the stage (Q320, Q350) | river 208; small 386 and 670 no longer | 0 |
| 6. A pond's corner beside a gate (Q309) | 0 of 336 refused | closed |
| Q385, river 110 m wide | 3 of 44 refused | 0 of 44 |

The street measure is the backbone test's (a corner or junction the two share left out). Q382's own 98 of 520 is a wider one.
**76 towns move, each had a fault; the other 423 are the same to the byte at S3 and S4.** All 52 generated ones that move build S1 to S5 patched without a refusal or a failure.

**River CITY 47, the bar's worst case: reached.** Eight gates; the four on the west bank (0, 3, 4, 7) each have a main road to the square, over two bridges inside the wall; the wall still crosses the river twice. West bank inside it: 95 ha with no street of any kind before, 86 ha with 7.1 km after S5. (`1-square.png`)
**River CITY 11** (its gate at 607, 531 m): the square is dry, 184 m off. The street comes to its bridge from the side, S4 refuses that approach and finds no other bridge within its band. It is LINE 2's clause and cured there; `coarse` 47 is the same.

**One town is not mended whole: `coarse` CITY 23.** Its first wall now stays on one bank and every gate has its street, but its second wall takes 57 ha of the far bank with no street, no gate and no bridge. (Before: 17 ha of the kind inside its first wall.) No count of the order asks for it; the map shows it. The other form below has no such town among the six.

## The fault sheet on 21 named towns

`sheet.py` over the towns laid S1 to S6, before and after (`sheet-named-towns.tsv`). It counts the gates of every wall and takes side streets too; the table above counts the first wall's gates and main streets alone. The two are not mixed.

| measure | before | after |
|---|---|---|
| 2a, 2b square in the water or on the bank | 5 towns | 0 |
| 3a gates with no street to the square | 31 in 8 towns (relief-60 38: 7, 23: 6; `coarse` 23: 5, 47: 3; river 38 and 47: 4 each, 11: 1; small 64: 1) | 2 (small 64, relief-3000 34) |
| 4a, 4b river wall without a gate at a bridge, without a road over | 9 towns | 1 (small 1) |
| 8b streets not joined to the square | 7 towns | 0 |
| 2c square under 60 m from the first wall | river 23 (59.2 m), relief-60 23 (47.2) and 47 (26.7), two small | river 23, relief-60 47 and the small as before; relief-60 23 cured (100 m); `coarse` 23 new (22.7 m) |

The fourth full-size town of 2c is `coarse` 38 (11.9 m), read from the wall's ring; it does not move. Not laid: the four relief-3000 towns of the sheet's own 3a, which its table does not name.

## Each cure in plain words

1. **The square** stands 25 m or more from any water, 38 m from a river 100 m wide or wider. One that stands nearer is moved whole, the shortest way, and then keeps 75 m from every bridge site.
2. **A street that S4 would give up at a bridge inside the walls** is laid again with a straight way to the bridge.
3. **A second look for the bridge gate:** six places at the last wall in place of one, any ground outside the walls in place of the quay strip alone, decks up to 150 m off, no way more than 150 m longer than the straight one. (`2-bridge.png`)
4. **One deck in five can be used by no road** (570 of 2 798 on 260b53dd8, `decks.tsv`): it lies between two directions of the lattice. That is all of Q371. The nodes beside the deck a town asks for are laid onto its line.
5. **A pick that would be dropped** gets a new place on the land side, well apart, whose road does not come back into the town. (`3-gates.png`)

## Q385

`moved.mts`, seeds 1 to 60 of river and relief-60 CITY, S1 to S3. The centre was moved as the row's input does it: a deck in the middle half of the frame, one of its ends, a distance straight on from it, up to 150 m aside, all by the seed. A town with no such place keeps its centre and is not counted.
**The row's words and its input differ:** `widthM: 110` is the river's width, not the centre's distance. Both were run.

- **River 110 m wide:** 3 of 44 refused: river 51 and relief-60 25 (`water: the crossing … has no clear chord between its two bank pins`, enceinte/trace.ts:206), relief-60 59 (`band: the trace departs from its boundary by more than 4000 cm`, trace.ts:231). Cause: the square stands under 38 m from the bank, so the river may not bound the town and the wall is led over 110 m of water. It is not Q366. Cure 1's 38 m remove it: 0 of 44. At 25 m two would stay.
- **Centre 110 m from the river as it is:** 1 of 42 refused, before and after: relief-60 44, `layStrips: a setback vertex (-250009, -19028) lies beyond the frame` (enceinte/strips.ts:675), by 9 cm. That is Q366. Pins: `moved-pins.json`.

## What was tried and failed (260b53dd8)

- 15 or 25 m from the water and nothing more: 6 and 7 gates of the five cities still have no street. The 75 m from the bridges and cure 2 are what joins them.
- **The other form, 38 m from every water** (260b53dd8, `260b53dd8-other-form-38m.tsv`): counts as good, one gate less asked and standing in four cities, and Q385 cured too. But a river over the town's limit then bounds the town (bank.ts, J896): river 47 stands whole on the east bank with no west half. The bar asks for the west half, so it was not taken. **To rule:** 25 m keeps both banks and the bar, and leaves `coarse` 23; 38 m gives six whole towns on one bank and drops the bar's premise. The choice is one number in `squareClearCm`.
- A second look without a bound: river 127 got a road of 6.5 km round the town and 18 gates in its second wall. Every count was clean; only the picture showed it. (`4-round-the-town.png`)
- New places for a dropped pick without a spacing: gates in clusters on relief-3000. With the spacing alone 6 of 20 stay short.

## Told to others

- **backbone/ (row 3):** the cure is not in siting's routes. Off the mountains siting's courses run too near in 42 towns and S4's folds leave 3 (260b53dd8). On relief-3000 14 of the 25 towns show no such pair in siting's courses, and 34 of 35 pairs lie within 90 m of a gate, where S4 holds the road's corridor.
- **enceinte/ (M0-c-02 S20):** the course slides each gate by itself, so two can end nearer than 100 m: relief-3000 2 of 40 before, 4 after; CITY 34 has 44 m where siting set 115 (`slide.mts`), and by this reader its gate 0 loses its street, though S4 reports it served. Small 64: the wall cuts off a corner of the edge and so the street. Q366 above.
- **growth/:** a bridge that a later wall alone comes to; a later wall that takes the far bank asks for a road over the river (`coarse` 23).

## Rows only read (260b53dd8)

- **Q309, closed.** A pond's corner 10 to 24 cm beside each gate's road, small sites 1 to 14 (`ponds.mts`): S3 lays 336 of 336. In 97 a side of the edge still passes within 26 cm; the wall never comes nearer than 2.4 m. The closing check's own hand ponds were not at hand.
- **Q315, the cause is plain; no line.** Flat, 24 seeds: at 30 ha walled 16 towns, at 58 ha 11 have no side street in stage 1. All 27 have a first stage under 20 ha; from 21 to 28 ha 1 to 3 stand, at 30 ha 2 to 7, at 58 ha 14 to 22. Two walls leave a first stage too small for the step: for M1's TOWN rung.
- **Q322, open.** No gate of the sample falls because two roads share a bridge.
- **Q323, closed for siting** at CITY off the mountains: none of 285 has two gates under 100 m (least 105). What is nearer comes from the wall's course.

## Not done, not verified

- **Tests:** on 260b53dd8 the build, the typecheck of the whole tree and the lint of siting/ passed (typecheck and lint of layout again on the last patch). `test/siting` whole on the build's base, full strength, seed 20261226, 429 tests: unpatched 93 red, patched the same 93 and 6 more (`siting-reds.tsv`): four by the moved square, two by cure 2; the round's text names them. No red goes away.
- relief-60 44 and `coarse` 44 stay two and one gate short: their land side lies between two rivers. Nine small towns have no bridge: no deck in reach, or the 550 m map ends before the far bank. Small 47, whose square moves: S4 gives up gate 1's road outside the wall; it did not before.
- Of the mutants in the round's text only those the trial itself met were run; the five test files are not written.
- Only `test/siting` was run, not the five other folders, and no S6 or S8. S3 of the moved towns charges 1.7 times the nodes it did.

## After the trial: the text held against the code

Mended in `prototype.patch` and in the round's text: (1) where no place keeps every distance, the square goes to the nearest that keeps from the water, else to the nearest dry one, before it stays as drawn (`dryprobe.mts`: a strip 80 m wide between two rivers; the first patch left it in the river); (2) the threading of a deck never moves an attach node or a reserved node of the square; (3) the search for dry ground reads the near shores alone: S3 of `coarse` 23 takes 4.7 s where the first patch took 12.9 (base 3.0). Counted again on eb6b5101 with these three: all 499 towns are the first patch's to the byte at S3 and S4, so every figure above holds; lint of siting/ and typecheck of layout pass. `test/siting` was not run again after the mend. LINE 1 does not cure small 64, as an earlier wording of LINE 2 said.
