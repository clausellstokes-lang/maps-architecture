# check/M0-c-02-close-s10 — probe plan (written 2026-12-25 before any author note was opened)

Source read whole first: enceinte/trace.ts, commit.ts, rungs.ts, types.ts, index.ts, strips.ts (`lines`, `corridorRings`, the batch), pull.ts head; README of the spec folder.

## Gates (tree)
G1 install --frozen-lockfile; G2 lint (probe-red quoted); G3 build; G4 NEAR full strength, tools/session/near.sh over packages/layout/test/enceinte (3 processes);
G5 the scan tests of enceinte (files reading sources from disk) at PLAT_FUZZ_RUNS=1000; G6 landed:verify -- flow-7 --item M0-c-02; G7 corepack pnpm scan (0 unreviewed).
RELATED@1000 is not run (addendum (4)); the neighbour folders at 10 runs stand in its place (growth, backbone, pipeline, siting: read against base-reds/seam-reds).

## Mutants (own mirror(s) under waves/check-M0-c-02/s10/m*, each --maxWorkers=1, at most `test_budget.py --mutants` at once)
LINE 1 (in the test's mirror of the call): A1 width +5 cm; A2 'miter' for 'round' joins; A3 the pocket kept (engine not exact / ring not dropped).
LINE 2: B1 corridorRings without {by:'exact'}; B2 lines without it.
LINE 3: C1 band held against the laid line itself (ring0 from laid.line); C2 the slice returned with its old gates; C3 the fallback's `why` dropped;
 C4 courseInputOf without `frame`; C5 laid: the gate-angle check gone; C6 laid: the self-touch/core check gone; C7 trace and strips in two batches (form without partsOfBatch);
 C8 `lost` (street not at its own gate) never falls back; C9 on a fallback the moved slice is traced (gates not where they were); C10 furtherCrossings always 0;
 C11 traceBase's report.course null on a laid line; C12 bandSlack second try given to the course too (equivalent? judge).
LINE 4: D1 unionOuter without {by:'exact'}; D2 `thinned` left out; D3 the refusal's text changed back ('re-offset and'); D4 a pin thinned away (isPin ignored).
LINE 5: E1 trace.ts reads any refusal of the union as 'empty'; E2 strips `lines` reads any refusal as 'collapsed'; E3 simplify's refusal not reported (final simplify);
 E4 the rung's simplifyRefused dropped; E5 the empty side no longer 'collapsed'; E6 'fixed' read as 'empty'.
N-89 (addendum (e)): F1 `lines` sorts rings by winding again.

## Census (J264; addendum: a third of the builder's towns + 40 of my own)
Own driver (probe/census.mts) through the public functions only: site -> s3Slice -> commitS3Slice per town, one record a town (ok / refusal code+detail, report.course, gates, departure).
Sample: every third town of the builder's list (by its order), compared record for record with the builder's store; 40 towns of my own = seeds 61..70 of the four families (relief-60 default/coarse, relief-3000 default, river) — outside the builder's 1..60.
ANY refusal at S3 = failing line. Fallbacks: read each `why` and reproduce its cause.

## Bars of LINE 3 (first walls; own measure, probe/bars.mts) on >= 20 hill, 10 river, 5 flat CITY towns
floor angle at gates on the COMMITTED chain at 5/15/70 m arcs (>= 100 deg or the edge's own); outward corners > 60 deg (and whether the EDGE has the turn there); total turning median <= 3;
streets through the wall off their gate; gates outward > 10 deg over 70 m arms (road, water) with cause; vertices within 12 m of a bank point; nudge (1 cm on every edge point): pooled 1 %, town 3 % beyond 35.6 cm, no place beyond 5 m.

## Reading probes (PLAUSIBLE unless run)
P1 the five fallbacks' reasons true (addendum (b)); P2 `partsOfBatch` leaves nothing behind after a planted strips refusal (digest equality with the course off); P3 API freeze: index.ts exports against the base's (only the names LINE 4 orders gone);
P4 no overlay call left in enceinte/ (grep buffer/booleans/offset); P5 no Math.atan2/clock/random in the new code; P6 choices row C-0650 names every deleted test and where its promise lives; P7 refusal texts pinned verbatim.
