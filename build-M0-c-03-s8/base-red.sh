#!/usr/bin/env bash
cd /home/user/maps-architecture/plat && PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=1 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/backbone/outward.test.ts packages/layout/test/backbone/graph.test.ts packages/layout/test/backbone/commit.test.ts packages/layout/test/backbone/meet.test.ts
