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
- **The rivers.** 23 of 200 here and 25 of 200 in site-201: 48 of 400 (38 `validator.faces`, 10 `validator.planarity`; relief-60 40 of 200,
  relief-3000 8 of 200), 43 towns: `river-spine-cases.json`. The committed summary counts the same class on seeds 1 to 200 before M0-a-11 S6 and S7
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

## site-201: the site towns at CITY, seeds 201 to 250, both reliefs, both configurations (16:26 – 18:58Z, 3 workers): 200 runs

| | relief-60 default | relief-60 coarse | relief-3000 default | relief-3000 coarse |
|---|---|---|---|---|
| derived to S6 | 50 of 50 | 48 of 50 | 50 of 50 | 50 of 50 |
| districts, median (N_d 18) | 49.5 | 49 | 94 | 94 |
| district faces without a spine | 9 of 3 871 | 9 of 3 616 | 91 of 5 431 | 92 of 5 441 |
| rivers without a spine | 13 of 50 | 11 of 50 | 0 of 50 | 1 of 50 |

- **Two refusals, both at S3 (the first wall), both relief-60 coarse.** Seed 239: `E_INVARIANT`, a gate that is not on the committed trace at its point,
  the class of Q187 (a). Seed 242: `E_SELF_INTERSECT`, the trace touches itself after F-WALL's built rungs. Both are read on M0-c-02 S7's tree: see SEEDS-239-242 below.
- The figures of this block and of site-251's come from `tools/session/gates/read_site_run.py`.

## edge-36: fixtures 36 to 53 at CITY, 1 000 seeds each (18:13 – 19:07Z, 3 workers): 18 000 runs, none outside its class

| fixture | outcome |
|---|---|
| EP-01/S6 zero-area | absorbed 4, refused-safe 996 |
| EP-01/S6 self-touching, collinear, coincident | absorbed 1 000 each |
| EP-01/S8 zero-length, zero-area, self-touching, collinear, coincident | absorbed 566, 103, 436, 591, 567; laddered the rest |
| EP-04/S5b, EP-04/S5c, EP-06/S6 both, EP-16/stop-test, cell/cliff×frame | defined 1 000 each |
| EP-05/S5d, EP-20/M0, EP-23/M0 | laddered 1 000 each |

## swa and swb: the property sweep, sixteen new seeds at 1 000 runs (16:21 – 19:33Z, 3 workers each): the 273 files that take a seed

- **swa: 8 seeds, no red outside the declared ones.**
- **swb: 8 seeds, one new red.** PLAT_FUZZ_SEED=1816164111: packages/kernel/test/insert/step3-5/bfuzz.test.ts, 'a mandatory random chain into an arena holding up to two
  earlier chains' (both kernel projects, path 60). Read by the session: the router is right and the test's judge is not (Q226): two points of the input 25 cm apart end on one
  vertex, and the judge measures the segment that leaves the second of them from the first. The same red stands on the design head, so the router's round did not bring it.
- Seed 354940035 shows derived.test.ts's 'bent lanes and slits', the class of Q191 (known at 1972076273 and 1112323735).

## SEEDS-239-242: the two refused towns read again on M0-c-02 S7's tree (wip/child-c02s7b @ e2df24b7, 18:58 – 19:20Z)

Seeds 239 to 242, both reliefs, both configurations: 14 of 16 commit S1 to S6. Relief-60 coarse 239 and 242 refuse at S3 with the same two texts as on the router's tree, so S7 does not
carry them. They are drafted as M0-c-02 S8 (child FF; docs/validation/spec-c02-s8-2026-12-22/: the brief, the run's log, its records).

## edge-18: fixtures 18 to 35 at CITY, 1 000 seeds each (17:22 – 20:07Z, 3 workers, 3 launches): 18 000 runs, none outside its class

| fixture | outcome |
|---|---|
| EP-01/S5a collinear | refused-safe 1 000 |
| EP-01/S5a coincident | absorbed 1 000 |
| EP-01/S5b zero-length, self-touching | refused-safe 1 000 each |
| EP-01/S5b zero-area, collinear, coincident | absorbed 1 000 each |
| EP-01/S5c zero-length | laddered 1 000 |
| EP-01/S5c self-touching | left-out 1 000 |
| EP-01/S5c zero-area, collinear, coincident | absorbed 1 000 each |
| EP-01/S5d zero-length | laddered 1 000 |
| EP-01/S5d self-touching | laddered 3, left-out 997 |
| EP-01/S5d zero-area, collinear, coincident | absorbed 1 000 each |
| EP-01/S6 zero-length | absorbed 1 000 |

## edge-54: fixtures 54 to 71 at CITY, 1 000 seeds each (19:40 – 20:04Z, 3 workers): 18 000 runs, none outside its class

| fixture | outcome |
|---|---|
| cell/river×frame, cell/bridge×frame, cell/wall×frame | defined 1 000 each |
| class/F-NUM zero-length, zero-area, collinear | laddered 1 000 each |
| class/F-NUM self-touching, coincident | absorbed 1 000 each |
| class/F-SKELETON zero-length, collinear | absorbed 1 000 each |
| class/F-SKELETON zero-area, self-touching, coincident | laddered 1 000 each |
| class/F-WORK zero-length, zero-area, self-touching, collinear, coincident | laddered 1 000 each |

**All four edge parts together: 72 fixtures, 72 000 runs, none outside its class.** The committed summary of the edge suite is re-made at the end of the phase
(Q177 (a), Q49): the rounds landed until then move some of these towns.

## SEEDS-301 and SEEDS-351: hill towns 301 to 400 at CITY on a2be00a5 (the walls after the 114th landing; 04:49 – 06:39Z, two containers)

Four hundred derivations through S6: relief-60 and relief-3000, `default` and `coarse`. The counts are read with tools/session/gates/read_site_run.py.

| | relief-60 default | relief-60 coarse | relief-3000 default | relief-3000 coarse |
|---|---|---|---|---|
| 301 to 350: through S6 | 50 of 50 | 46 | 48 | 49 |
| 351 to 400: through S6 | 50 of 50 | 50 | 50 | 50 |
| districts, median of each run | 49, 50.5 | 49, 50.5 | 92, 91 | 92, 91 |
| district faces without a middle line | 5 of 3 723, 6 of 3 722 | 7 of 3 356, 7 of 3 759 | 92 of 5 118, 91 of 5 251 | 92 of 5 224, 91 of 5 254 |
| rivers without one | 5, 6 of 50 | 6, 4 of 50 | 1 of 49, 1 of 50 | 0, 1 of 50 |

**Seven runs give no map:**

- relief-60 `coarse` 305 and 330: S3, E_SELF_INTERSECT, F-WALL; relief-60 `coarse` 307: S5, E_SELF_INTERSECT, F-WALL.
- relief-3000 307, `default` and `coarse`: S5, E_INVARIANT, '(wall, enceinte:#) branches'.
- relief-60 `coarse` 343: S5, E_INVARIANT, 'water: the trace's side lies over water or a reservation and is no water gate's course'.
- relief-3000 `default` 317: S1, the river's ring refused (the class of Q248; M0-e-03 S7 repairs it).

The six at the wall are queue row Q287. The counts of districts are those of the law before the 119th landing (`N_d` is 18 there).
