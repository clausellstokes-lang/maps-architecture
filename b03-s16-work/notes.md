
## Hardening round S12, second pass — the builder's notes (lane `build/M0-b-03-fix-s16`, 2026-12-25)

The closing check of round S12 (`checks/M0-b-03-s12.md`) failed one part of LINE 1: what a grouped run hands on was held against a
second run of the same stage alone. **No source is changed**; the round adds pins. No root, record or export moves. Choices row C-0640.

| line | outcome | evidence | pins (red without it) |
|---|---|---|---|
| **1 (a) — on the towns** | **PINNED** | in the grouped run by the loader, S8's `infill.live` is what the stage was handed and beside it every entry the plans minted (id, lineage), each once; the portals of `infill.seams` are, seam by seam, those handed and those of the plans' lanes, each once. @TOWNS@ | `bench/test/plan-first/writtenTowns.ts` (the four `written-*.test.ts`); `fabric.ts` `groupedFabric` hands out what S8 gave it at its first call (`Handed`) |
| **1 (b) — by hand** | **PINNED** | `twoDistricts` (seed 3) under back lanes, as the arena's ladder cuts and with every switch on: the shared live list has grown by the plans' `minted` and nothing else, the sink was told the sum of the plans' `report.warnings` (under the first: `W_DEEP_SPINE_REFUSED` 86, `W_CUT_SLID` 32), the seam holds the portals of both plans (10 and 6; with every switch on 10 and 9); the widths and the ways too. Each is read off the plans | `commit.test.ts` 'what a grouped run hands on (line 1)', 'two districts with a seam, back lanes …' (2 cases) |
| **1 (c) — today's form beside a seam** (row S12-c2) | **PINNED** | the same two districts, today's form cutting the first of them, whose neighbour is planned after it, and the second. The twin is no stage: the two in turn on a map of their own, `BentCutFabric.partition` for the one, plan, writer, `resultOf` and `handOn` for the other, each handed what the one before returned. Equal: each district's result, the seams, the ways, the live list in its order, the widths, the warnings, the map; and today's portals and ways are looked up in the stage's records by themselves | `commit.test.ts`, there, 'today's form cuts the first / second of two districts with a seam …' (2 cases) |

* *A case of its own, not `asToday` itself:* `asToday` asks for one group and lays the others first, and two districts at a seam are in two
  groups. With today's form first, the neighbour's plan reads its portals, which `asToday` could not show.
* *The fusion towns have no seam*: S8 is handed none there (`bench/src/fusion/runs.ts`), so the seams' half of (a) is seen on the integrated towns; the count is
  asked for on those and asked to be 0 on the others.
* *The order of the live list* on the towns is not held (note N-s12-2 stands); in (c) it is, against the twin's.

**Self-check (J183).** One mirror, `selfcheck-build-M0-b-03-fix-s16` (`cp -a`; no link into the tree; `@plat/kernel` resolves inside it; removed at the
end). Each fault alone in `plan/write.ts` `townStage`, one worker, the source restored and compared after each; the base green. ● the faults the verdict names.
A: as the arena's ladder cuts, W: with every switch on, F / S: today's form for the first / the second.

| id | the fault | red in `commit.test.ts` | on the towns (`written-integrated` seeds 1 and 4) |
|---|---|---|---|
| W3c ● | `write`: the live list left empty | A W F S | both red |
| W5c ● | `write`: the sink not told | A W F S | — |
| W18 ● | `today`: its result not entered (seams and ways) | F S | — |
| W18s | `today`: its seams alone not entered | F S | — |
| W18w | `today`: its ways alone not entered | F S | — |
| W3d | `write`: handed on to the district's own context | A W F S | — |
| W3e | `write`: the minted entered twice | A W F S | — |
| W5e | `write`: the sink told twice | A W F S | — |
| W4c | `write`: the widths not handed on | A W F S | — |
| E1 | `write`: the seams with the new portals not entered | A W F S | both red |
| E2 | `write`: the ways not entered | A W F S | — |

**Refusals (J264, N-58).** Before = after: no source was changed. 0 districts refused, 0 plans refused and 0 uses of the commit rung on the towns of this round's runs
(the refusals of (c) are the test's own).

**Gates** (linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0). `install --frozen-lockfile`, `build` and `lint` (`probe-red ok`) exit 0;
`corepack pnpm scan` 0 unreviewed. @GATES@ Logs, stores and exit codes under `/home/user/maps-scratch/waves/b03-s16-work/`.

Rows S12-c1 and S12-c3 of the closing check stay as routed (M4). S12-c2 is closed by (c).
