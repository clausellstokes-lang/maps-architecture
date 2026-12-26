. /home/user/maps-scratch/waves/check-M0-c-02/s18/steps/common.sh
cd $T || exit 2
L=packages/layout/test
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash $T/tools/session/near.sh $T/plat $D/near10 "$(budget)" $L/siting $L/growth/s5ab $L/pipeline $L/districts
