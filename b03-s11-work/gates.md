**Gates** (linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0; sources and tests final before every run of this
paragraph). `install --frozen-lockfile`, `build` and `lint` (`probe-red ok`) exit 0; `corepack pnpm scan` 0 unreviewed. NEAR at full
strength (`tools/session/near.sh`: `test/infill/plan`, `test/infill/fabric`, the testkit's `infill-fabric`, `bench/test/plan-first`; seed
2026122311): 48 files, 417 passed, 0 failed. The tests under `test/infill` that read sources from disk, at 1000: 6 files, 34 / 34, exit 0.
RELATED at 1000 over `bentCutFabric.ts` and the seven sources of `plan/` (seed 709314527, chunks of twelve): 319 files, 3 978 passed,
**8 failed, none of them this round's**. Four are on the head's declared list: `bench/test/site/summary.test.ts`'s canary, `s5ab/held.test.ts`
seed 13, `s5ab/q173.test.ts` twice. Four are on no list and were run on the round's base in a mirror (`plan/` away, `kerbRead` taken out;
`chain/base-four.log`), where they are red with the same values: `s5cd/trim.test.ts`'s two derived runs and `siting/selection.test.ts`'s
two source readings (N-s11-6, N-s11-7). Logs, stores and exit codes under `/home/user/maps-scratch/waves/b03-s11-work/` (`chain/`, `near/`,
`related/`, `census/`, `census-final/`, `mut/`, `mut-final/`).
