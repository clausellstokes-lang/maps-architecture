# relief-3000 seed 109 at CITY refuses at S4 — the diagnosis (J820; queue row Q187 (b))

`head-coarse.log` is the head's plat/ (170fbd55): S4 `E_INVARIANT`, one way's chain with a vertex of degree four at (-13660,32361). The default
configuration refuses the same way, on the head and with the router round's files laid over it. `cut-default.log` and
`cut-coarse.log` are the same town with `experiment.diff` applied in a scratch copy (never committed): the course that
`foldParallel` splices is cut where it crosses itself; the cut fires once and the town commits S4, S5 and S6 in both
configurations. `s109e.mts` is the runner (from a plat/ folder: `corepack pnpm exec tsx --conditions=plat-source <file> 1|0
relief-3000 default|coarse 109`, with `ZZ_CUT=1` for the cut).

The cause: `foldParallel` (layout/src/backbone/graph.ts) splices a later street onto the earlier one it runs beside and tests the two
joins against the plaza, the wall and the water, never against the street's own kept course; `cutLoops` after it cuts only a
vertex visited twice. The round that fixes it is M0-c-03 S5.
