echo $$ > /home/user/maps-scratch/waves/b03-s11-work/near/chain.pid
cd /home/user/maps-architecture
bash tools/session/near.sh plat /home/user/maps-scratch/waves/b03-s11-work/near ${P:-1} packages/layout/test/infill/plan packages/layout/test/infill/fabric packages/testkit/test/layout/infill-fabric bench/test/plan-first > /home/user/maps-scratch/waves/b03-s11-work/near/near.log 2>&1; echo $? > /home/user/maps-scratch/waves/b03-s11-work/near/near.rc
touch /home/user/maps-scratch/waves/b03-s11-work/near/chain.done
