D=/home/user/maps-scratch/waves/check-M0-c-01
cd /home/user/maps-architecture
PLAT_FUZZ_SEED=1226172501 bash tools/session/near.sh plat $D/near 3 packages/layout/test/siting packages/tables/test > $D/near.out 2>&1; echo $? > $D/near.rc
touch $D/near.done
