O=/home/user/maps-scratch/waves/build-M0-a-06-fix-s15-2
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/maps-scratch/waves/selfcheck-build-M0-a-06-fix-s15/plat
for s in 20261226 1 2 3; do PLAT_FUZZ_SEED=$s corepack pnpm exec vitest run --project kernel --silent=false --maxWorkers=1 packages/kernel/test/insert/step3-5/ownPoint.fuzz.test.ts > $O/own-$s.log 2>&1; echo $? > $O/own-$s.rc; done
touch $O/own.done
