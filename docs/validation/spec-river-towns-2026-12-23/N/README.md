# A gate left on a corner after the laws' loop: the cure, tried on towns

Base: commit 90a88c746d1e43563800c3a97c70f473b06a4fa6. Only `plat/packages/layout/src/enceinte/course.ts` changes. First walls only.

## The fault

`layOnce` puts each gate on the straight side between its two neighbours (`gateOf`). Then its loop reads the laws (band, water, core) and sets an edge point into every side that breaks one. A gate cuts its straight side in two. When the loop sets a point into one half, the gate is not put again: it stays as a corner, and `held` says nothing. `layCourse` keeps its second pass where the list `held` is not longer, so a broken pass often wins against a sound one.

| town (CITY, relief 60 m) | gate | turn at 5 / 15 / 70 m | off the edge | sharpest corner within 100 m | the edge there, 70 m arms |
|---|---|---|---|---|---|
| `default` 67 | 3 | -69.0 / -69.0 / -36.3 | 38.0 m | 100.7 at 44.2 m | 37.1 |
| `default` 156 | 4 | -16.2 / -16.2 / -14.3 | 30.9 m | 50.9 at 78.7 m | 24.6 |
| `coarse` 153 | 6 | -52.8 / -52.8 / -37.8 | 33.0 m | 85.1 at 54.9 m | 44.7 |

In all three one neighbour of the gate is a bank end of a crossing, and the straight side is 131 to 198 m long and 41.1 to 45.1 m from the edge at its farthest.

## The forms

- A, the gate put again, the point at the middle: 156 and 153 are straight, but 67 gate 3 turns 17.2 outward, and `coarse` 173 gives 68.6 outward.
- B, the neighbours drawn towards the edge first, then A: the same walls as A on the three. The drawing in alone mends no broken side, because the free neighbour stands outward and the other one is a bank end.
- Bp, the free neighbours pushed outward first: cures 156 and 153, not 67. Better than A7 only where both neighbours are free. No real town showed that.
- F, the wall laid again with the new point as a point of the shape: 67 gets a crossing 16.9 outward; it costs one more laying.
- A7, as A, but the point stands as far from the gate as a gate's neighbour does (77 m, 24 m short of the other end): all three straight.
- Chosen: A7, and between two gates no point: the straight side is cut beyond them. Without that part a made wall turns 87 and 88 degrees outward (12 and 21 with it) and two made walls touch themselves.

`course-line3.diff` is the chosen form alone, `course-all-three.diff` with LINES 1 and 2 of the round. Both apply on the base from the repository root.

## The census (`census.tsv`, one row a town)

| | ordered list | wide list |
|---|---|---|
| towns / gates | 126 / 882 | 1 359 / 9 468 |
| walls with a cut beside a gate | 3 | 14 |
| walls moved | 3 | 11 |
| moved without such a cut | 0 | 0 |
| lost their course / gained one | 0 / 0 | 0 / 1 (`default` 233) |
| gates on a corner, not told | 3, then 0 | 8, then 0 |
| gates over 10 degrees outward | 4, then 4 | 32, then 32 |
| corners over 60 near a gate, the edge under 60 | 6, then 2 | 14, then 11 |
| mean time of a laying | 470, then 469 ms | 383, then 386 ms |

One of the four near corners that left the ordered count is not cured: in `default` 67 the corner at the bank end (-36073, -59915) goes from -65.0 to -73.8 and now stands 106 m from the gate and not 83 m.
The two left are those of `default` 42. The loop sets no point there.

Away from gates and crossings the loop makes three such corners, all on `coarse`: 156 (-66.5, the edge -19.7), 233 (-70.9, -17.3), 381 (-72.9, -21.8). They stay.

Committed by S1 to S3 with the form: `default` 67, 156, 233 and `coarse` 153, all accepted.
Tests with the form: course, laid, commit, words and s3seeds of `test/enceinte`: 110 passed, 118 skipped, none failed. eslint and tsc print nothing.

## Files

`walls/`: the four inputs in the form of `test/enceinte/fixtures/edge-*.json`. `pins.mts.txt`: the pins; `pins.txt`: what each mutant turns red. The scripts read captures in `cap/` and `hunt/`, and copies of course.ts beside the original in the worktree, which are removed; `mkclean.py.txt`, `mkall.py.txt` and `mkmut.py.txt` write them again.

## Not run

The whole folder `test/enceinte`; packages/layout/test/{siting,backbone,growth,pipeline}; the census through S1 to S3 (the course alone was laid, from captured inputs); second and later walls; sizes other than CITY; the small river frame; the pins as vitest tests.

## The fresh reader (2026-12-25, 14:56Z)

Someone who had written none of it built the line from the text alone, on the base and again on LINES 1 and 2: the same walls as the two diffs, `held` with them, point by
point, except that on one made square (SHORT) and on 2 of 250 random ones the same ring began at another point. Its nine edits stand in the order. What they mend:

- **A fourth town has the fault:** river CITY 413, gate 0, -63.3 degrees, 38.8 m from the edge, a corner of 97.5 degrees beside it. It was not among the captured walls. With the line it
  has 69 points for 71, the gate moves by 32.1 m, and S1 to S3 commit it.
- The made square ORDER reads where the ring begins; the text now says where.
- The nearest cut (4) had no pin of its own where a gate is put AGAIN; the square AGAIN is one.

Its pins as a scratch test: `pins.test.ts.txt` with `pins.lib.mts.txt` (written for a folder that is gone: the two import paths at the top must be set). 25 cases: on today's function
exactly nine are red, those the text names. Suites course, commit, laid, bend, trace, water, crossing: 158 passed, with the line and without. First walls of 175 towns, S1 to S3: 67, 156, 153, 233 and river
413 move, nothing else.

No pin tells apart, and none is asked for: the 120 m limit when a gate is put again, its going back to its old place, and the entry then written; 395 made squares showed no difference.

Not run by it: LINE 2's two proofs in trace.ts together with the gates of LINE 3.
