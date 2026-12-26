# near-proto.sh : the folders the joining round touches, on the interim tree with its prototype, at 10 draws
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash /home/user/maps-architecture/tools/session/near.sh /home/user/wt-eh/plat /home/user/maps-scratch/near-proto 1 packages/layout/test/growth/s5ab packages/layout/test/districts packages/layout/test/pipeline packages/layout/test/enceinte/bend.test.ts packages/layout/test/growth/s5cd/rim.test.ts
echo "near rc=$?"
