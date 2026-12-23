# Subject D: FQ's wall line and FR's courses in one tree (child FR, 2026-12-23)

**All 153 towns build with both, none falls back:** 76 at CITY, 6 on hills of 100, 200 and 400 m, 60 flat ones on frames of 240 (30), 300 (15) and 400 ha (15), 11 more hard ones (relief-3000 307, `coarse` 307; relief-60 `coarse` 197, 239, 242, 305, 307, 330, 343;
relief-60 42, 156). The hard list's relief-3000 15 counts among the 76. Picture: `eight-towns.png` (rows 1 and 3 before, 2 and 4 with both; the hill town's before is the accepted rules under today's trace, the others' is today).

## 1. The figures (76 towns, today / both)

| | flat (23) | river (23) | relief-60 (15) | relief-3000 (15) |
|---|---|---|---|---|
| towns refused; walls laid by a fall-back | 0 / 0; 0 | 0 / 0; 0 | 0 / 0; 0 | 0 / 0; 0 |
| corners of the walls over 60 degrees outward | 164 / **0** | 255 / **0** | 173 / **0** | 243 / **0** |
| turning of a wall in circles, median | 6.5 / 1.6 | 8.9 / 1.8 | 9.3 / 1.9 | 6.6 / 1.1 |
| road gates outward over 10 degrees | 327 / **0** of 345 | 295 / **0** of 345 | 184 / **1** of 225 | 225 / **2** of 225 |
| water gates outward over 10 degrees | - | 13 of 14 / 0 of 10 | 14 of 14 / 2 of 18 | - |
| streets through a wall off a gate | 0 / 0 | 59 / **0** | 40 / **0** | 169 / **3** |
| street nearer than 40 m to another leg of itself, m | 175 / 0 | 210 / 0 | 424 / 85 | 15 717 / 568 |
| hairpins | 53 / 0 | 55 / 3 | 43 / 1 | 972 / 79 |
| outer roads within 5 degrees of an axis (even: 11 %) | 153 of 161 / 15 | 147 of 166 / 21 of 163 | 87 of 107 / 15 of 106 | 41 of 117 / 21 of 169 |
| later roads along the last wall, m | 49 645 / 0 | 33 130 / 735 | 21 380 / 250 | 230 / 2 965 |

The 6 hill towns: no corner, no gate outward, no street off a gate; near legs 35 m in one of them.

## 2. What is left, by name
- One street passes the second wall off its gate: relief-3000 11, 12, 13, 307 and `coarse` 307. 307 has it with FQ's line alone too; the others were not run apart.
- Road gates outward: relief-3000 11 (32 and 12 degrees), relief-60 13 (35). Water gates: relief-60 9 (26), 11 (10).
- relief-3000's gates still turn a street by more than 90 degrees at 48 of 105.

## 3. What came out of putting them together
1. **FQ's tree had an older state of one accepted rule** (M0-c-04 S9 LINE 1: a later rounded edge is always taken over the held ground of the wall before it). Added; the entry has it right.
2. **S4 turned roads back to the nearest side.** Where a road's bridge approach is too tight S4 solves it again, to any point of the frame. On river 9 three roads left due west while S3's slice said south. So the town's real roads were not S3's. M0-c-03 S7 LINE 2 is
   the cure (its own end; else the reached point of the frame nearest to it). River towns: axis-bound courses 34 of 162 with C alone, 21 of 163 with it. **`T`, the field of the edge, still has S3's roads in it on such towns**; not changed.

## 4. Not covered
LINE 2 went into the tree while the census ran: all river towns have it, 14 relief-3000 and the first few relief-60 towns do not. S6 and S8 were not run here. Time: 12 towns twice, side by side: S3 the same, S5 16.4 with the line alone, 16.0 s with C; the machine was full, so no reading against the 5 % bar.

## 5. Files
`build6.sh` rebuilds the tree: 0164e91a, M0-c-02 S7 as on its child branch, M0-a-08 S6's engine, S8's two prototypes, FQ's old-edge patch, `ringdist.ts` of the s5-s4-speed patch, FQ's line5 patch (each file's hash met but siting/slice.ts, merged by hand), then C. `both.diff` is packages/layout/src
against 0164e91a, everything in it. Switches: C={"pull":"turn","mu":1,"nu":1,"cap":1}, ROUND=15000, KEYED=2, BWIDE=1, BGAP=50, WSHARE=150, NOPULL=1, COURSE=1, RADIAL=1, FORK=87. `evidence/walls-and-streets.txt`: every figure. `grown.py`: how grown a town looks (the measurement asked for beside D).
