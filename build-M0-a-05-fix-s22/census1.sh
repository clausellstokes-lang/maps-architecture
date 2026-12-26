# one census job: <seed> <project>
s=$1; o=/home/user/maps-scratch/waves/build-M0-a-05-fix-s22/census/$s; [ -f $o.rc ] && exit 0
mkdir $o.lock 2>/dev/null || exit 0
cd /home/user/maps-scratch/waves/build-M0-a-05-fix-s22/census-src; rm -f $o.counts $o.cert $o.mark
export PLAT_FUZZ_SEED=$s PLAT_FUZZ_COUNTS=$o.counts PLAT_FUZZ_CERTIFICATES=$o.cert PLAT_GATE_MARK=$o.mark
corepack pnpm exec vitest run --project kernel --maxWorkers=1 packages/kernel/test/insert/step3-5/bfuzz.test.ts packages/kernel/test/insert/step3-5/fidelity.test.ts > $o.log 2>&1; echo $? > $o.rc
