W=/home/user/maps-scratch/waves/build-M0-a-06-s14; O=$W/reds
export PLAT_FUZZ_SEED=51214 PLAT_FUZZ_RUNS=1000
one() { cd $2; corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$O/$1-$3.json $4 > $O/$1-$3.log 2>&1; echo $? > $O/$1-$3.rc; }
T=/home/user/maps-architecture/plat; B=$W/base/plat
P=packages/testkit/test/runner/planted.test.ts; Q=packages/layout/test/growth/s5cd/trim.test.ts
( one tree $T planted $P; one base $B planted $P ) &
one tree $T trim $Q &
one base $B trim $Q &
wait; touch $O/done
