#!/usr/bin/env bash
# runC.sh <mirror name> <id>…: stage C — the REST of test/growth (every file but the ten near files and the five bars, which derive
# flat towns alone) at PLAT_FUZZ_RUNS=10 and the builder's seed, one worker, for 'clean' (the mirror as the tree) and for a mutant:
# D/mut/<id>.C.json, .log, .rc; a finished one is not run again. The mirror's sources are the tree's afterwards.
D=/home/user/maps-scratch/waves/check-M0-c-04
T=/home/user/maps-architecture/plat
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
export PLAT_FUZZ_SEED=779804154 PLAT_FUZZ_RUNS=10
m=$1; shift 1
M=/home/user/maps-scratch/waves/check-M0-c-04/$m/plat
G=packages/layout/test/growth
C="$G/s5ab/boundary.test.ts $G/s5ab/guards.test.ts $G/s5ab/later-roads.test.ts $G/s5ab/proof.test.ts $G/s5ab/q173.test.ts $G/s5ab/resettle.test.ts $G/s5ab/second-try.test.ts $G/s5ab/site.test.ts $G/s5ab/span.test.ts $G/s5ab/spawn.test.ts $G/s5ab/stage1.test.ts $G/s5ab/ways.test.ts $G/s5cd/city.test.ts $G/s5cd/draws.test.ts $G/s5cd/growth.test.ts $G/s5cd/heading.test.ts $G/s5cd/legality.test.ts $G/s5cd/locator.test.ts $G/s5cd/prune.test.ts $G/s5cd/rim.test.ts $G/s5cd/seeds.test.ts $G/s5cd/standing.test.ts $G/s5cd/trim.test.ts"
for id in "$@"; do
  [ -f "/home/user/maps-scratch/waves/check-M0-c-04/mut/$id.C.rc" ] && continue
  cp "$T/packages/layout/src/growth/mainRoads.ts" "$M/packages/layout/src/growth/mainRoads.ts"
  cp "$T/packages/layout/src/growth/capacity.ts" "$M/packages/layout/src/growth/capacity.ts"
  ok=0
  if [ "$id" != clean ]; then python3 "$D/mut.py" "$id" "$M" > "/home/user/maps-scratch/waves/check-M0-c-04/mut/$id.C.apply" 2>&1 || ok=1; fi
  if [ $ok = 0 ]; then
    ( cd "$M" && corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="/home/user/maps-scratch/waves/check-M0-c-04/mut/$id.C.json" $C > "/home/user/maps-scratch/waves/check-M0-c-04/mut/$id.C.log" 2>&1; echo $? > "/home/user/maps-scratch/waves/check-M0-c-04/mut/$id.C.rc" )
  else echo 99 > "/home/user/maps-scratch/waves/check-M0-c-04/mut/$id.C.rc"; fi
  cp "$T/packages/layout/src/growth/mainRoads.ts" "$M/packages/layout/src/growth/mainRoads.ts"
  cp "$T/packages/layout/src/growth/capacity.ts" "$M/packages/layout/src/growth/capacity.ts"
done
touch "/home/user/maps-scratch/waves/check-M0-c-04/w2/C-$m.done"
