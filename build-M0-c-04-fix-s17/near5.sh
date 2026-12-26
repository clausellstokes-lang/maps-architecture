echo $$ > /home/user/maps-scratch/waves/build-M0-c-04-fix-s17/near5.pid
D=/home/user/maps-scratch/waves/build-M0-c-04-fix-s17; cd /home/user/maps-architecture
N=${N:-$(python3 tools/test_budget.py)}
PLAT_FUZZ_SEED=862589143 PLAT_FUZZ_RUNS=10 bash tools/session/near.sh plat $D/near5 $N packages/layout/test/backbone packages/layout/test/enceinte packages/layout/test/pipeline packages/layout/test/districts packages/layout/test/growth > $D/near5.txt 2>&1; echo $? > $D/near5.rc
touch $D/near5.done
