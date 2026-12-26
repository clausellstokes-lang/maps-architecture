# near-l138.sh : landing 138 (M0-a-06 S13, M0-a-13 S4) on the landed commit: the folders its change reaches, 1 000 draws; build and lint first
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; cd /home/user/wt-land/plat
corepack pnpm build > /home/user/maps-scratch/l138-build.log 2>&1; echo "build $?"; corepack pnpm lint > /home/user/maps-scratch/l138-lint.log 2>&1; echo "lint $?"
PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=138261226 bash /home/user/maps-architecture/tools/session/near.sh /home/user/wt-land/plat /home/user/maps-scratch/near-l138 1 packages/kernel/test/tx packages/kernel/test/warp packages/kernel/test/faces packages/kernel/test/insert/step3-5
echo "near rc=$?"
