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
