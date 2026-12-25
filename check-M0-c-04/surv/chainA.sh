echo $$ > /home/user/maps-scratch/waves/check-M0-c-04/surv/chainA.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/surv
M=/home/user/maps-scratch/waves/check-M0-c-04/m1/plat
T=packages/layout/test/growth/s5ab
python3 $D/instr.py apply $M/ > $D/instr.log 2>&1 || { echo instr-failed > $D/chainA.failed; touch $D/chainA.done; exit 1; }
cd $M || exit 2
ZZOUT=$D/bars.zz corepack pnpm exec vitest run --maxWorkers=2 $T/bar-1.test.ts $T/bar-2.test.ts $T/bar-3.test.ts $T/bar-4.test.ts $T/bar-5.test.ts --reporter=json --outputFile=$D/instr-bars.json > $D/instr-bars.log 2>&1; echo $? > $D/instr-bars.rc
ZZOUT=$D/rest.zz corepack pnpm exec vitest run --maxWorkers=2 $T/growth.test.ts $T/later-towns.test.ts $T/later-fork.test.ts $T/later-roads.test.ts $T/later-gates.test.ts $T/ribbon.test.ts $T/held.test.ts $T/held-coarse.test.ts $T/q173.test.ts $T/site.test.ts $T/later-course.test.ts $T/second-try.test.ts $T/span.test.ts $T/stage1.test.ts $T/field-anew.test.ts $T/spawn.test.ts $T/ways.test.ts $T/guards.test.ts packages/layout/test/growth/s5cd/ribbon.test.ts --reporter=json --outputFile=$D/instr-rest.json > $D/instr-rest.log 2>&1; echo $? > $D/instr-rest.rc
python3 $D/instr.py restore $M/; echo $? > $D/instr-restore.rc
touch /home/user/maps-scratch/waves/check-M0-c-04/surv/chainA.done
