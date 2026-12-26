echo $$ > /home/user/maps-scratch/waves/check-M0-c-04/chain.pid
D=/home/user/maps-scratch/waves/check-M0-c-04
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
S=packages/layout/test/growth/s5ab; C=packages/layout/test/growth/s5cd
# 0. the census must be over (three processes of its own)
until [ -e $D/census.done ]; do sleep 10; done
# 0b. the edge probe on the towns whose later edge or wall stands nearer the bank than its rule (three processes)
if [ ! -e $D/edge.done ]; then
  python3 $D/edgejobs.py > $D/edgejobs.log 2>&1
  mkdir -p $D/e
  ( cd /home/user/maps-architecture/plat; export ROOT=/home/user/maps-architecture/plat
    for i in 0 1 2; do node_modules/.bin/tsx --conditions=plat-source $D/probe/edge.mts $D/e/r-$i.jsonl $D/probe/edge-jobs-$i.json > $D/e/r-$i.log 2>&1 & done
    wait )
  touch $D/edge.done
fi
# 1. mutants, stage A: later-bank.test.ts (the round's pins), three mirrors side by side, one worker each
A="$S/later-bank.test.ts"
bash $D/run_mut.sh m1 "$A" "" base L1a L1d L1g L1j L2a L2d L3a L3d L3p L3h L3k L3n L3t > $D/mut-m1.log 2>&1 &
p1=$!
bash $D/run_mut.sh m2 "$A" "" L1b L1e L1h L1k L2b L2e L3b L3e L3g L3i L3l L3o > $D/mut-m2.log 2>&1 &
p2=$!
bash $D/run_mut.sh m3 "$A" "" L1c L1f L1i L2c L3c L3f L3g2 L3j L3m L3q > $D/mut-m3.log 2>&1 &
p3=$!
wait $p1; wait $p2; wait $p3
touch $D/mutA.done
# 2. NEAR at full strength on the tree's own bytes (near.sh: resumable, one exit code a job)
cd /home/user/maps-architecture
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
bash tools/session/near.sh /home/user/maps-architecture/plat $D/near $W $S/later-bank.test.ts $S/later-course.test.ts $S/later-gates.test.ts $S/later-towns.test.ts $S/held.test.ts $S/held-coarse.test.ts $S/held-unit.test.ts $S/growth.test.ts $C/capacity.test.ts $C/reach.test.ts > $D/near.out 2>&1; echo $? > $D/near.rc
# 3. the tests of growth that read sources from disk, at 1000
cd /home/user/maps-architecture/plat
F=$(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/growth | sort | tr '\n' ' ')
echo "$F" > $D/scans.files
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=$W $F > $D/scans.log 2>&1; echo $? > $D/scans.rc
touch /home/user/maps-scratch/waves/check-M0-c-04/chain.done
