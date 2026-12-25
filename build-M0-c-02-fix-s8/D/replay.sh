S=/home/user/maps-scratch/waves/build-M0-c-02-fix-s8; O=$S/D/replay; export PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261223 PATH=/root/.local/bin:/opt/node24/bin:$PATH
r(){ n=$1; d=$2; f=$3; [ -e $O/$n.rc ] && return; (cd $d && corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$O/$n.json $f > $O/$n.log 2>&1); echo $? > $O/$n.rc; }
r base-drift $S/base/plat bench/test/fusion/drift.test.ts
r tree-drift /home/user/maps-architecture/plat bench/test/fusion/drift.test.ts
r base-trim $S/base/plat packages/layout/test/growth/s5cd/trim.test.ts
r base-q173 $S/base/plat packages/layout/test/growth/s5ab/q173.test.ts
touch $O/done
