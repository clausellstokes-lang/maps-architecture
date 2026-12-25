echo $$ > /home/user/maps-scratch/waves/check-M0-c-04/surv/chainD1.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/surv
P=/home/user/maps-scratch/waves/check-M0-c-04
M1=/home/user/maps-scratch/waves/check-M0-c-04/m1/plat
M2=/home/user/maps-scratch/waves/check-M0-c-04/m2/plat
T=packages/layout/test/growth/s5ab
# 1 S5 whole (side streets too) on eight towns under the counters of m1, while chain A still holds them there: is a side street ever among the fork starts' map?
cd $M1 || exit 2
mkdir -p $D/whole
for line in "flat 2" "flat 5" "river 2" "relief60 2" "relief60 5 rings=drawn" "relief3000 2" "flat 31 area=400" "relief60 2 test=1"; do
  n=$(echo "$line" | tr ' =' '__')
  grep -q 'ZZ' $M1/packages/layout/src/growth/mainRoads.ts || { echo "$n not-instrumented" >> $D/whole/skipped; continue; }
  # shellcheck disable=SC2086
  ZZOUT=$D/whole/$n.zz corepack pnpm exec tsx --conditions=plat-source $P/probe/town.mts $M1 $line > $D/whole/$n.json 2> $D/whole/$n.err
done
echo 0 > $D/whole.rc
# 2 the L2s mutant (applied in m2 by the chain stopped before; checked here) against the files of NEAR it has not met, but the bars
cd $M2 || exit 2
grep -q 'const { nodes, middles } = atEdge(course, 1);' $M2/packages/layout/src/growth/mainRoads.ts || python3 $D/l2s.py apply $M2/
corepack pnpm exec vitest run --maxWorkers=1 $T/held.test.ts $T/held-coarse.test.ts $T/q173.test.ts $T/site.test.ts $T/later-course.test.ts $T/later-gates.test.ts $T/second-try.test.ts $T/span.test.ts $T/stage1.test.ts $T/field-anew.test.ts $T/spawn.test.ts $T/ways.test.ts $T/guards.test.ts $T/boundary.test.ts $T/held-unit.test.ts $T/proof.test.ts $T/resettle.test.ts packages/layout/test/growth/s5cd/ribbon.test.ts --reporter=json --outputFile=$D/L2s-others.json > $D/L2s-others.log 2>&1; echo $? > $D/L2s-others.rc
python3 $D/l2s.py restore $M2/; echo $? > $D/l2s-restore2.rc
touch /home/user/maps-scratch/waves/check-M0-c-04/surv/chainD1.done
