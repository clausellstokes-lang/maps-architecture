#!/usr/bin/env bash
# after the mutants: the J812 scan tests at 1000 on the tree, and the checker's own probes A to D (two streams; the census holds the third)
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-01; A=$D/after
echo $$ > $D/after.pid
until [ -e $D/mut.done ]; do sleep 10; done
cd /home/user/maps-architecture/plat || exit 2
(
  F=$(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/siting | sort | tr '\n' ' ')
  echo "$F" > $A/scan-tests.files
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=21801170 corepack pnpm exec vitest run --maxWorkers=1 $F > $A/scan-tests.log 2>&1; echo $? > $A/scan-tests.rc
  for p in A D; do node_modules/.bin/tsx --conditions=plat-source $D/probe/bars.mts /home/user/maps-architecture/plat $p > $A/bars-$p.log 2>&1; echo $? > $A/bars-$p.rc; done
) &
(
  for p in B C; do node_modules/.bin/tsx --conditions=plat-source $D/probe/bars.mts /home/user/maps-architecture/plat $p > $A/bars-$p.log 2>&1; echo $? > $A/bars-$p.rc; done
) &
wait
touch $D/after.done
