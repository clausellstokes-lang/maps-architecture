
## 4 The refusal census and the bars of LINE 3 on first walls (`results.txt`)

**The census (J264).** 202 towns through the checker's own driver (S1 to S3 as registered, S3 untouched): 47 of its own
(seeds 201 on of four families, the small frame's 21 on: none in the builder's store), every third of the builder's 403
(134) and the 28 it names. **0 refused, 0 thrown, 0 bugs — before, by the entry, one (relief-60 `coarse` 305); it has not
risen.** 155 of 155 records that both stores hold are the same (vertices, turning, `report.course`, `simplify`, rungs).
The same 46 towns with S3's body written out for the nudge: 46 the same. No refusal met, so none to class (N-58).

**The fallbacks** (the addendum's (2b)), the builder's five and no other; each reason read against the course as
`layCourse` gave it, before any check:

| town | `report.course.why` | on the course itself | |
|---|---|---|---|
| relief-60 `coarse` 197 | E_INVARIANT 'laid: a gate's angle: … at the gate -37020,63901 … less than 10000 centidegrees' | gate 0 kept its place (`held` 'far', moved 0 m) and its two sides meet at 91.5 degrees | TRUE |
| relief-3000 166, both configurations | the same words at -62864,20898 | gate 0 kept its place ('far') at 90.9 degrees | TRUE |
| relief-3000 44, both | 'the street of gate 5 does not cross the line at its own gate' | gate 5 kept its place ('far'); its road passes the line three times, the nearest 10.05 m from the gate (60 cm allowed) | TRUE |

On all five the plain trace commits with no rung, the gates where they were, 0 cm from the edge. A road's shape each time
(M0-c-01 S10, S11).

**The bars, by family (first walls; the committed chain).**

| | flat 13 | river 19 | relief-60 `default` 44 | `coarse` 45 | relief-3000 35 + 33 | small frame 11 |
|---|---|---|---|---|---|---|
| on their course | 13 | 19 | 44 | 44 | 33 + 31 | 11 |
| a gate's floor at 5, 15, 70 m, least (degrees) | 180, 180, 175 | 180, 180, 176 | 111, 111, 144 | 113, 113, 108 (197, traced) | 164, 164, 161 (44, traced) | 180, 174, 161 |
| road gates; outward over 10 degrees on a course | 91; 0 | 133; 0 | 308; 3 | 315; 5 | 476; 0 | 22; 2 |
| water gates; outward | 0 | 10; 1 | 24; 2 | 38; 6 | 0 | 6; 4 |
| outward corners over 60 degrees | 0 | 0 | 3 | 7 | 0 | 4 |
| turning, median and most | 1.38, 1.46 | 1.41, 2.16 | 1.51, 2.72 | 1.53, 2.57 | 1.01, 1.09 | 1.00, 1.53 |
| a street through the wall off its gate | 0 | 0 | 0 | 0 | relief-3000 20 (two places, the report counts 2) | 0 |
| a wall point within 12 m of a bank point | — | 0 | `default` 47 (5.0 m) | 42 (0.6 m); 197's traced line (5.1, 8.9) | — | 6 (3.4), 9 (4.1), 22 (2.6) |
| farthest from the edge (band 40 m) | 36.4 m | 37.6 m | 39.98 m | 38.7 m | 28.5 m | 38.0 m |

No gate is off its vertex of the wall, no gate under 100 degrees, no wall point outside the map's border or nearer to it
than 124 m (the small frame 127 m), every water gate one straight edge, one closed run a town.

**The nudge** (every point of the edge moved 1 cm, three draws of the checker's own, both ways, every 50 cm): on the 35
towns of its own 0.07 % beyond 35.6 cm pooled, 1.8 % at the most in a town (relief-60 201… 203: 3.0 m), **no place beyond
5 m anywhere** (3.9 m at the most, relief-60 56). Of the towns the builder names over 3 %, relief-60 44 (8.8 %), 56
(10.3 %), relief-3000 51 (5.5 %) and the small frame's 9 (24.0 %) are over it with these draws too; relief-60 5 and the
small frame's 15 are at 0: the share hangs on the draw. They stand as named (the addendum's (2c)).

**The named towns by kind** (the addendum's (2c); from the edge and the line, `look.py` on `dump/`, three a kind):

| kind | towns | what the edge and the line show | |
|---|---|---|---|
| EDGE — the edge given has the turn itself | corner relief-60 `coarse` 38 (64.9; the edge turns 65.8 over the same 70 m arms), `coarse` 197 (66.7 on the traced line; edge 65.4), `coarse` 242 (60.6; edge 55.4, and 76 over 150 m); gates `default` 15 (12.1; edge 48.0), 38 (19.3; edge 33.9), `coarse` 62 (16.1; edge 33.0); every outward gate of the five fallbacks | the line follows a bend the edge has | M0-c-01's; read again on the joined tree |
| CROSSING — the wall turns onto its straight chord at a bank point, or a gate or water gate has that bend inside its 70 m arm (the entry's own kind: 'where the wall turns onto its crossing', 'a river's bank … inside its arm') | corners relief-60 `default` 42 (74.7, at the bank point), `coarse` 42 (73.8), `coarse` 84 (76.9), `default` 156 (73.5, the next point is the bank; the entry names it), the small frame's 6 and 9; road gate `default` 42 gate 3 (31.1: the bank's corner 38 m away); water gates `default` 38 (17.2), 173 (12.1), `coarse` 20 (17.4), 42, 84, 330, and of the checker's own towns `coarse` 203 (17.3, a chord of 99 m) | the edge crosses the river askew, the chord squarely; the turn is the chord's, and `layCourse` tells every such gate in `held` ('outward' with its angle: 3112 for 31.1, 1733 for 17.3) | as the entry gives it; no failing line |
| A GATE THAT KEEPS ITS PLACE | relief-60 `coarse` 330 gate 3 (62.2 at the gate; `held` 'far' 6189; the edge 51.7) | the entry names it | a road's shape |
| THE SMALL FRAME | 6 (61.2 away from any bank; the edge turns 131 degrees over 240 m), road gates 6 and 9 | a ring 200 m across (the entry's five small frames) | as the entry gives it |
| **THE COURSE — a gate left on a corner by the laws' halving** | **relief-60 `default` 67 (100.7) and `coarse` 153 (85.1)**; the same without a corner over 60: `default` 156 gate 4 | section 5 | **the failing line** |

Towns the builder could not name, for they are not in its store: relief-60 `coarse` 203 (the water gate above) and the
small frame's 22 (an inserted point 2.6 m from a bank point); and one it had and did not name, relief-3000 56 (N-103: the
road of gate 4 touches the wall 29 m from its gate and does not pass it; the report's count of 0 is right).

## 5 The failing line

**LINE 3, SOURCE — a gate left on a corner of the course, and beside it an outward corner over 60 degrees that the edge
does not have.** `packages/layout/src/enceinte/course.ts`, `layOnce`: `gateOf` puts each gate where its street cuts the
straight side between its two neighbours (lines 856 to 875); AFTER that the laws' repair (lines 896 to 908) reads every
pair of consecutive stops, the gate among them, and where the half-side between a gate and its neighbour breaks a law
(here the band) puts a new point at the middle of that stretch of the edge. The gate is not put again. So the gate stands
where the old side ran, tens of metres inside the edge, with a corner at it, and the new point, on the edge, is a sharp
outward corner. Nothing of it is told in `held` (the gate turns inward, and only outward turns are read). The file's own
head says 'A gate is no corner'.

| town (on its course, `held` empty) | the gate | the corner beside it | the edge there |
|---|---|---|---|
| relief-60 `default` 67 | gate 3 at (-42046, -54193): moved 43.9 m, 38.0 m inside the edge, its two sides meet at 111.0 degrees (-69.0); it lies on the straight line from (-50350, -46239) to (-36073, -59915), 198 m long, to within a hand | **100.7 degrees outward** at (-43755, -58271), 44 m from the gate, 0.0 m from the edge (the halving's point) | 37.1 degrees over 70 m arms; its vertices there turn 17.3, 26.8 and 22.9 over 133 m |
| relief-60 `coarse` 153 | gate 6 at (-50118, 49682): moved 41.7 m, 33.0 m inside the edge, 127.2 degrees (-52.8) | **85.1 degrees outward** at (-55432, 48287), 55 m from the gate, 0.0 m from the edge | 44.7 over 70 m arms; 22.8 and 28.8 at two vertices 57 m apart |
| relief-60 `default` 156 | gate 4: 163.8 degrees (-16.2), 30.9 m inside the edge | none over 60 from it | — |

3 of 1 316 gates on a laid course in 202 towns stand on a corner of more than 5 degrees without a word in `held`; all
three of this making (the fourth, `coarse` 330's, is told 'far'). Both walls commit, in the band, with no bug, and both
gates keep the floor of 100 degrees: nothing is refused and nothing is wrong in the arena. What fails is the bar 'no
outward corner over 60 degrees', which by the parent's ruling (2c) is a failing line 'only where the edge the course was
given does not have that turn itself'. The builder's N-91 names both towns, with the cause 'stand far from any gate or
river, where the edge itself turns; not traced further': the gate is 44 m and 55 m away and is itself the cause, and the
edge turns by less than half of it (67) and by about half (153). CONFIRMED (the course laid alone on the two towns'
inputs, `dump2/`: `held` empty, the gate's angle and place as above; the mechanism read in the source).

*It belongs to M0-c-02 S9* (`layCourse` is that round's function; S10 calls it and carries the bar). An URGENT line
stands in the lane log (13:03).

**Required change (S15; `course.ts` and one test file).** After the laws' repair a gate whose side was halved is put
again where its street cuts the straight side between its NEW neighbours, by `gateOf`'s own rule (reach, band, water,
'missed' and 'far' told as today), or the repair is made before the gates are put; a gate that then still stands on a
corner is told in `held`. PIN: relief-60 `default` 67 and `coarse` 153 as stored edges beside the others of
`course.test.ts` (no gate of a course on a corner over 5 degrees unless `held` names it; no outward corner over 60
degrees there), and a hand ring with a gate on a chord that sags out of the band. The two walls move (and whatever the
census shows with them): a declared shift of S15, its census of first walls beside it. If the parent reads (2c) so that a
NAMED town is enough here too, nothing else stands against a pass.

## 6 The checklist (M0.md §3 step 4)

| line | | evidence |
|---|---|---|
| every interface the item lists is present | pass — CONFIRMED | build exit 0; `S3Commit.slice` required, `TraceOptions.laid`, `TraceReport.course`; `partsOfBatch`, `courseInputOf`, `streetAbout`, `streetCrossings` (commit.ts), `courseCells` (trace.ts), `layCourse`, `heightAt` (course.ts) are file exports |
| every test the lines ask for is there and green | pass — CONFIRMED | `exact-lines.test.ts`, `laid.test.ts`, `words.test.ts`, the cases of `fwall.test.ts`, `strips.test.ts`: 110 of 110 in the seven pin files; NEAR as in section 1 |
| no undeclared shortcut | pass — CONFIRMED | no `TODO`, no `.skip`, `.todo` or `.only` in `src/enceinte`, `test/enceinte` (grep, no line); the later rungs stay `notBuilt('M1')` (C-0085); the seed lists' full run is the nightly's by `PLAT_SITE_SEEDS` (N-72) |
| no undeclared deviation | pass — PLAUSIBLE | C-0650 names the shift, what it supersedes and the tests; it points at N-93's table for the tests that went (N-100) |
| table cells, `Math`, paths | pass — CONFIRMED | lint exit 0 with probe-red; walls.json `trace` cells each with unit, provenance, calibratable (the seam's); no `Math.atan2`, clock or draw in `src/enceinte` (grep); no path out of plat/ in the folder (grep) |
| API (J263 Q1) | pass — PLAUSIBLE | `index.ts` holds none of the deleted names and no new one of this round's functions; no base tree on this machine to compare against, and no git |
| the landed record | pass — CONFIRMED | `landed:verify flow-7 --item M0-c-02: ok (1 record)` |
| the clean room | pass — CONFIRMED | L-1180 lists nothing outside rule 1 and the brief's hand-over; this lane's reads in L-1220 |

## 7 New findings

None is a blocker. Rows N-98 to N-104 of `checks/M0-c-02-notes.md` (section 'Closing check of hardening round S10').
