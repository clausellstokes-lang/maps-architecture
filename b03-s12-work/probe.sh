D=/home/user/maps-scratch/waves/b03-s12-work; M=/home/user/maps-scratch/waves/selfcheck-build-M0-b-03-fix-s12/plat
cd $M
# the mutant of line 3 on the final town test
python3 $D/mutants.py 'L3-1t*' > $D/l31t.log 2>&1
# line 3's CITY towns, looked for again
cp bench/test/plan-first/writtenTowns.ts $D/writtenTowns.keep
for t in "fusion 87" "integrated 10"; do set -- $t
  sed -e "s/Array.from({ length: 12 }, (_, i) => i + 1)/[$2]/" -e 's/{ \.\.\.TEST_SIZE, river }/{ river }/' -e "s/^import { TEST_SIZE.*$//" $D/writtenTowns.keep > bench/test/plan-first/writtenTowns.ts
  corepack pnpm exec vitest run --maxWorkers=1 --reporter=verbose bench/test/plan-first/written-$1.test.ts > $D/city-$1-$2.log 2>&1; echo $? > $D/city-$1-$2.rc
done
cp $D/writtenTowns.keep bench/test/plan-first/writtenTowns.ts
touch $D/probe.done
