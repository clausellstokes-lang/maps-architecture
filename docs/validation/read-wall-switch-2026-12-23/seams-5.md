# seams-5: four patches for the later rounds (child GH, 2026-12-23)

Base c35e6d36. Each file goes with the round named; types and lint were run on the first form of all four.

| file | what | goes with | needs |
|---|---|---|---|
| seams-5a.diff | growth/capacity.ts: a ribbon's top-up grows over `b.source`, every other stage's over `state.field`; test/growth/s5cd/ribbon.test.ts | M0-c-04 S10 | seams-3 before it; the field `StageBoundary.ribbon` of that leg |
| seams-5b.diff | pipeline/base.ts: `baseS6Input` sets S6's `ribbon` from the last boundary's own; a check in test/pipeline/base/run.test.ts | M0-e-04 S8 (with S10) | `StageBoundary.ribbon`, `S6Input.ribbon` |
| seams-5c.diff | pipeline/base.ts: 'site.land' in S3's `streamKeys`; table.test.ts | M0-c-01 S11 | nothing |
| seams-5d.diff | tables: ways.json `graph` gains FIVE cells (`grainAcross` 1, `grainFurlongM` 250, `grainTurnM` 3600, `groundVary` 0.3, `groundVaryM` 1500; the first and the fourth calibratable), golden hash, census 182 to 184 | M0-c-01 S11 | nothing; src/loader/table.ts refuses a `grainAcross` outside [0, 1], as value or preset, with its reason; the rest is read by `num`, no other loader line |

5a and 5b were tried with the missing fields as stubs (`spanReachCm`, `ribbon`): their tests and seams-3's are green. If the strength of the bends changes, `grainAcross` changes in 5d and with it the hash of ways.json in golden.json (sha256 of the file).
