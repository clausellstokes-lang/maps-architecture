# check/M0-c-02-close-s16 — probe plan (written before the builder's scripts, logs or notes were read)

Source read first: diff of packages/layout/src/enceinte/{course,trace,commit,water,plane,rungs,types}.ts against base f5983c63.
Tree diff against the base: only src/enceinte, test/enceinte and the permitted appends differ.

## LINE 3 first (addendum 2)
- Text against source, clause (1)..(7): done by reading (see verdict).
- Towns before/after, derived by me (base tree vs mirror of the final tree): river CITY 413; relief-60 default 67, 156, 233; coarse 153.
  For each: points, gates, held, per gate: move from the base, turn over 5 m arms, distance from the straight line between
  the nearest non-gate points (3 cm rule), entry in held.
- Sweep of towns the builder did not name: relief-60 default 31..66 + 68..94, coarse 31..90, river CITY 61..140, small river 41..80:
  a gate off its straight side (> 3 cm) without an entry; a gate over 1 degree over 5 m arms without an entry; a gate put farther than
  3 bands from its street's `at`; a wall refused after that was not before; a wall moved though no side with a gate at an end was cut.
- Mutants of my own (each alone in a mirror, the pins' files only, then named pin alone where the entry names one):
  3a gates not put again; 3b middle beside a gate; 3c from the other stop; 3d the 24 m left out; 3e once after the loop;
  3f own side alone; 3g only the gate next to the set point; 3h band asked; 3i point between two gates; 3j beyond on one side;
  3k beyond however short; 3l list order; 3m keeps its place along the edge; 3n entry stays; 3o entries before the loop;
  3p streets' order; 3q first lawful cut (whole) — HAIRPIN alone and AGAIN alone; 3q2 first cut in putting again alone;
  3r nearest to where the gate stands; 3s no 3-band reach in the putting again; 3t old-place gate takes the first side.
## LINE 1: 1a middle on a short stretch; 1b nearest corner only; 1c corners of the edge as given; 1d the 100 cm left out; 1e 100 cm at the cut left out only.
## LINE 2: 2a whole crossed edge; 2b not in the proof before the commit; 2c not in the proof on the committed run; 2d closed ring;
  2e commit hands none; 2f band widened; 2g far bank; 2h a crossing gives one; 2i not in simplify; 2j not in the rung; 2k not in the course.
## LINE 4: 4a `dist < 0`; 4b `u < 0 || u > 1`; 4c CORE_CLEAR_CM 0; 4d always 'empty' — each with its OWN test alone (-t).
## Census: S1..S3 before/after on the entry's list of seeds (refused / laid by course or plain / moved / departure), untold gates over 1 degree.
## Digest: flat 1..8, relief-60 1..8, relief-3000 1..4 trace bytes equal before/after.
## Gates: install --frozen-lockfile, lint (+ probe red), build, landed:verify; NEAR full strength on the final bytes (near.sh);
  neighbours at PLAT_FUZZ_RUNS=10; the scan tests at 1000; corepack pnpm scan if the base holds summaries/M0-k-07.json.
