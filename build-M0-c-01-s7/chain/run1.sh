# run1.sh <chunk>: one chunk of RELATED@1000, resumable
D=/home/user/maps-scratch/waves/build-M0-c-01-s7/chain; c=$1; [ -f $D/rel/$c.rc ] && exit 0
export PATH=/root/.local/bin:/opt/node24/bin:$PATH PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$(cat $D/seed)
cd /home/user/maps-architecture/plat
corepack pnpm exec vitest run --passWithNoTests --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/rel/$c.json $(tr '\n' ' ' < $D/rel/$c) > $D/rel/$c.log 2>&1; echo $? > $D/rel/$c.rc
