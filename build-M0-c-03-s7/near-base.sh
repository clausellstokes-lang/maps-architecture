echo $$ > /home/user/maps-scratch/waves/build-M0-c-03-s7/near-base.pid
export PLAT_FUZZ_SEED=771203
bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-scratch/waves/selfcheck-build-M0-c-03-fix-s7/plat /home/user/maps-scratch/waves/build-M0-c-03-s7/near-base 3 packages/layout/test/backbone > /home/user/maps-scratch/waves/build-M0-c-03-s7/near-base.log 2>&1
echo $? > /home/user/maps-scratch/waves/build-M0-c-03-s7/near-base.rc
