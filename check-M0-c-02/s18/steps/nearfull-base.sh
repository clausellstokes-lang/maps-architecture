. /home/user/maps-scratch/waves/check-M0-c-02/s18/steps/common.sh
cd $T || exit 2
PLAT_SITE_SEEDS=full PLAT_FUZZ_SEED=$(cat $D/nearfull/seed) bash $T/tools/session/near.sh $S/base/plat $D/nearfull-base "$(budget)" $E
