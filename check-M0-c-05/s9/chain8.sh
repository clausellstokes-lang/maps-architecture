echo $$ > /home/user/maps-scratch/waves/check-M0-c-05/s9/chain8.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-05/s9
for spec in "T ha900p 1-10" "B ha900p 1-10" "T river 9-12" "B river 9-12"; do
  set -- $spec
  cd $D/$1/plat || exit 2
  CK_OUT=$D/census/$1 CK_FAMILY=$2 CK_SEEDS=$3 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/census.test.ts > $D/j/c8-$1-$2.log 2>&1; echo $? > $D/j/c8-$1-$2.rc
done
cd $D/B/plat && CK_OUT=$D/pass2-B.txt CK_TOWNS=ha900:4,ha900p:1 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/pass.test.ts > $D/j/pass2B.log 2>&1; echo $? > $D/j/pass2B.rc
cd $D/T/plat && CK_OUT=$D/pass2-T.txt CK_TOWNS=ha900:4,ha900p:1 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/pass.test.ts > $D/j/pass2T.log 2>&1; echo $? > $D/j/pass2T.rc
touch $D/chain8.done
