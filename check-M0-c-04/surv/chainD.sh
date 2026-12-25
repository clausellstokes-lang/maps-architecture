echo $$ > /home/user/maps-scratch/waves/check-M0-c-04/surv/chainD.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/surv
M2=/home/user/maps-scratch/waves/check-M0-c-04/m2/plat
T=packages/layout/test/growth/s5ab
until [ -e $D/chainBC.done ]; do sleep 10; done
# the L2s mutant against every file of NEAR it has not met yet (the first chain ran later-fork, growth, later-roads, ribbon; chain B later-towns whole)
python3 $D/l2s.py apply $M2/ > $D/l2s-apply2.log 2>&1 || { echo l2s-failed > $D/chainD.failed; touch $D/chainD.done; exit 1; }
cd $M2 || exit 2
W=$(python3 /home/user/maps-architecture/tools/test_budget.py); echo "$W" > $D/L2s-rest.workers
corepack pnpm exec vitest run --maxWorkers=$W $T/bar-1.test.ts $T/bar-2.test.ts $T/bar-3.test.ts $T/bar-4.test.ts $T/bar-5.test.ts $T/held.test.ts $T/held-coarse.test.ts $T/q173.test.ts $T/site.test.ts $T/later-course.test.ts $T/later-gates.test.ts $T/second-try.test.ts $T/span.test.ts $T/stage1.test.ts $T/field-anew.test.ts $T/spawn.test.ts $T/ways.test.ts $T/guards.test.ts $T/boundary.test.ts $T/held-unit.test.ts $T/proof.test.ts $T/resettle.test.ts packages/layout/test/growth/s5cd/ribbon.test.ts --reporter=json --outputFile=$D/L2s-rest.json > $D/L2s-rest.log 2>&1; echo $? > $D/L2s-rest.rc
python3 $D/l2s.py restore $M2/; echo $? > $D/l2s-restore2.rc
touch /home/user/maps-scratch/waves/check-M0-c-04/surv/chainD.done
