# Finding F-1 of named towns, batch 1: S3 refuses a lawful small river town (no title of the batch is red by it)

**Title:** none. Met by the seed search for `clear.test.ts` (small river frame: `RIVER_BLUEPRINT`, 30 ha frame, 6 ha walled, `{ kind: 'all' }`), seeds 1 to 5 000: one refused.

**Town:** seed 4008. S3 `E_SELF_INTERSECT` "F-WALL: the trace crosses the core after the union-simplify rung on the smoothed boundary (core); the later rungs are notBuilt('M1') (§5.2; C-0085)".

**Place (metres from the frame's centre):** the plaza's north corner, (-11.35, 42.74).

**Numbers:** two drawn walls, the first 1.26 ha (t₁'s land 1.245 ha, the level set's the same). The slice is sound: one gate, at (-33.19, 59.19) (the second is F-WALL's twin and dropped after three re-draws); its outline
(11 points) holds every corner of the plaza inside, 15.8 to 28.2 m clear, and stands 61.9 m from the river. The course is laid and slides that gate 22 m in, to (-23.13, 39.28); from there to its next point (25.83, 80.98) its line passes the plaza's
north corner at 5.0 m, the corner inside. It is not taken (its own words were not read), and the trace on the sound outline then crosses the core once it is smoothed; with the course switched off the refusal is the same. With the walls of before (two grown 1.6 times, the first 3.75 ha) the town commits.

**Why no declared round covers it:** the census rows of C-0602, C-0650, C-0800 and C-0880 name no refusal of this kind on the small river frame; C-0650 (5) took the trace's retries and its way back to the boundary as given away, on which
such a town could stand, and the drawn walls (Q293) made first walls of 1.2 to 1.5 ha common on this frame. LAWFUL input, OUR OWN INTERMEDIATE. No CITY town has a first wall near that size.

**To see it:** `/home/user/maps-scratch/batch/river-4008.test.ts` and `river-4008b.test.ts` (put under `packages/layout/test/probe/` of a mirror); the second one's result, `river-4008b.txt`, holds the slice that was refused (the first one's gates are those of a second draw).
