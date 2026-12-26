cd /home/user/maps-architecture
PLAT_FUZZ_SEED=664714501 bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/build-M0-a-05-fix-s21/run2/near 2 packages/kernel/test/insert/step3-5 > /home/user/maps-scratch/waves/build-M0-a-05-fix-s21/run2/near.log 2>&1
echo $? > /home/user/maps-scratch/waves/build-M0-a-05-fix-s21/run2/near.rc
