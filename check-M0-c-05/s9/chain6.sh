echo $$ > /home/user/maps-scratch/waves/check-M0-c-05/s9/chain6.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-05/s9
for spec in "T ha900 1-10" "B ha900 1-10" "T small 1-10" "B small 1-10"; do
  set -- $spec
  cd $D/$1/plat || exit 2
  CK_OUT=$D/census/$1 CK_FAMILY=$2 CK_SEEDS=$3 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/census.test.ts > $D/j/c6-$1-$2.log 2>&1; echo $? > $D/j/c6-$1-$2.rc
done
touch $D/chain6.done
