W=/home/user/maps-scratch/waves; M=$W/selfcheck-build-M0-c-02-fix-s9/plat; T=/home/user/maps-architecture/plat; B=$W/build-M0-c-02-s9/base; L=packages/layout
echo $$ > $B/pid
cd $M
rm $L/src/enceinte/course.ts $L/test/enceinte/course.test.ts
sed -i -E 's/^export function (chordInWater|settleChord)\(/function \1(/' $L/src/enceinte/water.ts
diff $T/$L/src/enceinte/water.ts $L/src/enceinte/water.ts > $B/water.diff
for f in $L/test/siting/lattice-rows.test.ts $L/test/growth/s5cd/trim.test.ts $L/test/pipeline/base/run.test.ts packages/testkit/test/ladders/rungs-s8.test.ts packages/testkit/test/ladders/coverage.test.ts; do
  n=$(echo $f | tr / _)
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261224 corepack pnpm exec vitest run --maxWorkers=1 $f > $B/$n.log 2>&1 < /dev/null; echo $? > $B/$n.rc
done
cp -a $T/$L/src/enceinte/course.ts $T/$L/src/enceinte/water.ts $L/src/enceinte/; cp -a $T/$L/test/enceinte/course.test.ts $L/test/enceinte/
touch $B/done
cd $W/build-M0-c-02-s9/mut3; python3 drive.py > drive.log 2>&1
touch $W/build-M0-c-02-s9/mut3/all.done
