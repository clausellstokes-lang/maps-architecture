echo $$ > /home/user/maps-scratch/waves/check-M0-c-05/s9/chain5.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-05/s9
( cd $D/B/plat && CK_OUT=$D/pass-B.txt CK_TOWNS=flat:22,flat:29,plain:28,river:4,plain:18,plain:21,flat:1,plain:1 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/pass.test.ts > $D/j/passB.log 2>&1; echo $? > $D/j/passB.rc ) &
( cd $D/T/plat && CK_OUT=$D/pass-T.txt CK_TOWNS=flat:22,flat:29,plain:28,river:4,plain:18,plain:21,flat:1,plain:1 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/pass.test.ts > $D/j/passT.log 2>&1; echo $? > $D/j/passT.rc ) &
( cd $D/T/plat && CK_OUT=$D/whole CK_TOWNS=flat:31,flat:22,flat:4,river:4,flat:86,flat:29,flat:9 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/whole.test.ts > $D/j/whole.log 2>&1; echo $? > $D/j/whole.rc ) &
wait
touch $D/chain5.done
