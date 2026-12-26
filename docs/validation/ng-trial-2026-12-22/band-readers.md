# Who reads bands.json's default cuts (f6669d51; packages/*/src and bench/src)
**Wrong, a town is there and is not asked (both S8):**
- packages/layout/src/infill/stage.ts:113, `granularityBands(d.prosperity, profile)`: the plot depths and frontages of a district. Moves the stop depth, the class floor
  (the shallow depth), the deep test (the mean depth) and w_min of the corner rule.
- packages/layout/src/infill/bentCutFabric.ts:581, `interiorRow(...)`: the shares of court, back lane, alley and rear plots, and the reach weights.
 `S8District` carries the prosperity value and no band set, so packages/layout/src/pipeline/base.ts, `baseS8Input` (line 866), has to hand it on: it holds
 `input.fields.prosperity.bands` already. A repair touches M0-x-04's file as well as M0-b-03's.
**Right, the town's own cuts:** layout/src/growth/capacity.ts:249 (S5d forms its cuts from the town's built land); layout/src/fields/cuts.ts:115 (the town's
`FieldBands`); bench/src/fusion/runs.ts:443 (the band label of the integrated run).
**Lawful, there is no town:** layout/src/fields/cuts.ts:52 (no land cell at all); bench/src/fusion/runs.ts:328 and ramp.ts:65 (the fusion run has no S6 and a made-up ramp);
bench/src/bentcut/district.ts:130 (one lone district; bentcut-ng and the hoods stand on it); testkit/src/edge/s8.ts:153 and ladders/support.ts:162 (lone test districts).
**None:** packages/site, S9's kerbs (they read way widths) and the measures.
