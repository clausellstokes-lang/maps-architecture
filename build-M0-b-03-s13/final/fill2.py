f='/home/user/maps-scratch/waves/build-M0-b-03-s13/final/section.md'
s=open(f).read()
v="""No test of the tree holds the root of a whole map as a literal: `packages/model/test/digest/roots-golden.json` is taken over
  hand-made records and did not move. What was measured on the old cutter and is not written again here: the summaries `docs/build/summaries/M0-b-04.json` (F-CUT, signature, residue), `M0-c-06.json` (the fusion towns), `M0-x-06.json` (the EP cells at S8),
  `M0-f-03b.json` (its S8 rows are read from M0-c-06's) and `M0-d-09.json` (the whole-map digests, whose Mac legs stand open); `M0-e-06.json` ends before S6 reads `order` into a root, so its canary stays what it was, red."""
assert s.count('{ROOTS}')==1; s=s.replace('{ROOTS}',v); open(f,'w').write(s)
