# Subject H: what the later stages make of the new towns (child FR, 2026-12-23)

Joint tree: `joint-on-cdfba8c5.diff` on the head cdfba8c5 (the older joint tree lacked M0-e-04 S7). Probe: `town.mts` with `SIX=1` (S1 to S6) or `FULL=1` (S1 to S8). "Today" is the clean head on the same seeds.

## (a) S6, the quarters: 55 towns (flat 1-30, river 1-10, relief-60 1-10, relief-3000 1-5); `six.txt`

| | today | the form, S6 as it is | the form, the law inside the wall (M0-e-04 S9) |
|---|---|---|---|
| refusals | 0 | 0 | 0 |
| count off its law by more than one | 0 | 0 | 0 |
| quarters inside the last wall | about 15 | 10 | 16 |
| wards at the gates below the middle quarter | 54 of 55 | **4 of 55** | 52 of 55 (inside the wall), 43 (whole town) |
| their middle and the quarters', ha | 7.4, 15.2 | 19.8, 11.7 | 4.2, 12.9 |
| a quarter on both sides of a wall | 0 | 0 | 0 |
| land no quarter holds | 0 | 0 | 0 |

**The fault, class 1, every town with a wall:** each strip of houses along a gate road is a quarter of its own, about 3.5 ha, eight a town. The law's 18 counted them in, so ten were left for the walled town. **Cure:** the law reads the land inside the last wall, the strips stand beside it (ruling J879 (3)). `round-e04-s9.json`.

**Seeds nobody fitted on** (flat and relief-60, 41 to 80, 80 towns): 80 of 80 below the walled town's middle, 72 below the whole town's; 3.5 against 12.9 ha. J869's two changes (a ward merged last; the limit a quarter) change nothing on the bar and stay out. Without the law's change they pass it by wards of 2.2 ha beside other quarters of 24.

Three of the 80 have a quarter under 1 000 m2: two (17 and 69 m2) outside the wall, which M0-e-04 S8 leaves open and the trial does not; one of 133 m2 beside the market (relief-60 64). Today has that kind too (relief-60 3, 180 m2). Class 2.

## (b) S8, the blocks: ten towns (flat 1, 2, 3, 4, 7, river 1, 9, relief-60 1, 4, relief-3000 1), with (a)'s cure on

| | today | the form |
|---|---|---|
| districts refused | 0 | 0 |
| blocks | 13 306 | 11 356 |
| blocks over 7 000 m2, their land | 7, 6.3 ha | 6, 7.0 ha |
| the largest | 11 935 m2 | 25 959 m2 (relief-3000 1), else 7 428 |
| blocks with no road within 15 m | 0 | 0 |
| land cut into no block (parts over 1 500 m2) | 0 | 0 |
| minutes a town, median | 3.5 | 2.1 |

Blocks are fewer because the strip of 50 m round the last boundary is gone (M0-e-04 S8): about 197 ha are built, 217 today.
**One bad place:** relief-3000 1, a ward of 4.2 ha beside the first wall keeps one block of 2.6 ha (`unresolved`: the cutter could not cut that face) at (-180, 468). Four more blocks of 7 000 to 11 500 m2 stand in the same town. Class 2: a mountain town, one face; a row for the item that cuts blocks.
With S6 as it is, eight of the ten towns ran: no refusal, no block over 7 000 m2, but one piece of 1.5 ha in no block.

## Q299, the twin gates: 151 towns; `twin-edits.json`, `twin.py`, `same.py`
Two gates of one wall under 60 m apart: **none left**, no refusal. Every twin stood on the stage's edge already, 18 to 52 m apart, before the wall was laid. Three causes, three rules:

| cause | rule | entry |
|---|---|---|
| two first roads leave by one valley | gates of stage 1 at least 100 m apart, else the later is drawn again farther off (three times), then dropped | M0-c-01 S10 LINE 1 |
| a later stage's pick, drawn again, lands beside another | never within 100 m of a gate of its wall; else unserved, `twin` | M0-c-04 S9 LINE 3 |
| two old roads meet in the land before a later wall | within 60 m they are one road from there on | M0-c-01 S11 LINE 3 |

The parent's form (the later road ends on the earlier one, one gate) is the third rule; for the first cause drawing again keeps the gate more often. The 100 m, not 60: the wall's course then slides gates along their roads, and 38 m became 3.
**What it costs.** Of 50 towns run before and after, 40 are unchanged, all 30 flat and river ones among them. The first wall is one gate short on relief-3000 2, 14, 16 and on the hill of 400 m 5. The third rule moves country roads in 45 of 130 towns, all in hills but river 16; on relief-3000 it also changes what the second wall gets (3: 5 gates to 3, 12: 6 to 4; 1, 9, 15, 17 and 20 gain one to three), 173 gates in all against 166 with the first two rules alone. Hill of 200 m 8: the longest road 1.54 times its straight line, 1.40 before.

## Not run
S6 and S8 with Q299's rules on; TOWN and METROPOLIS; the entries' pins as tests; any seed of (b) beyond the ten.
