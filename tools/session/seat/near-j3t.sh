# near-j3t.sh : what stands around the layout folders on the integration tree J3 at 10 draws: testkit, bench, tables first, then site and the kernel; results in /home/user/maps-scratch/near-j3t/{a,b}/
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/wt-c05s8-c && git log -1 --format=%h && git status --short | head -3
export PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154
bash /home/user/maps-architecture/tools/session/near.sh /home/user/wt-c05s8-c/plat /home/user/maps-scratch/near-j3t/a 3 packages/testkit/test bench/test packages/tables/test 2>&1 | tail -60 | cut -c1-300; echo "a done $(date -u +%H:%M)"
bash /home/user/maps-architecture/tools/session/near.sh /home/user/wt-c05s8-c/plat /home/user/maps-scratch/near-j3t/b 3 packages/site/test packages/kernel/test 2>&1 | tail -60 | cut -c1-300; echo "b done $(date -u +%H:%M)"
