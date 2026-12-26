echo $$ > /home/user/maps-scratch/waves/build-M0-a-13-fix-s4/chain/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
export L=/home/user/maps-scratch/waves/build-M0-a-13-fix-s4
export D=/home/user/maps-scratch/waves/build-M0-a-13-fix-s4/chain
export PLAT_FUZZ_SEED=20261225
while [ ! -e $L/mut.done ]; do sleep 10; done
cd /home/user/maps-architecture/plat
[ -f $D/bytes.before ] || sha256sum packages/kernel/src/warp/*.ts packages/kernel/test/warp/*.ts > $D/bytes.before
if [ ! -f $D/near.rc ]; then
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-architecture/plat $D/near $W packages/kernel/test/warp > $D/near.log 2>&1; echo $? > $D/near.rc
fi
if [ ! -f $D/scans/scans.rc ]; then
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=$W --reporter=default --reporter=json --outputFile=$D/scans/scans.json $(cat $D/scans/files) > $D/scans/scans.log 2>&1; echo $? > $D/scans/scans.rc
fi
python3 $D/pool.py > $D/pool.log 2>&1; echo $? > $D/pool.rc
sha256sum packages/kernel/src/warp/*.ts packages/kernel/test/warp/*.ts > $D/bytes.after
python3 $L/tools/relsum.py > $D/related.sum 2>&1
if [ -s $L/reds/basefiles ] && [ ! -f $L/reds/base-rel.rc ]; then bash $L/tools/redbase.sh; fi
python3 $L/tools/relsum.py cmp > $D/related.cmp 2>&1
touch /home/user/maps-scratch/waves/build-M0-a-13-fix-s4/chain/chain.done
