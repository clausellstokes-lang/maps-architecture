# M — the towns the hunt finds without a map

The hunt (K, L's trial form on `cdfba8c5`, S1 to S6 at CITY, new seeds) had refused five runs of 745 by 2026-12-25 10:05Z (`refused.tsv`): three places, two of them under both river
configurations. "No map at all" is class 1 (J870). What the managing session found by 10:45Z, to be gone on with:

| town | refused at | what is known |
|---|---|---|
| relief-60 `default` 95 | trial form (one wall, 220 ha): S3, the course 'wet side at -89008,7891', then the plain trace 'departs from its boundary by more than 4000 cm on 2 side(s)' | the edge runs along the river for almost half its length and crosses it more than ten times; some twenty of its 139 points stand in the water (`relief-60-95-one-wall-edge-and-river.png`: red the edge, black the gates). The function as BUILT in M0-c-02 S9, handed the very same input, answers 'over water', too (`zz-probe.mts.txt`). OPEN |
| relief-60 `default` 95 | THE BUILT TREE `f526b721` (M0-c-01 S9; two walls, 137.5 ha): S3 `E_SELF_INTERSECT`, 'the trace touches itself …'; before M0-c-01 S9 the town goes through to S5 | THE CAUSE IS FOUND (below) and a cure tried |
| relief-3000 96, `default` and `coarse` | trial form: S4, 'insertChain (op 28): empty' on both courses | `f526b721` lays it through to S5, so the cause lies in the roads' new form or in the one wall. OPEN |
| relief-3000 27, `default` and `coarse` | trial form: S3, `layStrips`, the outer side at the frame's corner, 3 148 m from the trace | Q280's kind; whether LINES 7 to 9 of M0-c-02 S8 as built (branch `wip/wall-group-b`) lay it is not tried. OPEN |

## The knot in the built edge (relief-60 95)

`roundSelection` (`siting/rounded.ts`) gives water between two CHOSEN banks its land share, and other water the lesser of that and its share of all the ground. "Chosen" is read on the region
before the rounding. Where the river runs along the edge the rounding itself takes in land on the far bank (0.48 and 0.50 against the level 0.4716), while the water between, spanned by no two
banks of the old region, stands at 0.46 and 0.47: the edge goes round the far bank and back through the river, a notch one lattice node wide with 3.4 m between two of its sides
(`relief-60-95-knot-before.png`: green the selected nodes, the numbers their shares, blue rims the water). `outline` keeps it, no Chaikin pass holds, and no wall can follow it.

TRIED (`cure.diff`, on `f526b721`): water between two banks that both stand in the ROUNDED selection counts as spanned as well, and the selection is taken again until no node is new. Here one
round, six nodes; the notch is gone (`relief-60-95-knot-after.png`), S1 to S5 without a refusal; relief-60 96 and 97 do not move by a byte. Not known: how many towns move, whether other folds
stay, what it costs, whether the far bank should be taken at all where the strip of land behind the river is so thin.

Scripts: `zz-edge.mts.txt` (one town on the real tree, the slice written out; needs `(globalThis as any).__SLICE = slice` as the first line of `commitS3Slice`), `zz-knots.mts.txt` (many towns with
and without the cure: moved, refused, the narrowest fold), `zz-probe.mts.txt` (the trial tree's town.mts with the built `layCourse` beside), `pic.py`, `pic3.py`.

## PART 1, measured (child FR, 2026-12-25)

500 towns on `f526b721`, S1 to S3, each without and with the cure: river 1 to 50 and 101 to 150, relief-60 51 to 150, relief-3000 51 to 100, each at CITY and at the test size (`edge.mts.txt`, `bank.py`, `results/500-edges.txt`). `cure.diff` was run; `cure-clean.diff` is the same rule as clean code and gives the same edge on all 15 towns that move. On this tree only the first wall's edge is rounded, so S3 shows all.

| | |
|---|---|
| edges that meet the river | 38 of 500, none of them on relief-3000 |
| edges that move | 15, by 0.03 to 0.25 ha, nowhere more than 30 m |
| gates that move | none |
| refusals | 1 goes (relief-60 95 CITY), none comes; 2 are there with and without it |
| the moved towns to S5 | 14 of 15 before, 15 of 15 after |
| narrowest fold of any edge (two sides nearer than half the way between them) | 3.4 m before; 376 m after, the next town's |
| extra passes | one an edge; none of the 500 needed a second |

The two refusals that stay: relief-3000 79 at the test size (`layStrips`, the frame's corner: Q280's kind) and river 149 at the test size (S3, 'the trace's side 22165,-3881 → 24868,1616 lies over water': part 2's kind).

On made ground (`pin.mts.txt`, 6 480 cases) 51 have such water left out before the cure and none after. The line for M0-c-01 S11 is `line5-c01-s11.json`; `cure-test.diff` is a test that is red without it.

### The far bank: leave it

A piece of the town behind the river that is nowhere 93 m deep stands in 11 of the 500 towns (11 of the 38 whose edge meets the river). Its wall is 30 to 200 m long. Ten of the eleven hold at most 0.21 ha; relief-60 95 is the worst with two pieces, 0.66 and 0.16 ha. The other far banks are true bridgeheads, 100 to 660 m deep.

A rule against it was tried (`bank-rule-tried.diff`, `bank-rule-tried.png`: left the cure, middle and right the rule in two forms): such a piece is taken out and the selection taken again. The edge then runs in the river, or, when the water goes with the piece, in jagged steps along the near bank; on relief-60 95 a gate moves 534 m in the first form and 113 m in the second, and a fold of 33 or 21 m comes back. To be worth having it would need its own smoothing of the shore. Advice: no rule now.

## PART 2: the wall over water (child FR, 2026-12-25)

**The edge of relief-60 95 with one wall is the rounded one.** With part 1's cure the plain line holds on it and the town goes through S6. The course fails still, and for a reason of its own.

**Why the course fails.** Two causes, one behind the other, on nine walls of the trial (`inputs/`, laid with the function as built on `ce5126ca`, `layc.mts.txt`):

1. *A side one metre long.* Where the edge follows a river the wall follows the curved bank. The course halves a broken side down to 1.5 m, and a chord that short still cuts the bank by centimetres. The answer is 'over water' for the whole wall. All nine fail so.
2. *The river is as wide as the band.* The edge runs in the river near its far bank and comes back to the town's own (`edge-in-the-river.png`: red the edge, green the bank the wall takes, blue the course). The wall belongs on the town's bank, but that lies 41 to 42 m from the edge and the band allows 40 m. Four of the nine fail so once the first is mended, and the plain line fails there with them: river 190, 239 and 413 have no map today.

**The cure** (`course-clean.diff`, `lines-c02.json`: LINE A and LINE B): on a short stretch the side takes the bank's own corners; and where the edge comes back to the same bank, that bank stands for the edge in the band. All nine get their course. Of 38 other river walls 37 are the same and one has a point less. In the trial tree, with the built course and part 1's cure, all eight runs that had failed (relief-60 95 and 44, each with both river configurations; relief-60 `coarse` 17; river 190, 239, 413) go through S6, every wall by its course, no fallback. That run read the band rule in a coarser form, the whole crossed edge; the narrow form gives the same line on every input but one, which has three points more.

**Tests** in enceinte/ (course, water, crossing, bend, chord, trace): five are red with and without the change. One more is red with it: course.test.ts, 'over water: a river that ends 16 m outside the edge', a case that is laid now. LINE A says what to do with it. trace.ts itself was changed in the trial tree only.

**Place:** M0-c-02, a last small round after the join and before M0-c-04 S9, or M0-c-02 S10 if it can still take them.

## PART 3

**relief-3000 96** (both river configurations): not two courses but one piece of road. The course moves gate 5 along its street to 27 cm from the node where two old roads part, and S4 never merges a fork with a gate. The piece between them lands on one vertex: 'empty', on the smooth and on the lattice courses alike. The cause is the moved gate, so `f526b721` does not have it and the joined tree will. M0-c-03 S7 as bound does not cover it: `line3-c03-s7.json` (`fork-clean.diff`) merges a fork less than 1 m from a gate into the gate. In the trial both runs then go through S6.

What stays there: the wall crosses both roads right at the fork, so gate 6 stands 1.1 m from gate 5 (Q299's kind, made by the course after the three rules have spoken), and one road leaves the wall off a gate, by 2 vertices. The hunt has seven findings of twin gates. No line is written for that.

**relief-3000 27**: closes. With `layStrips` as built on `ce5126ca` in place of the trial's, both configurations go through S6, both walls by their course. So do six other hill towns (51, 60, 74, 80; `coarse` 3 and 13) whose course the trial had thrown away at the strips. LINES 7 to 9 of M0-c-02 S8 cover this kind.

**The hunt's new kind**, METROPOLIS flat 1, 'S6: no claimable land inside the perimeter': not one town's fault. Flat 2 is the same: no face of the map comes to lie inside S6's perimeter. The real code refuses that rung by name (M1), so nothing is to do now; the cause is not looked for.

**Tests** in backbone/: 19 are red on `f526b721` untouched, and the same 19 with part 1's cure and with the fork rule besides.
