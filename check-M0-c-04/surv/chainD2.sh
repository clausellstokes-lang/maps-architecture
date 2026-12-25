echo $$ > /home/user/maps-scratch/waves/check-M0-c-04/surv/chainD2.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/surv
M3=/home/user/maps-scratch/waves/check-M0-c-04/m3/plat
T=packages/layout/test/growth/s5ab
until [ -e $D/chainA.done ]; do sleep 10; done
python3 $D/l2s.py apply $M3/ > $D/l2s-apply3.log 2>&1 || { echo l2s-failed > $D/chainD2.failed; touch $D/chainD2.done; exit 1; }
cd $M3 || exit 2
# the missing test's text, as it would be laid: red on the mutant
corepack pnpm exec vitest run --maxWorkers=1 $T/zz-later-fork.test.ts -t 'the last stage: a road that parts out in the open' > $D/missing-on-L2s.log 2>&1; echo $? > $D/missing-on-L2s.rc
corepack pnpm exec vitest run --maxWorkers=2 $T/bar-1.test.ts $T/bar-2.test.ts $T/bar-3.test.ts $T/bar-4.test.ts $T/bar-5.test.ts --reporter=json --outputFile=$D/L2s-bars.json > $D/L2s-bars.log 2>&1; echo $? > $D/L2s-bars.rc
python3 $D/l2s.py restore $M3/; echo $? > $D/l2s-restore3.rc
# and green on the landed source
corepack pnpm exec vitest run --maxWorkers=1 $T/zz-later-fork.test.ts -t 'the last stage: a road that parts out in the open' > $D/missing-on-tree.log 2>&1; echo $? > $D/missing-on-tree.rc
touch /home/user/maps-scratch/waves/check-M0-c-04/surv/chainD2.done
