# run.sh <plat dir> <tag>: the four files of the undeclared reds, one at a time, one worker, the chain's seed
B=/home/user/maps-scratch/waves/build-M0-c-01-s7
export PATH=/root/.local/bin:/opt/node24/bin:$PATH PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$(cat $B/chain/seed)
cd $1 || exit 1
for f in layout/test/pipeline/base/run layout/test/growth/s5cd/trim testkit/test/ladders/coverage testkit/test/ladders/rungs-s8; do
 n=$2-$(basename $f); [ -f $B/reds/$n.rc ] && continue
 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$B/reds/$n.json packages/$f.test.ts > $B/reds/$n.log 2>&1; echo $? > $B/reds/$n.rc
done; touch $B/reds/$2.done
