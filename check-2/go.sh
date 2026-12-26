export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/maps-architecture/plat || exit 2
L=/home/user/maps-scratch/batch/check-2
corepack pnpm build > "$L/build.log" 2>&1; echo $? > "$L/build.rc"
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/batch/near-check2-runs10 2 packages/layout/test/siting packages/layout/test/enceinte > "$L/near10.out" 2>&1; echo $? > "$L/near10.rc"
bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/batch/near-check2-full 2 packages/layout/test/siting packages/layout/test/enceinte > "$L/nearfull.out" 2>&1; echo $? > "$L/nearfull.rc"
corepack pnpm lint > "$L/lint.log" 2>&1; echo $? > "$L/lint.rc"
corepack pnpm scan > "$L/scan.log" 2>&1; echo $? > "$L/scan.rc"
echo done > "$L/all.rc"
