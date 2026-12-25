D=/home/user/maps-scratch/waves/build-M0-c-02-s9/chain2/related; i=$1; [ -f $D/$i.rc ] && exit 0
cd /home/user/maps-architecture/plat
PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261224 corepack pnpm exec vitest run --passWithNoTests --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/$i.json $(cat $D/$i.files) > $D/$i.log 2>&1; echo $? > $D/$i.rc
