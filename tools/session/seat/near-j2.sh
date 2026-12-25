# near-j2.sh : the six folders of layout on the new base at 10 draws, two at a time; results in /home/user/maps-scratch/near-j2/
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/wt-join && git log -1 --format=%h
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash /home/user/maps-architecture/tools/session/near.sh /home/user/wt-join/plat /home/user/maps-scratch/near-j2 2 packages/layout/test/siting packages/layout/test/backbone packages/layout/test/enceinte packages/layout/test/growth packages/layout/test/pipeline packages/layout/test/districts
echo "near rc=$?"
