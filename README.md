# The hunt for rare towns (child FR, from 2026-12-23 13:00Z)
The whole trial form of the one change, S1 to S6 on new seeds, then S8 on every tenth CITY town that passed. A trial, not the built code.
- `findings.txt`: class, rung, kind, seed, stage run, place or text (tab between). Classes: refusal, land-short, plain-trace, street-off-gate, gate-outward (over 10 degrees, arms of 70 m), twin-gates (under 60 m), crossing (two main roads through one point inside both, or crossing with no vertex), wall-corner (over 60 degrees), block-no-road, block-uncut, over-ten-minutes (stopped at 20), reader-failed.
- `summary.txt`: counters, rewritten after each turn of twenty a kind. `results.tsv`: one line a town (rung, kind, seed, stage run, state, seconds, counters, classes).
- To go on after a stop: `start.sh` (a town with a line in `results.tsv` is not run again). On another machine: `push_runs.sh restore child-river-towns`, then a worktree at cdfba8c5 with `trial-on-cdfba8c5.diff` at /home/user/maps-scratch/wtH, `pnpm install` in its plat/.
- Switches: `city.tag.txt`; s even over [0.05, 0.30].
- TOWN and METROPOLIS are refused by name in the real code (M1). The trial lifts that: 58 and 548 ha walled (the design's matched sizes), the rung's own stage rows (no drawn rings, no drawn share outside), and CITY's 450 m between main roads, for their rows have no such cell. So their findings are of the kind only.
- Seconds are with four towns side by side.
