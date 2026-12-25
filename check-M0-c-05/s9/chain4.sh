echo $$ > /home/user/maps-scratch/waves/check-M0-c-05/s9/chain4.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-05/s9
for spec in "T plain 24-45" "B plain 24-45" "T river 1-8" "B river 1-8"; do
  set -- $spec
  cd $D/$1/plat || exit 2
  CK_OUT=$D/census/$1 CK_FAMILY=$2 CK_SEEDS=$3 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/census.test.ts > $D/j/c4-$1-$2.log 2>&1; echo $? > $D/j/c4-$1-$2.rc
done
touch $D/chain4.done
