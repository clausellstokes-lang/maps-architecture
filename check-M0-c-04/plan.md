# check/M0-c-04-close-s10 — probe plan (written 2026-12-25 before the author's notes, mutant table or logs were opened)
Read so far: the brief whole; src/growth/boundary.ts (header, unionField, ribbonField, stageBoundary), mainRoads.ts (header, count,
state, growthStart, routing, fork*, courses, commitRoads, heldBoundary, mainRoadsStep, traceStep), capacity.ts top-up.
Seen unasked: the builder lane's CHECKPOINT lines (the RESUME grep matched both lanes) and the file names in build-c04s10/mut/ — disclosed, not used as a map.

## Mutants (own; each in mirror D/m<i>, one worker, against the s5ab files and s5cd/ribbon.test.ts)
LINE 1  L1a old field (field: slice.field) · L1b S3's routes whole for S4's outward · L1c stage 1's boundary says the new field
        L1d pull dropped in the new T · L1e state.outward kept empty · L1f inward course without the gate's node
LINE 2  L2a a vertex left is offered again (forked) · L2a2 … (attempt) · L2b left read by lattice node · L2c way along the road free
        L2d way at full price · L2e starts inside the edge · L2f straight steps laid again · L2g own stage's roads as starts
        L2h 60 m dropped · L2i 500 m dropped · L2j no price beside a road · L2k a forked pick pinned in the outline
        L2l `through` left out · L2m beside own roads not marked · L2n forked may cross once · L2o forked bearing from the pick
        L2q mean cost a cm for least · L2r six directions · L2s forked course not calmed
LINE 3  L3a T for the ribbon field (mark kept) · L3b sources the whole wall · L3c a of stage 1's row · L3d S3's routes for the roads
        L3e edges through the enclosure open · L3f every deck open · L3g every deck shut · L3h mark dropped · L3j ribbon without a wall
LINE 4  L4a count off the ribbon's own outline · L4b side streets among the crossings · L4c crossings on the ribbon's outline
LOAN    C1 T for every stage's top-up · C2 mark dropped on the grown boundary
A survivor on a stated promise = a missing test (J890: verdict stands, text of the test in the notes) unless the source is wrong.

## Probes (own script D/probe/*.mts in a mirror)
P1 LINE 1: towns flat/river/relief 1..: state.field == fieldT(inward+outward) byte-equal; stage-1 boundary == slice's.
P2 LINE 2: per later road of an unwalled stage: forked flag, start vertex on a primary/through way, >= 60 m along from the edge,
   >= 500 m off the frame (or none so far in), crosses the stage outline nowhere, no vertex left twice, ends on the frame line;
   metres of later road within 80 m outside the last wall beyond the first 60 m.
P3 LINE 3: share of the ribbon's added land within 100 m of a standing main road; ribbon === true exactly on unwalled stage of a walled town; source !== state.field; T untouched.
P4 LINE 4: count n and c vs the last wall's main gates; measure == perimeter of the edge before.
P5 refusal census: a third of the builder's towns re-derived (compare with census-base / census-after records), 40 towns of my own (other seeds), CITY + relief-60 test size + 240/300/400 ha.
P6 addendum (3): s5cd/city seed 2 @400 ha, s5cd/prune seed 2 (trace: is the cut on a vertex within 26 cm?), s5cd/seeds 2, 3, 6 (what the number counts; lines switched off one at a time: mutants L1a, L2-off, L3a+h, L4a), rim x3, trim x3, s5ab/held.
P7 checks.ts eased clause: its FORM (ends at the FIRST point where the course meets the map's edge?).

## Gates: install --frozen-lockfile, lint (probe-red quoted), build, scan (0 unreviewed), landed:verify flow-7 --item M0-c-04,
NEAR = near.sh s5ab + s5cd/ribbon.test.ts FULL once on the final bytes; scan tests of test/growth at 1000.
