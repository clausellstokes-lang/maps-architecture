# The long runs on the router's tree (wip/seed-router @ 00a132cf; J820), as the compute children hand them back

Each part runs `tools/session/gates/longrun.sh` or `sweep.sh` as `tools/session/gates/run-child.md` says; machine class `linux:Intel(R)
Xeon(R):4cpu:16gib`. A lawful outcome is one of the edge packets' classes (absorbed, laddered, refused-safe); every other result is listed.

## edge-00: fixtures 0 to 17 at CITY, 1 000 seeds each (16:26 – 17:19Z, 3 workers): 18 000 runs, none outside its class

| fixture | outcome |
|---|---|
| EP-01/S1 zero-length, zero-area, collinear | refused-safe 1 000 each |
| EP-01/S1 self-touching | laddered 996, refused-safe 4 |
| EP-01/S1 coincident | absorbed 1 000 |
| EP-01/S3 zero-length, zero-area, self-touching, collinear | refused-safe 1 000 each |
| EP-01/S3 coincident | absorbed 1 000 |
| EP-01/S4 zero-length, self-touching | laddered 1 000 each |
| EP-01/S4 zero-area, collinear, coincident | absorbed 1 000 each |
| EP-01/S5a zero-length, zero-area, self-touching | refused-safe 1 000 each |

## fusion-061: the fusion towns at CITY, seeds 61 to 120, both towns of each seed (16:26 – 18:28Z, 3 workers): 120 runs

| | fusion towns | integrated towns |
|---|---|---|
| bugs, restarts, refused faces, refused S9 faces, refused kerb reads | 0 | 0 |
| blocks (median a town) | 61 827 (1 031) | 78 907 (1 315) |
| S4 + S5 + S8, median | 98.7 s | 110.0 s |
| blocks further than the bound (73.5 cm) from the kerb S9 lays | 1 (seed 63, 90.5 cm) | 1 (seed 110, 82.2 cm) |
| drift beyond the bound | 6, seeds 83, 87 (2), 92, 118 (2) | 0 |
| district faces whose skeleton is downgraded: as a roof, as a spine | 3, 0 of 1 916 | 4, 0 of 2 024 |

No lawful input was refused. The eight blocks beyond the bound are the class round 2B (M0-a-09 S22, S23) and the plan-first rounds (J824) answer with
the exact kerb; they are fixtures for both. The last row is the reading J833 rests on: the skeleton bar is met on the use a stage asks for.

## site-251: the site towns at CITY, seeds 251 to 300, both reliefs, both configurations (16:26 – 18:38Z, 3 workers): 200 runs

| | relief-60 default | relief-60 coarse | relief-3000 default | relief-3000 coarse |
|---|---|---|---|---|
| derived to S6 | 49 of 50 | 49 of 50 | 50 of 50 | 50 of 50 |
| districts, median (N_d 18) | 49 | 48 | 93.5 | 93.5 |
| district faces without a spine | 4 of 3 686 | 4 of 3 723 | 116 of 5 470 | 116 of 5 470 |
| RIVERS WITHOUT A SPINE | 8 of 49 | 8 of 49 | 2 of 50 | 5 of 50 |

- **The refusal** is one town in both configurations: relief-60 seed 277, S5 `E_INVARIANT`, a wall that branches. It is the class of Q173 and Q187 (a)
  (the trace's pull draws a pinned gate's neighbour). On M0-c-02 S7's tree (`wip/child-c02s7b` @ e2df24b7) this seat derived the seed at CITY: all
  four runs reach S6 without a bug entry. The seed is a fixture for that landing, no new row.
- **The rivers.** 23 of 198 here, and with the 36 seeds of site-201 that are in, 40 of 344 (31 `validator.faces`, 9 `validator.planarity`; relief-60
  33 of 172, relief-3000 7 of 172): `river-spine-cases.json`. The committed summary counts the same class on seeds 1 to 200 before M0-a-11 S6 and S7
  (62 of 799), so those rounds did not reach it. A town has one river, so a count over all faces hid it (Q197's "one face in 40 107"): Q221.
- The districts' count is Q217's (M0-e-04 S7 brings it to N_d); the district faces' causes are `contract.notSimple` (214) and `sharpCorner` (26), Q180 (c).

## fusion-001: the fusion towns at CITY, seeds 1 to 60, both towns of each seed (16:26 – 18:47Z, 3 workers): 120 runs

| | fusion towns | integrated towns |
|---|---|---|
| bugs, restarts, refused faces, refused S9 faces, refused kerb reads | 0 | 0 |
| blocks (median a town) | 62 099 (1 035) | 78 948 (1 315) |
| S4 + S5 + S8, median | 116.2 s | 126.5 s |
| blocks further than the bound (73.5 cm) from the kerb S9 lays | 1 (seed 24, 87.3 cm) | 1 (seed 11, 139.1 cm) |
| drift beyond the bound | 3, seeds 23, 25 (2) | 4, seeds 38 (2), 57 (2) |
| district faces whose skeleton is downgraded: as a roof, as a spine | 4, 0 of 1 916 | 4, 0 of 2 013 |

**Both fusion runs together (seeds 1 to 120, 240 towns, 281 781 blocks).** No refusal of any kind. 17 blocks stand beyond the bound, listed with their
causes in `fusion-beyond-the-bound.json`: FOUR where S9 lays the kerb 82 to 139 cm from the working block (fusion 24, 63; integrated 11, 110), the
class of the exact kerb; THIRTEEN of the DRIFT, the block's outline when its cutting stopped against its outline at the end, on eight places (fusion 23,
25, 83, 87, 92, 118; integrated 38, 57). The drift is not small when it comes: 0.9 to 35 m, and in five of the eight places both halves of one
cut carry the same figure, so a later street reached the pair after it was judged. A planner that knows a district's whole net before it judges a
block (J824) cannot meet that class; they are its fixtures, and round 2B's (M0-a-09 S22, S23) for the four.
