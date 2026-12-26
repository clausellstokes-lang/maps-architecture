# near-j3c.sh : the six folders of layout on the integration tree J3 at 10 draws, the seed of J2's list; results in /home/user/maps-scratch/near-j3/
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/wt-eh1 && git log -1 --format=%h && git status --short | head -3
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash /home/user/maps-architecture/tools/session/near.sh /home/user/wt-eh1/plat /home/user/maps-scratch/near-j3d 2 packages/layout/test/siting packages/layout/test/backbone packages/layout/test/enceinte packages/layout/test/growth packages/layout/test/pipeline packages/layout/test/districts
echo "near rc=$?"
