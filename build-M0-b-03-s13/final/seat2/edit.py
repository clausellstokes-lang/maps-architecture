p='/home/user/maps-scratch/waves/build-M0-b-03-s13/final/section.md'
s=open('/home/user/maps-scratch/waves/build-M0-b-03-s13/final/seat2/section.before.md').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
a=s.index("The arena's ladder leaves the same land on 7, 16 and 26"); b=s.index("**THE BAR of 5 % is missed")
s=s[:a]+"""The arena's ladder was run on the same input of all eight towns of the family. Eight of the twelve faces it leaves too, to within 7 m² (7: three, of 3.41, 4.76 and 7.25 ha; 16: 2.20 ha; 26: 6.28 ha; 98: 5.42 ha; 49: 8.17 ha; 100: 3.30 ha).
Of the other four it cuts more: 1.91 ha are left of 6.22 (7), 3.48 of 6.50 and nothing of 3.26 (16), 2.45 of 4.37 (49). On coarse 100 it is the other way round: it leaves one more face, of 26.84 ha, that the plan cuts. Together 75.5 ha on twelve faces
against the plan's 61.1 on twelve; 1 and 3 have none by either. So most of it is the outline and not the cutter: each face is a strip whose outline runs 600 to 2 570 m along the wall's setback line and 300 to 1 160 m along the wall, and 100 to 800 feet
of rung (c) are refused `crossing`, `landing`, `width` or, on one face of 7, `E_NOT_TWO_CROSSINGS`. The walls and roads of this tree are not
those of the one change (M0-a-05 S21, M0-a-07 S5 and the new walls are not in it), where the entry's trial counted two such faces in 33 cities. """+s[b:]
rep("(LINE 7 (c); CITY, this tree, the harness of the entry's folder with four counts added; two towns at a time beside a test run, so the seconds are informative).","(LINE 7 (c); CITY, this tree, the harness of the entry's folder with four counts added; two towns at a time beside a test run, so the seconds of the table are informative).\n**THE TIME BAR** (8 s) by itself, cold, a fresh process each and nothing else running, three times: fusion 3 4.62, 4.58, 4.39 s; flat (integrated) 4 5.33, 5.43, 5.34 s.")
rep('{NGTEXT}',"""**The comparison harnesses** (`bentcut-ng` phases a and b at seeds 1 to 5, `fusion-ng` phases a and b, never `--apply`), with the bars of this tree, that is without `bars.diff` (addendum (D)).
Every run: 0 faces refused, 0 of about 3 000 to 3 750 planner cuts missed by the replay, T34-1 to T41-1 0 failed, the corner (at least 0.967) and the arrival (at least 0.997) inside their bars.

| run | clause | band | read | verdict |
|---|---|---|---|---|
| bentcut a, seeds 1 to 5 | spread of the start, ring | 0.074 to 0.114 | 0.068, 0.075, 0.073, 0.082, 0.078; mean 0.075 | seeds 1 and 3 miss |
| bentcut b, seeds 1 to 5 | the same | 0.074 to 0.114 | 0.070, 0.113, 0.103, 0.105, 0.103; mean 0.099 | seed 1 misses |
| bentcut a, b | spread, plain | 0.064 to 0.104 | 0.082 to 0.087 | pass |
| bentcut b | rounded corners | 0.488 to 0.588 as coded; 0.414 to 0.514 by `bars.diff` (J857) | 0.473, 0.478, 0.477, 0.465, 0.488 | four miss as coded, all pass by `bars.diff` |
| bentcut b | one-bend share, the search for `flattenM` | 0.702 ± 0.027 | 0.696 to 0.708, best at 1.7, 1.8, 1.6, 1.5, 1.6 m | pass |
| fusion b, 100 hoods | block area; four arms; angles, median and p5 | | 0.135; 0.046; 90.8, 86.8 | pass, 0 refused |
| fusion a, 10 cities | blocks a hectare; court share; four arms; angles, median and p5 | 1.83 to 3.48; 0.266 to 0.596; 0.023 to 0.085 | 2.99; 0.547; 0.040; 91.4, 83.9 | pass |
| fusion a | T share; dead ends a km | 0.379 to 0.531; 1.00 to 1.95 | 0.976; 3.71 | miss; reported only by `bars.diff` (Q272) |

The spread on ring faces is NOT covered by `bars.diff`. The entry's folder read the same three misses on the working form (comparison.md: 0.068 and 0.073 in a, 0.070 in b, "chance"). It is not of this round's making: the round's base, on the old ladder, reads 0.072, 0.081, 0.075, 0.068, 0.068 in a (three of five miss) and 0.070, 0.113, 0.111, 0.105, 0.103 in b (seed 1 misses);
a run of a holds about 180 cuts of ring faces, one of b 26. For the session: the clause wants a ruling (the mean of the seeds, or a band for its number of cuts). The rounded corners in b came down from 0.691, 0.690, 0.685, 0.677, 0.662 on the base (LINE 2).""")
rep('{REFUSALS}',"""Before (the round's base, 40 towns at the test size: flat, river, relief-60 and fusion 1 to 10): 0 districts refused, 0 faces unresolved, 0 unions refused by S9, one block with a drift beyond the bound (river 7).
After, the same 40 towns: 0, 0, 0 and no such block; the 33 cities: 0 districts refused, 0 uses of the commit rung, 0 unions refused, the twelve uncut faces above. The base was not run at CITY (60 to 414 s a town). A refused plan of a lane is a step of F-CUT's ladder and no refusal of input; no lawful district, face or town is refused anywhere, so no class is left to a verdict.""")
rep('{OTHERS}',"""380 files that the changed sources reach outside the round's folders, once at `PLAT_FUZZ_RUNS=10`, seed 20261225: 5 503 passed, 20 red, each accounted for and none left to repair here:

| red | tests | class |
|---|---|---|
| bench `bentcut-ng/{cells, entry, ngruns, phase-a}` | 2, 1, 1, 2 | B of reds.md (table versions, the hand-over date); left alone by addendum (D) |
| bench `fusion-ng/{phase-a, phase-b, tables}` | 1, 1, 4 | B (the versions, the court share 0.457); left alone by addendum (D) |
| bench `fusion-ng/planted`, 'the real hood run records S8's refusal' | 1 | A (it plants the refusal by a fault of the old ladder); left alone by addendum (D) |
| bench `site/summary`, the canary | 1 | declared (J772 (7)); red on the base too |
| layout `growth/s5cd/trim`, 'the site fixture at 2 000 ha …' and '… at CITY …' | 2 | declared (Q296); both red on the base too |
| kernel `faces/net` (2), `faces/netLand`, `tx/oracle` | 4 | not in reds.md: each counts the cases it met, and ten runs meet too few. The same four with the same numbers are red on the round's base; at 1000 runs all 56 tests of the three files are green |

`layout/test/infill/plan/judge`, one test, is red at 10 runs on the base too (reds.md) and green at full strength.""")
open(p,'w').write(s)
