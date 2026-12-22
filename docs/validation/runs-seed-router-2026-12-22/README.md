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
