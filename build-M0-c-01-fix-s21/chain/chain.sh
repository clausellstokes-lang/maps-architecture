echo $$ > /home/user/maps-scratch/waves/build-M0-c-01-fix-s21/chain/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/build-M0-c-01-fix-s21/chain
cd /home/user/maps-architecture
[ -f $D/near.rc ] || { N=$(python3 tools/test_budget.py); PLAT_FUZZ_SEED=20261226 bash tools/session/near.sh /home/user/maps-architecture/plat $D/near $N packages/layout/test/siting > $D/near.log 2>&1; echo $? > $D/near.rc; }
[ -f $D/moved.rc ] || { cd /home/user/maps-scratch/waves/build-M0-c-01-fix-s21/new/plat/bench; for i in 0 1 2; do node --max-old-space-size=3500 --conditions=plat-source --import tsx fr/moved.mts $D/moved-w110.jsonl $i 3 w110 > $D/moved.$i.log 2>&1 & done; wait; for i in 0 1 2; do node --max-old-space-size=3500 --conditions=plat-source --import tsx fr/moved.mts $D/moved-c110.jsonl $i 3 c110 >> $D/moved.$i.log 2>&1 & done; wait; echo 0 > $D/moved.rc; cd /home/user/maps-architecture; }
[ -f $D/six.rc ] || { N=$(python3 tools/test_budget.py); PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=20261226 bash tools/session/near.sh /home/user/maps-architecture/plat $D/six $N packages/layout/test/siting packages/layout/test/backbone packages/layout/test/enceinte packages/layout/test/growth packages/layout/test/pipeline packages/layout/test/districts > $D/six.log 2>&1; echo $? > $D/six.rc; }
touch $D/chain.done
