export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/batch/check-1
cd /home/user/maps-architecture/plat
corepack pnpm lint > $O/lint.log 2>&1; echo $? > $O/lint.exit
corepack pnpm build > $O/build.log 2>&1; echo $? > $O/build.exit
corepack pnpm scan > $O/scan.log 2>&1; echo $? > $O/scan.exit
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$O/siting10.json packages/layout/test/siting > $O/siting10.log 2>&1; echo $? > $O/siting10.exit
