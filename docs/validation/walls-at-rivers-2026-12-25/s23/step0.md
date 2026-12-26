# Step 0 of M0-c-04 S23 on its base (child HS, eb6b5101b, 2026-12-26)

A measurement, no code to land. `step0-trial.diff` is a trial of LINES 1, 2, 3 and 5 on growth/mainRoads.ts, with global switches and
slow askings. `step0-named.txt`: seven named towns with it; `step0-pairs.txt`: 48 cities laid twice, base and trial (S1 to S5);
`step0-town.mts` with `step0-pair.py` and `step0-show.py` read them (bench/fr/ of a copy; `encl` lists the ground outside the last wall).

| town | on the base | with the trial |
|---|---|---|
| river CITY 239 | two lines: no clear side at (32586, -607) | way:7's crossing dropped: one stretch of 306 m, wedges 91 and 66, land 0.991 |
| relief-60 CITY 1 | on the trace: way:48 off its own gate | LINE 2's form gives a course with sharing on the first edge (only asked, not laid in the trial) |
| flat CITY 8 | shared, land 0.934 | edge's readings 0.938, 1.062, 0.970: the third stands, no stretch, land 1.024 |
| river CITY 8 | shared, land 1.031, edge's reading 1.003 | the same: the fault of LINE 3 is gone on the base |
| river CITY 62 | 5.52, 4.60, 0.92, 0.65 ha of the enclosure outside the wall, unserved; a pocket of 0.92 ha no road reaches | none selected, no pocket |
| relief-60 CITY 1 `coarse` | 4.01 and 1.41 ha | none selected |
| river CITY 8 / relief-60 CITY 38 | 3.52 / 2.81 ha | none selected |

LINE 5's cause: not the field. The base starts the ribbon at the gates (`roadSources`). The ground is the ENCLOSURE's: where a later
wall runs on the older one's line, what lies between the stage's edge and that line is outside the wall, but stays in
`state.enclosure`, which the last stage holds at 0.
Of the 48 cities those of `step0-pairs.txt` marked MOVED moved, each with an unserved piece; every other is the same
byte for byte in walls, main roads and stage edges; no refusal on either side. Three towns ran on to S8 on both trees, 0 failures.

## Ruled by the managing session on step 0 (2026-12-26, 05:40Z); it rules over LINE 5's text

- LINE 5 is built at the enclosure, and "served" means that a standing main road's course sets a node on the piece: both as written.
- THE FLOOR IS 0.1 ha, NOT 0.5: no unserved piece over 0.1 ha is left outside the last wall; the smaller ones are listed by size in the
  notes. A larger floor (up to 0.5 ha) stands only where a smaller piece cannot be left out lawfully, and the notes say why. "Every city
  without such a piece as on the base" goes by this floor too. The trial and its 48 cities were made at 0.5 ha.
- River CITY 8 is named under LINE 3's bar, not cured.
- The measures of whole towns are in tools/session/towns/ (README.md there; `sheet.py --town`, measure 9g: a part outside the wall
  without a road, from 60 m2 up; the share outside is read with it too). On the base's forerunner 9g found 40 parts in 23 of 300 towns.
A build that stands with 0.5 ha is not begun again for this: the next seat settles the floor in it.

## RULED BY THE MANAGING SESSION at 07:38Z on the floor of LINE 5 (rules over every earlier word on it)

- If the trial at 0.1 ha on the 21 towns brings NO NEW FAULT (no refusal, no crumb block outside the wall): lay 0.1 ha in the source as the
  brief rules, run test/{growth,pipeline,enceinte} once more at 10 runs, and land on that.
- If it brings one: 0.5 ha stays for this landing, the notes say so with the count and sizes of the pieces between 0.1 and 0.5 ha, and
  0.1 ha becomes a point of S25.
- Either way the landing waits for NO MORE THAN ONE further pass of the three folders.
