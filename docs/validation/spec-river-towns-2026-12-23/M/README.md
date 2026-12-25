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
