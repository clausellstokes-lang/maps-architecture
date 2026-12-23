W=/home/user/maps-scratch/waves/gi-runs; export PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261223
bash $W/near.sh /home/user/maps-scratch/run-base/plat $W/base-1000 3 $(cat $W/base1000.list) > $W/base-1000-summary.txt 2>&1; touch $W/base1000.done
