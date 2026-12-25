echo $$ > /home/user/maps-scratch/waves/check-M0-c-01/s7/replay/replay.pid
# the six RELATED reds outside the head's declared list, each FILE replayed at one worker, the chunk run's seed and strength,
# in the tree (t) and on the round's base (mirror mb = b), the two sides of one file side by side (two processes, one worker each).
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-01/s7; T=/home/user/maps-architecture/plat
one() { # <side dir> <name> <file>
  [ -f $D/replay/$2.rc ] && return 0
  ( cd $1 && PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=823190477 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/replay/$2.json $3 > $D/replay/$2.log 2>&1; echo $? > $D/replay/$2.rc )
}
i=0
for f in packages/testkit/test/ladders/rungs-s8.test.ts packages/layout/test/growth/s5cd/trim.test.ts packages/layout/test/pipeline/base/run.test.ts packages/testkit/test/ladders/coverage.test.ts; do
  n=$(basename $f .test.ts)
  one $T t-$n $f & p1=$!
  one $D/mb/plat b-$n $f & p2=$!
  wait $p1; wait $p2
done
touch $D/replay/replay.done
