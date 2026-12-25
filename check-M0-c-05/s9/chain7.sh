echo $$ > /home/user/maps-scratch/waves/check-M0-c-05/s9/chain7.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-05/s9
( cd $D/T/plat && CK_OUT=$D/whole CK_TOWNS=flat:9,flat:29 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/whole.test.ts > $D/j/whole2.log 2>&1; echo $? > $D/j/whole2.rc ) &
( cd $D/T/plat && CK_OUT=$D/whole CK_TOWNS=flat:86,river:4 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/whole.test.ts > $D/j/whole3.log 2>&1; echo $? > $D/j/whole3.rc ) &
wait
touch $D/chain7.done
