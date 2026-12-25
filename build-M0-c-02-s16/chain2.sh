echo $$ > /home/user/maps-scratch/waves/build-M0-c-02-s16/chain2.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
until [ -e /home/user/maps-scratch/waves/build-M0-c-02-s16/chain.done ]; do sleep 5; done
python3 /home/user/maps-scratch/waves/build-M0-c-02-s16/reds.py neigh > /home/user/maps-scratch/waves/build-M0-c-02-s16/neigh-reds.txt
F=$(python3 -c "import json;print(' '.join(sorted({'packages/layout/'+k.split(' > ')[0] for k in json.load(open('/home/user/maps-scratch/waves/build-M0-c-02-s16/neigh-reds.json'))})))")
mkdir -p /home/user/maps-scratch/waves/build-M0-c-02-s16/neigh-base
export PLAT_FUZZ_SEED=$(cat /home/user/maps-scratch/waves/build-M0-c-02-s16/neigh/seed) PLAT_FUZZ_RUNS=10
cd /home/user/maps-scratch/waves/build-M0-c-02-s16/base/plat
corepack pnpm exec vitest run --maxWorkers=$(python3 /home/user/maps-architecture/tools/test_budget.py) --reporter=default --reporter=json --outputFile=/home/user/maps-scratch/waves/build-M0-c-02-s16/neigh-base/all.json $F > /home/user/maps-scratch/waves/build-M0-c-02-s16/neigh-base.log 2>&1; echo $? > /home/user/maps-scratch/waves/build-M0-c-02-s16/neigh-base.rc
touch /home/user/maps-scratch/waves/build-M0-c-02-s16/chain2.done
